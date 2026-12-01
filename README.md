# weliveamongshadows.github.io

Portfolio site for **Samuel Ortiz — Data Engineer**. Static HTML/CSS/JS, no build step, served by
GitHub Pages.

```
index.html               portfolio page
cv.html                  print-layout CV (source of assets/samuel-ortiz-cv.pdf)
404.html                 not-found page
assets/styles.css        design tokens + layout
assets/main.js           theme toggle, nav highlighting, footer year
assets/photo.jpg         portrait (drop the file in; monogram is the fallback)
assets/og.png            social preview card (1200×630)
assets/og.html           source for the card
assets/samuel-ortiz-cv.pdf
scripts/build-assets.cjs  regenerates the PDF and the social card
robots.txt · sitemap.xml
.nojekyll                tells GitHub Pages to skip Jekyll processing
```

## Editing content

All copy lives in `index.html` — the file is ordered the same way as the page. Facts are kept in sync
with `../career-ops/cv.md` and `../career-ops/config/profile.yml`; change those first, then mirror the
wording here.

## Rebuild the PDF + social card

Needs Playwright with Chromium (borrowed from the career-ops install):

```bash
NODE_PATH=/Users/aa/Documents/career-ops/node_modules node scripts/build-assets.cjs
```

The script prints the page count — the CV must stay at **1 page**. If it spills to two, trim the
summary or an education row, not the font sizes.

## Deploy

```bash
git add -A && git commit -m "content: …" && git push
```

GitHub Pages rebuilds within ~60 seconds.

## Custom domain (later)

1. Buy the domain (Porkbun — accepts Apple Pay in Safari).
2. DNS at the registrar:
   - `A` records for apex → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` for `www` → `weliveamongshadows.github.io`
3. Replace `CNAME.example` with `CNAME` containing only the apex domain (e.g. `samuelortiz.com`).
4. Settings → Pages → Custom domain → tick **Enforce HTTPS**.

## Notes

- `.section-note`, `.work-*` and `.timeline` copy is written to read on a phone first; check at 390px
  before committing.
- No analytics. Add Plausible/GoatCounter if numbers are ever wanted.
- The CV deliberately has no photo and no columns that reorder text, so ATS parsers read it linearly.
