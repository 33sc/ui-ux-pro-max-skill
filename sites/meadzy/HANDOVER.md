# Meadzy redesign — handover

**Concept:** *Your people. Your music.*
**Status:** built, tested and deployed as a **separate preview**. The live site at meadzy.com has **not** been touched.
**Preview URL:** https://meadzy-redesign.vercel.app (noindex)
**Source:** `sites/meadzy/` on branch `claude/zen-ritchie-110f5v` of `33sc/ui-ux-pro-max-skill`.

---

## 1. What changed

| Area | Before | Now |
|---|---|---|
| Brand | Pink, Bebas Neue, Poppins | Ink, ivory and coral. Anton display, Instrument Sans body, Instrument Serif italic accents. Proposed new SVG wordmark and MZ monogram (§3) |
| Structure | One long page | Home, plus 4 service pages, Mixes, About, Packages, Contact, Privacy, 404 and a private brand review page |
| Mixes | Embedded players | A "record crate" of 6 original sleeve designs. Hovering or focusing a sleeve slides the record out and tints the section in that sleeve's colour. Each sleeve links to the real track on SoundCloud, and "Ask for this sound" carries the genre into the form. No fake players, no hosted audio |
| Events | Generic | "What's the occasion?" with 6 event types, each with its own copy. Every CTA preselects the event type in the form |
| Packages | Cards | A track-list layout plus a comparison table on /packages. Prices unchanged. Each "Enquire" button preselects that package |
| Planner | — | "Plan your night": 4 steps with visible rules (§5). Answers carry into the form. Can be skipped |
| Form | Name, email, message | "Check my date". 5 required fields, 5 optional ones behind "Add more detail". Inline validation, loading, success and failure states, double-submit guard, honeypot, privacy line. **Never shows success unless the backend accepted the enquiry** |
| About | Included the "4 kids" stat | "Hi, I'm Jason." The stat is gone; "dad of four" now sits naturally in the full bio on /about |
| Gallery | — | "Behind the decks", 6 real photos, accessible lightbox (keyboard, swipe, focus trap) |
| Testimonials | 4 quotes | The same 4 genuine quotes, nothing added. Luke's sits straight after the events section; the rest come later, before the FAQs. The fourth, anonymous birthday quote is taken word for word from the current site |
| FAQs | — | 14 FAQs, answered only from information already on your sites |
| Footer | — | "See you on the dancefloor.", oversized wordmark, links, dynamic year, Southsea Design Co. credit (unchanged) |
| SEO | Single page | Unique titles and descriptions, canonical tags, Open Graph, sitemap, robots, honest schema (§8), 301/308 redirects from old URLs |

Copy is British English throughout. None of these phrases appear: "Elevate your event", "Unforgettable experiences", "Taking your event to the next level", "Where music meets magic", "More than just a DJ".

## 2. Screenshots

All in `sites/meadzy/screenshots/`:

| | |
|---|---|
| `00-baseline-current-desktop.jpg` / `-mobile.jpg` | The current live site, for comparison |
| `01-home-desktop.jpg` | Hero, 1440px |
| `02-home-mobile.jpg` | Hero, 390px |
| `03-mixes-desktop.jpg` | Record crate |
| `04-occasions-desktop.jpg` | "What's the occasion?" |
| `05-packages-desktop.jpg` | Track-list packages |
| `06-planner-result.jpg` | Planner suggestion |
| `07-form-errors-mobile.jpg` | Form validation |
| `08-menu-mobile.jpg` | Full-screen mobile menu |
| `09-wedding-desktop.jpg` | Wedding service page |
| `10-packages-page-mobile.jpg` | /packages on mobile |
| `11-wordmark-proposal.jpg` | Wordmark, monogram, colour and type |
| `12-footer-desktop.jpg` | Footer |
| `13-home-full-mobile.jpg` | Whole homepage at 390px |

## 3. Wordmark (proposal — needs your sign-off)

- **Wordmark:** "MEADZY" drawn from Anton (SIL Open Font Licence) with tightened spacing. At large sizes a fine groove cuts the Z's diagonal, like a needle in a record. The full stop is a small 7-inch record with a coral label. At header size the groove is switched off so the name stays crisp.
- **Monogram:** "MZ" set on a record label with grooves. Use it as an avatar, favicon or booth sticker.
- **Files:** `src/brand/wordmark.svg`, `monogram.svg` and `favicon.svg`. Colours follow CSS variables, so one file covers light and dark backgrounds.
- **Review page:** `/brand` (noindex, not linked) shows it on ink, paper and coral next to the **fallback**, the current type-only "MEADZY".
- **To regenerate:** `pip install fonttools brotli`, then `python3 scripts/brand.py`.
- **If you'd rather keep the old mark:** swap `src/brand/wordmark.svg` for a plain-text version. Nothing else changes.

