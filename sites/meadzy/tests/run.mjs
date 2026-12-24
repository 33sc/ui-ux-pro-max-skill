// End-to-end checks for the built site.
//   npm run build && npm run serve   (in another terminal)
//   node tests/run.mjs                [AXE=/path/to/axe.min.js for accessibility scans]
// Uses the Playwright + Chromium already on the machine. Never sends a real enquiry:
// every request to the form endpoint is intercepted and answered locally.
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const BASE = process.env.BASE || 'http://localhost:4321';
const PAGES = ['/', '/wedding-dj-portsmouth', '/party-dj-portsmouth', '/corporate-event-dj', '/venue-dj', '/mixes', '/about', '/packages', '/contact', '/privacy', '/brand', '/404'];
const WIDTHS = [320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440, 1920];
const AXE = process.env.AXE && existsSync(process.env.AXE) ? readFileSync(process.env.AXE, 'utf8') : null;

let pass = 0, fail = 0; const failures = [];
const ok = (cond, name, extra = '') => { if (cond) { pass++; } else { fail++; failures.push(`${name}${extra ? ` — ${extra}` : ''}`); } console.log(`${cond ? '✓' : '✗'} ${name}${!cond && extra ? ` — ${extra}` : ''}`); };

const browser = await chromium.launch();
const ctxFor = (w, extra = {}) => browser.newContext({ viewport: { width: w, height: w < 700 ? 800 : 900 }, ...extra });

/* 1. Every page: status, structure, metadata, console errors */
{
  const ctx = await ctxFor(1440); const p = await ctx.newPage();
  for (const path of PAGES) {
    const errors = []; p.removeAllListeners('console'); p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); }); p.removeAllListeners('pageerror'); p.on('pageerror', (e) => errors.push(e.message));
    const res = await p.goto(BASE + path, { waitUntil: 'networkidle' });
    const want = path === '/404' ? [200, 404] : [200];
    ok(want.includes(res.status()), `${path} responds`, `status ${res.status()}`);
    const info = await p.evaluate(() => ({
      h1: document.querySelectorAll('h1').length,
      title: document.title,
      desc: document.querySelector('meta[name=description]')?.content || '',
      canonical: document.querySelector('link[rel=canonical]')?.href || '',
      robots: document.querySelector('meta[name=robots]')?.content || '',
      imgsNoAlt: [...document.images].filter((i) => !i.hasAttribute('alt')).length,
      blankNoRel: [...document.querySelectorAll('a[target=_blank]')].filter((a) => !/noopener/.test(a.rel)).length,
      ld: [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => { try { return JSON.parse(s.textContent)['@type']; } catch { return 'INVALID'; } }),
      dupIds: (() => { const ids = [...document.querySelectorAll('[id]')].map((e) => e.id); return ids.filter((x, i) => ids.indexOf(x) !== i); })(),
      broken: [...document.images].filter((i) => i.getAttribute('src') && i.complete && i.naturalWidth === 0 && i.loading !== 'lazy').map((i) => i.src),
    }));
    ok(info.h1 === 1, `${path} has exactly one h1`, `found ${info.h1}`);
    ok(info.title.length > 10 && info.title.length <= 90, `${path} title`, info.title);
    ok(info.desc.length >= 50 && info.desc.length <= 170 || ['/brand', '/404', '/privacy'].includes(path), `${path} meta description length`, `${info.desc.length}`);
    ok(info.canonical.startsWith('https://meadzy.com'), `${path} canonical`, info.canonical);
    ok(info.robots.includes('noindex'), `${path} is noindex on preview build`);
    ok(info.imgsNoAlt === 0, `${path} every image has alt`);
    ok(info.blankNoRel === 0, `${path} new-tab links have rel=noopener`);
    ok(!info.ld.includes('INVALID'), `${path} JSON-LD parses`, info.ld.join(','));
    ok(!info.ld.some((t) => /Review|AggregateRating/.test(t)), `${path} no review/rating schema`);
    ok(info.dupIds.length === 0, `${path} no duplicate ids`, info.dupIds.join(','));
    ok(info.broken.length === 0, `${path} no broken images`, info.broken.join(','));
    ok(errors.length === 0, `${path} no console errors`, errors.join(' | '));
  }
  // lazy images load once scrolled into view
  await p.goto(BASE + '/', { waitUntil: 'networkidle' });
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)); } });
  await p.waitForTimeout(600);
  const brokenLazy = await p.evaluate(() => [...document.images].filter((i) => i.getAttribute('src') && i.complete && i.naturalWidth === 0).map((i) => i.currentSrc || i.src));
  ok(brokenLazy.length === 0, 'home: all lazy images load', brokenLazy.join(','));
  // structured data never includes a street address or ratings
  const ldText = await p.evaluate(() => [...document.querySelectorAll('script[type="application/ld+json"]')].map((s) => s.textContent).join(''));
  ok(!/streetAddress|postalCode|ratingValue|reviewCount/.test(ldText), 'schema: no street address, postcode or ratings');
  await ctx.close();
}

