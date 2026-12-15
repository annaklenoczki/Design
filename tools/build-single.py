import re, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
idx = (R/'index.html').read_text()
cs = (R/'work/case-study.html').read_text()
css = (R/'assets/css/style.css').read_text() + '\n' + (R/'assets/css/case-study.css').read_text()
js = (R/'assets/js/main.js').read_text()

LOGO_SYMBOL = '''<symbol id="anna-logo" viewBox="0 0 103 122">
      <g id="anna-row" fill="none" stroke="currentColor" stroke-width="12">
        <path d="M6 56V24a18 18 0 0 1 36 0v32"/>
        <path d="M61 56V24a18 18 0 0 1 36 0v32"/>
        <path d="M0 39.5h48" stroke-width="10"/>
      </g>
      <use href="#anna-row" transform="rotate(180 51.5 61)"/>
    </symbol>'''
FAVICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 197 197'%3E%3Crect width='197' height='197' rx='20' fill='%23354A37'/%3E%3Cg transform='translate(47 37.5)' fill='none' stroke='%23E9BAC6' stroke-width='12'%3E%3Cpath d='M6 56V24a18 18 0 0 1 36 0v32M61 56V24a18 18 0 0 1 36 0v32'/%3E%3Cpath d='M0 39.5h48' stroke-width='10'/%3E%3Cg transform='rotate(180 51.5 61)'%3E%3Cpath d='M6 56V24a18 18 0 0 1 36 0v32M61 56V24a18 18 0 0 1 36 0v32'/%3E%3Cpath d='M0 39.5h48' stroke-width='10'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E"

def logo(m):
    src, w, h = m.group(1), m.group(2), m.group(3)
    color = '#E9BAC6' if 'blush' in src else '#354A37'
    return f'<svg class="logo" width="{w}" height="{h}" viewBox="0 0 103 122" style="color:{color}" aria-hidden="true"><use href="#anna-logo"/></svg>'
idx = re.sub(r'<img src="assets/img/(logo-mark(?:-blush)?\.svg)" alt="" width="(\d+)" height="(\d+)"(?: class="[^"]*")?>', logo, idx)

# Head: inline CSS and favicon, drop external files
idx = idx.replace('<link rel="icon" href="assets/img/favicon.svg" type="image/svg+xml">', f'<link rel="icon" href="{FAVICON}" type="image/svg+xml">')
idx = re.sub(r'\?v=\d+"', '"', idx)
idx = idx.replace('<link rel="stylesheet" href="assets/css/style.css">', '<style>\n' + css + '\n</style>')
idx = idx.replace('  <script src="assets/js/main.js" defer></script>\n', '')

# Case study becomes an in-page view at #case-study
main = re.search(r'<main id="main">(.*?)</main>', cs, re.S).group(1)
main = main.replace('href="../index.html#work"', 'href="#work"').replace('href="case-study.html"', 'href="#case-study"')
main = main.replace('<header class="cs-hero">', '<header class="cs-hero">', 1)
view = ('\n    <!-- ============ CASE STUDY (opens at #case-study) ============ -->\n'
        '    <section class="cs-view" id="case-study" aria-label="Case study" style="--tone: var(--pink);">'
        + main + '    </section>\n')
idx = idx.replace('href="work/case-study.html"', 'href="#case-study"')
idx = idx.replace('  </main>', view + '  </main>', 1)

# One shared SVG sprite: add the logo symbol
idx = idx.replace('<svg width="0" height="0" style="position:absolute" aria-hidden="true">',
                  '<svg width="0" height="0" style="position:absolute" aria-hidden="true">\n    ' + LOGO_SYMBOL, 1)

# Extra CSS for single-file mode
extra = '''
/* ---------- Single-file additions ---------- */
.cs-view { position: fixed; inset: 0; z-index: 150; overflow-y: auto; background: var(--cream); }
.cs-view:not(:target) { display: none; }
.cs-view .cs-hero { padding-top: clamp(3rem, 8vw, 5rem); }
'''
idx = idx.replace('\n</style>', extra + '\n</style>', 1)

# Inline JS at end of body
idx = idx.replace('</body>', '  <script>\n' + js + '\n  </script>\n</body>')
idx = idx.replace('<meta name="claude:search"', '<meta name="claude:search"')  # keep
# Embed the logo tile as a data URI
import urllib.parse
tile = (R/'assets/img/logo-tile.svg').read_text()
idx = idx.replace('src="assets/img/logo-tile.svg"', 'src="data:image/svg+xml,' + urllib.parse.quote(tile) + '"')

# Embed real photos so the single file works on its own
import base64
for img in sorted((R/'assets/img').rglob('*.jpg')):
    uri = 'data:image/jpeg;base64,' + base64.b64encode(img.read_bytes()).decode()
    rel = img.relative_to(R/'assets/img').as_posix()
    for attr in ('src', 'data-img', 'poster'):
        for pre in ('assets/img/', '../assets/img/'):
            idx = idx.replace(f'{attr}="{pre}{rel}"', f'{attr}="{uri}"')
for vid in sorted((R/'assets/img').rglob('*.mp4')):
    uri = 'data:video/mp4;base64,' + base64.b64encode(vid.read_bytes()).decode()
    rel = vid.relative_to(R/'assets/img').as_posix()
    for pre in ('assets/img/', '../assets/img/'):
        idx = idx.replace(f'src="{pre}{rel}"', f'src="{uri}"')
out = R/'standalone/anna-klenoczki-portfolio.html'
out.write_text(idx)
print(out, len(idx)//1024, 'KB')
print('external refs:', re.findall(r'(?:src|href)="(?!#|https://|mailto:|data:)[^"]+"', idx))