## 4. Design system

| Token | Value | Use |
|---|---|---|
| Ink | `#101010` | Page background |
| Charcoal | `#191919` | Alternate sections (packages, planner) |
| Ivory | `#F5F0E7` | Text on dark |
| Paper | `#F1EDE4` | Light sections (About, form) |
| Coral | `#FF573D` | Primary action and accent. On paper, text uses darker `#B3341C` / `#C63E25` for contrast |
| Brass | `#E8B96C` | Availability, durations |
| Stone | `#B6B3AD` | Secondary text |
| Border | `rgba(255,255,255,.12)` | Rules and dividers |

- **Type:** Anton (display, uppercase), Instrument Sans variable (body, 400–700) and Instrument Serif Italic (one accent word per heading). All three are self-hosted WOFF2, about 70 KB in total. No Google Fonts requests.
- **Spacing:** 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 / 96 / 144 px. Section padding is `clamp(72px, 10vw, 152px)`.
- **Radius:** 14px for cards and photos, pill-shaped buttons.
- **Motion:** gentle reveals on scroll, the headline sliding up on load, a spinning disc on the featured mix and a slow genre ticker. Everything stops under `prefers-reduced-motion`.
- **Components:** buttons (coral / ghost / line), chips, ticks list, record sleeve, track row, FAQ accordion, tabs, lightbox, form fields, mobile booking bar.

## 5. How the planner suggests a package

The rules are shown to visitors under "How does the suggestion work?":

1. **Venue booking** → "Let's talk it through", quoted individually. No package is suggested.
2. **Wedding**, or **Extended finish** ticked → **The Full Celebration**.
3. Otherwise, if **Microphone**, **Hosting** or **Early setup** is ticked, or the atmosphere is **A gradual build** or **A mixture throughout** → **The Meadzy Experience**.
4. Anything else → **The Classic Party**.

Each result lists the specific reasons. "Use this in my enquiry" fills in the event type, package and music fields, adds the answers to the details box, and attaches a one-line summary to the enquiry. It is labelled "a suggestion, not a quote". The rules live in `src/assets/site.js` (function `suggest`).

## 6. Verified vs not verified

**Verified by automated tests** (`tests/run.mjs`, 374 checks, all passing):

- Every page loads, with one h1, a title, a description, a canonical tag, valid JSON-LD, no duplicate ids, no broken images and no console errors.
- No horizontal scrolling at 320, 360, 375, 390, 414, 430, 768, 1024, 1280, 1440 and 1920px, on all 12 pages.
- Mobile menu: opens, focus moves inside, Tab and Shift+Tab stay trapped, Escape closes and returns focus, page scroll locks and unlocks, links close the menu.
- Tabs work with arrow keys, Home and End. Lightbox works with keyboard, focus trap and return focus.
- Event and package CTAs preselect the form. All six planner rules produce the right package and carry into the form. The skip link works.
- Form:
  - required-field errors and focus management
  - email format check
  - "date not confirmed" option
  - with no key, it never shows success and sends nothing
  - simulated backend replies (HTTP 500, `success:false`, network failure) show an honest error and re-enable the button
  - simulated success shows success
  - a double submit sends one request
  - the honeypot blocks bots
- Reduced motion shows all content with no animation. The skip link is the first tab stop.
- Accessibility: axe-core WCAG 2.0/2.1/2.2 A and AA scans at 1440 and 390px on all 12 pages report zero violations. The Southsea credit block is excluded because it must stay unchanged.
- Old URLs redirect: `/parties`, `/corporate` and `/venues`.

**Not verified / not possible without you:**

- **Real enquiry delivery.** There is no Web3Forms access key yet, so the form hands enquiries to the visitor's email app (pre-filled to vibes@meadzy.com) and says so. No live test enquiry has been sent.
- **SoundCloud links:** taken from your messages and the old site, not opened from here (SoundCloud is not reachable from this environment). Click each one once.
- **Real devices:** tested in headless Chromium only. Not yet tried on a real iPhone/Safari or Android.
- **Lighthouse on Vercel:** the scores below are from a local server. Vercel adds compression and HTTP/2, so live numbers should be the same or better, but they haven't been measured.

## 7. Performance and accessibility (Lighthouse 12, local server, production build)