/* 2. Redirects from old URLs */
for (const [from, to] of [['/parties', '/party-dj-portsmouth'], ['/corporate', '/corporate-event-dj'], ['/venues', '/venue-dj']]) {
  const r = await fetch(BASE + from, { redirect: 'manual' });
  ok([301, 308].includes(r.status) && r.headers.get('location') === to, `redirect ${from} → ${to}`, `${r.status} ${r.headers.get('location')}`);
}

/* 3. No horizontal overflow, 320–1920 */
for (const w of WIDTHS) {
  const ctx = await ctxFor(w, { reducedMotion: 'reduce' }); const p = await ctx.newPage();
  for (const path of PAGES) {
    await p.goto(BASE + path, { waitUntil: 'load' });
    const over = await p.evaluate(() => {
      const W = document.documentElement.clientWidth; const bad = [];
      document.querySelectorAll('body *').forEach((el) => { if (el.closest('svg') && el.tagName !== 'svg') return; const r = el.getBoundingClientRect(); if (r.width && (r.right > W + 1) && getComputedStyle(el).position !== 'fixed' && !el.closest('.marquee,.occ-tabs,.compare-wrap,.sdc,.hp,.sr-only,[hidden]')) bad.push(`${el.tagName.toLowerCase()}.${[...el.classList].join('.')}`); });
      return { sw: document.documentElement.scrollWidth, W, bad: bad.slice(0, 4) };
    });
    ok(over.sw <= over.W && over.bad.length === 0, `no horizontal overflow ${path} @${w}`, `${over.sw}>${over.W} ${over.bad.join(' ')}`);
  }
  await ctx.close();
}

/* 4. Mobile menu: focus trap, Escape, scroll lock */
{
  const ctx = await ctxFor(390); const p = await ctx.newPage();
  await p.goto(BASE + '/', { waitUntil: 'networkidle' });
  await p.click('[data-menu-open]');
  ok(await p.isVisible('[data-menu]'), 'menu opens');
  ok(await p.evaluate(() => document.activeElement.matches('[data-menu-close]')), 'menu: focus moves to close button');
  ok(await p.evaluate(() => document.documentElement.classList.contains('is-locked')), 'menu: page scroll locked');
  ok((await p.getAttribute('[data-menu-open]', 'aria-expanded')) === 'true', 'menu: aria-expanded=true');
  let inside = true;
  for (let i = 0; i < 14; i++) { await p.keyboard.press('Tab'); inside = inside && await p.evaluate(() => !!document.activeElement.closest('[data-menu]')); }
  ok(inside, 'menu: Tab stays inside menu');
  await p.keyboard.press('Shift+Tab');
  ok(await p.evaluate(() => !!document.activeElement.closest('[data-menu]')), 'menu: Shift+Tab stays inside menu');
  await p.keyboard.press('Escape');
  ok(await p.isHidden('[data-menu]'), 'menu: Escape closes');
  ok(await p.evaluate(() => document.activeElement.matches('[data-menu-open]')), 'menu: focus returns to menu button');
  ok(await p.evaluate(() => !document.documentElement.classList.contains('is-locked')), 'menu: scroll unlocked');
  await p.click('[data-menu-open]'); await p.click('.menu-links a[href="#packages"]');
  await p.waitForTimeout(2500);
  ok(await p.isHidden('[data-menu]') && await p.evaluate(() => document.getElementById('packages').getBoundingClientRect().top < 200), 'menu: link closes menu and goes to section');
  await ctx.close();
}

