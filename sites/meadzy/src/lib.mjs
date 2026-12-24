// Shared helpers and the page layout (head, header, menus, footer).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
export const ROOT = join(here, '..');
export const site = JSON.parse(readFileSync(join(ROOT, 'content/site.json'), 'utf8'));
const manifest = JSON.parse(readFileSync(join(ROOT, 'src/img/gen/manifest.json'), 'utf8'));
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const wordmarkSvg = read('src/brand/wordmark.svg');
let markN = 0;
export const brand = {
  // each inline copy needs its own mask id
  get wordmark() { markN += 1; return wordmarkSvg.replaceAll('mz-cut', `mz-cut-${markN}`); },
  monogram: read('src/brand/monogram.svg'),
};
export const YEAR = new Date().getFullYear();

export const esc = (s = '') => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const arrow = '<span class="arr" aria-hidden="true">→</span>';
export const ext = '<span class="arr" aria-hidden="true">↗</span>';

/** <picture> with AVIF + WebP srcsets. Never lazy-load the hero (pass eager). */
export function img(name, alt, { sizes = '100vw', cls = '', eager = false, priority = false, pos = '' } = {}) {
  const m = manifest[name];
  if (!m) throw new Error(`Unknown image: ${name}`);
  const set = (fmt) => m.widths.map((w) => `/img/gen/${name}-${w}.${fmt} ${w}w`).join(', ');
  const fallback = `/img/gen/${name}-${m.widths.includes(800) ? 800 : m.widths[m.widths.length - 1]}.webp`;
  const style = pos ? ` style="object-position:${pos}"` : '';
  return `<picture class="${cls}"><source type="image/avif" srcset="${set('avif')}" sizes="${sizes}"><source type="image/webp" srcset="${set('webp')}" sizes="${sizes}"><img src="${fallback}" alt="${esc(alt)}" width="${m.w}" height="${m.h}"${style} ${eager ? '' : 'loading="lazy" '}decoding="async"${priority ? ' fetchpriority="high"' : ''}></picture>`;
}

export const navItems = [
  { label: 'Events', home: '#events', page: '/#events' },
  { label: 'Mixes', home: '#mixes', page: '/mixes' },
  { label: 'About', home: '#about', page: '/about' },
  { label: 'Packages', home: '#packages', page: '/packages' },
  { label: 'Gallery', home: '#gallery', page: '/#gallery' },
];

const socialLinks = (cls = '') => site.social.map((s) =>
  `<a class="${cls}" href="${s.url}" rel="me noopener" target="_blank">${s.label}<span class="sr-only"> (opens in a new tab)</span></a>`).join('');

function header(isHome) {
  const links = navItems.map((n) => `<li><a href="${isHome ? n.home : n.page}" data-nav="${n.home.slice(1)}">${n.label}</a></li>`).join('');
  return `
<a class="skip" href="#main">Skip to content</a>
<div class="sentinel" aria-hidden="true"></div>
<header class="site-header" data-header>
  <div class="wrap header-in">
    <a class="logo" href="/" aria-label="Meadzy, home">${brand.wordmark}</a>
    <nav class="nav" aria-label="Main">
      <ul>${links}</ul>
    </nav>
    <a class="btn btn-coral btn-sm header-cta" href="#enquire" data-enquire>Check my date ${arrow}</a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" data-menu-open>
      <span class="menu-lines" aria-hidden="true"></span><span class="sr-only">Open menu</span>
    </button>
  </div>
</header>
<div class="menu" id="menu" role="dialog" aria-modal="true" aria-label="Menu" hidden data-menu>
  <div class="menu-in">
    <div class="menu-top">
      <a class="logo" href="/" aria-label="Meadzy, home">${brand.wordmark}</a>
      <button class="menu-close" type="button" data-menu-close><span aria-hidden="true">×</span><span class="sr-only">Close menu</span></button>
    </div>
    <ul class="menu-links">
      ${navItems.map((n, i) => `<li style="--i:${i}"><a href="${isHome ? n.home : n.page}">${n.label}</a></li>`).join('')}
      <li style="--i:5"><a href="/wedding-dj-portsmouth">Weddings</a></li>
    </ul>
    <a class="btn btn-coral btn-lg menu-cta" href="#enquire" data-enquire>Check my date ${arrow}</a>
    <div class="menu-foot">
      <a href="mailto:${site.contact.email}">${site.contact.email}</a>
      <div class="menu-social">${socialLinks()}</div>
    </div>
  </div>
</div>`;
}

