/**
 * TaskFlow
 *
 * How it works: all tasks live in the `tasks` array. Every change updates the
 * array, saves it to LocalStorage and redraws the page with render().
 *
 * Sections: 1. Settings and state   2. Storage        3. Dates
 *           4. Filtering            5. Rendering      6. Forms
 *           7. Task actions         8. Messages       9. Event listeners
 */
'use strict';

/* 1. Settings and state -------------------------------------------------- */

const STORAGE_KEY = 'taskflow.tasks';
const PRIORITIES = ['High', 'Medium', 'Low']; // in sorting order
const CATEGORIES = ['Personal', 'Work', 'Study', 'Other'];
const MESSAGE_TIME = 3000;
const UNDO_TIME = 8000;

const FILTERS = {
  all: { title: 'All Tasks', empty: 'Nothing here yet. Add a task to get started.' },
  today: { title: 'Today', empty: 'Nothing due today. Add a task or enjoy the free time.' },
  upcoming: { title: 'Upcoming', empty: 'Nothing coming up. Tasks with a future due date appear here.' },
  completed: { title: 'Completed', empty: 'No completed tasks yet. Tick one off to see it here.' }
};

let tasks = [];
let activeFilter = 'all';
let editingId = null;    // id of the task open in the edit dialog
let newTaskId = null;    // id of the task to animate on the next render
let deletedTask = null;  // last deleted task, kept so it can be restored
let toastTimer = null;
let shownDate = '';      // the day the page was last drawn for

const getElement = (id) => document.getElementById(id);

const addForm = getElement('add-form');
const editForm = getElement('edit-form');
const editDialog = getElement('edit-dialog');
const taskList = getElement('task-list');
const taskTemplate = getElement('task-template');
const filterButtons = document.querySelectorAll('.filter');
const searchInput = getElement('search');
const priorityFilter = getElement('priority-filter');
const resetFiltersButton = getElement('reset-filters');
const toast = getElement('toast');
const undoButton = getElement('undo-delete');

/* 2. Storage ------------------------------------------------------------- */

/** Reads saved tasks. Missing or damaged data never stops the app. */
function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved.map(cleanTask).filter(Boolean) : [];
  } catch (error) {
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return true;
  } catch (error) {
    return false;
  }
}

/** Returns a safe copy of one saved task, or null if it cannot be used. */
function cleanTask(task) {
  if (!task || typeof task.title !== 'string' || !task.title.trim()) {
    return null;
  }
  return {
    id: typeof task.id === 'string' ? task.id : createId(),
    title: task.title.trim(),
    description: typeof task.description === 'string' ? task.description : '',
    dueDate: isValidDate(task.dueDate) ? task.dueDate : '',
    priority: PRIORITIES.includes(task.priority) ? task.priority : 'Medium',
    category: CATEGORIES.includes(task.category) ? task.category : 'Other',
    completed: task.completed === true,
    createdAt: Number(task.createdAt) || 0
  };
}

function createId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

/* 3. Dates --------------------------------------------------------------- */

/** Local date as YYYY-MM-DD, the same format a date input uses. */
function toDateText(date) {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isValidDate(text) {
  return /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text));
}

/** Today's date text, moved by a number of days (1 is tomorrow). */
function getDay(offset = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return toDateText(date);
}

/** Friendly due date, such as "Today", "Tomorrow" or "Fri, 9 Jan". */
function formatDueDate(dueDate) {
  if (dueDate === getDay()) return 'Today';
  if (dueDate === getDay(1)) return 'Tomorrow';
  if (dueDate === getDay(-1)) return 'Yesterday';

  const date = new Date(dueDate + 'T00:00:00');
  const options = { weekday: 'short', day: 'numeric', month: 'short' };
  if (date.getFullYear() !== new Date().getFullYear()) {
    options.year = 'numeric';
  }
  return date.toLocaleDateString('en-GB', options);
}

function isOverdue(task) {
  return !task.completed && task.dueDate !== '' && task.dueDate < getDay();
}

function getGreeting(hour) {
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/* 4. Filtering ----------------------------------------------------------- */

function matchesFilter(task) {
  switch (activeFilter) {
    case 'today':
      return task.dueDate === getDay();
    case 'upcoming':
      return !task.completed && task.dueDate > getDay();
    case 'completed':
      return task.completed;
    default:
      return true;
  }
}

function matchesSearch(task) {
  const searchText = searchInput.value.trim().toLowerCase();
  return (task.title + '\n' + task.description).toLowerCase().includes(searchText);
}

function matchesPriority(task) {
  return priorityFilter.value === 'all' || task.priority === priorityFilter.value;
}

/** Order: pending first, then nearest due date, highest priority, newest. */
function compareTasks(a, b) {
  const noDate = '9999-99-99'; // sorts tasks without a due date last
  return (
    Number(a.completed) - Number(b.completed) ||
    (a.dueDate || noDate).localeCompare(b.dueDate || noDate) ||
    PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority) ||
    b.createdAt - a.createdAt
  );
}