/* 5. Occasion tabs, CTAs preselect the form */
{
  const ctx = await ctxFor(1440); const p = await ctx.newPage();
  await p.goto(BASE + '/', { waitUntil: 'networkidle' });
  await p.focus('#tab-weddings'); await p.keyboard.press('ArrowRight');
  ok(await p.isVisible('#panel-parties') && await p.isHidden('#panel-weddings'), 'tabs: ArrowRight shows next panel');
  ok(await p.evaluate(() => document.activeElement.id === 'tab-parties'), 'tabs: focus follows');
  await p.keyboard.press('End'); ok(await p.isVisible('#panel-themed'), 'tabs: End key');
  await p.click('#tab-corporate');
  await p.click('#panel-corporate [data-enquire]');
  await p.waitForTimeout(700);
  ok((await p.inputValue('#f-event')) === 'Corporate event', 'occasion CTA preselects event type');
  await p.click('.track:nth-child(2) [data-enquire]'); await p.waitForTimeout(700);
  ok((await p.inputValue('#f-package')) === 'The Meadzy Experience', 'package CTA preselects package');
  ok(await p.evaluate(() => document.activeElement.id === 'f-name'), 'CTA moves focus to first form field');
  await ctx.close();
}

/* 6. Lightbox */
{
  const ctx = await ctxFor(1440); const p = await ctx.newPage();
  await p.goto(BASE + '/', { waitUntil: 'networkidle' });
  await p.click('[data-lightbox="2"]');
  ok(await p.isVisible('[data-lb]'), 'lightbox opens');
  ok(await p.evaluate(() => document.activeElement.matches('[data-lb-close]')), 'lightbox: focus on close');
  const cap1 = await p.textContent('[data-lb-cap]'); await p.keyboard.press('ArrowRight');
  ok(cap1 !== await p.textContent('[data-lb-cap]'), 'lightbox: arrow key changes photo');
  ok(await p.evaluate(() => { const i = document.querySelector('[data-lb-img]'); return i.alt.length > 5; }), 'lightbox image has alt text');
  for (let i = 0; i < 6; i++) await p.keyboard.press('Tab');
  ok(await p.evaluate(() => !!document.activeElement.closest('[data-lb]')), 'lightbox: focus trapped');
  await p.keyboard.press('Escape');
  ok(await p.isHidden('[data-lb]'), 'lightbox: Escape closes');
  ok(await p.evaluate(() => document.activeElement.matches('[data-lightbox="2"]')), 'lightbox: focus returns to thumbnail');
  await ctx.close();
}

