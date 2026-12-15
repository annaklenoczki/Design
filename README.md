# Anna Klenóczki · portfolio

A plain HTML/CSS site, with no build step. Open `index.html` in a browser to view it.

## Files
- `index.html`: home page (hero, work, services, about, contact)
- `work/case-study.html`: case-study template. Copy it once per project.
- `assets/css/style.css`: all styles. Brand colors and fonts are at the top (`:root`).
- `assets/img/`: logo, favicon, and `projects/` for your project images
- `.claude/skills/`: design skills Claude uses in this repo (frontend-design and UI UX Pro Max)

## Swapping in real content
- **Project thumbnails:** in `index.html`, replace a card's `<svg class="mock">…</svg>` with
  `<img class="shot" src="assets/img/projects/NAME.png" alt="What the screens show">`.
- **Your photo:** put it in `assets/img/`, then replace the `photo-placeholder` div with
  `<img src="assets/img/anna.jpg" alt="Anna Klenóczki">`.
- **Text in [brackets]** is placeholder copy.