function getVisibleTasks() {
  return tasks
    .filter((task) => matchesFilter(task) && matchesSearch(task) && matchesPriority(task))
    .sort(compareTasks);
}

function setFilter(filter) {
  activeFilter = filter;
  render();
}

function resetFilters() {
  searchInput.value = '';
  priorityFilter.value = 'all';
  setFilter('all');
}

/* 5. Rendering ----------------------------------------------------------- */

function render() {
  renderHeader();
  renderSummary();
  renderFilters();
  renderTasks();
}

function renderHeader() {
  const now = new Date();
  const dateElement = getElement('current-date');
  shownDate = getDay();
  dateElement.dateTime = shownDate;
  dateElement.textContent = now.toLocaleDateString('en-GB', {
    weekday: 'short', day: 'numeric', month: 'long', year: 'numeric'
  });
  getElement('greeting').textContent = getGreeting(now.getHours());
}

function renderSummary() {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  getElement('total-count').textContent = total;
  getElement('completed-count').textContent = completed;
  getElement('pending-count').textContent = total - completed;

  getElement('progress-text').textContent =
    total === 0 ? 'No tasks yet' : `${completed} of ${total} completed`;
  getElement('progress-percent').textContent = percent + '%';
  getElement('progress-bar').style.width = percent + '%';
  getElement('progress-track').setAttribute('aria-valuenow', percent);
}

function renderFilters() {
  filterButtons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.filter === activeFilter));
  });
  getElement('list-title').textContent = FILTERS[activeFilter].title;
}

function renderTasks() {
  const visibleTasks = getVisibleTasks();
  const isNarrowed = searchInput.value.trim() !== '' || priorityFilter.value !== 'all';

  taskList.replaceChildren(...visibleTasks.map(createTaskElement));
  newTaskId = null;

  getElement('list-count').textContent =
    visibleTasks.length === 1 ? '1 task' : `${visibleTasks.length} tasks`;

  taskList.hidden = visibleTasks.length === 0;
  getElement('empty-state').hidden = visibleTasks.length > 0;

  // An empty app always shows the "add a task" message, whatever is typed.
  const hasNoMatches = isNarrowed && tasks.length > 0;
  getElement('empty-text').textContent = hasNoMatches
    ? 'No tasks match. Try another search or priority.'
    : FILTERS[activeFilter].empty;
  resetFiltersButton.hidden = !hasNoMatches;
}

/** Builds one task from the <template>. textContent keeps user text safe. */
function createTaskElement(task) {
  const element = taskTemplate.content.firstElementChild.cloneNode(true);
  const find = (selector) => element.querySelector(selector);

  element.dataset.id = task.id;
  element.classList.toggle('task--completed', task.completed);
  element.classList.toggle('task--new', task.id === newTaskId);

  find('.task__title').textContent = task.title;
  find('.task__description').textContent = task.description;
  find('.task__description').hidden = task.description === '';

  const dueTag = find('.tag--due');
  const overdue = isOverdue(task);
  dueTag.hidden = task.dueDate === '';
  if (task.dueDate !== '') {
    dueTag.textContent = (overdue ? 'Overdue: ' : 'Due: ') + formatDueDate(task.dueDate);
    dueTag.classList.toggle('tag--overdue', overdue);
    dueTag.classList.toggle('tag--today', task.dueDate === getDay());
  }

  const priorityTag = find('.priority');
  priorityTag.textContent = task.priority;
  priorityTag.title = task.priority + ' priority';
  priorityTag.classList.add('priority--' + task.priority.toLowerCase());
  find('.tag--category').textContent = task.category;

  const checkbox = find('[data-action="toggle"]');
  checkbox.checked = task.completed;
  checkbox.setAttribute('aria-label', 'Completed: ' + task.title);
  find('[data-action="edit"]').setAttribute('aria-label', 'Edit ' + task.title);
  find('[data-action="delete"]').setAttribute('aria-label', 'Delete ' + task.title);

  return element;
}

/* 6. Forms (shared by Add and Edit) -------------------------------------- */

function setFieldError(form, fieldName, message) {
  const errorElement = form.querySelector(`[data-error-for="${fieldName}"]`);
  errorElement.textContent = message;
  errorElement.hidden = message === '';
  form.elements[fieldName].setAttribute('aria-invalid', String(message !== ''));
}

function clearFormErrors(form) {
  setFieldError(form, 'title', '');
  setFieldError(form, 'dueDate', '');
}

/** Returns the values in a form, or null after showing what to fix. */
function readTaskForm(form) {
  const fields = form.elements;
  const title = fields.title.value.trim();
  clearFormErrors(form);

  if (title === '') {
    setFieldError(form, 'title', 'Please enter a task title.');
    fields.title.focus();
    return null;
  }
  if (!fields.dueDate.validity.valid) {
    setFieldError(form, 'dueDate', 'Please enter a complete date, or clear it.');
    fields.dueDate.focus();
    return null;
  }
  return {
    title: title,
    description: fields.description.value.trim(),
    dueDate: fields.dueDate.value,
    priority: fields.priority.value,
    category: fields.category.value
  };
}

