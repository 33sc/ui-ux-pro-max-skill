// Reusable page sections. Each returns an HTML string built from content/site.json.
import { site, esc, img, arrow, ext, brand } from './lib.mjs';
import { cover } from './covers.mjs';

const pkgById = Object.fromEntries(site.packages.items.map((p) => [p.id, p]));
const money = (n) => `£${n.toLocaleString('en-GB')}`;
const tick = '<svg class="ico" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export const eyebrow = (n, label) => `<p class="eyebrow"><span class="eyebrow-n">${n}</span>${label}</p>`;

/* ---------- Hero (home) ---------- */
export function hero() {
  const h = site.hero;
  const mix = site.mixes.find((m) => m.id === h.featuredMix);
  return `
<section class="hero" aria-labelledby="hero-h">
  <div class="hero-media" aria-hidden="false">
    ${img(h.image, h.imageAlt, { sizes: '(min-width: 900px) 55vw, 100vw', eager: true, priority: true, cls: 'hero-pic', pos: '38% 30%' })}
  </div>
  <div class="hero-grain" aria-hidden="true"></div>
  <div class="wrap hero-in">
    <p class="hero-kicker reveal">${esc(h.kicker)}</p>
    <h1 id="hero-h" class="hero-h">
      <span class="line"><span>${esc(h.lines[0])}</span></span>
      <span class="line"><span>Your <em>music.</em></span></span>
    </h1>
    <p class="hero-intro reveal">${esc(h.intro)}</p>
    <div class="hero-ctas reveal">
      <a class="btn btn-coral btn-lg" href="#enquire" data-enquire>Check my date ${arrow}</a>
      <a class="btn btn-ghost btn-lg" href="#mixes">Explore the mixes</a>
    </div>
    <ul class="hero-proof reveal" aria-label="What you get">
      ${h.reassurance.map((r) => `<li>${tick}${esc(r)}</li>`).join('')}
    </ul>
    ${site.availability.show ? `<p class="hero-avail reveal"><span class="dot" aria-hidden="true"></span>${esc(site.availability.message)}</p>` : ''}
  </div>
  <a class="hero-now" href="${mix.url}" target="_blank" rel="noopener">
    <span class="hero-now-disc" aria-hidden="true"></span>
    <span class="hero-now-txt"><span class="hero-now-label">Featured mix</span><span class="hero-now-title">${esc(mix.title)}</span><span class="hero-now-cta">Listen on SoundCloud ${ext}<span class="sr-only"> (opens in a new tab)</span></span></span>
  </a>
  <a class="hero-scroll" href="#mixes"><span class="hero-scroll-line" aria-hidden="true"></span>Scroll</a>
</section>`;
}

/* ---------- Page hero (service pages) ---------- */
export function pageHero({ eyebrowText, title, titleEm, intro, image, imageAlt, pos = '50% 40%', ctaLabel = 'Check my date', formType = '', crumbs = [], secondary = { href: '/packages', label: 'See packages' }, aside = '' }) {
  const trail = crumbs.length ? `<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Home</a></li>${crumbs.map((c, i) => i === crumbs.length - 1 ? `<li aria-current="page">${esc(c.name)}</li>` : `<li><a href="${c.path}">${esc(c.name)}</a></li>`).join('')}</ol></nav>` : '';
  return `
<section class="phero" aria-labelledby="phero-h">
  <div class="wrap phero-grid">
    <div class="phero-copy">
      ${trail}
      <p class="hero-kicker">${esc(eyebrowText)}</p>
      <h1 id="phero-h" class="phero-h">${esc(title)}${titleEm ? ` <em>${esc(titleEm)}</em>` : ''}</h1>
      <p class="phero-intro">${esc(intro)}</p>
      <div class="hero-ctas">
        <a class="btn btn-coral btn-lg" href="#enquire" data-enquire${formType ? ` data-event="${esc(formType)}"` : ''}>${esc(ctaLabel)} ${arrow}</a>
        ${secondary ? `<a class="btn btn-ghost btn-lg" href="${secondary.href}"${secondary.ext ? ' target="_blank" rel="noopener"' : ''}>${esc(secondary.label)}${secondary.ext ? `<span class="sr-only"> (opens in a new tab)</span>` : ''}</a>` : ''}
      </div>
      ${site.availability.show ? `<p class="hero-avail"><span class="dot" aria-hidden="true"></span>${esc(site.availability.message)}</p>` : ''}
    </div>
    ${aside ? `<div class="phero-aside">${aside}</div>` : ''}
    ${image ? `<div class="phero-media">${img(image, imageAlt, { sizes: '(min-width: 900px) 45vw, 100vw', eager: true, priority: true, pos })}</div>` : ''}
  </div>
</section>`;
}

