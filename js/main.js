/* Core Ignite Steel — behaviour (works without GSAP). Animation lives in animations.js. */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  document.documentElement.classList.add('js');
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* Header solid state */
  var header = $('[data-header]');
  function onScroll() { header.classList.toggle('is-solid', window.scrollY > 40); }
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  /* Mobile menu */
  var btn = $('.menu-btn'), menu = $('#menu');
  function setMenu(open) {
    btn.setAttribute('aria-expanded', open); btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open; document.body.style.overflow = open ? 'hidden' : '';
    if (window.CIS && window.CIS.pause) window.CIS.pause(open);
  }
  btn.addEventListener('click', function () { setMenu(btn.getAttribute('aria-expanded') !== 'true'); });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 760) setMenu(false); });

  /* In-page links use the smoother when present */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href'); if (!id || id === '#') return;
      var t = id === '#top' ? 0 : $(id); if (t === null) return;
      e.preventDefault();
      if (window.CIS && window.CIS.scrollTo) window.CIS.scrollTo(t);
      else if (t === 0) window.scrollTo({ top: 0, behavior: 'smooth' }); else t.scrollIntoView({ behavior: 'smooth' });
    });
  });

  /* Perforation "laser-cut dissolve": circle grid, radius shrinks left to right */
  $$('[data-perf]').forEach(function (el) {
    var cols = 8, rows = 16, W = 400, H = 800, s = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true">';
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      var k = 1 - c / (cols - 1), rad = 1.6 + k * 6.4;
      s += '<circle class="pf" cx="' + (25 + c * 50) + '" cy="' + (25 + r * 50) + '" r="' + rad.toFixed(1) + '"/>';
    }
    el.innerHTML = s + '</svg>';
  });

  /* Capabilities: tabs (hover/focus/click), 120 ms debounce on hover */
  var svcs = $$('.svc'), btns = $$('.svc__btn'), layers = $$('.svc-layer'), bars = $$('.svc-progress i'), count = $('[data-svc-count]');
  var current = 0, hoverT;
  function setSvc(i) {
    if (i === current) return;
    var prev = layers[current], next = layers[i];
    svcs.forEach(function (s, n) { s.classList.toggle('is-active', n === i); });
    btns.forEach(function (b, n) { b.setAttribute('aria-selected', n === i); b.tabIndex = n === i ? 0 : -1; });
    bars.forEach(function (b, n) { b.classList.toggle('is-active', n === i); });
    if (count) count.textContent = '0' + (i + 1) + ' / 06 · placeholder imagery';
    next.hidden = false; next.classList.add('is-active'); prev.classList.remove('is-active');
    var done = function () { prev.hidden = true; };
    if (window.CIS && window.CIS.wipe) window.CIS.wipe(prev, next, i > current, done); else done();
    current = i;
  }
  btns.forEach(function (b, i) {
    b.addEventListener('click', function () { setSvc(i); });
    b.addEventListener('focus', function () { setSvc(i); });
    b.addEventListener('mouseenter', function () { clearTimeout(hoverT); hoverT = setTimeout(function () { setSvc(i); }, 120); });
    b.addEventListener('mouseleave', function () { clearTimeout(hoverT); });
    b.addEventListener('keydown', function (e) {
      var n = e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowUp' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? btns.length - 1 : null;
      if (n === null) return; e.preventDefault(); n = (n + btns.length) % btns.length; btns[n].focus();
    });
  });

  /* Contact form: client-side validation. Needs a real endpoint before launch (see BUILD.md). */
  var form = $('#inquiry'), status = $('.form__status');
  if (form) {
    var upload = $('.upload', form), fileInput = $('input[type=file]', form), fileLabel = $('[data-file-label]', form);
    fileInput.addEventListener('change', function () { fileLabel.textContent = fileInput.files.length ? fileInput.files[0].name : 'Browse files'; });
    ['dragenter', 'dragover'].forEach(function (ev) { upload.addEventListener(ev, function () { upload.classList.add('is-drag'); }); });
    ['dragleave', 'drop'].forEach(function (ev) { upload.addEventListener(ev, function () { upload.classList.remove('is-drag'); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = 0;
      $$('.field', form).forEach(function (f) {
        var i = $('input,select,textarea', f), ok = i.checkValidity();
        f.classList.toggle('is-invalid', !ok); if (!ok) bad++;
      });
      status.hidden = false;
      if (bad) { status.className = 'form__status is-error'; status.textContent = 'Please complete the required fields.'; return; }
      status.className = 'form__status';
      status.textContent = 'Thank you. This demo form is not connected yet — email sales@coreignitesteel.com to reach the team.';
      if (window.gsap) window.gsap.fromTo(status, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out' });
    });
  }
})();