function fillTaskForm(form, task) {
  const fields = form.elements;
  fields.title.value = task.title;
  fields.description.value = task.description;
  fields.dueDate.value = task.dueDate;
  fields.priority.value = task.priority;
  fields.category.value = task.category;
  clearFormErrors(form);
}

/* 7. Task actions -------------------------------------------------------- */

const findTask = (id) => tasks.find((task) => task.id === id);

/** Saves, redraws and confirms. Warns if the browser blocks saving. */
function commitChanges(message, canUndo = false) {
  const isSaved = saveTasks();
  render();
  if (!isSaved) {
    showMessage("Your browser couldn't save this change.", canUndo);
  } else if (message) {
    showMessage(message, canUndo);
  }
}

function addTask(event) {
  event.preventDefault();
  const values = readTaskForm(addForm);
  if (!values) return;

  const task = { id: createId(), ...values, completed: false, createdAt: Date.now() };
  tasks.push(task);
  newTaskId = task.id;

  // Make sure the new task is not hidden by the current filters.
  if (!getVisibleTasks().includes(task)) {
    resetFilters();
    newTaskId = task.id;
  }

  addForm.reset();
  commitChanges('Task added');
  addForm.elements.title.focus();
}

function toggleTask(id) {
  const task = findTask(id);
  task.completed = !task.completed;
  commitChanges();
  focusTaskControl(id, 'toggle');
}

function openEditDialog(id) {
  editingId = id;
  fillTaskForm(editForm, findTask(id));
  editDialog.showModal();
}

function saveEdit(event) {
  event.preventDefault();
  const values = readTaskForm(editForm);
  if (!values) return;

  const task = findTask(editingId);
  if (task) {
    Object.assign(task, values);
    commitChanges('Task updated');
  }
  editDialog.close();
}

function deleteTask(id) {
  deletedTask = findTask(id);
  tasks = tasks.filter((task) => task.id !== id);
  commitChanges('Task deleted', true);
  getElement('list-title').focus({ preventScroll: true });
}

function undoDelete() {
  if (!deletedTask) return;
  const { id } = deletedTask;
  tasks.push(deletedTask);
  deletedTask = null;
  newTaskId = id;
  commitChanges('Task restored');
  focusTaskControl(id, 'toggle');
}

/** Redrawing replaces the list, so put keyboard focus back where it was. */
function focusTaskControl(id, action) {
  const element = Array.from(taskList.children).find((item) => item.dataset.id === id);
  const target = element
    ? element.querySelector(`[data-action="${action}"]`)
    : getElement('list-title');
  target.focus({ preventScroll: true });
}

/* 8. Messages ------------------------------------------------------------ */

function showMessage(message, canUndo = false) {
  getElement('toast-message').textContent = message;
  undoButton.hidden = !canUndo;
  toast.classList.add('is-visible');
  startToastTimer();
}

function startToastTimer() {
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideMessage, undoButton.hidden ? MESSAGE_TIME : UNDO_TIME);
}

function hideMessage() {
  toast.classList.remove('is-visible');
}

/* 9. Event listeners ----------------------------------------------------- */

addForm.addEventListener('submit', addTask);
editForm.addEventListener('submit', saveEdit);

// Remove an error as soon as the user starts correcting it.
[addForm, editForm].forEach((form) => {
  form.addEventListener('input', (event) => {
    if (event.target.getAttribute('aria-invalid') === 'true') {
      setFieldError(form, event.target.name, '');
    }
  });
});

// One listener on the list handles every task inside it.
taskList.addEventListener('click', (event) => {
  const control = event.target.closest('[data-action]');
  if (!control) return;

  const { id } = control.closest('.task').dataset;
  if (control.dataset.action === 'toggle') toggleTask(id);
  if (control.dataset.action === 'edit') openEditDialog(id);
  if (control.dataset.action === 'delete') deleteTask(id);
});

getElement('cancel-edit').addEventListener('click', () => editDialog.close());
editDialog.addEventListener('close', () => focusTaskControl(editingId, 'edit'));

filterButtons.forEach((button) => {
  button.addEventListener('click', () => setFilter(button.dataset.filter));
});
searchInput.addEventListener('input', renderTasks);
priorityFilter.addEventListener('change', renderTasks);
resetFiltersButton.addEventListener('click', () => {
  resetFilters();
  searchInput.focus();
});

// The message stays open while the user points at it or focuses Undo.
undoButton.addEventListener('click', undoDelete);
toast.addEventListener('mouseenter', () => clearTimeout(toastTimer));
toast.addEventListener('mouseleave', startToastTimer);
toast.addEventListener('focusin', () => clearTimeout(toastTimer));
toast.addEventListener('focusout', startToastTimer);

// Keep two open tabs in step with each other.
window.addEventListener('storage', (event) => {
  if (event.key === STORAGE_KEY || event.key === null) {
    tasks = loadTasks();
    render();
  }
});

// Update the greeting each minute, and the whole page when the day changes.
setInterval(() => {
  if (shownDate === getDay()) {
    renderHeader();
  } else {
    render();
  }
}, 60000);

tasks = loadTasks();
render();
