/**
 * AUTHLY: login authentication demonstration
 *
 * IMPORTANT: this is a learning project, not secure authentication. Everything
 * here runs in the browser, so anyone with access to the browser can read or
 * change the stored data. Deriving a verifier with Web Crypto avoids saving a
 * plaintext password, but it does NOT make this safe for real accounts.
 * Real products must authenticate on a server (see README.md).
 *
 * Sections: 1. Settings       2. Storage        3. Credential verifier
 *           4. Session        5. Views          6. Validation
 *           7. Form feedback  8. Form actions   9. Event listeners
 */
'use strict';

/* 1. Settings ------------------------------------------------------------ */

const ACCOUNTS_KEY = 'authly.accounts';
const SESSION_KEY = 'authly.session';
const MIN_PASSWORD_LENGTH = 8;
const DERIVE_ITERATIONS = 300000;
const VIEWS = ['login', 'register', 'forgot', 'dashboard'];

const getElement = (id) => document.getElementById(id);

const loginForm = getElement('login-form');
const registerForm = getElement('register-form');
const forgotForm = getElement('forgot-form');

/* 2. Storage ------------------------------------------------------------- */

/** Reads a saved value. Returns null if it is missing or damaged. */
function readStorage(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch (error) {
    return null;
  }
}

/** Saves a value. Returns false if the browser blocks storage or it is full. */
function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    return false;
  }
}

function removeStorage(key) {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    // Nothing was saved, so there is nothing to remove.
  }
}

function isValidAccount(account) {
  const textFields = ['id', 'name', 'email', 'salt', 'verifier'];
  return (
    Boolean(account) &&
    textFields.every((field) => typeof account[field] === 'string' && account[field] !== '') &&
    /^[0-9a-f]{32}$/.test(account.salt) &&
    Number.isFinite(account.createdAt)
  );
}

/** Returns the saved accounts, leaving out any damaged entries. */
function loadAccounts() {
  const saved = readStorage(ACCOUNTS_KEY);
  return Array.isArray(saved) ? saved.filter(isValidAccount) : [];
}

function findAccountByEmail(email) {
  return loadAccounts().find((account) => account.email === email);
}

/* 3. Credential verifier (demonstration only) ---------------------------- */

function bytesToHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex) {
  return Uint8Array.from(hex.match(/../g), (pair) => parseInt(pair, 16));
}

/** Creates a new random salt, so equal passwords get different verifiers. */
function createSalt() {
  return bytesToHex(crypto.getRandomValues(new Uint8Array(16)));
}

/** Derives a verifier from a password and salt using PBKDF2 and SHA-256. */
async function deriveVerifier(password, salt) {
  const passwordKey = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: hexToBytes(salt), iterations: DERIVE_ITERATIONS },
    passwordKey,
    256
  );
  return bytesToHex(new Uint8Array(bits));
}

/** Returns the matching account, or null when the details are wrong. */
async function checkCredentials(email, password) {
  const account = findAccountByEmail(email);
  // The same work runs for an unknown email, so timing gives no hint either.
  const verifier = await deriveVerifier(password, account ? account.salt : createSalt());
  return account && account.verifier === verifier ? account : null;
}

/* 4. Session ------------------------------------------------------------- */

function startSession(account) {
  return writeStorage(SESSION_KEY, { accountId: account.id, startedAt: Date.now() });
}

function endSession() {
  removeStorage(SESSION_KEY);
}

/** Returns { account, startedAt } for a valid session, otherwise null. */
function getSession() {
  const session = readStorage(SESSION_KEY);
  if (!session || !Number.isFinite(session.startedAt)) {
    return null;
  }
  const account = loadAccounts().find((item) => item.id === session.accountId);
  return account ? { account: account, startedAt: session.startedAt } : null;
}

/* 5. Views --------------------------------------------------------------- */

/** The view named in the address, for example index.html#register. */
function getRequestedView() {
  const name = location.hash.slice(1);
  return VIEWS.includes(name) ? name : 'login';
}

/** Opens a view without adding the current one to the Back history. */
function goTo(view) {
  if (location.hash === '#' + view) {
    showCurrentView();
  } else {
    location.replace('#' + view); // triggers the hashchange listener
  }
}

/** Shows the requested view, after checking whether the session allows it. */
function showCurrentView(moveFocus = true) {
  const session = getSession();
  const requested = getRequestedView();

  if (requested === 'dashboard' && !session) {
    goTo('login');
    return;
  }
  if (requested !== 'dashboard' && session) {
    goTo('dashboard');
    return;
  }

  clearForms();
  if (session) {
    renderDashboard(session);
  } else {
    clearDashboard();
  }

  getElement('auth').hidden = requested === 'dashboard';
  VIEWS.forEach((name) => {
    getElement('view-' + name).hidden = name !== requested;
  });

  document.title = getElement('view-' + requested).dataset.title + ' | AUTHLY';
  if (moveFocus) {
    window.scrollTo(0, 0);
    getElement(requested + '-title').focus({ preventScroll: true });
  }
}