/* ---------- Marquee statement ---------- */
export function statement() {
  const g = site.genres.map((x) => `<span>${esc(x)}</span><span class="sep" aria-hidden="true">●</span>`).join('');
  return `
<section class="statement" aria-label="Sound">
  <div class="marquee" aria-hidden="true"><div class="marquee-track">${g}${g}</div></div>
  <div class="wrap">
    <p class="statement-text reveal">${esc(site.statement)}</p>
  </div>
</section>`;
}

/* ---------- Record collection ---------- */
export function mixes({ heading = true, n = '01', all = true } = {}) {
  const list = site.mixes;
  return `
<section class="section mixes" id="mixes" aria-labelledby="mixes-h">
  <div class="wrap">
    ${heading ? `<div class="sec-head">
      ${eyebrow(n, 'Mixes')}
      <h2 id="mixes-h" class="h2">Find your <em>sound.</em></h2>
      <p class="lede">Six sets from my record bag. Have a listen before you book: it's the quickest way to know if we'll get on.</p>
    </div>` : '<h2 id="mixes-h" class="sr-only">All mixes</h2>'}
    <ul class="crate" role="list">
      ${list.map((m, i) => `
      <li class="sleeve reveal" style="--d:${i * 60}ms" data-accent="${m.colors.accent === '#1A1210' ? m.colors.bg : m.colors.accent}">
        <a class="sleeve-link" href="${m.url}" target="_blank" rel="noopener">
          <span class="sleeve-wrap">
            <span class="sleeve-vinyl" aria-hidden="true" style="--label:${m.colors.accent}"></span>
            <span class="sleeve-cover">${cover(m, i)}</span>
          </span>
          <span class="sleeve-meta">
            <span class="sleeve-genre">${esc(m.genre)}${m.length ? ` · <span class="tabnum">${m.length}</span>` : ''}</span>
            <span class="sleeve-title">${esc(m.title)}</span>
            <span class="sleeve-mood">${esc(m.mood)}</span>
            <span class="sleeve-suits"><span class="sr-only">Good for: </span>${esc(m.suits)}</span>
            <span class="sleeve-cta">Listen on SoundCloud ${ext}<span class="sr-only"> (opens in a new tab)</span></span>
          </span>
        </a>
        <a class="sleeve-ask" href="#enquire" data-enquire data-music="${esc(m.genre)}">Ask for this sound <span class="sr-only">(${esc(m.title)})</span>${arrow}</a>
      </li>`).join('')}
    </ul>
    <p class="crate-foot"><a class="link" href="https://soundcloud.com/meadzy333" target="_blank" rel="noopener">All mixes on SoundCloud ${ext}<span class="sr-only"> (opens in a new tab)</span></a>${all ? ` <span class="muted">·</span> <a class="link" href="/mixes">Mix guide</a>` : ''}</p>
  </div>
</section>`;
}

/* ---------- Occasions ---------- */
export function occasions({ n = '02' } = {}) {
  const ev = site.events;
  return `
<section class="section occasions" id="events" aria-labelledby="events-h">
  <div class="wrap">
    <div class="sec-head">
      ${eyebrow(n, 'Events')}
      <h2 id="events-h" class="h2">What's the <em>occasion?</em></h2>
      <p class="lede">Every room is different. Here's how I approach each one.</p>
    </div>
    <div class="occ" data-tabs>
      <div class="occ-tabs" role="tablist" aria-label="Event types">
        ${ev.map((e, i) => `<button type="button" role="tab" id="tab-${e.id}" aria-controls="panel-${e.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"><span class="occ-n tabnum">${e.number}</span>${esc(e.name)}</button>`).join('')}
      </div>
      ${ev.map((e, i) => `
      <div class="occ-panel" role="tabpanel" id="panel-${e.id}" aria-labelledby="tab-${e.id}" tabindex="0"${i === 0 ? '' : ' hidden'}>
        <div class="occ-media">${img(e.image, e.imageAlt, { sizes: '(min-width: 900px) 40vw, 100vw' })}</div>
        <div class="occ-copy">
          <h3 class="h3">${esc(e.heading)}</h3>
          <p>${esc(e.body)}</p>
          <ul class="ticks">${e.points.map((p) => `<li>${tick}${esc(p)}</li>`).join('')}</ul>
          <div class="occ-ctas">
            <a class="btn btn-coral" href="#enquire" data-enquire data-event="${esc(e.formType)}">Check my date ${arrow}</a>
            <a class="link" href="${e.page}">More about ${esc(e.name.toLowerCase())}</a>
          </div>
        </div>
      </div>`).join('')}
    </div>
  </div>
</section>`;
}

