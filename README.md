# Anna Klenóczki · portfolio

A plain HTML/CSS site, with no build step. Open `index.html` in a browser to view it.

## Files
- `index.html`: home page (hero, work, services, about, contact)
- `work/case-study.html`: case-study template. Copy it once per project.
- `assets/css/style.css`: all styles. Colors and fonts are at the top (`:root`).
  Fonts: Fraunces (headlines), Geist (text), Geist Mono (small labels).
  Text is always dark green `--ink`. The bright colors are backgrounds only, which keeps everything readable.
- `assets/img/`: logo, favicon, and `projects/` for your project images
- `.claude/skills/`: design skills Claude uses in this repo (frontend-design and UI UX Pro Max)

## Swapping in real content
- **Project previews:** in `index.html`, add `data-img="assets/img/projects/NAME.png"` to a project's `<li class="row">`.
  The preview that follows the cursor will show that image.
- **Your photo:** put it in `assets/img/`, then replace the placeholder `<div class="polaroid__photo">` and `<div class="arch-photo">` contents with
  `<img src="assets/img/anna.jpg" alt="Anna Klenóczki">`.
- **Text in [brackets]** is placeholder copy.

## Single-file version
`standalone/anna-klenoczki-portfolio.html` is the whole site in one file (styles, scripts,
logo and the case-study view built in). Regenerate it after changes with:
`python3 tools/build-single.py`

## Hosting

The live site is **https://annaklenoczki.com**, served by Cloudflare Workers (project `design`).
Cloudflare is connected to this GitHub repo: every push to `main` rebuilds and publishes the site
within a minute or two. `wrangler.jsonc` makes sure only `index.html`, `assets/` and `work/` are published.
The domain is registered at Namecheap, with Cloudflare nameservers.
