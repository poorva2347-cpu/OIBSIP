# Calculator

A responsive calculator web application built with HTML5, CSS3 and vanilla JavaScript. It evaluates full expressions with standard operator precedence, works with a mouse, touch or keyboard, and handles invalid input and division by zero without breaking.

## Internship Details

| Item | Details |
| --- | --- |
| Internship | Oasis Infobyte AICTE Internship |
| Track | Web Development & Designing |
| Level | Level 2 |
| Task | Task 1: Calculator |
| Repository | `OIBSIP` |
| Project folder | `WebDev-L2-Calculator` |

## Objective

To build a functional calculator with a clear, responsive interface, using hand-written calculation logic instead of JavaScript's `eval()` or `Function()`.

## Technologies Used

- **HTML5** for semantic structure
- **CSS3** (Grid, Flexbox, custom properties, media queries) for layout and styling
- **Vanilla JavaScript** for calculation logic and interaction

No frameworks, libraries, build tools or internet connection are required.

## Features

**Calculation**

- Addition, subtraction, multiplication and division
- Standard operator precedence: `5 + 3 × 2 = 11`
- Chained operations, and calculations that continue from the last result
- Decimal and negative numbers, such as `5 × −3`
- Correct handling of common decimal rounding cases, such as `0.1 + 0.2 = 0.3`

**Input and errors**

- Clear (C) and backspace buttons
- Only one decimal point per number, and no repeated operators
- A friendly message for division by zero, with recovery using C
- Backspace after a result returns to the expression so it can be corrected

**Interface**

- Separate lines for the full expression and the current number or result
- Thousands separators, and text that shrinks to fit long numbers
- Highlight on the operator waiting for its next number
- Layouts for desktop, tablet, and mobile in portrait and landscape
- Labelled buttons, visible keyboard focus and screen reader announcements

## Project Structure

```text
WebDev-L2-Calculator/
├── index.html          Page structure
├── css/
│   └── style.css       Styles and responsive layout
├── js/
│   └── script.js       Calculation logic and interaction
├── assets/
│   └── favicon.svg     Browser tab icon
├── screenshots/        Images used in this README
└── README.md
```

## How to Run Locally

1. Download or clone the repository.
2. Open the `WebDev-L2-Calculator` folder.
3. Double-click `index.html` to open it in a modern browser.

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `0` to `9` | Enter a digit |
| `.` or `,` | Decimal point |
| `+` `-` `*` `/` | Operators |
| `Enter` or `=` | Calculate |
| `Backspace` | Delete the last character |
| `Escape` | Clear |
| `Tab` then `Space` | Move to a button and press it |

To enter a negative number, press `-` at the start of a calculation or straight after `×` or `÷`.

## How the Calculation Works

1. Button and key presses build a list of tokens (numbers and operators).
2. A small recursive parser reads the list. It resolves `×` and `÷` first, then `+` and `−`, from left to right.
3. Division checks for a zero divisor and raises an error, which the display shows as a message.

Typed numbers are limited to 15 digits, the range JavaScript numbers can represent reliably. Very large or very small results use scientific notation, for example `1e30`.

## Screenshots

### Desktop

![Calculator on desktop](screenshots/desktop.png)

### Tablet

![Calculator on a tablet](screenshots/tablet.png)

### Mobile

![Calculator on mobile](screenshots/mobile.png)

### Division by zero

![Division by zero message](screenshots/error.png)

## Author

**[Poorva Gurjar]**
Web Development & Designing Intern, Oasis Infobyte

## Acknowledgement

This project was completed as part of the Oasis Infobyte AICTE Internship. Thank you to Oasis Infobyte for the opportunity to build and present this work.