| Page | Device | Perf | A11y | Best practice | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|---|
| Home | Mobile | 96 | 100 | 100 | 100 | 2.6 s | 0 | 40 ms |
| Home | Desktop | 100 | 100 | 100 | 100 | 0.6 s | 0 | 0 ms |
| Wedding | Mobile | 98 | 100 | 100 | 100 | 2.4 s | 0.001 | 0 ms |
| Wedding | Desktop | 98 | 100 | 100 | 100 | 0.5 s | 0.097 | 0 ms |
| Packages | Mobile | 99 | 100 | 100 | 100* | 2.1 s | 0.001 | 0 ms |

\*Preview builds score SEO 66–69 **on purpose**: they carry `noindex`. The production build scores 100.

- **Page weight:** the home page loads in 8 requests: HTML, CSS, JS, 3 fonts, the AVIF hero and the first event photo. That is 266 KB uncompressed, or about 156 KB with the gzip compression Vercel applies (HTML 22 KB, CSS 10 KB, JS 6.5 KB). Other photos load lazily as you scroll.
- **Assets:** no frameworks, no third-party scripts and no cookies. JS is one file (6.5 KB gzipped).
- **Images:** responsive AVIF and WebP at 360–1200px, never upscaled.

## 8. SEO summary

- **Canonical domain:** `https://meadzy.com`. www already redirects to the apex on Vercel.
- **Titles and descriptions:** unique for every page.

| Page | Target search |
|---|---|
| `/` | Wedding, party and event DJ in Portsmouth, Southsea and Hampshire |
| `/wedding-dj-portsmouth` | Wedding DJ Portsmouth / Southsea |
| `/party-dj-portsmouth` | Party and birthday DJ Portsmouth |
| `/corporate-event-dj` | Corporate and Christmas party DJ, Hampshire |
| `/venue-dj` | DJ for bars, pubs and venues, Southsea |
| `/mixes`, `/about`, `/packages`, `/contact`, `/privacy` | Supporting pages |

- **Schema:**
  - `EntertainmentBusiness`: name, founder, email, area served, price range £295–£695+, social profiles and locality "Southsea, Portsmouth". **No street address.**
  - `Service` with `Offer`s on service pages, using the real package prices.
  - `FAQPage` with the visible FAQs.
  - `BreadcrumbList`.
  - **No ratings or review schema.**
- **Open Graph:** a real photo for every page.
- **Sitemap and robots:** `sitemap.xml` lists the 10 public pages. `robots.txt` allows everything except `/brand`. On preview builds `robots.txt` disallows everything and every page has `noindex`.
- **Redirects:**
  - `/parties` → `/party-dj-portsmouth`
  - `/corporate` → `/corporate-event-dj`
  - `/venues` → `/venue-dj`
  - `/weddings` → `/wedding-dj-portsmouth`
  - `/privacy` kept

## 9. Seven-persona review

| Persona | What they need | How the site answers | Still open |
|---|---|---|---|
| Couple planning a wedding | Trust, music for every age, speeches | Wedding page, planning steps, do-not-play promise, mic, Full Celebration | No wedding-specific testimonial or photos yet (§10) |
| Parent booking a 50th | Price, simplicity | Prices visible, planner, 5-field form | — |
| Office manager | Clean sets, invoice, timings | Corporate page: radio edits, PO-friendly invoice, written quote | Insurance/PAT questions deliberately unanswered until you confirm (§11) |
| Bar or venue owner | Fit for their room, regular slots | Venue page, quote from Luke at The Vaults, "quoted individually" | Venue rates not published |
| Phone-only visitor | Speed, thumb reach | LCP 2.4–2.6 s on throttled mobile, sticky "Check my date" bar, 44px+ tap targets | — |
| Screen-reader / keyboard user | Full access | WCAG 2.2 AA scans clean, focus traps, skip link, labelled controls | Real VoiceOver/NVDA pass recommended |
| Jason (editing) | Change things without code | Everything lives in `content/site.json` (§12) | — |

## 10. Photography shot list

The current photos are real, but they were mostly taken in bars and at home. Most valuable first:

1. **Hero replacement:** Jason at the decks at a real event, wide, landscape, crowd softly out of focus, warm light. Leave space on the left for the headline.
2. **A full dancefloor** at a Meadzy event, taken from behind the decks (with permission from the venue and guests).
3. **Wedding set-up:** booth and lights in a wedding venue before guests arrive.
4. **Detail shots:** hands on CDJs, a record bag, the mic, cables neatly done.
5. **Corporate:** a clean set-up in a function room.
6. **Portrait:** a relaxed new headshot in natural light, landscape and portrait crops.
7. **Venue logos/exteriors** only where you have permission to show them.