/* 7. Planner rules */
async function runPlanner(p, { occasion, styles = [], atmosphere, needs = [] }) {
  await p.goto(BASE + '/', { waitUntil: 'networkidle' });
  await p.locator('#planner').scrollIntoViewIfNeeded();
  await p.click(`.plan label:has([name=occasion][value="${occasion}"])`); await p.waitForTimeout(350);
  for (const s of styles) await p.click(`.plan label:has([name=styles][value="${s}"])`);
  await p.click('[data-plan-next]');
  await p.click(`.plan label:has([name=atmosphere][value="${atmosphere}"])`); await p.waitForTimeout(350);
  for (const n of needs) await p.click(`.plan label:has([name=needs][value="${n}"])`);
  await p.click('[data-plan-next]');
  return (await p.textContent('[data-plan-pkg]')).trim();
}
{
  const ctx = await ctxFor(1440, { reducedMotion: 'reduce' }); const p = await ctx.newPage();
  ok(await runPlanner(p, { occasion: 'Wedding', styles: ['Soul & Motown'], atmosphere: 'Relaxed and social' }) === 'The Full Celebration', 'planner: wedding → Full Celebration');
  await p.click('[data-plan-apply]'); await p.waitForTimeout(400);
  ok((await p.inputValue('#f-event')) === 'Wedding' && (await p.inputValue('#f-package')) === 'The Full Celebration' && (await p.inputValue('#f-music')) === 'Soul & Motown', 'planner: answers carried into form');
  ok((await p.inputValue('input[name=planner]')).includes('Occasion: Wedding'), 'planner: summary added to enquiry');
  ok(await runPlanner(p, { occasion: 'Birthday', atmosphere: 'A proper dancefloor party', needs: ['Extended finish'] }) === 'The Full Celebration', 'planner: extended finish → Full Celebration');
  ok(await runPlanner(p, { occasion: 'Private party', atmosphere: 'A proper dancefloor party', needs: ['Microphone'] }) === 'The Meadzy Experience', 'planner: microphone → Meadzy Experience');
  ok(await runPlanner(p, { occasion: 'Birthday', atmosphere: 'A gradual build' }) === 'The Meadzy Experience', 'planner: gradual build → Meadzy Experience');
  ok(await runPlanner(p, { occasion: 'Birthday', atmosphere: 'A proper dancefloor party', needs: ['Sound & lighting'] }) === 'The Classic Party', 'planner: otherwise → Classic Party');
  ok(await runPlanner(p, { occasion: 'Venue booking', atmosphere: 'Relaxed and social' }) === "Let's talk it through", 'planner: venue → quoted individually');
  // skip link works without completing
  await p.goto(BASE + '/', { waitUntil: 'networkidle' }); await p.click('.plan-skip'); await p.waitForTimeout(300);
  ok(await p.evaluate(() => location.hash === '#enquire'), 'planner: skip link goes to form');
  await ctx.close();
}

/* 8. Enquiry form */
{
  const ctx = await ctxFor(390, { reducedMotion: 'reduce' }); const p = await ctx.newPage();
  const requests = [];
  await p.route('https://api.web3forms.com/**', async (route) => { requests.push(route.request().postDataJSON()); const mode = await p.evaluate(() => window.__mode); if (mode === 'fail') return route.fulfill({ status: 500, contentType: 'application/json', body: '{"success":false,"message":"Server error"}' }); if (mode === 'abort') return route.abort(); if (mode === 'falsy') return route.fulfill({ status: 200, contentType: 'application/json', body: '{"success":false,"message":"Invalid key"}' }); await new Promise((r) => setTimeout(r, 600)); return route.fulfill({ status: 200, contentType: 'application/json', body: '{"success":true}' }); });
  const fill = async () => {
    await p.fill('#f-name', 'Test Person'); await p.fill('#f-email', 'test@example.com');
    await p.fill('#f-date', '2027-06-12'); await p.selectOption('#f-event', 'Birthday'); await p.fill('#f-venue', 'Southsea');
  };
  await p.goto(BASE + '/contact', { waitUntil: 'networkidle' });
  await p.click('[data-submit]');
  const invalid = await p.evaluate(() => document.querySelectorAll('[data-form] [aria-invalid=true]').length);
  ok(invalid === 5, 'form: empty submit flags 5 required fields', `${invalid}`);
  ok(await p.evaluate(() => document.activeElement.id === 'f-name'), 'form: focus moves to first invalid field');
  ok(await p.evaluate(() => !document.querySelector('.form-status.is-ok')), 'form: no success on invalid submit');
  await p.fill('#f-email', 'not-an-email'); await p.click('[data-submit]');
  ok((await p.textContent('#e-email')).includes('name@example.com'), 'form: email format message');
  await p.check('[data-date-tbc]');
  ok(await p.isDisabled('#f-date'), 'form: "date not confirmed" disables date');
  await p.uncheck('[data-date-tbc]');

  // No key configured (current state): never claims success, hands over to email
  await fill();
  let mailtoNav = null; p.on('framenavigated', () => {});
  await p.evaluate(() => { window.__nav = null; });
  await p.click('[data-submit]'); await p.waitForTimeout(400);
  ok(await p.evaluate(() => !document.querySelector('.form-status.is-ok')), 'form (no key): never shows success');
  ok((await p.textContent('[data-status]')).includes("isn't switched on"), 'form (no key): explains email hand-off');
  ok(requests.length === 0, 'form (no key): nothing sent to Web3Forms');

  // With a key (simulated): success only when the backend says so
  for (const [mode, expectOk, label] of [['fail', false, 'HTTP 500'], ['falsy', false, 'success:false'], ['abort', false, 'network error'], ['ok', true, 'accepted']]) {
    await p.goto(BASE + '/contact', { waitUntil: 'networkidle' });
    await p.evaluate((m) => { window.__mode = m; document.querySelector('[data-form]').dataset.key = 'TEST-KEY-NOT-REAL'; }, mode);
    await fill();
    const before = requests.length;
    if (mode === 'ok') { await p.click('[data-submit]'); await p.click('[data-submit]', { force: true }).catch(() => {}); await p.keyboard.press('Enter').catch(() => {}); }
    else await p.click('[data-submit]');
    await p.waitForTimeout(mode === 'ok' ? 1200 : 500);
    const shownOk = await p.evaluate(() => !!document.querySelector('.form-status.is-ok'));
    ok(shownOk === expectOk, `form (key, ${label}): ${expectOk ? 'shows success' : 'shows error, not success'}`);
    if (mode === 'ok') {
      ok(requests.length - before === 1, 'form: double submit sends one request', `${requests.length - before}`);
      const last = requests.at(-1);
      ok(last.botcheck === '' && last.email === 'test@example.com' && last.event_type === 'Birthday', 'form: payload has fields and empty honeypot');
    } else {
      ok(await p.isEnabled('[data-submit]'), `form (key, ${label}): button re-enabled for retry`);
      ok((await p.textContent('[data-status]')).includes('Nothing has been received'), `form (key, ${label}): honest failure message`);
    }
  }
  // Honeypot filled: nothing is sent
  await p.goto(BASE + '/contact', { waitUntil: 'networkidle' });
  await p.evaluate(() => { document.querySelector('[data-form]').dataset.key = 'TEST-KEY-NOT-REAL'; window.__mode = 'ok'; document.querySelector('[name=botcheck]').value = 'spam'; });
  await fill(); const before = requests.length; await p.click('[data-submit]'); await p.waitForTimeout(400);
  ok(requests.length === before, 'form: honeypot blocks bots');
  await ctx.close();
}

