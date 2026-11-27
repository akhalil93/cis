/* Core Ignite Steel — GSAP motion system.
   Plugins: ScrollTrigger, ScrollSmoother, SplitText, DrawSVG (all self-hosted in js/vendor/).
   Everything is progressive: if GSAP is missing or reduced-motion is on, the page is fully visible and uses native scroll. */
(function () {
  'use strict';
  var g = window.gsap;
  if (!g || !window.ScrollTrigger) { document.documentElement.classList.remove('has-loader'); return; }
  var plugins = [window.ScrollTrigger, window.ScrollSmoother, window.SplitText, window.DrawSVGPlugin].filter(Boolean);
  g.registerPlugin.apply(g, plugins);
  var ST = window.ScrollTrigger, HAS_SPLIT = !!window.SplitText, HAS_DRAW = !!window.DrawSVGPlugin, HAS_SMOOTH = !!window.ScrollSmoother;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var root = document.documentElement;
  window.CIS = window.CIS || {};

  var mm = g.matchMedia();

  mm.add('(prefers-reduced-motion: reduce)', function () {
    root.classList.remove('has-loader');
    var t = $('.thread'); if (t) t.style.setProperty('--p', 1);
  });

  mm.add({ motion: '(prefers-reduced-motion: no-preference)', desk: '(min-width:1101px)', fine: '(hover:hover) and (pointer:fine)' }, function (ctx) {
    var desk = ctx.conditions.desk, fine = ctx.conditions.fine;

    /* ================= SMOOTH SCROLL ================= */
    var smoother = null;
    if (HAS_SMOOTH && $('#smooth-wrapper')) {
      smoother = window.ScrollSmoother.create({ wrapper: '#smooth-wrapper', content: '#smooth-content', smooth: 1.35, effects: true, smoothTouch: false });
      root.classList.add('has-smooth');
      window.CIS.smoother = smoother;
      window.CIS.scrollTo = function (t) { smoother.scrollTo(t, true, t === 0 ? undefined : 'top 84px'); };
      window.CIS.pause = function (p) { smoother.paused(!!p); };
    }

    /* ================= HELPERS ================= */
    function at(trigger, start) { return { trigger: trigger, start: start || 'top 86%', once: true }; }

    /* masked line reveal for paragraphs (SplitText, re-splits on resize/fonts) */
    function lines(el, vars) {
      vars = vars || {};
      if (!el) return;
      if (!HAS_SPLIT) { g.from(el, { autoAlpha: 0, y: 24, duration: 0.8, scrollTrigger: at(el, vars.start) }); return; }
      var done = false;
      window.SplitText.create(el, { type: 'lines', mask: 'lines', autoSplit: true, onSplit: function (self) {
        if (done) return g.set(self.lines, { yPercent: 0 });
        return g.from(self.lines, { yPercent: 110, duration: vars.duration || 1, stagger: vars.stagger || 0.09, ease: 'power4.out', delay: vars.delay || 0,
          scrollTrigger: at(vars.trigger || el, vars.start), onComplete: function () { done = true; } });
      } });
    }
    function chars(el, vars) {
      vars = vars || {};
      if (!el || !HAS_SPLIT) { return; }
      var sp = window.SplitText.create(el, { type: 'chars' });
      return g.from(sp.chars, { autoAlpha: 0, yPercent: 40, duration: 0.5, stagger: 0.018, ease: 'power2.out', delay: vars.delay || 0,
        scrollTrigger: vars.nostart ? undefined : at(el, vars.start) });
    }
    /* curtain reveal on a plate: image counter-scales, curtain slides away */
    function curtain(host, dir, delay) {
      var plate = host.matches('.plate') ? host : $('.plate', host);
      if (!plate) return;
      var sec = plate.closest('section,footer');
      var bg = sec ? getComputedStyle(sec).backgroundColor : '#0B0D0F';
      var c = document.createElement('i'); c.className = 'curtain'; c.style.background = bg; plate.appendChild(c);
      var tl = g.timeline({ delay: delay || 0, scrollTrigger: at(host, 'top 85%'), onComplete: function () { c.remove(); } });
      tl.fromTo(c, { scaleX: 1 }, { scaleX: 0, transformOrigin: dir === 'r' ? '0% 50%' : '100% 50%', duration: 1.2, ease: 'power4.inOut' }, 0);
      var img = $('img', plate); if (img) tl.from(img, { scale: 1.35, duration: 1.8, ease: 'power3.out' }, 0);
      return tl;
    }
    function drawIn(els, vars) { if (HAS_DRAW) return g.from(els, Object.assign({ drawSVG: '0%' }, vars)); return g.from(els, Object.assign({ autoAlpha: 0 }, vars)); }
    function sectionHead(sec) {
      var lab = $('.label', sec), h = $('[data-lines]', sec);
      if (lab) { g.from(lab, { autoAlpha: 0, x: -24, duration: 0.7, ease: 'power3.out', scrollTrigger: at(lab, 'top 90%') }); }
      if (h && !h.closest('.hero')) {
        g.from($$('.line > span', h), { yPercent: 112, rotate: 2, transformOrigin: '0% 100%', duration: 1.05, stagger: 0.12, ease: 'power4.out', scrollTrigger: at(h, 'top 88%') });
      }
    }

    /* ================= SEAMS + THREAD + HEADER ================= */
    $$('.seam').forEach(function (s) {
      if (s.classList.contains('header__seam')) return;
      g.from(s, { scaleX: 0, transformOrigin: '0% 50%', duration: 1.6, ease: 'power3.inOut', scrollTrigger: at(s.parentElement, 'top 90%') });
    });
    var thread = $('.thread');
    if (thread && desk) {
      ST.create({ trigger: document.body, start: 'top top', end: 'bottom bottom', onUpdate: function (st) { thread.style.setProperty('--p', st.progress.toFixed(4)); } });
    }
    var header = $('[data-header]');
    ST.create({ start: 0, end: 'max', onUpdate: function (st) {
      if (st.scroll() > 500 && st.direction === 1) g.to(header, { yPercent: -110, duration: 0.45, ease: 'power3.out', overwrite: true });
      else g.to(header, { yPercent: 0, duration: 0.45, ease: 'power3.out', overwrite: true });
    } });

    /* ================= BUTTONS: magnetic + arrow ================= */
    if (fine) {
      /* uses the CSS `translate` property so it never fights GSAP's own transforms */
      $$('.btn').forEach(function (b) {
        var tx = 0, ty = 0, cx = 0, cy = 0, on = false;
        function tick() { cx += (tx - cx) * 0.18; cy += (ty - cy) * 0.18; b.style.translate = cx.toFixed(2) + 'px ' + cy.toFixed(2) + 'px';
          if (!on && Math.abs(cx) < 0.05 && Math.abs(cy) < 0.05) { b.style.translate = ''; g.ticker.remove(tick); } }
        b.addEventListener('mousemove', function (e) { var r = b.getBoundingClientRect(); tx = (e.clientX - r.left - r.width / 2) * 0.22; ty = (e.clientY - r.top - r.height / 2) * 0.3; if (!on) { on = true; g.ticker.add(tick); } });
        b.addEventListener('mouseleave', function () { tx = 0; ty = 0; on = false; });
      });
    }

    /* ================= HERO (plays after the loader) ================= */
    var heroTl = g.timeline({ paused: true, defaults: { ease: 'power3.out' } });
    window.CIS.hero = heroTl;
    var heroPlate = $('[data-hero-plate] .plate'), heroImg = $('img', heroPlate || document);
    var holes = $$('.hero .pf'), spark = $('.laser__spark'), rays = $('.laser__rays'), laserLine = $('.laser__line');
    var heroCurtain = document.createElement('i'); heroCurtain.className = 'curtain'; heroCurtain.style.background = '#0B0D0F';
    if (heroPlate) heroPlate.appendChild(heroCurtain);
    heroTl.from('.site-header .logo, .nav li, .site-header .btn, .menu-btn', { yPercent: -120, autoAlpha: 0, duration: 0.8, stagger: 0.06 }, 0)
      .from('.header__seam', { scaleX: 0, transformOrigin: '0% 50%', duration: 1.4, ease: 'power3.inOut' }, 0.1)
      .fromTo(heroCurtain, { scaleX: 1 }, { scaleX: 0, transformOrigin: '100% 50%', duration: 1.4, ease: 'power4.inOut', onComplete: function () { heroCurtain.remove(); } }, 0.15);
    if (heroImg) heroTl.from(heroImg, { scale: 1.4, duration: 2.2, ease: 'power3.out' }, 0.15);
    heroTl.from('.plate-outline--tl-br', { autoAlpha: 0, x: -40, y: 40, duration: 1.2 }, 0.8)
      .from('.eyebrow__rule', { scaleX: 0, transformOrigin: '0% 50%', duration: 0.8 }, 0.5)
      .from('[data-hero="eyebrow"]', { autoAlpha: 0, x: -20, duration: 0.8 }, 0.5)
      .from('.hero .line > span', { yPercent: 115, rotate: 3, transformOrigin: '0% 100%', duration: 1.15, stagger: 0.13, ease: 'power4.out' }, 0.6)
      .from('[data-hero="copy"]', { autoAlpha: 0, y: 24, duration: 0.9 }, 1.2)
      .from('[data-hero="cta"] .btn', { autoAlpha: 0, y: 30, scale: 0.94, duration: 0.8, stagger: 0.12, ease: 'back.out(1.6)' }, 1.35)
      .from('.ruler', { scaleX: 0, transformOrigin: '0% 50%', duration: 1.6, ease: 'power3.inOut' }, 1.2)
      .from('.plate-note', { autoAlpha: 0, y: 10, duration: 0.8 }, 1.6);
    if (holes.length) heroTl.from(holes, { scale: 0, transformOrigin: '50% 50%', duration: 0.7, ease: 'back.out(1.8)', stagger: { grid: [16, 8], from: 'end', amount: 1.2 } }, 0.9);
    if (laserLine) {
      heroTl.from(laserLine, { scaleX: 0, duration: 1.5, ease: 'none' }, 1.1)
        .fromTo(spark, { autoAlpha: 0, scale: 0.3 }, { autoAlpha: 1, scale: 1, duration: 0.25 }, 2.5)
        .fromTo(rays, { autoAlpha: 0, scale: 0.5, transformOrigin: '100% 50%' }, { autoAlpha: 1, scale: 1, duration: 0.3 }, 2.5);
    }
    heroTl.add(function () {
      /* ambient loops once the intro has landed */
      if (heroImg) g.to(heroImg, { scale: 1.07, duration: 16, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      if (holes.length) g.to(holes, { opacity: 0.35, duration: 1.8, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: { each: 0.05, grid: [16, 8], from: 'start' } });
      if (spark) g.to(spark, { scale: 1.5, opacity: 0.7, duration: 0.45, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      if (rays) g.to(rays, { opacity: 0.35, scale: 0.88, transformOrigin: '100% 50%', duration: 0.3, ease: 'none', yoyo: true, repeat: -1 });
      g.to('.eyebrow__rule', { scaleX: 1.6, transformOrigin: '0% 50%', duration: 1.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    }, '>');

    /* hero scroll + mouse */
    if (heroImg) g.to(heroImg, { yPercent: 9, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    g.to('.hero__content', { yPercent: -14, autoAlpha: 0.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 20%', scrub: true } });
    g.to('.hero__plate', { yPercent: -6, scale: 0.96, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    g.to('.laser', { yPercent: 40, autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: '30% top', end: 'bottom top', scrub: true } });
    if (fine) {
      var hero = $('.hero'), hp = $('.hero__plate'), hc = $('.hero .display');
      var px = g.quickTo(hp, 'x', { duration: 1, ease: 'power3' }), py = g.quickTo(hp, 'y', { duration: 1, ease: 'power3' });
      var cx = g.quickTo(hc, 'x', { duration: 1.2, ease: 'power3' });
      hero.addEventListener('mousemove', function (e) { var nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5; px(nx * -26); py(ny * -18); cx(nx * 10); });
    }

    /* ================= LOADER → HERO ================= */
    (function () {
      var el = $('[data-loader]');
      function start() { heroTl.play(); if (smoother) smoother.paused(false); }
      if (!el || !root.classList.contains('has-loader')) { start(); return; }
      if (smoother) smoother.paused(true);
      var fill = $('[data-loader-fill]'), cnt = $('[data-loader-count]'), laserL = $('.loader__laser'), beam = $('.lb-outline');
      var state = { v: 0 }, loaded = document.readyState === 'complete';
      var lt = g.timeline({ onComplete: function () { root.classList.remove('has-loader'); g.set(el, { clearProps: 'all' }); start(); } });
      function render() { cnt.textContent = Math.round(state.v); g.set(fill, { scaleX: state.v / 100 }); }
      lt.to(state, { v: 88, duration: 1.4, ease: 'power2.out', onUpdate: render })
        .to(beam, { fill: 'rgba(26,167,230,.18)', duration: 0.6 }, 0.8)
        .to('.lb-hole', { scale: 1.25, transformOrigin: '50% 50%', duration: 0.4, stagger: 0.08, yoyo: true, repeat: 1 }, 0.5)
        .add(function () { if (!loaded) lt.pause(); })
        .to(state, { v: 100, duration: 0.4, ease: 'power1.in', onUpdate: render })
        .to(laserL, { opacity: 1, scaleX: 1, duration: 0.5, ease: 'power2.inOut' })
        .to('.loader__in', { autoAlpha: 0, y: -20, duration: 0.3 }, '<0.2')
        .to(el, { clipPath: 'inset(0 0 50% 0)', duration: 0.8, ease: 'power4.inOut' }, '>-0.05')
        .to(laserL, { autoAlpha: 0, duration: 0.2 }, '<');
      /* never wait forever for slow assets/fonts */
      var cap = setTimeout(function () { loaded = true; lt.resume(); }, 3200);
      if (!loaded) window.addEventListener('load', function () { loaded = true; clearTimeout(cap); lt.resume(); });
    })();

    /* ================= 02 CLIENTS ================= */
    (function () {
      var sec = $('.trust'), plate = $('.trust__plate');
      curtain(plate, 'l');
      sectionHead(sec);
      lines($('#trust-title'), { delay: 0.3 });
      g.from($('.trust__note'), { autoAlpha: 0, x: 30, duration: 0.9, delay: 0.5, scrollTrigger: at(plate) });
      var slots = $$('.slot');
      g.from(slots, { autoAlpha: 0, y: 40, scale: 0.9, duration: 0.8, stagger: { each: 0.09, from: 'start' }, ease: 'back.out(1.5)', delay: 0.6, scrollTrigger: at(plate, 'top 70%') });
      slots.forEach(function (sl, i) {
        sl.addEventListener('mouseenter', function () { g.to(sl, { y: -6, borderColor: '#F5A623', duration: 0.3 }); });
        sl.addEventListener('mouseleave', function () { g.to(sl, { y: 0, duration: 0.4 }); });
      });
      g.to(plate, { backgroundPositionY: '30%', ease: 'none', scrollTrigger: { trigger: plate, start: 'top bottom', end: 'bottom top', scrub: true } });
    })();

    /* ================= 03 ABOUT ================= */
    (function () {
      var sec = $('.about');
      sectionHead(sec);
      lines($('.about__text .lead'), { delay: 0.2 });
      g.from($('.about__text .label--muted'), { autoAlpha: 0, y: 16, duration: 0.8, scrollTrigger: at($('.about__text .label--muted'), 'top 92%') });
      curtain($('.about__p1'), 'l');
      curtain($('.about__p2'), 'r', 0.25);
      g.from($('.about__o1'), { autoAlpha: 0, x: -40, y: 40, duration: 1.4, ease: 'power3.out', scrollTrigger: at('.about__compo', 'top 70%') });
      g.from($('.about__p2 .heatbar'), { scaleX: 0, transformOrigin: '0% 50%', duration: 1.4, ease: 'power3.inOut', delay: 0.9, scrollTrigger: at('.about__compo', 'top 60%') });
      g.from($('.about__p1 figcaption'), { autoAlpha: 0, y: 12, duration: 0.8, delay: 1, scrollTrigger: at('.about__compo', 'top 60%') });
      /* disciplines */
      $$('.disciplines li').forEach(function (li, i) {
        var tl = g.timeline({ scrollTrigger: at(li, 'top 92%'), delay: i * 0.12 });
        tl.from(li, { borderTopColor: 'rgba(245,166,35,0)', duration: 0.1 }, 0)
          .from($('.bolt', li), { rotate: -120, scale: 0.4, autoAlpha: 0, transformOrigin: '50% 50%', duration: 0.9, ease: 'back.out(1.7)' }, 0)
          .add(drawIn($$('.bolt polygon,.bolt circle', li), { duration: 1.1, ease: 'power2.inOut' }), 0)
          .from($('.h-s', li), { autoAlpha: 0, x: -20, duration: 0.7 }, 0.2)
          .from($('p', li), { autoAlpha: 0, y: 14, duration: 0.7 }, 0.35);
      });
    })();

    /* ================= 04 CAPABILITIES ================= */
    (function () {
      var sec = $('.caps');
      sectionHead(sec);
      g.from($('.section-head__note', sec), { autoAlpha: 0, x: 30, duration: 0.9, scrollTrigger: at('.caps .section-head') });
      g.from($('.svc-list'), { borderTopColor: 'rgba(245,166,35,0)', duration: 0.1, scrollTrigger: at('.svc-list') });
      g.from($$('.svc'), { autoAlpha: 0, x: -50, duration: 0.9, stagger: 0.1, ease: 'power3.out', scrollTrigger: at('.svc-list', 'top 82%') });
      g.from($$('.svc .glyph'), { rotate: -90, scale: 0, transformOrigin: '50% 50%', duration: 0.8, stagger: 0.1, ease: 'back.out(2)', scrollTrigger: at('.svc-list', 'top 82%') });
      curtain($('.svc-media__plate'), 'r');
      g.from('.svc-media .plate-outline', { autoAlpha: 0, x: -30, y: -30, duration: 1.2, delay: 0.6, scrollTrigger: at('.svc-media', 'top 80%') });
      g.from('.svc-media__meta', { autoAlpha: 0, y: 14, duration: 0.8, delay: 1, scrollTrigger: at('.svc-media', 'top 70%') });
      g.to('.svc-layer > img', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.svc-media', start: 'top bottom', end: 'bottom top', scrub: true } });
      /* hover polish on rows */
      $$('.svc__btn').forEach(function (b) {
        var gl = $('.glyph', b), nm = $('.svc__name', b);
        b.addEventListener('mouseenter', function () { g.fromTo(gl, { rotate: 0 }, { rotate: 360, duration: 0.8, ease: 'power3.inOut' }); g.to(nm, { x: 10, duration: 0.35, overwrite: 'auto' }); });
        b.addEventListener('mouseleave', function () { g.to(nm, { x: 0, duration: 0.45, overwrite: 'auto' }); });
      });
      /* laser-cut wipe between plates */
      var laser = $('.svc-laser');
      window.CIS.wipe = function (prev, next, down, done) {
        g.killTweensOf([prev, next, laser]);
        g.set(next, { zIndex: 2, clipPath: down ? 'inset(0 0 100% 0)' : 'inset(100% 0 0 0)' });
        g.set(prev, { zIndex: 1 });
        g.set(laser, { top: (down ? 0 : 100) + '%', opacity: 1 });
        g.to(laser, { top: (down ? 100 : 0) + '%', duration: 0.6, ease: 'power2.inOut' });
        g.fromTo($('img', next), { scale: 1.2 }, { scale: 1, duration: 0.9, ease: 'power3.out' });
        g.to(next, { clipPath: 'inset(0 0 0% 0)', duration: 0.6, ease: 'power2.inOut', onComplete: function () {
          g.set(next, { clearProps: 'clipPath,zIndex' }); g.set(prev, { clearProps: 'zIndex' }); g.to(laser, { opacity: 0, duration: 0.2 }); done();
        } });
      };
    })();

    /* ================= 05 PROJECTS ================= */
    (function () {
      var sec = $('.projects');
      sectionHead(sec);
      g.from($('.link-amber', sec), { autoAlpha: 0, x: 30, duration: 0.9, scrollTrigger: at('.projects .section-head') });
      $$('.proj').forEach(function (p, i) {
        var media = $('.proj__media', p), no = $('.proj__no', p), out = $('.plate-outline', p), h = $('.h-s', p), lab = $('.label', p);
        curtain(media, i % 2 ? 'r' : 'l');
        g.from(out, { autoAlpha: 0, x: -36, y: 36, duration: 1.3, delay: 0.5, ease: 'power3.out', scrollTrigger: at(media, 'top 82%') });
        g.from(no, { autoAlpha: 0, yPercent: 60, clipPath: 'inset(0 0 100% 0)', duration: 1.1, delay: 0.3, ease: 'power4.out', scrollTrigger: at(media, 'top 82%') });
        g.from(h, { autoAlpha: 0, y: 28, duration: 0.9, delay: 0.7, scrollTrigger: at(media, 'top 75%') });
        g.from(lab, { autoAlpha: 0, y: 14, duration: 0.8, delay: 0.9, scrollTrigger: at(media, 'top 75%') });
        var img = $('img', media);
        if (img) g.to(img, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: media, start: 'top bottom', end: 'bottom top', scrub: true } });
        if (fine) {
          media.addEventListener('mouseenter', function () { if (img) g.to(img, { scale: 1.06, duration: 1.1, ease: 'power3.out', overwrite: 'auto' }); g.to(out, { x: 8, y: -8, duration: 0.6, ease: 'power3.out' }); });
          media.addEventListener('mouseleave', function () { if (img) g.to(img, { scale: 1, duration: 1.1, ease: 'power3.out', overwrite: 'auto' }); g.to(out, { x: 0, y: 0, duration: 0.7, ease: 'power3.out' }); });
        }
      });
    })();

    /* ================= 06 PROCESS ================= */
    (function () {
      var sec = $('.process'), stages = $$('.stage');
      sectionHead(sec);
      g.from($('.section-head__note', sec), { autoAlpha: 0, x: 30, duration: 0.9, scrollTrigger: at('.process .section-head') });
      function build(i) {
        var s = stages[i], svg = $('.seg', s), q = function (sel) { return $$(sel, svg); };
        var tl = g.timeline({ defaults: { ease: 'power2.out' } });
        tl.fromTo(svg, { clipPath: 'inset(-20px 100% -20px -20px)' }, { clipPath: 'inset(-20px -20px -20px -20px)', duration: 1.3, ease: 'power2.inOut' }, 0)
          .from(q('.dot'), { scale: 0, transformOrigin: '50% 50%', duration: 0.5, ease: 'back.out(3)' }, 0)
          .add(drawIn(q('.guide'), { duration: 0.9 }), 0.1);
        if (i === 1) {
          tl.add(drawIn(q('.cy'), { duration: 1.1, stagger: 0.08 }), 0.2)
            .from(q('.hole'), { scale: 0, transformOrigin: '50% 50%', duration: 0.5, stagger: 0.12, ease: 'back.out(2.5)' }, 0.6)
            .add(drawIn(q('.wh'), { duration: 0.9 }), 0.3);
        }
        if (i === 2) {
          tl.from(q('.steel1,.steel2'), { autoAlpha: 0, duration: 0.9, stagger: 0.1 }, 0.2)
            .from(q('.steel3'), { scaleY: 0, transformOrigin: '50% 50%', duration: 0.6, stagger: 0.12, ease: 'back.out(1.4)' }, 0.6)
            .from(q('.hole--cut'), { scale: 0, transformOrigin: '50% 50%', duration: 0.5, stagger: 0.1, ease: 'back.out(2.5)' }, 0.8)
            .add(drawIn(q('.weld'), { duration: 1, stagger: 0.12 }), 0.7);
        }
        if (i === 3) {
          tl.from(q('.steel4,.steel5'), { autoAlpha: 0, duration: 0.7, stagger: 0.08 }, 0.1)
            .add(drawIn(q('.weld'), { duration: 0.9, stagger: 0.1 }), 0.4)
            .from(q('.plate-end'), { x: 50, autoAlpha: 0, duration: 0.7 }, 0.5)
            .from(q('.column'), { x: 70, autoAlpha: 0, duration: 0.9 }, 0.55)
            .from(q('.base'), { y: 30, autoAlpha: 0, duration: 0.6 }, 0.9)
            .from(q('.bolts circle'), { scale: 0, transformOrigin: '50% 50%', duration: 0.4, stagger: 0.1, ease: 'back.out(3)' }, 1);
        }
        tl.from($('.stage__bar', s), { scaleX: 0, duration: 1, ease: 'power3.inOut' }, 0.2)
          .from($$('.stage__txt > :not(.stage__bar)', s), { autoAlpha: 0, y: 22, duration: 0.8, stagger: 0.1 }, 0.4);
        return tl;
      }
      var tls = stages.map(function (s, i) { return build(i); });
      if (desk) {
        /* stage 01 plays on entry; 02–04 are scrubbed while the section is pinned */
        tls[0].pause(0); ST.create({ trigger: sec, start: 'top 60%', once: true, onEnter: function () { tls[0].play(); } });
        var pt = g.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: sec, start: 'top top', end: '+=400%', scrub: 1, pin: true, anticipatePin: 1 } });
        tls.forEach(function (tl, i) { if (i > 0) { tl.pause(0); pt.add(tl, (i - 1) * 1.6); tl.paused(false); } });
        pt.to({}, { duration: 0.6 });
      } else {
        stages.forEach(function (s, i) { tls[i].pause(0); ST.create({ trigger: s, start: 'top 82%', once: true, onEnter: function () { tls[i].play(); } }); });
      }
    })();

    /* ================= 07 WHY ================= */
    (function () {
      var sec = $('.why');
      sectionHead(sec);
      curtain($('.why__plate'), 'l');
      $$('.why__list li').forEach(function (li, i) {
        var tl = g.timeline({ scrollTrigger: at('.why__plate', 'top 70%'), delay: 0.6 + i * 0.14 });
        tl.from(li, { autoAlpha: 0, y: 40, duration: 0.9, ease: 'power3.out' }, 0)
          .add(drawIn($$('.bolt polygon,.bolt circle', li), { duration: 1.1, ease: 'power2.inOut' }), 0.1)
          .from($('.bolt', li), { rotate: 90, scale: 0.5, transformOrigin: '50% 50%', duration: 0.9, ease: 'back.out(1.7)' }, 0.1)
          .from($$('p', li), { autoAlpha: 0, x: -10, duration: 0.6, stagger: 0.08 }, 0.3);
        li.addEventListener('mouseenter', function () { g.to($('.bolt', li), { rotate: 60, duration: 0.7, ease: 'power3.out', overwrite: 'auto' }); });
        li.addEventListener('mouseleave', function () { g.to($('.bolt', li), { rotate: 0, duration: 0.7, ease: 'power3.out', overwrite: 'auto' }); });
      });
      g.to('.why__plate', { backgroundPositionY: '40%', ease: 'none', scrollTrigger: { trigger: '.why__plate', start: 'top bottom', end: 'bottom top', scrub: true } });
    })();

    /* ================= 08 CONTACT ================= */
    (function () {
      var sec = $('.contact');
      sectionHead(sec);
      lines($('.contact__info .lead'), { delay: 0.2 });
      $$('.contact__list > div').forEach(function (row, i) {
        g.from(row, { autoAlpha: 0, x: -30, borderBottomColor: 'rgba(35,42,49,0)', duration: 0.9, delay: i * 0.12, ease: 'power3.out', scrollTrigger: at('.contact__list', 'top 88%') });
      });
      g.fromTo('.contact .dots', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.8, ease: 'power3.inOut', scrollTrigger: at('.contact .dots', 'top 95%') });
      curtain($('.form'), 'l');
      g.from('.form__head > *', { autoAlpha: 0, y: 18, duration: 0.8, stagger: 0.1, delay: 0.7, scrollTrigger: at('.form', 'top 80%') });
      g.from('.form .field, .form .upload', { autoAlpha: 0, y: 26, duration: 0.8, stagger: 0.09, delay: 0.9, ease: 'power3.out', scrollTrigger: at('.form', 'top 75%') });
      g.from('.form__foot > *', { autoAlpha: 0, y: 20, duration: 0.8, stagger: 0.1, delay: 1.3, scrollTrigger: at('.form', 'top 60%') });
      /* field focus feedback */
      $$('.form .field').forEach(function (f) {
        var lab = $('.label', f), inp = $('input,select,textarea', f);
        inp.addEventListener('focus', function () { g.to(lab, { x: 8, color: '#0B6FB8', duration: 0.4, ease: 'power3.out' }); });
        inp.addEventListener('blur', function () { g.to(lab, { x: 0, color: '#5B6672', duration: 0.4 }); });
      });
      var up = $('.upload');
      if (up) { up.addEventListener('dragenter', function () { g.to(up, { scale: 1.02, duration: 0.3 }); }); ['dragleave', 'drop'].forEach(function (ev) { up.addEventListener(ev, function () { g.to(up, { scale: 1, duration: 0.3 }); }); }); }
    })();

    /* ================= 09 FOOTER ================= */
    (function () {
      var ft = $('.footer');
      g.from('.footer .seam', { scaleX: 0, transformOrigin: '0% 50%', duration: 1.6, ease: 'power3.inOut', scrollTrigger: at(ft, 'top 92%') });
      g.from('.footer__cols > *', { autoAlpha: 0, y: 36, duration: 0.9, stagger: 0.12, ease: 'power3.out', scrollTrigger: at('.footer__cols', 'top 90%') });
      g.from('.footer__cols li', { autoAlpha: 0, x: -14, duration: 0.6, stagger: 0.04, delay: 0.3, scrollTrigger: at('.footer__cols', 'top 90%') });
      g.fromTo('.dots--footer', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 2, ease: 'power3.inOut', scrollTrigger: at('.dots--footer', 'top 98%') });
      var wm = $('.wordmark');
      g.from(wm, { yPercent: 105, duration: 1.4, ease: 'power4.out', scrollTrigger: at('.wordmark-wrap', 'top 98%') });
      /* slow image-fill drift */
      g.fromTo(wm, { backgroundPosition: '0% 30%' }, { backgroundPosition: '100% 70%', duration: 18, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      g.from('.footer__legal > *', { autoAlpha: 0, y: 14, duration: 0.8, stagger: 0.1, scrollTrigger: at('.footer__legal', 'top 100%') });
      g.to(wm, { y: -28, ease: 'none', scrollTrigger: { trigger: ft, start: 'top bottom', end: 'bottom bottom', scrub: true } });
    })();

    /* ================= LEFTOVER GENERIC HOOKS ================= */
    $$('[data-reveal]').forEach(function (el) {
      if (el.closest('.about,.caps,.projects,.process,.why,.contact,.trust')) return;
    });

    window.addEventListener('load', function () { ST.refresh(); });
    return function () { if (smoother) smoother.kill(); root.classList.remove('has-smooth'); };
  });
})();