Please don't use stock crowd photos presented as Meadzy events.

## 11. Missing information checklist (nothing below is on the site until you confirm)

**Must have before launch**
- [ ] **Web3Forms access key** (free at web3forms.com, set up with vibes@meadzy.com). Paste it into `form.web3formsKey` in `content/site.json`. Until then the form hands enquiries to email.
- [ ] Approve or reject the **new wordmark** (or keep the fallback).
- [ ] Confirm **"Recommended"** on The Meadzy Experience is fine. The brief allowed "Most popular" only if true, so I used the neutral "Recommended". It is editable as `packages.featuredLabel`.
- [ ] Confirm prices show as **"From £295 / £495 / £695"**. The figures are unchanged; "From" matches the existing note "Final pricing depends on location, event length and what you need". Tell me if you'd rather drop "From".
- [ ] Confirm **"Now taking bookings for 2027"** (`availability.message`, or set `show` to false).
- [ ] Click each **SoundCloud link** once.

**From the old site — kept off the new one until you confirm they're still true**
- [ ] Old prices: £325, corporate £395, venue nights £300, conference from £1,195, December +£100, NYE from £795
- [ ] £50 off Sunday to Thursday
- [ ] £50 deposit, balance 7 days before
- [ ] £75 per hour extra time
- [ ] Travel included locally
- [ ] Sundown Sounds DJ covers if you're ill
- [ ] Weddings "on request"

**Would strengthen the site**
- [ ] A wedding testimonial and a corporate testimonial (real, with permission)
- [ ] The crowd photo used on the previous site: is it from a Meadzy event? It isn't used here because I couldn't verify it.
- [ ] Insurance (public liability) and PAT testing: only add if true
- [ ] Phone number (the `contact.phone` field is ready but empty)
- [ ] Mix lengths for House, 80s and Humpday Housin' (shown when filled in)
- [ ] Google Business Profile link, if you have one

## 12. Editing content

Everything visitors read lives in **`content/site.json`**: prices, package contents, mixes, events, testimonials, FAQs, bio, availability, email, socials and planner options.

1. Edit `content/site.json`. Keep the quotes and commas valid; jsonlint.com will check it.
2. Commit the change. If the project is connected to Git on Vercel, it rebuilds by itself. Otherwise redeploy.
3. To check locally:

```bash
cd sites/meadzy
```

```bash
npm run build
```

```bash
npm run serve
```

Then open http://localhost:4321.

Common edits:

- **Prices:** `packages.items[].price` (the comparison table and schema update too).
- **New mix:** add an entry to `mixes`. `art` picks a sleeve design: soul, disco, house, eighties, latin or humpday. Pick the three `colors` yourself.
- **Testimonial:** add to `testimonials`. `tags` chooses the pages it shows on: home, wedding, party, corporate, venue.
- **FAQ:** add to `faqs`, with `tags` the same way.
- **Photos:** drop a JPG into `src/img/`, run `python3 scripts/images.py`, then refer to it by file name (without extension).

Tests:

```bash
npm run serve
```

In a second terminal:

```bash
node tests/run.mjs
```

To include the accessibility scan, set `AXE=/path/to/axe.min.js`.

## 13. Launch requirements (when you're happy)

1. Add the Web3Forms key and send **one** real test enquiry yourself. Check it arrives at vibes@meadzy.com.
2. Decide on the wordmark, the "Recommended" label and "From" pricing (§11).
3. Build for production with `SITE_ENV=production` (`npm run build:prod`). On Vercel this happens by itself only for a production deployment whose production domain is meadzy.com; every other deployment, including the separate preview project, stays noindex. This removes `noindex` and opens `robots.txt`.
4. Point meadzy.com at the new deployment (the domain is already on Vercel). **I have not done this.** It is your call, and it replaces the current live site.
5. After launch:
   - submit `https://meadzy.com/sitemap.xml` in Google Search Console
   - check `/parties`, `/corporate` and `/venues` redirect
   - run Lighthouse on the live URL

## Preview deployment

**https://meadzy-redesign.vercel.app**

- A separate Vercel project, `meadzy-redesign`. It builds from `sites/meadzy` on the `claude/zen-ritchie-110f5v` branch.
- The `meadzy-live` project and the meadzy.com domain have not been touched.
- Checked on the live preview: every page carries `noindex`, and robots.txt is `Disallow: /`. The build only becomes indexable when it is a production deployment whose production domain is meadzy.com.
- Vercel labels this deployment "production", but that only means production for the `meadzy-redesign` project. It has nothing to do with meadzy.com.
