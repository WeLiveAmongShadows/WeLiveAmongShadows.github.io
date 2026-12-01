# weliveamongshadows.github.io

Portfolio site for **Samuel Ortiz — Data Engineer**. Static HTML/CSS/JS, no build step, served by
GitHub Pages.

Design language: dark hero card + mono type + mint accent, after the reference
`sinantokmak.framer.website` — profile card, at-a-glance stats, about, skills, work, contact.

```
index.html               portfolio page (single page, anchored sections)
cv.html                  print-layout CV → assets/samuel-ortiz-cv.pdf
404.html                 not-found page, same shell
assets/styles.css        tokens + layout (single theme, mint accent)
assets/main.js           nav highlighting, contact form → mailto, footer year
assets/photo.jpg         portrait (drop the file in; monogram is the fallback)
assets/og.png            social preview card (1200×630), source in assets/og.html
assets/samuel-ortiz-cv.pdf
scripts/build-assets.cjs regenerates the PDF and the social card
scripts/verify.cjs       headless checks: overflow, nav, form, console errors
robots.txt · sitemap.xml
.nojekyll                tells GitHub Pages to skip Jekyll processing
```

## Sections

`#top` hero · `#about` · `#skills` · `#work` · `#experience` · `#contact`

Nav hides *Experience* below 720px and *Skills* below 480px so the bar never wraps — both sections stay
on the page and in the document flow.

## Editing content

All copy lives in `index.html`, ordered like the page. Facts mirror `../career-ops/cv.md` and
`../career-ops/config/profile.yml`; change those first, then the wording here.

Two content rules:

- **No invented metrics.** The three hero stats are literal counts (5 years, 5 companies, 4 industries),
  not achievements. Don't add percentages or "increased X by Y%" without a real number behind it.
- **Case studies describe problem → built**, because the source repos are private. That's the honest
  version; keep it that way unless public repos exist to link.

## Rebuild the PDF + social card

Needs Playwright with Chromium (borrowed from the career-ops install):

```bash
NODE_PATH=/Users/aa/Documents/career-ops/node_modules node scripts/build-assets.cjs
```

The script prints the page count — the CV must stay at **1 page**. If it spills, trim an education row
or a sentence from the summary; don't shrink below 8.5pt.

## Verify before pushing

```bash
python3 -m http.server 8899 &            # serve the folder
NODE_PATH=/Users/aa/Documents/career-ops/node_modules node scripts/verify.cjs
```

Expect `"problems": []`. It checks horizontal overflow at 1440/1024/768/390, nav highlighting per
section, that the form rejects a malformed email, and collects console errors. Screenshots land in
`/tmp/pf-*.png`.

## Deploy

```bash
git add -A && git commit -m "content: …" && git push
```

GitHub Pages rebuilds within ~60 seconds.

## Custom domain (later)

1. Buy the domain (Porkbun — Apple Pay works, but only when checking out in **Safari** on macOS/iOS).
2. DNS at the registrar:
   - `A` records for the apex → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` for `www` → `weliveamongshadows.github.io`
3. Copy `CNAME.example` to `CNAME` and put only the apex domain in it.
4. Settings → Pages → Custom domain → tick **Enforce HTTPS**.

## Notes

- No analytics, no tracking, no cookies — the site is three static files plus assets.
- The contact form has no backend: it validates, then opens the visitor's mail app with the message
  pre-filled. If a real form endpoint is ever wanted, Formspree is the smallest step up.
- The CV deliberately has no photo and no multi-column skills block, so ATS parsers read it linearly.