/* ---------- About ---------- */
export function about({ n = '03', full = false } = {}) {
  const a = site.about;
  const paras = full ? a.paragraphs : a.paragraphs.slice(0, 4);
  return `
<section class="section about" id="about" aria-labelledby="about-h">
  <div class="wrap about-grid">
    <div class="about-media reveal">
      ${img(a.image, a.imageAlt, { sizes: '(min-width: 900px) 40vw, 100vw' })}
      <p class="about-cap">Jason, Southsea</p>
    </div>
    <div class="about-copy">
      ${eyebrow(n, 'About')}
      <h2 id="about-h" class="h2">${esc(a.heading.replace('Jason.', ''))}<em>Jason.</em></h2>
      ${paras.map((p) => `<p>${esc(p)}</p>`).join('')}
      <ul class="facts">${a.facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
      ${full ? '' : `<a class="link" href="/about">More about Jason ${arrow}</a>`}
    </div>
  </div>
</section>`;
}

/* ---------- Record bag ---------- */
export function recordBag() {
  return `
<section class="section bag" aria-labelledby="bag-h">
  <div class="wrap">
    <div class="sec-head sec-head-row">
      <h2 id="bag-h" class="h2">What's in my <em>record bag?</em></h2>
      <p class="lede">How a night usually moves. I change the order whenever the room tells me to.</p>
    </div>
    <ol class="bag-list">
      ${site.recordBag.map((r, i) => `<li class="reveal" style="--d:${i * 50}ms"><span class="bag-n tabnum">${String(i + 1).padStart(2, '0')}</span><span class="bag-g">${esc(r.genre)}</span><span class="bag-note">${esc(r.note)}</span></li>`).join('')}
    </ol>
  </div>
</section>`;
}

/* ---------- Gallery ---------- */
const galleryItems = [
  { img: 'og', alt: 'Jason DJing under green and red lasers', cap: 'Behind the decks', cls: 'g-wide' },
  { img: 'portrait-graffiti', alt: 'Jason in a cap against a graffiti wall', cap: 'Southsea', cls: 'g-tall' },
  { img: 'food-hall-set', alt: 'Jason DJing in a busy food hall under festoon lights', cap: 'Food hall set', cls: '' },
  { img: 'vaults-set', alt: 'Jason mixing on CDJs in front of a Chilean flag', cap: 'On the CDJs', cls: '' },
  { img: 'hands', alt: 'Hands on a DJ controller in pink light', cap: 'Mid-mix', cls: '' },
  { img: 'selfie', alt: 'Jason smiling outdoors on a sunny day', cap: 'Off duty', cls: 'g-top' },
];
export function gallery({ n = '05' } = {}) {
  return `
<section class="section gallery" id="gallery" aria-labelledby="gallery-h">
  <div class="wrap">
    <div class="sec-head">
      ${eyebrow(n, 'Gallery')}
      <h2 id="gallery-h" class="h2">Behind the <em>decks.</em></h2>
    </div>
    <ul class="g-grid" role="list">
      ${galleryItems.map((g, i) => `
      <li class="g-item ${g.cls} reveal" style="--d:${i * 50}ms">
        <button type="button" class="g-btn" data-lightbox="${i}" aria-label="View larger: ${esc(g.alt)}">
          ${img(g.img, g.alt, { sizes: '(min-width: 900px) 33vw, 50vw' })}
        </button>
        <p class="g-cap">${esc(g.cap)}</p>
      </li>`).join('')}
    </ul>
    <p class="muted small">More photos from recent events are on <a class="link" href="https://www.instagram.com/meadzy333" target="_blank" rel="noopener">Instagram<span class="sr-only"> (opens in a new tab)</span></a>.</p>
  </div>
  <div class="lightbox" role="dialog" aria-modal="true" aria-label="Photo viewer" hidden data-lb>
    <button type="button" class="lb-close" data-lb-close><span aria-hidden="true">×</span><span class="sr-only">Close photo viewer</span></button>
    <button type="button" class="lb-nav lb-prev" data-lb-prev><span aria-hidden="true">←</span><span class="sr-only">Previous photo</span></button>
    <figure class="lb-fig"><img alt="" data-lb-img><figcaption data-lb-cap></figcaption></figure>
    <button type="button" class="lb-nav lb-next" data-lb-next><span aria-hidden="true">→</span><span class="sr-only">Next photo</span></button>
    <script type="application/json" data-lb-data>${JSON.stringify(galleryItems.map((g) => ({ src: `/img/gen/${g.img}-${Math.min(1100, maxW(g.img))}.webp`, alt: g.alt, cap: g.cap })))}</script>
  </div>
</section>`;
}
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib.mjs';
const manifest = JSON.parse(readFileSync(join(ROOT, 'src/img/gen/manifest.json'), 'utf8'));
function maxW(name) { const w = manifest[name].widths; return w.filter((x) => x <= 1100).at(-1); }