/* 9. Reduced motion: content visible without animation */
{
  const ctx = await ctxFor(1440, { reducedMotion: 'reduce' }); const p = await ctx.newPage();
  await p.goto(BASE + '/', { waitUntil: 'networkidle' });
  const hidden = await p.evaluate(() => [...document.querySelectorAll('.reveal')].filter((e) => getComputedStyle(e).opacity !== '1').length);
  ok(hidden === 0, 'reduced motion: all reveal content visible', `${hidden} hidden`);
  const anim = await p.evaluate(() => getComputedStyle(document.querySelector('.marquee-track')).animationName);
  ok(anim === 'none', 'reduced motion: marquee stopped');
  await ctx.close();
}

/* 10. Keyboard: skip link and visible focus */
{
  const ctx = await ctxFor(1440); const p = await ctx.newPage();
  await p.goto(BASE + '/', { waitUntil: 'networkidle' });
  await p.keyboard.press('Tab');
  ok(await p.evaluate(() => document.activeElement.classList.contains('skip')), 'skip link is first focusable');
  await p.keyboard.press('Enter');
  ok(await p.evaluate(() => document.activeElement.id === 'main'), 'skip link moves focus to main');
  await ctx.close();
}

/* 11. Accessibility scan (axe-core, WCAG 2.2 A/AA) */
if (AXE) {
  for (const w of [1440, 390]) {
    const ctx = await ctxFor(w, { reducedMotion: 'reduce' }); const p = await ctx.newPage();
    for (const path of PAGES) {
      await p.goto(BASE + path, { waitUntil: 'networkidle' });
      await p.addScriptTag({ content: AXE });
      const v = await p.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'], exclude: [['.sdc']] })).violations.map((x) => `${x.id}(${x.nodes.length}): ${x.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(', ')}`));
      ok(v.length === 0, `axe ${path} @${w}`, v.join(' | '));
    }
    await ctx.close();
  }
} else console.log('… axe scan skipped (set AXE=/path/to/axe.min.js)');

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
if (fail) { console.log('\nFailures:\n' + failures.map((f) => ' - ' + f).join('\n')); process.exit(1); }
