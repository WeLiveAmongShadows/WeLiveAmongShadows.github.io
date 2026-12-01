/* Builds the two binary assets that can't be hand-written:
 *   assets/samuel-ortiz-cv.pdf  (from cv.html)
 *   assets/og.png               (1200x630 social card, from assets/og.html)
 *
 * Run from the portfolio root:
 *   NODE_PATH=/Users/aa/Documents/career-ops/node_modules node scripts/build-assets.cjs
 */
const path = require('path');
const fs = require('fs');
const { chromium } = require(path.join(
  process.env.PLAYWRIGHT_HOME || '/Users/aa/Documents/career-ops/node_modules',
  'playwright'
));

const root = path.resolve(__dirname, '..');
const out = (p) => path.join(root, p);

(async () => {
  const browser = await chromium.launch();

  // ---- CV PDF ----
  const cv = await browser.newPage();
  await cv.goto('file://' + out('cv.html'), { waitUntil: 'networkidle' });
  await cv.evaluate(() => document.fonts.ready);
  await cv.emulateMedia({ media: 'print' });
  const pdfPath = out('assets/samuel-ortiz-cv.pdf');
  await cv.pdf({
    path: pdfPath,
    format: 'A4',
    printBackground: true,
    preferCSSPageSize: true
  });

  // ---- OG card ----
  const og = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 2 });
  await og.goto('file://' + out('assets/og.html'), { waitUntil: 'networkidle' });
  await og.evaluate(() => document.fonts.ready);
  await og.waitForTimeout(400);
  await og.screenshot({ path: out('assets/og.png'), type: 'png' });

  await browser.close();

  const pdfBytes = fs.statSync(pdfPath).size;
  const pages = (fs.readFileSync(pdfPath, 'latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  console.log(JSON.stringify({
    pdf: { path: pdfPath, bytes: pdfBytes, pages },
    og: { path: out('assets/og.png'), bytes: fs.statSync(out('assets/og.png')).size }
  }, null, 2));
})().catch((e) => { console.error(e); process.exit(1); });