/* ---------- Testimonials ---------- */
export function testimonials({ tag = 'home', n = '', part = 'all' } = {}) {
  let list = site.testimonials.filter((t) => t.tags.includes(tag));
  if (part === 'first') list = list.slice(0, 1);
  if (part === 'rest') list = list.slice(1);
  if (!list.length) return '';
  const [first, ...rest] = list;
  const hid = `quotes-h-${part}`;
  const who = (t) => `<cite>${t.name ? `<span class="t-name">${esc(t.name)}</span>` : ''}<span class="t-ctx">${esc(t.context)}</span></cite>`;
  const lead = part !== 'rest';
  return `
<section class="section quotes${part === 'first' ? ' quotes-solo' : ''}" aria-labelledby="${hid}">
  <div class="wrap">
    ${n ? eyebrow(n, 'Kind words') : '<p class="eyebrow">Kind words</p>'}
    <h2 id="${hid}" class="sr-only">What people say</h2>
    ${lead ? `<figure class="q-lead reveal">
      <span class="q-mark" aria-hidden="true">“</span>
      <blockquote><p>${esc(first.quote)}</p></blockquote>
      <figcaption>${who(first)}</figcaption>
    </figure>` : ''}
    ${(lead ? rest : list).length ? `<div class="q-row">${(lead ? rest : list).map((t, i) => `
      <figure class="q-card reveal" style="--d:${i * 70}ms">
        <blockquote><p>${esc(t.quote)}</p></blockquote>
        <figcaption>${who(t)}</figcaption>
      </figure>`).join('')}</div>` : ''}
  </div>
</section>`;
}