function footer() {
  const credit = read('src/partials/credit.html').replace('{{YEAR}}', YEAR);
  return `
<footer class="site-footer">
  <div class="wrap">
    <div class="foot-top">
      <p class="foot-close">See you on the<br><em>dancefloor.</em></p>
      <a class="btn btn-coral btn-lg" href="#enquire" data-enquire>Check my date ${arrow}</a>
    </div>
    <div class="foot-grid">
      <div>
        <h2 class="foot-h">Get in touch</h2>
        <p><a href="mailto:${site.contact.email}">${site.contact.email}</a></p>
        <p class="muted">Replies ${site.contact.replyPromise}.</p>
      </div>
      <div>
        <h2 class="foot-h">Explore</h2>
        <ul class="foot-list">
          <li><a href="/wedding-dj-portsmouth">Wedding DJ</a></li>
          <li><a href="/party-dj-portsmouth">Party DJ</a></li>
          <li><a href="/corporate-event-dj">Corporate events</a></li>
          <li><a href="/venue-dj">Bars &amp; venues</a></li>
          <li><a href="/mixes">Mixes</a></li>
          <li><a href="/packages">Packages</a></li>
          <li><a href="/about">About Jason</a></li>
          <li><a href="/contact">Contact</a></li>
        </ul>
      </div>
      <div>
        <h2 class="foot-h">Follow</h2>
        <ul class="foot-list">${site.social.map((s) => `<li><a href="${s.url}" rel="me noopener" target="_blank">${s.label}<span class="sr-only"> (opens in a new tab)</span></a></li>`).join('')}</ul>
      </div>
      <div>
        <h2 class="foot-h">Where I play</h2>
        <p class="muted">Based in ${site.brand.base}. Playing ${site.brand.serviceArea.slice(0, -1).join(', ')} and ${site.brand.serviceArea.at(-1)}.</p>
      </div>
    </div>
    <div class="foot-mark" aria-hidden="true">${brand.wordmark}</div>
    <div class="foot-base">
      <p><a href="/privacy">Privacy notice</a></p>
      <a href="#top" class="to-top">Back to top <span aria-hidden="true">↑</span></a>
    </div>
  </div>
</footer>
${credit}`;
}

function schema(page) {
  const url = site.seo.siteUrl;
  const business = {
    '@context': 'https://schema.org',
    '@type': 'EntertainmentBusiness',
    '@id': `${url}/#business`,
    name: 'Meadzy',
    alternateName: 'Meadzy DJ',
    description: site.seo.defaultDescription,
    url: `${url}/`,
    email: site.contact.email,
    image: `${url}${site.seo.ogImage}`,
    logo: `${url}/brand/monogram.svg`,
    founder: { '@type': 'Person', name: site.brand.owner },
    priceRange: `£${site.packages.items[0].price}–£${site.packages.items.at(-1).price}+`,
    areaServed: site.brand.serviceArea.map((a) => ({ '@type': 'Place', name: a.replace(/^the /, '') })),
    address: { '@type': 'PostalAddress', addressLocality: 'Southsea, Portsmouth', addressRegion: 'Hampshire', addressCountry: 'GB' },
    sameAs: site.social.map((s) => s.url),
  };
  const out = [business];
  if (page.service) out.push({
    '@context': 'https://schema.org', '@type': 'Service',
    name: page.service, serviceType: 'DJ hire', provider: { '@id': `${url}/#business` },
    areaServed: business.areaServed, url: `${url}${page.path}`,
    offers: site.packages.items.map((p) => ({ '@type': 'Offer', name: p.name, price: p.price, priceCurrency: 'GBP', description: p.includes.join(', ') })),
  });
  if (page.faqs?.length) out.push({
    '@context': 'https://schema.org', '@type': 'FAQPage',
    mainEntity: page.faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  });
  if (page.crumbs) out.push({
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', path: '/' }, ...page.crumbs].map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: `${url}${c.path}` })),
  });
  return out.map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`).join('\n');
}

export function layout(page, body) {
  const isHome = page.path === '/';
  const title = page.title || site.seo.defaultTitle;
  const desc = page.description || site.seo.defaultDescription;
  const canonical = `${site.seo.siteUrl}${page.path === '/' ? '/' : page.path}`;
  const og = `${site.seo.siteUrl}${page.ogImage || site.seo.ogImage}`;
  return `<!doctype html>
<html lang="en-GB" id="top">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${page.noindex ? '<meta name="robots" content="noindex">' : ''}
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Meadzy">
<meta property="og:locale" content="en_GB">
<meta property="og:title" content="${esc(page.ogTitle || title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${og}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#101010">
<link rel="icon" href="/brand/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/anton.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/instrument-sans.woff2" as="font" type="font/woff2" crossorigin>
${page.preload || ''}
<link rel="stylesheet" href="/assets/site.css?v=${page.v}">
${schema(page)}
</head>
<body class="${page.bodyClass || ''}" data-page="${page.key}">
${header(isHome)}
<main id="main" tabindex="-1">
${body}
</main>
${footer()}
<a class="book-bar" href="#enquire" data-enquire data-book-bar hidden>Check my date ${arrow}</a>
<script src="/assets/site.js?v=${page.v}" defer></script>
</body>
</html>`;
}
