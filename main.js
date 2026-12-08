(function () {
  var root = document.documentElement;

  /* ---------- Language (SR / EN) ---------- */
  function getLang() {
    var q = new URLSearchParams(location.search).get('lang');
    if (q === 'sr' || q === 'en') return q;
    try { var s = localStorage.getItem('lang'); if (s === 'sr' || s === 'en') return s; } catch (e) {}
    return 'sr';
  }
  function setLang(l) {
    root.setAttribute('data-lang', l);
    root.setAttribute('lang', l === 'en' ? 'en' : 'sr-Latn');
    try { localStorage.setItem('lang', l); } catch (e) {}
    document.querySelectorAll('[data-set-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-set-lang') === l));
    });
    var t = document.querySelector('meta[name="title-' + l + '"]');
    if (t) document.title = t.getAttribute('content');
  }
  setLang(getLang());
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-set-lang]');
    if (b) setLang(b.getAttribute('data-set-lang'));
  });

  /* ---------- Mobile menu ---------- */
  var menu = document.getElementById('menu');
  if (menu) {
    var opener = document.querySelector('[data-menu-open]');
    function openMenu(o) {
      menu.classList.toggle('is-open', o);
      document.body.style.overflow = o ? 'hidden' : '';
      if (opener) opener.setAttribute('aria-expanded', String(o));
      if (o) { var c = menu.querySelector('[data-menu-close]'); if (c) c.focus(); }
      else if (opener) opener.focus();
    }
    if (opener) opener.addEventListener('click', function () { openMenu(true); });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('[data-menu-close]') || e.target.closest('nav a')) openMenu(false);
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('is-open')) openMenu(false); });
  }

  /* ---------- Accordions: one item open per group ---------- */
  document.querySelectorAll('[data-acc]').forEach(function (group) {
    var items = Array.prototype.slice.call(group.querySelectorAll(':scope > .acc__item'));
    var hover = group.hasAttribute('data-acc-hover');
    function open(i) {
      items.forEach(function (it, j) {
        it.classList.toggle('is-open', i === j);
        var b = it.querySelector('.acc__btn');
        if (b) b.setAttribute('aria-expanded', String(i === j));
      });
    }
    items.forEach(function (it, i) {
      var b = it.querySelector('.acc__btn');
      if (!b) return;
      b.addEventListener('click', function () { open(i); });
      if (hover) b.addEventListener('mouseenter', function () { if (window.matchMedia('(hover: hover)').matches) open(i); });
    });
  });

  /* ---------- Project list preview (desktop) ---------- */
  var plist = document.querySelector('[data-plist]');
  if (plist) {
    var links = plist.querySelectorAll('a');
    var panes = document.querySelectorAll('[data-ppane]');
    function show(i) {
      links.forEach(function (a, j) { a.classList.toggle('is-on', i === j); });
      panes.forEach(function (p, j) { p.hidden = i !== j; });
    }
    links.forEach(function (a, i) {
      a.addEventListener('mouseenter', function () { show(i); });
      a.addEventListener('focus', function () { show(i); });
    });
  }

  /* ---------- Galleries ---------- */
  document.querySelectorAll('[data-gal]').forEach(function (g) {
    var slides = g.querySelectorAll('.gal__slide');
    var caps = g.querySelectorAll('.gal__cap');
    var dots = g.querySelectorAll('.gal__dots span');
    var n = slides.length, cur = 0, x0 = null;
    function go(i) {
      cur = (i + n) % n;
      [slides, caps, dots].forEach(function (list) {
        list.forEach(function (el, j) { el.classList.toggle('is-on', j === cur); });
      });
    }
    g.querySelector('[data-prev]').addEventListener('click', function () { go(cur - 1); });
    g.querySelector('[data-next]').addEventListener('click', function () { go(cur + 1); });
    var box = g.querySelector('.gal__box');
    box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1));
    });
    go(0);
  });

  /* ---------- Annotated hero: scale the 1328px drawing to its box ---------- */
  var heroes = document.querySelectorAll('.chero__scale');
  function fit() {
    heroes.forEach(function (s) {
      var b = s.querySelector('.chero__box');
      if (b) b.style.transform = 'scale(' + Math.min(1, s.clientWidth / 1328) + ')';
    });
  }
  if (heroes.length) { fit(); window.addEventListener('resize', fit); }

  /* ---------- Fixed nav: glass after scroll, light text over dark sections ---------- */
  var top = document.querySelector('.top');
  if (top) {
    var darks = document.querySelectorAll('.proc, .contact');
    var tick = false;
    function paint() {
      tick = false;
      var h = top.offsetHeight, mid = h / 2, dark = false;
      darks.forEach(function (d) { var r = d.getBoundingClientRect(); if (r.top <= mid && r.bottom >= mid) dark = true; });
      top.classList.toggle('is-scrolled', window.scrollY > 8);
      top.classList.toggle('is-dark', dark);
    }
    window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(paint); } }, { passive: true });
    window.addEventListener('resize', paint);
    paint();
  }
})();