/* ---------- Packages ---------- */
export function packages({ n = '04', compare = false, headingLevel = 2 } = {}) {
  const P = site.packages;
  const H = `h${headingLevel}`;
  const val = (v) => v === true ? `<span class="yes">${tick}<span class="sr-only">Included</span></span>` : v === false ? '<span class="no" aria-hidden="true">—</span><span class="sr-only">Not included</span>' : esc(v);
  return `
<section class="section packages" id="packages" aria-labelledby="packages-h">
  <div class="wrap">
    <div class="sec-head">
      ${eyebrow(n, 'Packages')}
      <${H} id="packages-h" class="h2">Pick your <em>set.</em></${H}>
      <p class="lede">${esc(P.intro)}</p>
    </div>
    <ol class="tracklist" role="list">
      ${P.items.map((p) => `
      <li class="track${p.featured ? ' is-featured' : ''} reveal">
        <div class="track-side tabnum" aria-hidden="true">${p.side}</div>
        <div class="track-main">
          ${p.featured ? `<p class="track-flag">${esc(P.featuredLabel)}</p>` : ''}
          <h3 class="track-name">${esc(p.name)}</h3>
          <p class="track-dur">${esc(p.duration)}</p>
          <p class="track-for">${esc(p.for)}</p>
          <ul class="ticks">${p.includes.map((x) => `<li>${tick}${esc(x)}</li>`).join('')}</ul>
        </div>
        <div class="track-price">
          <p class="price"><span class="price-from">From</span><span class="price-n tabnum">${money(p.price)}</span></p>
          <a class="btn ${p.featured ? 'btn-coral' : 'btn-line'}" href="#enquire" data-enquire data-package="${esc(p.name)}">Enquire about this <span class="sr-only">package: ${esc(p.name)}</span>${arrow}</a>
        </div>
      </li>`).join('')}
    </ol>
    ${compare ? `
    <div class="compare-wrap reveal" role="region" aria-label="Package comparison table, scrolls sideways on small screens" tabindex="0">
      <table class="compare">
        <caption class="sr-only">Package comparison</caption>
        <thead><tr><th scope="col"><span class="sr-only">Feature</span></th>${P.items.map((p) => `<th scope="col">${esc(p.name.replace('The ', ''))}<span class="compare-p tabnum">${money(p.price)}</span></th>`).join('')}</tr></thead>
        <tbody>${P.compare.map((r) => `<tr><th scope="row">${esc(r.label)}</th>${r.values.map((v) => `<td>${val(v)}</td>`).join('')}</tr>`).join('')}</tbody>
      </table>
    </div>` : ''}
    <div class="pkg-foot">
      <p class="muted">${esc(P.note)}</p>
      <p class="pkg-help">${esc(P.help)} <a class="link" href="#planner">Plan your night ${arrow}</a></p>
    </div>
  </div>
</section>`;
}

/* ---------- Planner ---------- */
export function planner({ n = '06' } = {}) {
  const P = site.planner;
  const chip = (name, v, type = 'radio') => `<label class="chip"><input type="${type}" name="${name}" value="${esc(v)}"><span>${esc(v)}</span></label>`;
  return `
<section class="section planner" id="planner" aria-labelledby="planner-h">
  <div class="wrap">
    <div class="sec-head">
      ${eyebrow(n, 'Planner')}
      <h2 id="planner-h" class="h2">Plan your <em>night.</em></h2>
      <p class="lede">Four quick questions. I'll suggest a starting package and carry your answers into the enquiry form. No email needed, and you can skip it any time.</p>
    </div>
    <form class="plan" data-planner novalidate>
      <div class="plan-progress" aria-hidden="true"><span data-plan-bar></span></div>
      <p class="plan-count" aria-live="polite" data-plan-count>Step 1 of 4</p>

      <fieldset class="plan-step" data-step="1">
        <legend class="h3">What are you celebrating?</legend>
        <div class="chips">${P.occasions.map((o) => chip('occasion', o)).join('')}</div>
      </fieldset>
      <fieldset class="plan-step" data-step="2" hidden>
        <legend class="h3">What kind of music do you love? <span class="muted small">Pick as many as you like.</span></legend>
        <div class="chips">${P.styles.map((o) => chip('styles', o, 'checkbox')).join('')}</div>
      </fieldset>
      <fieldset class="plan-step" data-step="3" hidden>
        <legend class="h3">What's the atmosphere?</legend>
        <div class="chips">${P.atmospheres.map((o) => chip('atmosphere', o)).join('')}</div>
      </fieldset>
      <fieldset class="plan-step" data-step="4" hidden>
        <legend class="h3">What do you need? <span class="muted small">Pick any that apply.</span></legend>
        <div class="chips">${P.needs.map((o) => chip('needs', o, 'checkbox')).join('')}</div>
      </fieldset>

      <div class="plan-result" data-step="5" hidden tabindex="-1">
        <h3 class="h3" data-plan-pkg></h3>
        <p class="plan-price" data-plan-price></p>
        <ul class="plan-why" data-plan-why></ul>
        <p class="muted small">This is a suggestion, not a quote. Final pricing depends on location, event length and what you need.</p>
        <div class="plan-ctas">
          <a class="btn btn-coral" href="#enquire" data-plan-apply>Use this in my enquiry ${arrow}</a>
          <button type="button" class="btn btn-line" data-plan-restart>Start again</button>
        </div>
      </div>

      <div class="plan-nav" data-plan-nav>
        <button type="button" class="btn btn-line" data-plan-back disabled>Back</button>
        <button type="button" class="btn btn-coral" data-plan-next>Next ${arrow}</button>
        <a class="link plan-skip" href="#enquire">Skip to the form</a>
      </div>
    </form>
    <details class="plan-rules">
      <summary>How does the suggestion work?</summary>
      <ul>
        <li><strong>The Full Celebration</strong> if it's a wedding or you need an extended finish.</li>
        <li><strong>The Meadzy Experience</strong> if you want a microphone, hosting or early setup, or the night builds gradually or mixes moods.</li>
        <li><strong>The Classic Party</strong> for everything else.</li>
        <li>Venue bookings are quoted individually, so I'll suggest talking it through.</li>
      </ul>
    </details>
  </div>
</section>`;
}

