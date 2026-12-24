// Screenshots: node tests/shoot.mjs [outdir] [paths...]   (server must be running on :4321)
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const out = process.argv[2] || 'screenshots';
const paths = process.argv.slice(3).length ? process.argv.slice(3) : ['/'];
const widths = (process.env.WIDTHS || '1440,390').split(',').map(Number);
const scale = +(process.env.SCALE || 1);
const b = await chromium.launch();
for (const w of widths) {
  const ctx = await b.newContext({ viewport: { width: w, height: w < 700 ? 844 : 900 }, deviceScaleFactor: scale, reducedMotion: 'reduce' });
  const p = await ctx.newPage();
  for (const path of paths) {
    await p.goto('http://localhost:4321' + path, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 30)); } window.scrollTo(0, 0); });
    await p.waitForTimeout(300);
    const name = (path === '/' ? 'home' : path.slice(1).replace(/\//g, '_')) + `-${w}`;
    await p.screenshot({ path: `${out}/${name}.png`, fullPage: !process.env.FOLD });
    console.log(name);
  }
  await ctx.close();
}
await b.close();
