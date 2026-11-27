/* Core Ignite Steel — GSAP motion. Everything is optional: if GSAP fails to load, content stays visible. */
(function () {
  'use strict';
  if (!window.gsap || !window.ScrollTrigger) { return; }
  var gsap = window.gsap, ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var $ = function (s, c) { return (c || document).querySelector(s); };

  var mm = gsap.matchMedia();
  window.CIS = window.CIS || {};

  /* ---------- reduced motion: no animation at all ---------- */
  mm.add('(prefers-reduced-motion: reduce)', function () {
    window.CIS.wipe = null;
    var p = $('.thread'); if (p) p.style.setProperty('--p', 1);
  });

  mm.add('(prefers-reduced-motion: no-preference)', function () {
    var desktop = window.matchMedia('(min-width:1101px)').matches;

    /* ---------- Hero load timeline ---------- */
    var tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
    var plate = $('[data-hero-plate] .plate');
    tl.from('.site-header', { yPercent: -100, duration: 0.8 }, 0)
      .from(plate, { clipPath: 'polygon(100% 0,100% 0,100% 100%,100% 100%,100% 100%,100% 0)', duration: 1.3, ease: 'power4.inOut' }, 0.1)
      .from('[data-hero="eyebrow"]', { autoAlpha: 0, x: -24, duration: 0.7 }, 0.45)
      .from('.hero .line > span', { yPercent: 110, duration: 1, stagger: 0.12, ease: 'power4.out' }, 0.55)
      .from('[data-hero="copy"]', { autoAlpha: 0, y: 20, duration: 0.8 }, 1.1)
      .from('[data-hero="cta"] .btn', { autoAlpha: 0, y: 20, duration: 0.7, stagger: 0.1 }, 1.25);

    /* perforation holes scale out, right to left */
    var holes = $$('.hero .pf');
    if (holes.length) {
      tl.from(holes, { scale: 0, transformOrigin: '50% 50%', duration: 0.6, ease: 'back.out(1.6)',
        stagger: { grid: [16, 12], from: 'end', amount: 1.1 } }, 0.9);
    }

    /* laser line draws left to right, spark and streaks burst at the tip */
    var laserLine = $('.laser__line'), spark = $('.laser__spark'), rays = $('.laser__rays');
    if (laserLine) {
      tl.from(laserLine, { scaleX: 0, duration: 1.4, ease: 'none' }, 1.0)
        .fromTo(spark, { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, duration: 0.2 }, 2.35)
        .fromTo(rays, { autoAlpha: 0, scale: 0.6, transformOrigin: '100% 50%' }, { autoAlpha: 1, scale: 1, duration: 0.25 }, 2.35)
        .to([spark, rays], { autoAlpha: 0, duration: 0.6 }, 2.7);
    }

    /* ---------- Loader: beam draws, counter runs, laser cuts the curtain open ---------- */
    (function () {
      var el = $('[data-loader]'), root = document.documentElement;
      if (!el || !root.classList.contains('has-loader')) { tl.play(); return; }
      var fill = $('[data-loader-fill]'), cnt = $('[data-loader-count]'), laserL = $('.loader__laser'), beam = $('.lb-outline');
      var state = { v: 0 }, loaded = document.readyState === 'complete';
      if (!loaded) window.addEventListener('load', function () { loaded = true; });
      var lt = gsap.timeline({ onComplete: function () { root.classList.remove('has-loader'); gsap.set(el, { clearProps: 'all' }); tl.play(); } });
      lt.to(state, { v: 90, duration: 1.4, ease: 'power2.out', onUpdate: render })
        .to(beam, { fill: 'rgba(26,167,230,.18)', duration: 0.6 }, 0.8)
        .add(function () { if (!loaded) lt.pause(); else lt.resume(); })
        .to(state, { v: 100, duration: 0.4, ease: 'power1.in', onUpdate: render })
        .to(laserL, { opacity: 1, scaleX: 1, duration: 0.5, ease: 'power2.inOut' })
        .to('.loader__in', { autoAlpha: 0, duration: 0.25 }, '<0.2')
        .to(el, { clipPath: 'inset(0 0 50% 0)', duration: 0.7, ease: 'power4.inOut' }, '>-0.05')
        .to(laserL, { autoAlpha: 0, duration: 0.2 }, '<');
      // resume once the page has fully loaded (paused only if load was slow)
      window.addEventListener('load', function () { lt.resume(); });
      function render() { var n = Math.round(state.v); cnt.textContent = n; gsap.set(fill, { scaleX: state.v / 100 }); }
    })();

    /* ---------- Parallax (kept subtle) ---------- */
    $$('[data-parallax]').forEach(function (el) {
      var amt = parseFloat(el.getAttribute('data-parallax')) || 6;
      gsap.fromTo(el, { yPercent: -amt }, { yPercent: amt, ease: 'none',
        scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    $$('.hero__plate .plate img').forEach(function (img) {
      gsap.to(img, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    });

    /* ---------- Global heat thread ---------- */
    var thread = $('.thread');
    if (thread && desktop) {
      ST.create({ trigger: document.body, start: 'top top', end: 'bottom bottom',
        onUpdate: function (s) { thread.style.setProperty('--p', s.progress.toFixed(4)); } });
    }

    /* ---------- Section seams draw in ---------- */
    $$('.seam').forEach(function (s) {
      gsap.from(s, { scaleX: 0, transformOrigin: 'left', duration: 1.2, ease: 'power3.out',
        scrollTrigger: { trigger: s.parentElement, start: 'top 85%', once: true } });
    });

    /* ---------- Generic reveals ---------- */
    $$('[data-lines]').forEach(function (h) {
      if (h.closest('.hero')) return;
      gsap.from($$('.line > span', h), { yPercent: 110, duration: 0.9, stagger: 0.1, ease: 'power4.out',
        scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
    });
    $$('[data-reveal]').forEach(function (el) {
      gsap.from(el, { autoAlpha: 0, y: 24, duration: 0.8, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });
    $$('[data-stagger]').forEach(function (list) {
      gsap.from(list.children, { autoAlpha: 0, y: 28, duration: 0.7, stagger: 0.09, ease: 'power3.out',
        scrollTrigger: { trigger: list, start: 'top 88%', once: true } });
    });
    /* chamfer wipes: plates open from one edge */
    $$('[data-wipe]').forEach(function (el) {
      if (el.closest('.hero')) return;
      gsap.from(el, { clipPath: 'inset(0 100% 0 0)', duration: 1.1, ease: 'power4.inOut',
        scrollTrigger: { trigger: el, start: 'top 85%', once: true }, clearProps: 'clipPath' });
    });
    $$('.proj__no').forEach(function (n) {
      gsap.from(n, { autoAlpha: 0, y: 30, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: n, start: 'top 90%', once: true } });
    });

    /* ---------- Capabilities: laser-cut wipe between plates ---------- */
    var laser = $('.svc-laser');
    window.CIS.wipe = function (prev, next, down, done) {
      gsap.killTweensOf([prev, next, laser]);
      var from = down ? 0 : 100, to = down ? 100 : 0;
      gsap.set(next, { zIndex: 2, clipPath: down ? 'inset(0 0 100% 0)' : 'inset(100% 0 0 0)' });
      gsap.set(prev, { zIndex: 1 });
      gsap.set(laser, { top: from + '%', opacity: 1 });
      gsap.to(laser, { top: to + '%', duration: 0.55, ease: 'power2.inOut' });
      gsap.to(next, { clipPath: 'inset(0 0 0% 0)', duration: 0.55, ease: 'power2.inOut',
        onComplete: function () { gsap.set(next, { clearProps: 'clipPath,zIndex' }); gsap.set(prev, { clearProps: 'zIndex' });
          gsap.to(laser, { opacity: 0, duration: 0.2 }); done(); } });
    };

    /* ---------- Process: pinned, scrubbed single member (desktop only) ---------- */
    var proc = $('.process__pin'), stages = $$('.stage');
    if (proc && desktop) {
      var heat = $('.member__heat i');
      var segs = stages.map(function (s) { return $('.seg', s); });
      var txt = stages.map(function (s) { return $('.stage__txt', s); });
      var pt = gsap.timeline({ defaults: { ease: 'none' },
        scrollTrigger: { trigger: '.process', start: 'top top', end: '+=400%', scrub: 1, pin: true, anticipatePin: 1 } });
      gsap.set(heat, { scaleX: 0 });
      // stage 0 visible as dashed outline; later stages start hidden
      segs.forEach(function (s, i) { if (i > 0) gsap.set(s, { autoAlpha: 0 }); });
      txt.forEach(function (t, i) { if (i > 0) gsap.set(t, { autoAlpha: 0.15 }); });
      stages.forEach(function (s, i) {
        var at = i * 1;
        if (i > 0) {
          pt.to(segs[i], { autoAlpha: 1, duration: 0.3 }, at);
          pt.fromTo(segs[i], { x: -24 }, { x: 0, duration: 0.5 }, at);
          pt.to(txt[i], { autoAlpha: 1, duration: 0.3 }, at + 0.1);
        }
        pt.to(heat, { scaleX: (i + 1) / stages.length, duration: 1 }, at);
      });
      pt.to({}, { duration: 0.4 });
    }

    /* ---------- Footer wordmark ---------- */
    var chars = $$('.wordmark .ch');
    if (chars.length) {
      gsap.from(chars, { yPercent: 105, duration: 0.9, stagger: 0.03, ease: 'power4.out',
        scrollTrigger: { trigger: '.wordmark', start: 'top 95%', once: true } });
    }
    gsap.from('.dots--footer', { scaleX: 0, transformOrigin: 'left', duration: 1.2, ease: 'power3.out',
      scrollTrigger: { trigger: '.dots--footer', start: 'top 95%', once: true } });

    return function () { /* matchMedia cleanup handled by gsap */ };
  });

  window.addEventListener('load', function () { ST.refresh(); });
})();
