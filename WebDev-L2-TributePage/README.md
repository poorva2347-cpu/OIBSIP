# Rohit Sharma — The Art of Perfect Timing

**A Cricketing Legacy.** An editorial tribute page to Rohit Sharma, designed like a premium cricket publication.

| | |
|---|---|
| Internship | Oasis Infobyte AICTE Internship |
| Track | Web Development & Designing |
| Level | 2 |
| Task | Tribute Page |
| Folder | `WebDev-L2-TributePage` |

## Run it

Open `index.html` in any modern browser. There is nothing to install or build, and it works offline.

## What is on the page

1. **Hero** – the title sits behind Rohit, like a magazine masthead
2. **Story** – Borivali, the early India years, and the move to opener
3. **Records** – 264 drawn as one mark for every run, plus 3, 5 and 2
4. **World Cups** – the five centuries of 2019, and 2015 and 2023
5. **Leadership** – T20 World Cup 2024 and Champions Trophy 2025
6. **IPL** – five trophies, each labelled with its year
7. **Timeline** – seven milestones from 2007 to 2025
8. **Gallery** – an asymmetric exhibition and an index of all twelve photographs
9. **Influence** – what he changed, and where he is now

## Features

- Timeline filters for batting, leadership and honours, and a year axis that jumps to each date
- Full-screen photograph viewer: previous/next buttons, arrow keys, swipe, Escape to close
- Responsive menu, active section in the navigation, smooth scrolling, back-to-top button
- Scroll reveals that switch off when the visitor prefers reduced motion
- Skip link, visible keyboard focus, alt text on every photograph
- Content stays readable if JavaScript is unavailable

## Built with

HTML5, CSS3 and vanilla JavaScript. No frameworks or libraries. Playfair Display and DM Sans (SIL Open Font License) are stored in `assets/fonts/`.

## Structure

```
WebDev-L2-TributePage/
├── index.html
├── css/style.css
├── js/script.js
├── assets/
│   ├── fonts/
│   └── images/          original photographs
│       └── small/       lighter copies for phones and thumbnails
├── screenshots/
└── README.md
```

`t20-world-cup-2024-cutout.webp` is the hero photograph with its background made transparent, so the title can pass behind him. His appearance is not altered.

## Testing

Run in Chromium (Playwright) at 360, 390, 768, 1024, 1440 and 1920 px: navigation links and active state, mobile menu, timeline filters, year axis, viewer buttons and keyboard control, image loading, horizontal overflow, text inside the viewport, button size, and console errors. Reduced motion and JavaScript-off were each checked once. Swipe, Safari, Firefox and physical devices were not tested.

## Sources and credits

Facts were checked in December 2026 against reporting and records from ICC, ESPNcricinfo, IPLT20, Mumbai Indians, Sky Sports and Wikipedia.

Photographs belong to their respective owners and are used for a non-commercial student project. This page is not affiliated with Rohit Sharma, the BCCI, the ICC or the IPL.
