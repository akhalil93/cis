/* Hero: interactive "heat-tint" plate.
   The steel photo sits cool and dark. Moving over it drags a torch that heats the metal, revealing the
   heat-tint colours; the heat then cools away. A torch also runs along the real weld seam on load and every
   few seconds while idle (so touch devices get it too). Falls back to the plain photo if canvas or the
   image is unavailable, or if reduced motion is on. */
(function () {
  'use strict';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var hero = document.querySelector('.hero');
  var plate = document.querySelector('.hero__plate .plate');
  var img = plate && plate.querySelector('img');
  if (!hero || !img) return;

  var cv = document.createElement('canvas');
  cv.className = 'heat'; cv.setAttribute('aria-hidden', 'true');
  plate.insertBefore(cv, plate.querySelector('.perf'));
  var ctx = cv.getContext('2d');
  if (!ctx) { cv.remove(); return; }

  var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  var col = document.createElement('canvas'), base = document.createElement('canvas');
  var tr = document.createElement('canvas'), mix = document.createElement('canvas');
  var cx = col.getContext('2d'), bx = base.getContext('2d'), tx = tr.getContext('2d'), mx = mix.getContext('2d');
  var cover = { dx: 0, dy: 0, dw: 1, dh: 1 };
  var ready = false, visible = true, lastInput = 0, lastStamp = 0, last = null, torch = null, sparks = [], running = false;
  /* weld seam, in image coordinates (0–1), measured from assets/images/hero-weld.jpg */
  var SEAM = [[0, 0.22], [0.12, 0.29], [0.25, 0.354], [0.38, 0.40], [0.5, 0.462], [0.62, 0.54], [0.75, 0.596], [0.88, 0.62], [1, 0.70]];

  function build() {
    if (!img.naturalWidth) return false;
    W = Math.round(cv.clientWidth * dpr); H = Math.round(cv.clientHeight * dpr);
    if (!W || !H) return false;
    [cv, col, base, tr, mix].forEach(function (c) { c.width = W; c.height = H; });
    var iw = img.naturalWidth, ih = img.naturalHeight, s = Math.max(W / iw, H / ih);
    cover = { dw: iw * s, dh: ih * s }; cover.dx = (W - cover.dw) / 2; cover.dy = (H - cover.dh) / 2;
    cx.drawImage(img, cover.dx, cover.dy, cover.dw, cover.dh);
    try {
      var d = cx.getImageData(0, 0, W, H), p = d.data;
      for (var i = 0; i < p.length; i += 4) {
        var l = 0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2];
        p[i] = (l + (p[i] - l) * 0.3) * 0.62; p[i + 1] = (l + (p[i + 1] - l) * 0.3) * 0.64; p[i + 2] = (l + (p[i + 2] - l) * 0.3) * 0.7;
      }
      bx.putImageData(d, 0, 0);
    } catch (e) { return false; } /* tainted canvas (file://): keep the plain photo */
    ready = true; return true;
  }

  function radius() { return Math.min(W, H) * 0.115; }
  function stamp(x, y, r, a) {
    var g = tx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,' + a + ')'); g.addColorStop(0.55, 'rgba(255,255,255,' + a * 0.5 + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
    tx.globalCompositeOperation = 'source-over'; tx.fillStyle = g; tx.beginPath(); tx.arc(x, y, r, 0, 6.2832); tx.fill();
    lastStamp = performance.now();
    start();
  }
  function stampLine(x0, y0, x1, y1, r, a) {
    var dx = x1 - x0, dy = y1 - y0, dist = Math.sqrt(dx * dx + dy * dy), n = Math.max(1, Math.ceil(dist / (r * 0.35)));
    for (var i = 1; i <= n; i++) stamp(x0 + dx * i / n, y0 + dy * i / n, r, a);
  }

  /* pointer → torch */
  hero.addEventListener('pointermove', function (e) {
    if (!ready) return;
    var b = cv.getBoundingClientRect();
    var x = (e.clientX - b.left) / b.width * W, y = (e.clientY - b.top) / b.height * H;
    var inside = x >= 0 && x <= W && y >= 0 && y <= H;
    if (!inside) { last = null; torch = torch && torch.auto ? torch : null; return; }
    lastInput = performance.now();
    if (!torch || !torch.auto) torch = { x: x, y: y, auto: false };
    var r = radius();
    if (last) stampLine(last.x, last.y, x, y, r, 0.34); else stamp(x, y, r, 0.4);
    last = { x: x, y: y };
    if (!torch.auto) { torch.x = x; torch.y = y; }
  });
  hero.addEventListener('pointerleave', function () { last = null; if (torch && !torch.auto) torch = null; });

  /* auto torch along the seam */
  var passing = false, dirFlip = false;
  function seamPoint(t) {
    var n = SEAM.length - 1, f = Math.min(Math.max(t, 0), 1) * n, i = Math.min(Math.floor(f), n - 1), k = f - i;
    var ix = SEAM[i][0] + (SEAM[i + 1][0] - SEAM[i][0]) * k, iy = SEAM[i][1] + (SEAM[i + 1][1] - SEAM[i][1]) * k;
    return { x: cover.dx + ix * cover.dw, y: cover.dy + iy * cover.dh };
  }
  function pass() {
    if (!ready || passing || !visible) return;
    passing = true; dirFlip = !dirFlip;
    var state = { t: 0 }, prev = null, r = radius(), flip = dirFlip;
    var tween = function (onUpdate, onDone) {
      if (window.gsap) window.gsap.to(state, { t: 1, duration: 2.8, ease: 'power2.inOut', onUpdate: onUpdate, onComplete: onDone });
      else { var t0 = performance.now(); (function step() { var k = Math.min((performance.now() - t0) / 2800, 1); state.t = k; onUpdate(); if (k < 1) requestAnimationFrame(step); else onDone(); })(); }
    };
    tween(function () {
      var p = seamPoint(flip ? 1 - state.t : state.t);
      if (prev) stampLine(prev.x, prev.y, p.x, p.y, r * 0.95, 0.5); else stamp(p.x, p.y, r, 0.5);
      prev = p; torch = { x: p.x, y: p.y, auto: true };
      for (var i = 0; i < 2; i++) sparks.push({ x: p.x, y: p.y, vx: (Math.random() - 0.35) * 5 * dpr, vy: (Math.random() - 0.8) * 5 * dpr, life: 1 });
    }, function () { torch = torch && torch.auto ? null : torch; passing = false; });
  }
  window.CIS = window.CIS || {}; window.CIS.heatPass = pass;
  setInterval(function () { if (performance.now() - lastInput > 5000 && !passing) pass(); }, 8000);

  /* render loop (only while there is heat to show) */
  function render(noStop) {
    var now = performance.now();
    /* cooling */
    tx.globalCompositeOperation = 'destination-out'; tx.fillStyle = 'rgba(0,0,0,0.02)'; tx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(base, 0, 0);
    mx.globalCompositeOperation = 'copy'; mx.drawImage(tr, 0, 0);
    mx.globalCompositeOperation = 'source-in'; mx.drawImage(col, 0, 0);
    ctx.drawImage(mix, 0, 0);
    ctx.globalCompositeOperation = 'lighter';
    if (torch) {
      var r = radius(), g = ctx.createRadialGradient(torch.x, torch.y, 0, torch.x, torch.y, r * 0.8);
      g.addColorStop(0, 'rgba(255,244,214,0.95)'); g.addColorStop(0.18, 'rgba(255,190,80,0.55)'); g.addColorStop(0.6, 'rgba(232,96,28,0.18)'); g.addColorStop(1, 'rgba(232,96,28,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(torch.x, torch.y, r * 0.8, 0, 6.2832); ctx.fill();
    }
    for (var i = sparks.length - 1; i >= 0; i--) {
      var s = sparks[i]; s.x += s.vx; s.y += s.vy; s.vy += 0.12 * dpr; s.life -= 0.035;
      if (s.life <= 0) { sparks.splice(i, 1); continue; }
      ctx.strokeStyle = 'rgba(255,' + Math.round(150 + 90 * s.life) + ',60,' + s.life + ')'; ctx.lineWidth = 1.5 * dpr;
      ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(s.x - s.vx * 2, s.y - s.vy * 2); ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
    if (!noStop && now - lastStamp > 5200 && !torch && !sparks.length) stop();
  }
  function tick() { if (visible) render(); }
  function start() { if (running) return; running = true; (window.gsap ? window.gsap.ticker.add(tick) : (function loop() { if (running) { tick(); requestAnimationFrame(loop); } })()); }
  function stop() { running = false; if (window.gsap) window.gsap.ticker.remove(tick); render(true); }

  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { threshold: 0.05 }).observe(hero);

  function init() {
    if (!build()) { cv.remove(); return; }
    render(); cv.classList.add('is-ready'); img.classList.add('is-swapped');
  }
  if (img.complete) init(); else img.addEventListener('load', init);
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { if (ready) { ready = false; if (build()) render(); } }, 250); });
})();