function formatDateTime(timestamp) {
  return new Date(timestamp).toLocaleString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
  });
}

/** "Asha Rao Patel" becomes "AP". */
function getInitials(name) {
  const words = name.split(/\s+/);
  const letters = words.length > 1 ? [words[0], words[words.length - 1]] : [words[0]];
  return letters.map((word) => Array.from(word)[0]).join('').toUpperCase();
}

function renderDashboard({ account, startedAt }) {
  fillDashboard({
    'dashboard-initials': getInitials(account.name),
    'dashboard-name': account.name,
    'dashboard-email': account.email,
    'account-name': account.name,
    'account-email': account.email,
    'account-created': formatDateTime(account.createdAt),
    'session-started': formatDateTime(startedAt)
  });
}

/** Removes personal details from the page once nobody is logged in. */
function clearDashboard() {
  fillDashboard({
    'dashboard-initials': '', 'dashboard-name': '', 'dashboard-email': '',
    'account-name': '', 'account-email': '', 'account-created': '', 'session-started': ''
  });
}

/** textContent keeps anything a user typed as plain text, never as HTML. */
function fillDashboard(values) {
  Object.entries(values).forEach(([id, text]) => {
    getElement(id).textContent = text;
  });
}

/* 6. Validation ---------------------------------------------------------- */

const normaliseEmail = (email) => email.trim().toLowerCase();

/** Each validator returns an error message, or '' when the value is fine. */
function validateName(name) {
  return name.trim() === '' ? 'Please enter your full name.' : '';
}

function validateEmail(email) {
  if (email.trim() === '') return 'Please enter your email address.';
  const looksValid = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(email.trim());
  return looksValid ? '' : 'Enter a valid email, such as you@example.com.';
}

function validateNewPassword(password) {
  if (password.trim() === '') return 'Please create a password.';
  return password.length < MIN_PASSWORD_LENGTH
    ? `Your password needs at least ${MIN_PASSWORD_LENGTH} characters.`
    : '';
}

function validateConfirmation(confirmation, password) {
  if (confirmation === '') return 'Please enter your password again.';
  return confirmation === password ? '' : "The passwords don't match.";
}

/* 7. Form feedback ------------------------------------------------------- */

function setFieldError(input, message) {
  const errorElement = getElement(input.id + '-error');
  errorElement.textContent = message;
  errorElement.hidden = message === '';
  input.setAttribute('aria-invalid', String(message !== ''));
}

/** Shows every error at once and moves to the first field that needs fixing. */
function showFieldErrors(form, errors) {
  const names = Object.keys(errors);
  names.forEach((name) => setFieldError(form.elements[name], errors[name]));

  const firstInvalid = names.find((name) => errors[name] !== '');
  if (firstInvalid) {
    form.elements[firstInvalid].focus();
  }
  return Boolean(firstInvalid);
}

/** type is 'success', 'error' or 'info'. An empty text hides the message. */
function showMessage(view, text, type = 'info') {
  const element = getElement(view + '-message');
  element.className = 'message message--' + type;
  element.textContent = text;
  element.hidden = text === '';
}

function setPasswordVisible(button, isVisible) {
  const input = getElement(button.getAttribute('aria-controls'));
  const action = isVisible ? 'Hide' : 'Show';
  input.type = isVisible ? 'text' : 'password';
  button.textContent = action;
  button.setAttribute('aria-label', button.getAttribute('aria-label').replace(/^\w+/, action));
}

/** Empties every form, so passwords never stay behind in a hidden view. */
function clearForms() {
  [loginForm, registerForm, forgotForm].forEach((form) => {
    form.reset();
    form.querySelectorAll('input').forEach((input) => setFieldError(input, ''));
    form.querySelectorAll('.password__toggle').forEach((button) => {
      setPasswordVisible(button, false);
    });
  });
  ['login', 'register', 'forgot'].forEach((view) => showMessage(view, ''));
}

const isLoading = (form) => form.getAttribute('aria-busy') === 'true';

function setLoading(form, loading) {
  const button = form.querySelector('[type="submit"]');
  const label = button.querySelector('span');
  if (!button.dataset.label) {
    button.dataset.label = label.textContent;
  }
  label.textContent = loading ? button.dataset.loading : button.dataset.label;
  button.setAttribute('aria-busy', String(loading));
  form.setAttribute('aria-busy', String(loading));
}

