// Screenshots used in HANDOVER.md. Server must be running on :4321.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = new URL('../screenshots/', import.meta.url).pathname;
const B = 'http://localhost:4321';
const b = await chromium.launch();
const shot = async (name, w, path, fn, opts = {}) => {
  const ctx = await b.newContext({ viewport: { width: w, height: opts.h || (w < 700 ? 844 : 900) }, deviceScaleFactor: opts.scale || 1, reducedMotion: 'reduce' });
  const p = await ctx.newPage(); await p.goto(B + path, { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
  if (fn) await fn(p);
  await p.waitForTimeout(250);
  await p.screenshot({ path: `${OUT}${name}.jpg`, type: 'jpeg', quality: 72, fullPage: !!opts.full, ...(opts.clip ? { clip: opts.clip } : {}) });
  await ctx.close(); console.log(name);
};
await shot('01-home-desktop', 1440, '/');
await shot('02-home-mobile', 390, '/');
await shot('03-mixes-desktop', 1440, '/', (p) => p.locator('#mixes').scrollIntoViewIfNeeded().then(() => p.evaluate(() => scrollBy(0, 200))));
await shot('04-occasions-desktop', 1440, '/', (p) => p.evaluate(() => document.getElementById('events').scrollIntoView()));
await shot('05-packages-desktop', 1440, '/', (p) => p.evaluate(() => { document.getElementById('packages').scrollIntoView(); scrollBy(0, 300); }));
await shot('06-planner-result', 1440, '/', async (p) => { await p.evaluate(() => document.getElementById('planner').scrollIntoView()); await p.click('.plan label:has([value="Wedding"])'); await p.click('[data-plan-next]'); await p.click('.plan label:has([value="A gradual build"])'); await p.click('[data-plan-next]'); await p.evaluate(() => { document.getElementById('planner').scrollIntoView(); scrollBy(0, 250); }); });
await shot('07-form-errors-mobile', 390, '/contact', async (p) => { await p.evaluate(() => document.getElementById('enquire').scrollIntoView()); await p.click('[data-submit]'); await p.evaluate(() => document.querySelector('[data-form]').scrollIntoView()); });
await shot('08-menu-mobile', 390, '/', (p) => p.click('[data-menu-open]'));
await shot('09-wedding-desktop', 1440, '/wedding-dj-portsmouth');
await shot('10-packages-page-mobile', 390, '/packages');
await shot('11-wordmark-proposal', 1440, '/brand', (p) => p.evaluate(() => scrollTo(0, 120)), { h: 1100 });
await shot('12-footer-desktop', 1440, '/', (p) => p.evaluate(() => scrollTo(0, document.body.scrollHeight)));
await shot('13-home-full-mobile', 390, '/', null, { full: true });
await b.close();
