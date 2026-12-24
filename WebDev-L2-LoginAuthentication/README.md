# AUTHLY

A login authentication **demonstration** with registration, login, password recovery and a protected dashboard, built with HTML5, CSS3 and vanilla JavaScript.

> **For learning only.** AUTHLY runs entirely in the browser and is not secure authentication. Please use made-up details, never a real password.

## Objective

To show how the main parts of an authentication flow fit together (validation, credential checking, sessions and protected views) in a clear, responsive interface.

## Internship Information

| Item | Details |
| --- | --- |
| Internship | Oasis Infobyte AICTE Internship |
| Track | Web Development & Designing |
| Level | Level 2 |
| Task | Task 4: Login Authentication |
| Repository | `OIBSIP` |
| Project folder | `WebDev-L2-LoginAuthentication` |

## Features

- **Registration** with checks for name, email format, password length, matching passwords and duplicate emails
- **Login** with a loading state and one general message for incorrect details
- **Dashboard** with account information, session status and logout, available only during a demo session
- **Session restore** after a page refresh, and logout across open tabs
- **Forgot password** demonstration that clearly states no email is sent
- Show and hide buttons on every password field
- Inline error messages that move focus to the first field to fix
- Responsive layout for mobile, tablet and desktop
- Keyboard support, visible focus, labelled fields and reduced-motion support
- Safe handling of missing or damaged LocalStorage data

## Technologies

- **HTML5** for semantic structure
- **CSS3** (Grid, Flexbox, custom properties, media queries) for the design
- **Vanilla JavaScript** for all behaviour
- **Web Crypto API** for the demonstration credential verifier
- **LocalStorage** for the demo accounts and session

The Plus Jakarta Sans font is included, so the project works offline. It uses the SIL Open Font License; the licence file is in `assets/fonts/`.

## Folder Structure

```text
WebDev-L2-LoginAuthentication/
├── index.html           All views on one page
├── css/
│   └── style.css        Design and responsive layout
├── js/
│   └── script.js        Demo authentication and interaction
├── assets/
│   ├── favicon.svg      Logo and browser tab icon
│   └── fonts/           Local font file and licence
├── screenshots/         Images used in this README
└── README.md
```

## Running the Project

1. Download or clone the repository.
2. Open the `WebDev-L2-LoginAuthentication` folder.
3. Double-click `index.html` to open it in a modern browser.
4. Choose **Create an account**, register with made-up details, then log in.

No installation is needed. To start again, clear the browser's site data for the page.

## How the Demo Authentication Works

**Registration**

1. The form is validated and the email is checked against saved demo accounts.
2. A random 16-byte salt is created for the account.
3. The Web Crypto API derives a verifier from the password and salt, using PBKDF2 with SHA-256.
4. The name, email, salt, verifier and creation time are saved in LocalStorage. The password is not saved.

**Login**

1. The verifier is derived again from the submitted password and the saved salt.
2. If it matches the saved verifier, a demo session is saved and the dashboard opens.
3. If not, the same message appears whether the email or the password was wrong.

**Session**

The dashboard checks for a valid session each time it opens. Without one, visiting `index.html#dashboard` leads back to login. Logging out removes the session.

**Forgot password**

This screen only demonstrates the interface. It sends no email, changes no password and does not reveal whether an email is registered.

## Security Limitations

**This project must not be used for real accounts.** Deriving a verifier in the browser avoids saving a plaintext password, but it does not make the system production-safe:

- Anyone with access to the browser can read, edit or delete LocalStorage data.
- A user can change the JavaScript, or write their own session, and open the dashboard.
- Any script running on the page could read the saved data.
- Saved verifiers can be copied and attacked offline.
- There is no login attempt limit, session expiry or email verification.
- The registration form reveals whether an email is already registered in that browser.

Production authentication requires:

- A backend server that checks credentials and protects data
- HTTPS for all traffic
- Server-side password hashing with a dedicated algorithm such as Argon2 or bcrypt
- Secure session handling, such as `HttpOnly`, `Secure` and `SameSite` cookies with expiry
- Password-reset infrastructure with single-use, expiring links sent by email
- Rate limiting and monitoring of login attempts

## Screenshots

### Login (desktop)

![AUTHLY login on desktop](screenshots/desktop-login.png)

### Registration (desktop)

![AUTHLY registration on desktop](screenshots/desktop-register.png)

### Dashboard (desktop)

![AUTHLY dashboard on desktop](screenshots/desktop-dashboard.png)

### Login (mobile)

![AUTHLY login on mobile](screenshots/mobile-login.png)

### Dashboard (mobile)

![AUTHLY dashboard on mobile](screenshots/mobile-dashboard.png)

## Author

**[Your Name]**
Web Development & Designing Intern, Oasis Infobyte

## Acknowledgement

This project was completed as part of the Oasis Infobyte AICTE Internship. Thank you to Oasis Infobyte for the opportunity to build and present this work.