/* ---------- Steps ---------- */
export function steps() {
  return `
<section class="section steps" aria-labelledby="steps-h">
  <div class="wrap">
    <h2 id="steps-h" class="h2">How it <em>works.</em></h2>
    <ol class="steps-list">${site.steps.map((s, i) => `<li class="reveal" style="--d:${i * 70}ms"><span class="step-n tabnum">0${i + 1}</span><h3 class="h3">${esc(s.title)}</h3><p>${esc(s.body)}</p></li>`).join('')}</ol>
  </div>
</section>`;
}

/* ---------- FAQ ---------- */
export function faqs(tag = 'home', { n = '' } = {}) {
  const list = site.faqs.filter((f) => f.tags.includes(tag));
  return { list, html: `
<section class="section faq" id="faq" aria-labelledby="faq-h">
  <div class="wrap faq-grid">
    <div>
      ${n ? eyebrow(n, 'FAQs') : ''}
      <h2 id="faq-h" class="h2">Good <em>questions.</em></h2>
      <p class="lede">Something else? Email <a class="link" href="mailto:${site.contact.email}">${site.contact.email}</a>.</p>
    </div>
    <div class="faq-list">
      ${list.map((f) => `<details class="faq-item"><summary><span>${esc(f.q)}</span><span class="faq-ico" aria-hidden="true"></span></summary><div class="faq-a"><p>${esc(f.a)}</p></div></details>`).join('')}
    </div>
  </div>
</section>` };
}