/** Runs a form action with a loading state and ignores repeated clicks. */
async function runWithLoading(form, view, action) {
  setLoading(form, true);
  try {
    await action();
  } catch (error) {
    showMessage(view, 'Something went wrong in this browser. Please try again.', 'error');
  } finally {
    setLoading(form, false);
  }
}

/* 8. Form actions -------------------------------------------------------- */

function handleRegister(event) {
  event.preventDefault();
  if (isLoading(registerForm)) return;
  showMessage('register', '');

  const fields = registerForm.elements;
  const email = normaliseEmail(fields.email.value);
  const password = fields.password.value;

  const hasErrors = showFieldErrors(registerForm, {
    name: validateName(fields.name.value),
    email: validateEmail(email) ||
      (findAccountByEmail(email) ? 'This email is already registered. Try logging in.' : ''),
    password: validateNewPassword(password),
    confirm: validateConfirmation(fields.confirm.value, password)
  });
  if (hasErrors) return;

  const name = fields.name.value.trim().replace(/\s+/g, ' ');

  runWithLoading(registerForm, 'register', async () => {
    const salt = createSalt();
    const verifier = await deriveVerifier(password, salt);
    const account = { id: createSalt(), name, email, salt, verifier, createdAt: Date.now() };

    // The password itself is never part of what gets saved.
    if (!writeStorage(ACCOUNTS_KEY, [...loadAccounts(), account])) {
      showMessage('register', "Your browser couldn't save the account. Check that storage is allowed.", 'error');
      return;
    }
    openLoginWithMessage('Account created. Log in with your new details.', 'success', email);
  });
}

function handleLogin(event) {
  event.preventDefault();
  if (isLoading(loginForm)) return;
  showMessage('login', '');

  const fields = loginForm.elements;
  const email = normaliseEmail(fields.email.value);
  const password = fields.password.value;

  const hasErrors = showFieldErrors(loginForm, {
    email: validateEmail(email),
    password: password === '' ? 'Please enter your password.' : ''
  });
  if (hasErrors) return;

  runWithLoading(loginForm, 'login', async () => {
    const account = await checkCredentials(email, password);
    if (!account) {
      // One message for both cases, so it never reveals which emails exist.
      showMessage('login', "That email and password don't match. Please try again.", 'error');
      fields.password.value = '';
      fields.password.focus();
      return;
    }
    if (!startSession(account)) {
      showMessage('login', "Your browser couldn't save the session. Check that storage is allowed.", 'error');
      return;
    }
    goTo('dashboard');
  });
}

function handleForgotPassword(event) {
  event.preventDefault();
  showMessage('forgot', '');

  const emailInput = forgotForm.elements.email;
  if (showFieldErrors(forgotForm, { email: validateEmail(emailInput.value) })) return;

  // The answer is the same whether or not the email is registered.
  showMessage(
    'forgot',
    'Demo complete. No email was sent and no password was changed. In a real product, ' +
      `a server would email a one-time reset link if ${normaliseEmail(emailInput.value)} had an account.`
  );
}

function handleLogout() {
  endSession();
  openLoginWithMessage('You have logged out.', 'info');
}

/** Opens the login view first, because opening a view clears old messages. */
function openLoginWithMessage(text, type, email = '') {
  history.replaceState(null, '', '#login');
  showCurrentView();
  showMessage('login', text, type);
  if (email) {
    loginForm.elements.email.value = email;
    loginForm.elements.password.focus();
  }
}

/* 9. Event listeners ----------------------------------------------------- */

registerForm.addEventListener('submit', handleRegister);
loginForm.addEventListener('submit', handleLogin);
forgotForm.addEventListener('submit', handleForgotPassword);
getElement('logout').addEventListener('click', handleLogout);

document.querySelectorAll('.password__toggle').forEach((button) => {
  button.addEventListener('click', () => {
    setPasswordVisible(button, button.textContent === 'Show');
  });
});

// Remove an error as soon as the user starts correcting it.
document.querySelectorAll('.form input').forEach((input) => {
  input.addEventListener('input', () => setFieldError(input, ''));
});

// Links such as #register, and the Back button, change the view.
window.addEventListener('hashchange', () => showCurrentView());

// Logging in or out in another tab updates this one too.
window.addEventListener('storage', () => {
  const isDashboardOpen = !getElement('view-dashboard').hidden;
  if (isDashboardOpen !== Boolean(getSession())) {
    goTo(isDashboardOpen ? 'login' : 'dashboard');
  }
});

showCurrentView(false);
