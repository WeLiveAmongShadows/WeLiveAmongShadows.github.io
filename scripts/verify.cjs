/* Headless verification for the portfolio: layout overflow, nav highlighting,
 * form validation, console errors, plus screenshots for review.
 *
 *   NODE_PATH=/Users/aa/Documents/career-ops/node_modules node scripts/verify.cjs
 */
const path = require('path');
const { chromium } = require(path.join(
  process.env.PLAYWRIGHT_HOME || '/Users/aa/Documents/career-ops/node_modules',
  'playwright'
));

const BASE = process.env.BASE_URL || 'http://127.0.0.1:8899/';
const shots = '/tmp';

(async () => {
  const browser = await chromium.launch();
  const problems = [];
  const results = {};

  for (const [name, viewport] of Object.entries({
    desktop: { width: 1440, height: 900 },
    laptop: { width: 1024, height: 800 },
    tablet: { width: 768, height: 1024 },
    mobile: { width: 390, height: 844 }
  })) {
    const page = await browser.newPage({ viewport, deviceScaleFactor: 1 });
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));

    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);

    const metrics = await page.evaluate(() => {
      const d = document.documentElement;
      const over = [];
      document.querySelectorAll('main *, header *, footer *').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && (r.right > d.clientWidth + 1 || r.left < -1)) {
          over.push(el.tagName + '.' + String(el.className).slice(0, 24));
        }
      });
      const small = [];
      document.querySelectorAll('a, button, input, textarea').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.height > 0 && r.height < 40 && !el.closest('p, li, dd')) {
          small.push((el.textContent || el.id || el.tagName).trim().slice(0, 24) + ':' + Math.round(r.height));
        }
      });
      return {
        scrollW: d.scrollWidth,
        clientW: d.clientWidth,
        docH: document.body.scrollHeight,
        overflow: over,
        tinyTargets: small
      };
    });

    if (metrics.scrollW > metrics.clientW + 1) problems.push(`${name}: horizontal overflow ${metrics.scrollW} > ${metrics.clientW}`);
    if (metrics.overflow.length) problems.push(`${name}: overflowing elements ${metrics.overflow.slice(0, 5).join(', ')}`);
    if (errors.length) problems.push(`${name}: console errors ${errors.join(' | ')}`);

    results[name] = metrics;

    if (name === 'desktop' || name === 'mobile') {
      await page.screenshot({ path: `${shots}/pf-${name}.png`, fullPage: false });
    }
    if (name === 'desktop') {
      await page.screenshot({ path: `${shots}/pf-full.png`, fullPage: true });
    }
    await page.close();
  }

  /* Nav highlighting + form behaviour on desktop */
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });

  const nav = {};
  for (const id of ['about', 'skills', 'work', 'experience', 'contact']) {
    await page.evaluate((sel) => window.scrollTo(0, document.getElementById(sel).offsetTop + 250), id);
    await page.waitForTimeout(250);
    nav[id] = await page.evaluate(() => {
      const a = document.querySelector('.nav a.is-active');
      return a ? a.textContent.trim() : null;
    });
  }
  for (const [section, active] of Object.entries(nav)) {
    if (!active) problems.push(`nav: no active link while scrolled to ${section}`);
  }

  await page.evaluate(() => document.getElementById('contact').scrollIntoView());
  const formResult = await page.evaluate(() => {
    const f = document.getElementById('contactForm');
    const note = document.getElementById('formNote');
    const out = {};
    f.elements.name.value = 'Recruiter';
    f.elements.email.value = 'nope';
    f.elements.message.value = 'Hi Samuel';
    f.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
    out.invalid = { text: note.textContent, error: note.classList.contains('is-error') };
    f.elements.email.value = 'recruiter@example.com';
    window.__mailto = null;
    const original = Object.getOwnPropertyDescriptor(window.location, 'href');
    return out;
  });

  results.form = formResult;
  results.nav = nav;
  results.errors = errors;
  if (errors.length) problems.push(`runtime errors: ${errors.join(' | ')}`);
  if (!formResult.invalid.error) problems.push('form: invalid email was accepted');

  await page.close();
  await browser.close();

  console.log(JSON.stringify({ problems, results }, null, 2));
  if (problems.length) process.exitCode = 1;
})().catch((e) => { console.error(e); process.exit(1); });