/* ---------- Enquiry form ---------- */
export function enquiry({ n = '' } = {}) {
  const H = 'h2';
  const P = site.planner;
  const opt = (v) => `<option>${esc(v)}</option>`;
  const live = !!site.form.web3formsKey;
  return `
<section class="section enquire" id="enquire" aria-labelledby="enquire-h">
  <div class="wrap enquire-grid">
    <div class="enquire-intro">
      ${n ? eyebrow(n, 'Check my date') : '<p class="eyebrow">Check my date</p>'}
      <${H} id="enquire-h" class="h2">Let's talk about <em>your night.</em></${H}>
      <p class="lede">Tell me what you're planning and I'll reply personally ${site.contact.replyPromise} with availability and a quote.</p>
      <ul class="ticks">
        <li>${tick}No obligation, just a conversation</li>
        <li>${tick}Only five details needed</li>
        <li>${tick}Or email <a class="link" href="mailto:${site.contact.email}">${site.contact.email}</a></li>
      </ul>
      ${site.availability.show ? `<p class="hero-avail"><span class="dot" aria-hidden="true"></span>${esc(site.availability.message)}</p>` : ''}
    </div>
    <form class="form" data-form data-endpoint="${site.form.endpoint}" data-key="${esc(site.form.web3formsKey)}" data-email="${site.contact.email}" novalidate>
      <p class="form-req muted small">Fields marked <span aria-hidden="true">*</span><span class="sr-only">with an asterisk</span> are required.</p>
      <div class="field-row">
        <div class="field">
          <label for="f-name">Your name <span class="req" aria-hidden="true">*</span></label>
          <input id="f-name" name="name" autocomplete="name" required aria-describedby="e-name">
          <p class="err" id="e-name" data-err></p>
        </div>
        <div class="field">
          <label for="f-email">Email <span class="req" aria-hidden="true">*</span></label>
          <input id="f-email" name="email" type="email" autocomplete="email" required aria-describedby="e-email">
          <p class="err" id="e-email" data-err></p>
        </div>
      </div>
      <div class="field-row">
        <div class="field">
          <label for="f-date">Event date <span class="req" aria-hidden="true">*</span></label>
          <input id="f-date" name="date" type="date" required aria-describedby="h-date e-date">
          <label class="check small" id="h-date"><input type="checkbox" name="date_tbc" value="yes" data-date-tbc> Date not confirmed yet</label>
          <p class="err" id="e-date" data-err></p>
        </div>
        <div class="field">
          <label for="f-event">Type of event <span class="req" aria-hidden="true">*</span></label>
          <select id="f-event" name="event_type" required aria-describedby="e-event">
            <option value="">Choose one</option>
            ${P.occasions.map(opt).join('')}
          </select>
          <p class="err" id="e-event" data-err></p>
        </div>
      </div>
      <div class="field">
        <label for="f-venue">Venue or town <span class="req" aria-hidden="true">*</span></label>
        <input id="f-venue" name="venue" autocomplete="address-level2" required aria-describedby="e-venue" placeholder="e.g. The Vaults, Southsea">
        <p class="err" id="e-venue" data-err></p>
      </div>

      <details class="form-more" data-form-more>
        <summary>Add more detail <span class="muted">(optional)</span></summary>
        <div class="form-more-in">
          <div class="field-row">
            <div class="field"><label for="f-phone">Phone</label><input id="f-phone" name="phone" type="tel" autocomplete="tel"></div>
            <div class="field"><label for="f-guests">Roughly how many guests?</label><input id="f-guests" name="guests" inputmode="numeric"></div>
          </div>
          <div class="field">
            <label for="f-package">Package you're interested in</label>
            <select id="f-package" name="package">
              <option value="">Not sure yet</option>
              ${site.packages.items.map((p) => `<option value="${esc(p.name)}">${esc(p.name)} (from ${money(p.price)})</option>`).join('')}
            </select>
          </div>
          <div class="field"><label for="f-music">Music you love</label><input id="f-music" name="music" placeholder="Soul, 80s, house…"></div>
          <div class="field"><label for="f-details">Anything else?</label><textarea id="f-details" name="details" rows="4" placeholder="Timings, must-plays, the vibe you're after…"></textarea></div>
        </div>
      </details>

      <div class="hp" aria-hidden="true"><label>Leave this empty<input type="text" name="botcheck" tabindex="-1" autocomplete="off"></label></div>
      <input type="hidden" name="planner" value="">

      <p class="privacy small muted">I'll only use your details to reply about your event. <a class="link" href="/privacy">Privacy notice</a>.</p>
      <button class="btn btn-coral btn-lg btn-block" type="submit" data-submit><span data-submit-label>Check my date</span> ${arrow}</button>
      <div class="form-status" role="status" aria-live="polite" data-status></div>
      ${live ? '' : '<noscript><p class="small">Please email <a href="mailto:' + site.contact.email + '">' + site.contact.email + '</a> with your date, venue and event.</p></noscript>'}
    </form>
  </div>
</section>`;
}

/* ---------- Service-page helpers ---------- */
export function textBlock({ heading, em, paras = [], points = [], aside = '' }) {
  return `
<section class="section prose-sec">
  <div class="wrap prose-grid">
    <h2 class="h2">${esc(heading)}${em ? ` <em>${esc(em)}</em>` : ''}</h2>
    <div class="prose">
      ${paras.map((p) => `<p>${p}</p>`).join('')}
      ${points.length ? `<ul class="ticks">${points.map((p) => `<li>${tick}${p}</li>`).join('')}</ul>` : ''}
      ${aside}
    </div>
  </div>
</section>`;
}

export function areaBlock() {
  return `
<section class="section area" aria-labelledby="area-h">
  <div class="wrap area-grid">
    <h2 id="area-h" class="h2">Where I <em>play.</em></h2>
    <div>
      <ul class="area-list">${site.brand.serviceArea.map((a) => `<li>${esc(a.replace(/^the /, 'The '))}</li>`).join('')}</ul>
      <p class="muted">Based in ${site.brand.base}. Further afield? Ask, I travel for the right party.</p>
    </div>
  </div>
</section>`;
}

export function ctaBand(text = 'Got a date in mind?', sub = `I reply ${site.contact.replyPromise}.`) {
  return `
<section class="cta-band">
  <div class="wrap cta-band-in">
    <p class="cta-band-h">${esc(text)}</p>
    <p class="muted">${esc(sub)}</p>
    <a class="btn btn-coral btn-lg" href="#enquire" data-enquire>Check my date ${arrow}</a>
  </div>
</section>`;
}

export { brand, pkgById, money };
