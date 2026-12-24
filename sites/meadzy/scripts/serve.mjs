// Tiny static server that mimics Vercel's cleanUrls + redirects for local testing.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '../dist');
const cfg = JSON.parse(await readFile(join(ROOT, '../vercel.json'), 'utf8'));
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain', '.json': 'application/json' };
const port = +process.env.PORT || 4321;
createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const r = cfg.redirects.find((x) => x.source === url.pathname);
  if (r) { res.writeHead(308, { Location: r.destination }); return res.end(); }
  let p = url.pathname === '/' ? '/index.html' : url.pathname;
  const tries = [p, p + '.html'];
  for (const t of tries) {
    try { const f = join(ROOT, t); if ((await stat(f)).isFile()) { res.writeHead(200, { 'Content-Type': types[extname(f)] || 'application/octet-stream' }); return res.end(await readFile(f)); } } catch {}
  }
  res.writeHead(404, { 'Content-Type': types['.html'] }); res.end(await readFile(join(ROOT, '404.html')));
}).listen(port, () => console.log(`http://localhost:${port}`));
