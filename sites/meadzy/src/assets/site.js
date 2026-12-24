/* Meadzy — site behaviour. No dependencies. Everything works without JS except the planner. */
(() => {
  const d = document, html = d.documentElement;
  html.classList.add('js');
  const $ = (s, el = d) => el.querySelector(s);
  const $$ = (s, el = d) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  requestAnimationFrame(() => requestAnimationFrame(() => html.classList.add('is-ready')));

  $$('[data-year]').forEach((n) => { n.textContent = new Date().getFullYear(); });

  /* ---------- sticky header ---------- */
  const header = $('[data-header]');
  const sentinel = $('.sentinel');
  if (header && sentinel && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => header.classList.toggle('is-stuck', !e.isIntersecting)).observe(sentinel);
  }

  /* ---------- in-page nav highlighting (home only) ---------- */
  const navLinks = $$('.nav a[href^="#"]');
  if (navLinks.length && 'IntersectionObserver' in window) {
    const map = new Map(navLinks.map((a) => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        const a = map.get(e.target.id);
        if (a && e.isIntersecting) { navLinks.forEach((l) => l.removeAttribute('aria-current')); a.setAttribute('aria-current', 'true'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, id) => { const s = d.getElementById(id); if (s) io.observe(s); });
    const top = $('.hero'); if (top) new IntersectionObserver(([e]) => { if (e.isIntersecting) navLinks.forEach((l) => l.removeAttribute('aria-current')); }, { rootMargin: '-45% 0px -50% 0px' }).observe(top);
  }

  /* ---------- focus trap helper ---------- */
  const focusables = (root) => $$('a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select,textarea,[tabindex]:not([tabindex="-1"])', root).filter((el) => el.offsetParent !== null || el === d.activeElement);
  function trap(root, onEsc) {
    const h = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); onEsc(); return; }
      if (e.key !== 'Tab') return;
      const f = focusables(root); if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && d.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    root.addEventListener('keydown', h);
    return () => root.removeEventListener('keydown', h);
  }
  let scrollY = 0;
  const lock = () => { scrollY = window.scrollY; html.classList.add('is-locked'); };
  const unlock = () => { html.classList.remove('is-locked'); window.scrollTo(0, scrollY); };

  /* ---------- mobile menu ---------- */
  const menu = $('[data-menu]'), openBtn = $('[data-menu-open]');
  if (menu && openBtn) {
    let release = null;
    const close = (restore = true) => {
      menu.classList.remove('is-open'); menu.hidden = true; openBtn.setAttribute('aria-expanded', 'false');
      release && release(); unlock(); $$('body > :not(.menu)').forEach((n) => n.removeAttribute('inert'));
      if (restore) openBtn.focus();
    };
    const open = () => {
      menu.hidden = false; requestAnimationFrame(() => menu.classList.add('is-open'));
      openBtn.setAttribute('aria-expanded', 'true'); lock();
      $$('body > :not(.menu):not(script)').forEach((n) => n.setAttribute('inert', ''));
      release = trap(menu, () => close());
      $('[data-menu-close]', menu).focus();
    };
    openBtn.addEventListener('click', open);
    $('[data-menu-close]', menu).addEventListener('click', () => close());
    $$('a', menu).forEach((a) => a.addEventListener('click', () => close(false)));
    matchMedia('(min-width: 1101px)').addEventListener('change', (m) => { if (m.matches && !menu.hidden) close(false); });
  }

  /* ---------- tabs (occasions) ---------- */
  $$('[data-tabs]').forEach((root) => {
    const tabs = $$('[role=tab]', root);
    const select = (t, focus = true) => {
      tabs.forEach((x) => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; const p = d.getElementById(x.getAttribute('aria-controls')); p.hidden = !on; if (on) { p.classList.remove('is-in'); void p.offsetWidth; p.classList.add('is-in'); } });
      if (focus) t.focus();
      t.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t, false));
      t.addEventListener('keydown', (e) => {
        const k = e.key; let n = null;
        if (k === 'ArrowRight' || k === 'ArrowDown') n = tabs[(i + 1) % tabs.length];
        if (k === 'ArrowLeft' || k === 'ArrowUp') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (k === 'Home') n = tabs[0]; if (k === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n); }
      });
    });
  });

  /* ---------- lightbox ---------- */
  const lb = $('[data-lb]');
  if (lb) {
    const items = JSON.parse($('[data-lb-data]', lb).textContent);
    const im = $('[data-lb-img]', lb), cap = $('[data-lb-cap]', lb);
    let idx = 0, opener = null, release = null;
    const show = (i) => { idx = (i + items.length) % items.length; im.src = items[idx].src; im.alt = items[idx].alt; cap.textContent = `${items[idx].cap} · ${idx + 1} of ${items.length}`; };
    const close = () => { lb.hidden = true; release && release(); unlock(); $$('body > *').forEach((n) => n.removeAttribute('inert')); opener && opener.focus(); };
    $$('[data-lightbox]').forEach((b) => b.addEventListener('click', () => {
      opener = b; show(+b.dataset.lightbox);
      // move the dialog to <body> so making siblings inert never hides it
      if (lb.parentElement !== d.body) d.body.appendChild(lb);
      lb.hidden = false; lock();
      $$('body > *').forEach((n) => { if (n !== lb && n.tagName !== 'SCRIPT') n.setAttribute('inert', ''); });
      release = trap(lb, close); $('[data-lb-close]', lb).focus();
    }));
    $('[data-lb-close]', lb).addEventListener('click', close);
    $('[data-lb-prev]', lb).addEventListener('click', () => show(idx - 1));
    $('[data-lb-next]', lb).addEventListener('click', () => show(idx + 1));
    lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(idx - 1); if (e.key === 'ArrowRight') show(idx + 1); });
    lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
    let sx = null;
    lb.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (e) => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1)); sx = null; });
  }

  /* ---------- record crate: selected sleeve tints the section ---------- */
  $$('.mixes').forEach((sec) => {
    const set = (li) => { $$('.sleeve', sec).forEach((x) => x.classList.toggle('is-active', x === li)); sec.style.setProperty('--crate-accent', li.dataset.accent); };
    $$('.sleeve', sec).forEach((li) => { li.addEventListener('mouseenter', () => set(li)); li.addEventListener('focusin', () => set(li)); });
  });

  /* ---------- reveal on scroll ---------- */
  const rev = $$('.reveal');
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    rev.forEach((el) => io.observe(el));
  } else rev.forEach((el) => el.classList.add('is-in'));

  /* ---------- enquiry form ---------- */
  const form = $('[data-form]');
  const goToForm = (opts = {}) => {
    if (!form) return;
    if (opts.event) { const s = $('#f-event'); if ([...s.options].some((o) => o.value === opts.event || o.text === opts.event)) s.value = opts.event; }
    if (opts.pkg) { const s = $('#f-package'); s.value = opts.pkg; $('[data-form-more]').open = true; }
    if (opts.music) { $('#f-music').value = opts.music; $('[data-form-more]').open = true; }
    if (opts.details) { const t = $('#f-details'); if (!t.value) t.value = opts.details; $('[data-form-more]').open = true; }
    d.getElementById('enquire').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => { const first = $('#f-name'); first && first.focus({ preventScroll: true }); }, reduce ? 0 : 500);
  };
  $$('[data-enquire]').forEach((a) => a.addEventListener('click', (e) => {
    if (!form) return; // no form on this page: let the link go to the anchor/page
    e.preventDefault();
    goToForm({ event: a.dataset.event, pkg: a.dataset.package, music: a.dataset.music });
    history.replaceState(null, '', '#enquire');
  }));

  if (form) {
    const status = $('[data-status]', form), btn = $('[data-submit]', form), label = $('[data-submit-label]', form);
    const tbc = $('[data-date-tbc]', form), date = $('#f-date', form);
    const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
    date.min = today.toISOString().slice(0, 10);
    tbc.addEventListener('change', () => { date.disabled = tbc.checked; date.required = !tbc.checked; if (tbc.checked) clearErr(date); });

    const rules = {
      name: (v) => v.trim().length >= 2 || 'Please tell me your name.',
      email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Please enter an email address like name@example.com.',
      date: (v, el) => el.disabled || (!!v && v >= el.min) || (v ? 'Please choose a date from today onwards.' : 'Please choose a date, or tick “Date not confirmed yet”.'),
      event_type: (v) => !!v || 'Please choose the type of event.',
      venue: (v) => v.trim().length >= 2 || 'Please add the venue or town.',
    };
    const errEl = (el) => d.getElementById(el.getAttribute('aria-describedby').split(' ').find((x) => x.startsWith('e-')));
    function setErr(el, msg) { el.setAttribute('aria-invalid', 'true'); errEl(el).textContent = msg; }
    function clearErr(el) { el.removeAttribute('aria-invalid'); const e = errEl(el); if (e) e.textContent = ''; }
    const check = (el) => { const r = rules[el.name]; if (!r) return true; const ok = r(el.value, el); ok === true ? clearErr(el) : setErr(el, ok); return ok === true; };
    Object.keys(rules).forEach((n) => { const el = form.elements[n]; el.addEventListener('blur', () => { if (el.value || el.hasAttribute('aria-invalid')) check(el); }); el.addEventListener('input', () => { if (el.hasAttribute('aria-invalid')) check(el); }); });

    const data = () => Object.fromEntries(new FormData(form).entries());
    const summary = (o) => [
      `Name: ${o.name}`, `Email: ${o.email}`, `Date: ${o.date_tbc ? 'Not confirmed yet' : o.date}`, `Event: ${o.event_type}`, `Venue/town: ${o.venue}`,
      o.phone && `Phone: ${o.phone}`, o.guests && `Guests: ${o.guests}`, o.package && `Package: ${o.package}`, o.music && `Music: ${o.music}`, o.details && `Details: ${o.details}`, o.planner && `Planner: ${o.planner}`,
    ].filter(Boolean).join('\n');
    const mailto = (o) => `mailto:${form.dataset.email}?subject=${encodeURIComponent(`Date check: ${o.event_type || 'event'} ${o.date_tbc ? '(date TBC)' : o.date || ''}`.trim())}&body=${encodeURIComponent(summary(o) + '\n')}`;
    const say = (kind, htmlStr) => { status.className = `form-status is-${kind}`; status.innerHTML = htmlStr; };
    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    let busy = false;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (busy) return;
      const fields = Object.keys(rules).map((n) => form.elements[n]);
      const bad = fields.filter((el) => !check(el));
      if (bad.length) { say('err', `Please check ${bad.length === 1 ? 'the highlighted field' : `the ${bad.length} highlighted fields`}.`); bad[0].focus(); return; }
      const o = data();
      if (o.botcheck) return; // honeypot filled: silently ignore

      const key = form.dataset.key;
      if (!key) {
        // Online delivery not switched on: never pretend to send. Hand over to the visitor's email app.
        say('info', `<h3>Nearly there</h3><p>Online sending isn't switched on yet, so I've opened your email app with your details filled in. Just press send.</p><p>Nothing opened? Email <a href="${mailto(o)}">${esc(form.dataset.email)}</a>.</p>`);
        window.location.href = mailto(o);
        return;
      }

      busy = true; btn.disabled = true; btn.setAttribute('aria-busy', 'true'); label.textContent = 'Sending…'; say('info', 'Sending your enquiry…');
      const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), 15000);
      try {
        const payload = { access_key: key, subject: `Date check: ${o.event_type} · ${o.date_tbc ? 'date TBC' : o.date} · ${o.venue}`, from_name: 'meadzy.com', replyto: o.email, botcheck: '', ...o };
        delete payload.botcheck; payload.botcheck = '';
        const res = await fetch(form.dataset.endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload), signal: ctrl.signal });
        let json = {}; try { json = await res.json(); } catch (_) {}
        if (res.ok && json.success === true) {
          form.classList.add('is-sent');
          say('ok', `<h3>Thanks, ${esc(o.name.split(' ')[0])}. Your enquiry has been sent.</h3><p>I'll reply to ${esc(o.email)} ${'within 24 hours'} with availability and a quote. This isn't a booking yet: nothing is confirmed until we've both agreed.</p>`);
          status.setAttribute('tabindex', '-1'); status.focus();
        } else {
          throw new Error(json.message || `HTTP ${res.status}`);
        }
      } catch (err) {
        say('err', `<h3>Sorry, that didn't send.</h3><p>Nothing has been received yet. Please try again, or <a href="${mailto(o)}">email your details to ${esc(form.dataset.email)}</a>.</p>`);
        busy = false; btn.disabled = false; btn.removeAttribute('aria-busy'); label.textContent = 'Try again';
      } finally { clearTimeout(timer); }
    });
  }

  /* ---------- planner ---------- */
  const plan = $('[data-planner]');
  if (plan) {
    const steps = $$('[data-step]', plan), bar = $('[data-plan-bar]', plan), count = $('[data-plan-count]', plan);
    const back = $('[data-plan-back]', plan), next = $('[data-plan-next]', plan), nav = $('[data-plan-nav]', plan);
    let step = 1;
    const vals = (n) => $$(`[name="${n}"]:checked`, plan).map((i) => i.value);
    const go = (n) => {
      step = n;
      steps.forEach((s) => { s.hidden = +s.dataset.step !== n; });
      bar.style.width = `${Math.min(n, 4) * 25}%`;
      count.textContent = n <= 4 ? `Step ${n} of 4` : 'A good place to start';
      back.disabled = n === 1; nav.hidden = n === 5;
      next.innerHTML = n === 4 ? 'See my suggestion <span class="arr" aria-hidden="true">→</span>' : 'Next <span class="arr" aria-hidden="true">→</span>';
      const target = n === 5 ? $('.plan-result', plan) : $('legend', steps[n - 1]);
      if (n === 5) target.focus({ preventScroll: true });
    };
    const PK = { classic: ['The Classic Party', 295], experience: ['The Meadzy Experience', 495], full: ['The Full Celebration', 695] };
    function suggest() {
      const occ = vals('occasion')[0] || '', atm = vals('atmosphere')[0] || '', needs = vals('needs');
      const why = [];
      if (occ === 'Venue booking') return { venue: true, why: ['Venue nights and residencies are quoted individually, depending on how often and how long you need me.'] };
      if (occ === 'Wedding') why.push('Weddings usually need music from the drinks reception to the last song, plus timings coordinated on the day.');
      if (needs.includes('Extended finish')) why.push('You asked for an extended finish.');
      if (why.length) return { pkg: 'full', why };
      if (needs.includes('Microphone')) why.push('A wireless mic for speeches is included.');
      if (needs.includes('Hosting')) why.push('Hosting and crowd engagement are included.');
      if (needs.includes('Early setup')) why.push('Early setup before guests arrive is included.');
      if (atm === 'A gradual build') why.push('Up to 5 hours gives the night room to build gradually.');
      if (atm === 'A mixture throughout') why.push('Up to 5 hours leaves room to move between moods.');
      if (why.length) return { pkg: 'experience', why };
      return { pkg: 'classic', why: ['3 hours of music with sound, party lighting and playlist planning covers what you described.'] };
    }
    let current = null;
    function result() {
      const r = suggest(); current = r;
      $('[data-plan-pkg]', plan).textContent = r.venue ? "Let's talk it through" : PK[r.pkg][0];
      $('[data-plan-price]', plan).textContent = r.venue ? 'Quoted individually' : `From £${PK[r.pkg][1]}`;
      $('[data-plan-why]', plan).innerHTML = r.why.map((w) => `<li>${w}</li>`).join('');
    }
    next.addEventListener('click', () => { if (step < 4) go(step + 1); else { result(); go(5); } });
    back.addEventListener('click', () => go(Math.max(1, step - 1)));
    $('[data-plan-restart]', plan).addEventListener('click', () => { plan.reset(); go(1); $('legend', steps[0]).scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }); });
    $$('input[type=radio]', plan).forEach((r) => r.addEventListener('change', () => { if (step < 4) setTimeout(() => go(step + 1), reduce ? 0 : 220); }));
    $('[data-plan-apply]', plan).addEventListener('click', (e) => {
      if (!form) return; e.preventDefault();
      const occ = vals('occasion')[0], styles = vals('styles'), atm = vals('atmosphere')[0], needs = vals('needs');
      const summaryTxt = [occ && `Occasion: ${occ}`, styles.length && `Music: ${styles.join(', ')}`, atm && `Atmosphere: ${atm}`, needs.length && `Needs: ${needs.join(', ')}`, current && !current.venue && `Suggested: ${PK[current.pkg][0]}`].filter(Boolean).join(' · ');
      form.elements.planner.value = summaryTxt;
      goToForm({ event: occ, pkg: current && !current.venue ? PK[current.pkg][0] : '', music: styles.join(', '), details: [atm && `Atmosphere: ${atm}`, needs.length && `Needs: ${needs.join(', ')}`].filter(Boolean).join('\n') });
    });
  }

  /* ---------- mobile booking bar ---------- */
  const bar = $('[data-book-bar]');
  if (bar) {
    bar.hidden = false;
    const enq = d.getElementById('enquire'), hero = $('.hero, .phero');
    let heroOut = false, formIn = false;
    const upd = () => bar.classList.toggle('is-on', heroOut && !formIn);
    if ('IntersectionObserver' in window) {
      if (hero) new IntersectionObserver(([e]) => { heroOut = !e.isIntersecting; upd(); }).observe(hero); else heroOut = true;
      if (enq) new IntersectionObserver(([e]) => { formIn = e.isIntersecting; upd(); }, { rootMargin: '0px 0px -20% 0px' }).observe(enq);
      // hide while the on-screen keyboard is likely open
      d.addEventListener('focusin', (e) => { if (e.target.matches('input,select,textarea')) html.classList.add('kb-open'); });
      d.addEventListener('focusout', () => html.classList.remove('kb-open'));
      const foot = $('.site-footer'); if (foot) new IntersectionObserver(([e]) => { bar.style.visibility = e.isIntersecting ? 'hidden' : ''; }).observe(foot);
    }
  }
})();
