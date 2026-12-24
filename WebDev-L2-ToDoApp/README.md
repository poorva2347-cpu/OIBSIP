# TaskFlow

**Make today count.** TaskFlow is a responsive, single-page to-do web app for adding, organising and completing daily tasks. It is built with HTML5, CSS3 and vanilla JavaScript, and saves tasks in the browser.

## Objective

To build a clean, easy-to-use productivity tool that covers the full life of a task (add, edit, complete, filter, search and delete) and keeps its data after the page is closed, without any framework or backend.

## Internship Information

| Item | Details |
| --- | --- |
| Internship | Oasis Infobyte AICTE Internship |
| Track | Web Development & Designing |
| Level | Level 2 |
| Task | Task 3: To-Do Web App |
| Repository | `OIBSIP` |
| Project folder | `WebDev-L2-ToDoApp` |

## Features

- Add tasks with a title, description, due date, priority and category
- Edit any task in a small dialog
- Mark tasks as completed, or back to pending
- Delete a task, with an Undo option
- Filter by All Tasks, Today, Upcoming and Completed
- Search titles and descriptions, and filter by priority
- Live totals and a completion percentage
- Tasks saved with LocalStorage
- Friendly validation messages and empty states
- Responsive layout for mobile, tablet and desktop
- Keyboard support, visible focus and labelled controls

## Technology Stack

- **HTML5** for semantic structure
- **CSS3** (Grid, Flexbox, custom properties, media queries) for the design
- **Vanilla JavaScript** for all behaviour
- **LocalStorage** for saving tasks

The Inter and Plus Jakarta Sans fonts are included in the project, so it works offline. Both use the SIL Open Font License; the licence files are in `assets/fonts/`.

## Folder Structure

```text
WebDev-L2-ToDoApp/
├── index.html           Page structure
├── css/
│   └── style.css        Design and responsive layout
├── js/
│   └── script.js        Task logic and interaction
├── assets/
│   ├── favicon.svg      Logo and browser tab icon
│   └── fonts/           Local font files and licences
├── screenshots/         Images used in this README
└── README.md
```

## How to Run Locally

1. Download or clone the repository.
2. Open the `WebDev-L2-ToDoApp` folder.
3. Double-click `index.html` to open it in Chrome or another modern browser.

No installation is needed.

## Application Functionality

| Action | How it works |
| --- | --- |
| Add | Type a title and press `Enter` or **Add Task**. All other fields are optional. |
| Complete | Tick the checkbox. Untick it to move the task back to pending. |
| Edit | Select the pencil icon, change the details and choose **Save Changes**. `Escape` cancels. |
| Delete | Select the bin icon. **Undo** stays available for 8 seconds. |
| Today | Shows every task due today, including completed ones. |
| Upcoming | Shows pending tasks due after today. |
| Completed | Shows all completed tasks. |

Pending tasks are listed first, ordered by due date and then priority. Pending tasks past their due date are marked **Overdue**.

Tasks are stored only in the browser they were created in. Clearing the browser's site data removes them. Damaged saved data is ignored, so the app still opens.

## Screenshots

### Desktop

![TaskFlow on desktop](screenshots/desktop.png)

### Tablet

![TaskFlow on a tablet](screenshots/tablet.png)

### Mobile

![TaskFlow on mobile](screenshots/mobile.png)

## Author

**Poorva Gurjar**
Web Development & Designing Intern, Oasis Infobyte

## Acknowledgement

This project was completed as part of the Oasis Infobyte AICTE Internship. Thank you to Oasis Infobyte for the opportunity to build and present this work.
