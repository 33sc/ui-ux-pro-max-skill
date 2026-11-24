(function () {
  var mb = document.getElementById('menu-btn'), mm = document.getElementById('mobile-menu');
  mb.addEventListener('click', function () {
    var open = mm.classList.toggle('open');
    mb.setAttribute('aria-expanded', String(open));
    mb.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mb.innerHTML = '<svg aria-hidden="true"><use href="#' + (open ? 'i-x' : 'i-menu') + '"/></svg>';
  });

  var ab = document.getElementById('ask-btn'), ap = document.getElementById('ask-panel'),
      ac = document.getElementById('ask-close'), af = document.getElementById('ask-form'),
      ai = document.getElementById('ask-input'), al = document.getElementById('ask-log');
  function setAsk(open) { ap.hidden = !open; ab.setAttribute('aria-expanded', String(open)); if (open) ai.focus(); else ab.focus(); }
  ab.addEventListener('click', function () { setAsk(ap.hidden); });
  ac.addEventListener('click', function () { setAsk(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !ap.hidden) setAsk(false); });
  af.addEventListener('submit', function (e) {
    e.preventDefault();
    var q = ai.value.trim(); if (!q) return;
    var me = document.createElement('div'); me.className = 'msg me'; me.textContent = q; al.appendChild(me);
    var bot = document.createElement('div'); bot.className = 'msg bot';
    bot.textContent = 'This design preview is not connected to the assistant. On the live site, your question is answered from familycourt.guide.';
    al.appendChild(bot); ai.value = ''; al.scrollTop = al.scrollHeight;
  });
})();

(function () {
  var btns = document.querySelectorAll('[data-filter]');
  if (!btns.length) return;
  var cards = document.querySelectorAll('.post-card[data-cat]');
  var empty = document.getElementById('posts-empty');
  function apply(cat) {
    var shown = 0;
    btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.filter === cat)); });
    cards.forEach(function (c) { var on = cat === 'all' || c.dataset.cat === cat; c.hidden = !on; if (on) shown++; });
    if (empty) empty.hidden = shown > 0;
  }
  btns.forEach(function (b) { b.addEventListener('click', function () { apply(b.dataset.filter); }); });
  document.querySelectorAll('[data-jump]').forEach(function (a) {
    a.addEventListener('click', function () { apply(a.dataset.jump); });
  });
  function fromHash() {
    var h = location.hash.replace('#', '');
    if (h === 'research-self-help') apply('research');
    else if (h === 'blog') apply('blog');
  }
  window.addEventListener('hashchange', fromHash);
  fromHash();
})();
