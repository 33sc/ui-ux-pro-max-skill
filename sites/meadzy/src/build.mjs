// Static site build: node src/build.mjs  ->  dist/
// No dependencies. Reads content/site.json, writes HTML, copies assets.
import { mkdirSync, writeFileSync, cpSync, rmSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { ROOT, site, layout, esc, img, arrow, brand, YEAR } from './lib.mjs';
import * as S from './sections.mjs';

const DIST = join(ROOT, 'dist');
// Preview builds (anything not built for production) are noindex.
// Set SITE_ENV=production to force an indexable build.
// Only a production deployment that is actually served on meadzy.com counts; previews and
// any other Vercel project (e.g. the separate redesign preview project) stay noindex.
const PROD = process.env.SITE_ENV === 'production' ||
  (process.env.VERCEL_ENV === 'production' && /(^|\.)meadzy\.com$/.test(process.env.VERCEL_PROJECT_PRODUCTION_URL || ''));

rmSync(DIST, { recursive: true, force: true });
mkdirSync(join(DIST, 'assets'), { recursive: true });

const css = readFileSync(join(ROOT, 'src/assets/site.css'), 'utf8');
const js = readFileSync(join(ROOT, 'src/assets/site.js'), 'utf8');
const v = createHash('sha1').update(css + js).digest('hex').slice(0, 8);
writeFileSync(join(DIST, 'assets/site.css'), css);
writeFileSync(join(DIST, 'assets/site.js'), js);
cpSync(join(ROOT, 'src/fonts'), join(DIST, 'fonts'), { recursive: true });
cpSync(join(ROOT, 'src/brand'), join(DIST, 'brand'), { recursive: true });
mkdirSync(join(DIST, 'img'), { recursive: true });
cpSync(join(ROOT, 'src/img/gen'), join(DIST, 'img/gen'), { recursive: true, filter: (p) => !p.endsWith('manifest.json') });

const heroPreload = `<link rel="preload" as="image" type="image/avif" imagesrcset="/img/gen/headphones-560.avif 560w, /img/gen/headphones-800.avif 800w, /img/gen/headphones-1100.avif 1100w" imagesizes="(min-width: 900px) 55vw, 100vw" fetchpriority="high">`;

const pages = [];
function page(def, body) {
  const p = { v, noindex: !PROD || def.noindex, ...def };
  pages.push(p);
  const out = def.path === '/' ? 'index.html' : def.file || `${def.path.slice(1)}.html`;
  let htmlOut = layout(p, body);
  // pages without the enquiry form send 'Check my date' links to /contact
  if (!body.includes('id="enquire"')) htmlOut = htmlOut.replaceAll('href="#enquire"', 'href="/contact#enquire"');
  writeFileSync(join(DIST, out), htmlOut);
}

/* ---------------- Home ---------------- */
{
  const f = S.faqs('home', { n: '07' });
  page({ key: 'home', path: '/', faqs: f.list, preload: heroPreload, bodyClass: 'is-home' }, [
    S.hero(),
    S.statement(),
    S.mixes({ n: '01' }),
    S.occasions({ n: '02' }),
    S.testimonials({ tag: 'home', part: 'first' }),
    S.about({ n: '03' }),
    S.recordBag(),
    S.gallery({ n: '04' }),
    S.packages({ n: '05' }),
    S.planner({ n: '06' }),
    S.steps(),
    S.testimonials({ tag: 'home', part: 'rest' }),
    f.html,
    S.enquiry({ n: '08' }),
  ].join('\n'));
}

/* ---------------- Service pages ---------------- */
const services = [
  {
    key: 'wedding', path: '/wedding-dj-portsmouth', tag: 'wedding', formType: 'Wedding',
    title: 'Wedding DJ in Portsmouth & Southsea | Meadzy',
    description: 'Wedding DJ in Portsmouth, Southsea and Hampshire. Personal music planning, a microphone for speeches and a dancefloor for every generation. Packages from £295.',
    service: 'Wedding DJ', crumb: 'Wedding DJ',
    hero: { eyebrowText: 'Wedding DJ · Portsmouth & Hampshire', title: 'From your first dance', titleEm: 'to the last song.', intro: 'Your wedding music, planned together and played for the people in the room. Soul and classics while everyone mingles, then a proper dancefloor that gets your nan and your mates up at the same time.', image: 'vaults-set', imageAlt: 'Jason mixing on CDJs', pos: '60% 40%' },
    blocks: [
      { heading: 'Planned', em: 'together.', paras: ['Before the day we talk through the whole thing: your first dance, the songs that mean something to you both, the ones to avoid at all costs, and how you want the evening to feel.', 'On the day I keep the music gentle through drinks and dinner, play around the speeches, and build the floor when you are ready. Your do-not-play list gets followed, no exceptions.'], points: ['Pre-event music consultation with every package', 'First dance, must-plays and do-not-plays', 'Wireless microphone for speeches (Meadzy Experience and Full Celebration)', 'Drinks reception music and timeline coordination with The Full Celebration'] },
    ],
  },
  {
    key: 'party', path: '/party-dj-portsmouth', tag: 'party', formType: 'Birthday',
    title: 'Party DJ in Portsmouth & Southsea | Birthdays & Private Parties | Meadzy',
    description: 'Birthday and private party DJ in Portsmouth, Southsea and Hampshire. Your eras, your requests, sound and lighting included. Packages from £295.',
    service: 'Party DJ', crumb: 'Party DJ',
    hero: { eyebrowText: 'Party DJ · Portsmouth & Southsea', title: 'A proper party,', titleEm: 'whatever the occasion.', intro: '30ths, 40ths, 50ths, anniversaries, engagements and family get-togethers. Tell me the eras your guests love and I will build the night around them.', image: 'og', imageAlt: 'Jason DJing under lasers', pos: '50% 35%' },
    blocks: [
      { heading: 'Your music,', em: 'your people.', paras: ['Every party starts with a chat about who is coming and what gets them dancing. Motown for the aunties, 90s for your school friends, house for the late crew. I read the room all night and change course when it asks me to.', 'Planning a surprise? I keep it between me and the organiser, set up quietly and time the big moment with you.'], points: ['Personalised playlist planning', 'Guest requests welcome on the night', 'Sound system and party lighting included', 'Themed nights: 70s disco, 80s, 90s rave and more'] },
    ],
  },
  {
    key: 'corporate', path: '/corporate-event-dj', tag: 'corporate', formType: 'Corporate event',
    title: 'Corporate Event DJ in Portsmouth & Hampshire | Christmas Parties | Meadzy',
    description: 'DJ for Christmas parties, summer socials, awards nights and launches in Portsmouth, Southampton and Hampshire. Clean sets, a mic for speeches and PO-friendly invoicing.',
    service: 'Corporate event DJ', crumb: 'Corporate events',
    hero: { eyebrowText: 'Corporate events · Portsmouth & Hampshire', title: 'From welcome drinks', titleEm: 'to the dancefloor.', intro: 'Christmas parties, summer socials, awards nights and launches. Clean sets, quiet music through dinner, a mic for speeches and set times agreed with your venue.', image: 'og', imageAlt: 'Jason DJing at a venue under lasers', pos: '50% 30%' },
    blocks: [
      { heading: 'Easy to', em: 'book.', paras: ['You get a written quote within 24 hours, and an invoice with your PO number if you need one. I agree timings with you and the venue in advance, arrive about an hour early and pack down after.', 'Work sets use radio edits, so nothing awkward comes out of the speakers. Background music while people arrive and eat, walk-up music for awards, then a dancefloor for everyone who wants one.'], points: ['Clean radio-edit sets', 'Microphone for speeches and awards', 'Walk-up music for award winners', 'Written quote and PO-friendly invoice'] },
    ],
  },
  {
    key: 'venue', path: '/venue-dj', tag: 'venue', formType: 'Venue booking',
    title: 'DJ for Bars, Pubs & Venues in Portsmouth & Southsea | Meadzy',
    description: 'Resident and one-off DJ sets for bars, pubs, restaurants and food halls in Portsmouth and Southsea. Theme nights, regular slots and my own sound and lights.',
    service: 'Venue DJ', crumb: 'Bars & venues',
    hero: { eyebrowText: 'Bars, pubs & venues · Southsea', title: 'Give people a reason', titleEm: 'to stay.', intro: 'I play The Vaults and bars across town, so I know how a room fills up and how quickly it empties when the music is wrong. One-off nights, theme nights and regular slots.', image: 'food-hall-set', imageAlt: 'Jason DJing in a busy food hall', pos: '50% 50%' },
    blocks: [
      { heading: 'Built for', em: 'your room.', paras: ['Early evening stays easy so people can talk and order. When the room is ready the tempo lifts. For restaurants, lounges and food halls I keep the volume and the energy where your customers want them.', 'Venue bookings are quoted individually, depending on how often and how long you want me. Tell me about your space and your crowd.'], points: ['One-off nights, theme nights and regular slots', 'My own sound system and party lights', 'Set up before doors', 'Soul, disco, house, 80s, 90s, reggae, drum & bass and Latin house'] },
    ],
  },
];

for (const s of services) {
  const f = S.faqs(s.tag);
  const crumbs = [{ name: s.crumb, path: s.path }];
  page({ key: s.key, path: s.path, title: s.title, description: s.description, service: s.service, faqs: f.list, crumbs, ogImage: `/img/gen/${s.hero.image}-800.webp` }, [
    S.pageHero({ ...s.hero, formType: s.formType, crumbs }),
    ...s.blocks.map(S.textBlock),
    S.testimonials({ tag: s.tag }),
    S.packages({ n: '', compare: false }),
    S.mixes({ n: '' }),
    S.areaBlock(),
    f.html,
    S.enquiry(),
  ].join('\n'));
}

/* ---------------- Mixes ---------------- */
page({ key: 'mixes', path: '/mixes', title: 'Mixes | Soul, Disco, House, 80s & Latin House | Meadzy DJ', description: 'Listen to Meadzy mixes on SoundCloud: soul, disco and funk, house, 80s, Latin house and Humpday Housin\'. Two were recorded live at Outside-In, Southsea.', crumbs: [{ name: 'Mixes', path: '/mixes' }] }, [
  S.pageHero({ eyebrowText: 'Mixes', title: 'Find your', titleEm: 'sound.', intro: 'Six sets from my record bag, all on SoundCloud. Each one opens in a new tab so you can keep browsing while it plays.', crumbs: [{ name: 'Mixes', path: '/mixes' }], secondary: { href: 'https://soundcloud.com/meadzy333', label: 'Follow on SoundCloud', ext: true }, aside: `<div class="vinyl-stack" aria-hidden="true">${site.mixes.slice(0, 3).map((m, i) => `<span style="--label:${m.colors.accent};--i:${i}"></span>`).join('')}</div>` }),
  S.mixes({ heading: false, all: false }),
  S.recordBag(),
  S.ctaBand('Heard something you like?', 'Tell me which mix and I will build your night around it.'),
  S.enquiry(),
].join('\n'));

/* ---------------- About ---------------- */
page({ key: 'about', path: '/about', title: 'About Jason | Meadzy, Southsea DJ', description: 'Meet Jason, the Southsea DJ behind Meadzy: five years playing bars, food halls, birthdays and work dos across Portsmouth, and co-founder of Sundown Sounds.', crumbs: [{ name: 'About', path: '/about' }] }, [
  S.pageHero({ eyebrowText: 'About', title: 'Hi, I\'m', titleEm: 'Jason.', intro: site.about.subheading + ' A DJ from Southsea with a love of good music and a soft spot for a properly full dancefloor.', image: 'selfie', imageAlt: site.about.secondaryImageAlt, pos: '50% 30%', crumbs: [{ name: 'About', path: '/about' }] }),
  S.about({ n: '', full: true }),
  S.recordBag(),
  S.testimonials({ tag: 'home' }),
  S.gallery({ n: '' }),
  S.enquiry(),
].join('\n'));

/* ---------------- Packages ---------------- */
{
  const f = S.faqs('home');
  page({ key: 'packages', path: '/packages', title: 'DJ Packages & Prices | From £295 | Meadzy, Portsmouth', description: 'Meadzy DJ packages: The Classic Party from £295, The Meadzy Experience from £495 and The Full Celebration from £695. Sound, lighting and music planning included.', faqs: f.list, crumbs: [{ name: 'Packages', path: '/packages' }] }, [
    S.pageHero({ eyebrowText: 'Packages', title: 'Pick your', titleEm: 'set.', intro: site.packages.intro + ' ' + site.packages.note, crumbs: [{ name: 'Packages', path: '/packages' }], secondary: { href: '#planner', label: 'Plan your night' }, aside: `<ol class="price-stack" role="list">${site.packages.items.map((p) => `<li><a href="#packages"><span class="ps-side tabnum">${p.side}</span><span class="ps-name">${esc(p.name.replace('The ', ''))}</span><span class="ps-price tabnum">£${p.price}</span></a></li>`).join('')}</ol>` }),
    S.packages({ n: '', compare: true }),
    S.planner({ n: '' }),
    f.html,
    S.enquiry(),
  ].join('\n'));
}

/* ---------------- Contact ---------------- */
page({ key: 'contact', path: '/contact', title: 'Contact Meadzy | Check My Date | Portsmouth DJ', description: 'Check if Meadzy is free for your date. Send your event details and Jason will reply within 24 hours with availability and a quote.', crumbs: [{ name: 'Contact', path: '/contact' }] }, [
  S.pageHero({ eyebrowText: 'Contact', title: 'Check my', titleEm: 'date.', intro: `Send your date, venue and what you're celebrating. I'll reply personally ${site.contact.replyPromise} with availability and a quote. Prefer email? ${site.contact.email}.`, crumbs: [{ name: 'Contact', path: '/contact' }], secondary: { href: `mailto:${site.contact.email}`, label: 'Email me instead' } }),
  S.enquiry(),
  S.steps(),
].join('\n'));

/* ---------------- Privacy ---------------- */
page({ key: 'privacy', path: '/privacy', title: 'Privacy | Meadzy', description: 'How Meadzy uses the details you send through the enquiry form.', crumbs: [{ name: 'Privacy', path: '/privacy' }] }, `
<section class="section legal">
  <div class="wrap prose narrow">
    <h1 class="h2">Privacy <em>notice.</em></h1>
    <p>This website is run by Jason, a DJ based in Portsmouth, trading as Meadzy. If you have a question about your data, email <a class="link" href="mailto:${site.contact.email}">${site.contact.email}</a>.</p>
    <h2 class="h3">What I collect</h2>
    <p>When you send the enquiry form I receive your name, email address, event date, event type and venue or town, plus anything optional you choose to add (phone number, guest numbers, package, music and other details).</p>
    <h2 class="h3">Why, and what I do with it</h2>
    <p>I use your details only to reply to your enquiry and, if you book, to plan your event. The legal basis is taking steps at your request before entering into a contract. I never sell your details and there is no mailing list.</p>
    <h2 class="h3">Who else handles it</h2>
    <p>Form messages are delivered to my inbox by Web3Forms. Mixes are hosted on SoundCloud: links open SoundCloud in a new tab, where SoundCloud's own privacy policy applies.</p>
    <h2 class="h3">How long I keep it</h2>
    <p>Enquiries are deleted after 12 months. Booking records are kept for as long as tax law requires.</p>
    <h2 class="h3">Cookies</h2>
    <p>This site sets no cookies of its own and uses no tracking or advertising scripts.</p>
    <h2 class="h3">Your rights</h2>
    <p>You can ask to see, correct or delete the details I hold about you by emailing <a class="link" href="mailto:${site.contact.email}">${site.contact.email}</a>. If you are unhappy with how your data has been handled you can complain to the Information Commissioner's Office at <a class="link" href="https://ico.org.uk" rel="noopener">ico.org.uk</a>.</p>
    <p class="muted small">Last updated December 2026.</p>
  </div>
</section>`);

/* ---------------- Brand / wordmark review (noindex) ---------------- */
page({ key: 'brand', path: '/brand', noindex: true, title: 'Brand proposal | Meadzy', description: 'Wordmark and design system proposal for Meadzy.' }, `
<section class="section brandpage">
  <div class="wrap">
    <p class="eyebrow">For review · not linked from the site</p>
    <h1 class="h2">Wordmark <em>proposal.</em></h1>
    <p class="lede">Drawn from Anton with tightened spacing. A fine groove cuts through the Z like a needle in a record, and the full stop is a 7-inch with a coral label. The MZ monogram works as an avatar, favicon or booth sticker.</p>
    <div class="bp-grid">
      <figure class="bp-card bp-dark"><div class="bp-mark">${brand.wordmark}</div><figcaption>Primary, on ink #101010</figcaption></figure>
      <figure class="bp-card bp-light"><div class="bp-mark">${brand.wordmark}</div><figcaption>Reversed, on paper #F1EDE4</figcaption></figure>
      <figure class="bp-card bp-coral"><div class="bp-mark">${brand.wordmark}</div><figcaption>On coral #FF573D</figcaption></figure>
      <figure class="bp-card bp-dark"><div class="bp-mono">${brand.monogram}</div><figcaption>MZ monogram</figcaption></figure>
      <figure class="bp-card bp-light"><div class="bp-mono" style="--mz-bg:#F1EDE4;--mz-ink:#101010">${brand.monogram}</div><figcaption>Monogram, light</figcaption></figure>
      <figure class="bp-card bp-dark"><div class="bp-old">MEADZY</div><figcaption>Fallback: the current type-only wordmark</figcaption></figure>
    </div>
    <h2 class="h3">Colour</h2>
    <ul class="swatches">
      ${[['Ink', '#101010'], ['Charcoal', '#191919'], ['Ivory', '#F5F0E7'], ['Paper', '#F1EDE4'], ['Coral', '#FF573D'], ['Brass', '#E8B96C'], ['Stone', '#B6B3AD']].map(([n, c]) => `<li><span style="background:${c}"></span><strong>${n}</strong><code>${c}</code></li>`).join('')}
    </ul>
    <h2 class="h3">Type</h2>
    <p class="bp-type-a">Anton — Display</p>
    <p class="bp-type-b"><em>Instrument Serif Italic</em> — accents</p>
    <p class="bp-type-c">Instrument Sans — body copy, forms and navigation. Variable weight 400–700.</p>
  </div>
</section>`);

/* ---------------- 404 ---------------- */
page({ key: '404', path: '/404', file: '404.html', noindex: true, title: 'Page not found | Meadzy' }, `
<section class="section notfound">
  <div class="wrap">
    <p class="eyebrow">404</p>
    <h1 class="h2">This track's <em>not in the crate.</em></h1>
    <p class="lede">The page you were looking for has moved or never existed.</p>
    <div class="hero-ctas"><a class="btn btn-coral btn-lg" href="/">Back to the homepage ${arrow}</a><a class="btn btn-ghost btn-lg" href="/contact">Check my date</a></div>
  </div>
</section>`);

/* ---------------- robots, sitemap, headers ---------------- */
const indexable = pages.filter((p) => !p.noindex || !PROD ? !['brand', '404'].includes(p.key) : false);
writeFileSync(join(DIST, 'robots.txt'), PROD
  ? `User-agent: *\nAllow: /\nDisallow: /brand\n\nSitemap: ${site.seo.siteUrl}/sitemap.xml\n`
  : `User-agent: *\nDisallow: /\n`);
const today = new Date().toISOString().slice(0, 10);
writeFileSync(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexable.map((p) => `  <url><loc>${site.seo.siteUrl}${p.path === '/' ? '/' : p.path}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);

const size = (d) => readdirSync(d).reduce((t, f) => { const p = join(d, f); const s = statSync(p); return t + (s.isDirectory() ? size(p) : s.size); }, 0);
console.log(`Built ${pages.length} pages (${PROD ? 'production' : 'preview, noindex'}) · ${(size(DIST) / 1024).toFixed(0)} KB · v${v}`);
