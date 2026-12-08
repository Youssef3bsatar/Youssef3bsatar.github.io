(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- starfield + shooting stars ---------- */
  (function () {
    var cv = $('#stars'), ctx = cv.getContext('2d'), stars = [], shoot = null, w, h, dpr, nextShoot = 0;
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = cv.width = innerWidth * dpr; h = cv.height = innerHeight * dpr;
      var n = Math.round(innerWidth * innerHeight / 9000);
      stars = [];
      for (var i = 0; i < n; i++) stars.push({ x: Math.random() * w, y: Math.random() * h, r: (Math.random() * 1.2 + .3) * dpr, a: Math.random() * 6.28, s: Math.random() * .02 + .005 });
    }
    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      stars.forEach(function (s) {
        var o = .35 + .45 * Math.sin(s.a + t * s.s * .06);
        ctx.fillStyle = 'rgba(200,215,255,' + o.toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.28); ctx.fill();
      });
      if (!reduce) {
        if (!shoot && t > nextShoot) {
          shoot = { x: Math.random() * w * .8 + w * .2, y: Math.random() * h * .4, vx: -(6 + Math.random() * 4) * dpr, vy: (3 + Math.random() * 3) * dpr, life: 1 };
          nextShoot = t + 5000 + Math.random() * 6000;
        }
        if (shoot) {
          var g = ctx.createLinearGradient(shoot.x, shoot.y, shoot.x - shoot.vx * 9, shoot.y - shoot.vy * 9);
          g.addColorStop(0, 'rgba(180,205,255,' + shoot.life + ')'); g.addColorStop(1, 'rgba(180,205,255,0)');
          ctx.strokeStyle = g; ctx.lineWidth = 1.6 * dpr; ctx.beginPath();
          ctx.moveTo(shoot.x, shoot.y); ctx.lineTo(shoot.x - shoot.vx * 9, shoot.y - shoot.vy * 9); ctx.stroke();
          shoot.x += shoot.vx; shoot.y += shoot.vy; shoot.life -= .012;
          if (shoot.life <= 0) shoot = null;
        }
        requestAnimationFrame(draw);
      }
    }
    size(); addEventListener('resize', function () { size(); if (reduce) draw(0); });
    if (reduce) draw(0); else requestAnimationFrame(draw);
  })();

  /* ---------- nav active state ---------- */
  (function () {
    var links = $$('.nav a');
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('active', a.dataset.s === e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(function (s) { io.observe(s); });
  })();

  /* ---------- mobile menu ---------- */
  (function () {
    var btn = $('.mburger'), menu = $('#mmenu');
    function set(open) { menu.hidden = !open; btn.setAttribute('aria-expanded', open); btn.classList.toggle('open', open); }
    btn.addEventListener('click', function () { set(menu.hidden); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { set(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') set(false); });
    document.addEventListener('click', function (e) { if (!menu.hidden && !e.target.closest('.mbar, .mmenu')) set(false); });
  })();

  /* ---------- reveal on scroll ---------- */
  (function () {
    var els = $$('.reveal');
    if (!('IntersectionObserver' in window) || reduce) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (e, i) { e.style.transitionDelay = (i % 3) * 80 + 'ms'; io.observe(e); });
  })();

  /* ---------- cursor glow on glass cards ---------- */
  document.addEventListener('pointermove', function (e) {
    var g = e.target.closest && e.target.closest('.glass');
    if (!g) return;
    var r = g.getBoundingClientRect();
    g.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    g.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });

  /* ---------- typed roles ---------- */
  (function () {
    var el = $('#typed'), words = ['Graphic Designer', 'Brand Identity', 'Social Media Design', 'Art Direction'], wi = 0, ci = 0, del = false;
    if (reduce) { el.textContent = words[0]; return; }
    (function tick() {
      var word = words[wi];
      el.textContent = word.slice(0, ci);
      var d = del ? 40 : 85;
      if (!del && ci === word.length) { del = true; d = 1500; }
      else if (del && ci === 0) { del = false; wi = (wi + 1) % words.length; d = 350; }
      else ci += del ? -1 : 1;
      setTimeout(tick, d);
    })();
  })();

  /* ---------- tabs ---------- */
  (function () {
    var tabs = $$('.tab');
    function pick(t) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.classList.toggle('on', on); x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
        $('#' + x.getAttribute('aria-controls')).hidden = !on;
      });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(t); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          var n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; pick(n); n.focus();
        }
      });
    });
  })();

  /* ---------- design viewer ---------- */
  (function () {
    var items = $$('.work'), dlg = $('#viewer'), vimg = $('#vimg'), vcap = $('#vcap'), cur = 0, last = null;
    function show(i) {
      cur = (i + items.length) % items.length;
      var im = $('img', items[cur]);
      vimg.src = im.currentSrc || im.src; vimg.alt = im.alt;
      vcap.textContent = $('h3', items[cur]).textContent + ' — ' + im.alt;
    }
    items.forEach(function (li, i) {
      $$('.piece, .piece-open', li).forEach(function (b) {
        b.addEventListener('click', function () { last = b; show(i); dlg.showModal(); });
      });
    });
    $('.vclose', dlg).onclick = function () { dlg.close(); };
    $('.prev', dlg).onclick = function () { show(cur - 1); };
    $('.next', dlg).onclick = function () { show(cur + 1); };
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
    });
    dlg.addEventListener('close', function () { if (last) last.focus(); });
  })();

  /* ---------- lanyard: verlet rope + swinging ID card ---------- */
  (function () {
    var stage = $('#lanyard'), cv = $('#strap'), card = $('#card'), flip = $('#flip'), ctx = cv.getContext('2d');
    var TOP = 110;
    var N = 12, pts, C, W, H, dpr, cw, ch, seg, d, rest, bW, visible = true;
    var G = .62, DAMP = .992, ITER = 14, K_SOFT = .09, HARD = .06;   // hard up to 6% stretch, then very elastic
    var yaw = 0, yv = 0, base = 0, ang = 0, av = 0;
    var drag = null, text = 'YOUSEF ABD ELSATAR  •  GRAPHIC DESIGNER  •  PORTFOLIO  •  ';

    function setup() {
      var r = stage.getBoundingClientRect();
      TOP = innerWidth < 960 ? 88 : 300;
      W = r.width; H = r.height; dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.style.top = -TOP + 'px'; cv.style.height = (H + TOP) + 'px';
      cv.width = W * dpr; cv.height = (H + TOP) * dpr;
      cw = innerWidth < 960 ? Math.max(170, Math.min(230, W * .58)) : Math.max(200, Math.min(300, W * .74, (H * .74) / 1.55));
      ch = cw * 1.55;
      stage.style.setProperty('--cw', cw + 'px');
      var rope = Math.max(90, Math.min(H * .3, H - ch - 70));
      seg = rope / (N - 1);
      d = ch / 2 - cw / 20 * .8;         // ring/slot to card centre
      bW = Math.max(28, cw * .15);        // strap width
      var ax = W / 2, ay = -TOP + 10;
      pts = [];
      for (var i = 0; i < N; i++) pts.push({ x: ax, y: ay + (i === 0 ? 0 : 0) + i * ((rope + TOP - 10) / (N - 1)), px: 0, py: 0, w: i === 0 ? 0 : 1 });
      // rope must span from anchor (above) down to the clip
      seg = (rope + TOP - 10) / (N - 1);
      rest = seg * (N - 1);
      pts.forEach(function (p) { p.px = p.x; p.py = p.y; });
      var P = pts[N - 1];
      C = { x: P.x, y: P.y + d, px: P.x, py: P.y + d, w: .3 };
      if (!reduce) { C.px += 13; P.px += 5; }
      pts[0].anchor = true;
    }

    function solve(a, b, len, elastic) {
      var dx = b.x - a.x, dy = b.y - a.y, dist = Math.sqrt(dx * dx + dy * dy) || .0001;
      var e = dist - len;
      if (elastic && e > 0) { var h = len * HARD; e = e <= h ? e : h + (e - h) * K_SOFT; }
      var diff = e / dist, s = a.w + b.w; if (!s) return;
      a.x += dx * diff * a.w / s; a.y += dy * diff * a.w / s;
      b.x -= dx * diff * b.w / s; b.y -= dy * diff * b.w / s;
    }

    function step() {
      var all = pts.concat([C]);
      for (var i = 1; i < all.length; i++) {
        var p = all[i];
        if (p === C && drag) continue;
        var vx = (p.x - p.px) * DAMP, vy = (p.y - p.py) * DAMP;
        p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + G;
      }
      if (drag) {
        var ox = C.x, oy = C.y;
        C.x += (drag.x - C.x) * .45; C.y += (drag.y - C.y) * .45;
        C.px = ox; C.py = oy; C.w = 0;
      } else C.w = .3;
      // 3D wobble: the card turns about its vertical axis as it swings sideways
      var cvx = Math.max(-40, Math.min(40, C.x - C.px)), TAU = Math.PI * 2;
      // the card only turns when it is pressed (see release()), never from swinging or being held
      var tgt = base + TAU * Math.round((yaw - base) / TAU);       // nearest face-forward angle
      yv += (tgt - yaw) * .028; yv *= .955; yaw += yv;
      var Pn = pts[N - 1], th = Math.atan2(-(C.x - Pn.x), C.y - Pn.y);
      av += (th - ang) * .07; av *= .945; ang += av;               // the card is a loose hanger: it lags, overshoots and rocks
      for (var k = 0; k < ITER; k++) {
        for (var j = 0; j < N - 1; j++) solve(pts[j], pts[j + 1], seg, true);
        solve(pts[N - 1], C, d);
      }
    }

    function render() {
      var P = pts[N - 1];
      var theta = Math.atan2(-(C.x - P.x), C.y - P.y);
      var ccx = P.x - Math.sin(ang) * d, ccy = P.y + Math.cos(ang) * d;
      card.style.transform = 'translate(' + (ccx - cw / 2) + 'px,' + (ccy - ch / 2) + 'px) rotate(' + ang + 'rad)';
      flip.style.transform = 'rotateY(' + yaw + 'rad)';
      var sy = Math.sin(yaw);
      flip.style.setProperty('--sh', (50 + sy * 75 + ang * 90).toFixed(1) + '%');
      flip.style.setProperty('--dk', (Math.abs(sy) * .55).toFixed(3));
      var twist = yaw - (base + 6.2832 * Math.round((yaw - base) / 6.2832));

      ctx.setTransform(dpr, 0, 0, dpr, 0, TOP * dpr);
      ctx.clearRect(0, -TOP, W, H + TOP);
      // polyline lengths
      var L = [0];
      for (var i = 1; i < N; i++) L.push(L[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
      function at(s) {
        s = Math.max(0, Math.min(L[N - 1], s));
        for (var i = 1; i < N; i++) if (s <= L[i]) {
          var t = (s - L[i - 1]) / ((L[i] - L[i - 1]) || 1), a = pts[i - 1], b = pts[i];
          return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, a: Math.atan2(b.y - a.y, b.x - a.x) };
        }
      }
      function path() {
        ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
        for (var i = 1; i < N - 1; i++) { var m = { x: (pts[i].x + pts[i + 1].x) / 2, y: (pts[i].y + pts[i + 1].y) / 2 }; ctx.quadraticCurveTo(pts[i].x, pts[i].y, m.x, m.y); }
        ctx.lineTo(pts[N - 1].x, pts[N - 1].y);
      }
      var cur = L[N - 1], f = Math.max(1, cur / rest);
      var w = bW * Math.max(.6, Math.min(1, Math.pow(1 / f, .38)));        // the band narrows a little as it pulls taut
      var rr = Math.max(13, bW * .4), hb = bW * .62, GAPB = rr * 2 - 5, bc = cur - GAPB - hb / 2;              // buckle centre along the strap

      // slot in the card that the ring passes through
      var cs = Math.max(.04, Math.abs(Math.cos(yaw)));              // slot and ring belong to the card: they turn with it
      ctx.save(); ctx.translate(P.x, P.y); ctx.rotate(ang); ctx.scale(cs, 1);
      var sw = bW * 1.3, sh = 12;
      ctx.fillStyle = '#04050a'; ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-sw / 2, -sh / 2, sw, sh, sh / 2) : ctx.rect(-sw / 2, -sh / 2, sw, sh);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fillRect(-sw / 2 + 6, -sh / 2 + 1.5, sw - 12, 1);
      ctx.restore();

      // strap body: a ribbon following the rope; it twists as the card spins
      function gAt(s) { return Math.max(.1, Math.abs(Math.cos(twist * (s / cur)))); }
      var S = [];
      for (var sm = 0; sm < bc; sm += 5) { var sp = at(sm); sp.g = gAt(sm); S.push(sp); }
      var se = at(bc); se.g = gAt(bc); S.push(se);
      function edge(fr, px, from, to) { for (var i = from; i !== to; i += from < to ? 1 : -1) { var p = S[i], o = fr * (w / 2) * p.g + (fr > 0 ? px : -px); ctx.lineTo(p.x - Math.sin(p.a) * o, p.y + Math.cos(p.a) * o); } }
      function strip(px) { var o = (w / 2) * S[0].g + px; ctx.beginPath(); ctx.moveTo(S[0].x - Math.sin(S[0].a) * o, S[0].y + Math.cos(S[0].a) * o); edge(1, px, 0, S.length); edge(-1, px, S.length - 1, -1); ctx.closePath(); }
      function line(fr) { var o = fr * (w / 2) * S[0].g; ctx.beginPath(); ctx.moveTo(S[0].x - Math.sin(S[0].a) * o, S[0].y + Math.cos(S[0].a) * o); edge(fr, 0, 0, S.length); }
      ctx.lineJoin = 'round';
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.75)'; ctx.shadowBlur = 9; ctx.shadowOffsetY = 3;
      strip(1); ctx.fillStyle = '#000'; ctx.fill(); ctx.restore();
      strip(0); ctx.fillStyle = '#151517'; ctx.fill();
      ctx.save(); strip(0); ctx.clip();
      ctx.lineCap = 'butt';
      line(0); ctx.strokeStyle = 'rgba(255,255,255,.05)'; ctx.lineWidth = w * .62; ctx.stroke();
      line(0); ctx.strokeStyle = 'rgba(255,255,255,.045)'; ctx.lineWidth = w * .26; ctx.stroke();
      [-1, 1].forEach(function (sd) { line(sd); ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = w * .2; ctx.stroke(); });
      var tick = 2.6 * f, T1 = new Path2D(), T2 = new Path2D();
      for (var ts = 0; ts < bc; ts += tick) {
        var tp = at(ts), hw = w / 2 * gAt(ts), nx = -Math.sin(tp.a), ny = Math.cos(tp.a), cx = Math.cos(tp.a), cy = Math.sin(tp.a);
        T1.moveTo(tp.x - nx * hw, tp.y - ny * hw); T1.lineTo(tp.x + nx * hw, tp.y + ny * hw);
        T2.moveTo(tp.x - nx * hw + cx * 1.2, tp.y - ny * hw + cy * 1.2); T2.lineTo(tp.x + nx * hw + cx * 1.2, tp.y + ny * hw + cy * 1.2);
      }
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.stroke(T1);
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.stroke(T2);
      ctx.restore();
      ctx.save(); ctx.setLineDash([3.2, 2.6]); ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,.2)';
      var stf = Math.max(0, 1 - 3.6 / Math.max(1, w / 2));
      [-1, 1].forEach(function (sd) { line(sd * stf); ctx.stroke(); });
      ctx.restore();

      // outlined-circle logo + name printed along the strap (reads downward, squashes with the twist)
      var F = Math.min(f, 3.4), label = 'Yousef Abd Elsatar', fs = w * .44, LOGO = w * .62, GAP = w * .26, TRACK = fs * .05;
      ctx.font = '800 ' + fs + 'px Inter, Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var adv = [], tw = 0;
      for (var q = 0; q < label.length; q++) { var wq = (ctx.measureText(label[q]).width + TRACK) * F; adv.push(wq); tw += wq; }
      var inst = (LOGO + GAP) * F + tw, period = inst + w * 1.6, endS = bc - hb / 2 - 12;
      for (var s0 = endS - inst; s0 > -TOP + 30; s0 -= period) {
        if (s0 < 0) break;
        var lp = at(s0 + LOGO * F / 2), lg = gAt(s0 + LOGO * F / 2);
        ctx.save(); ctx.translate(lp.x, lp.y); ctx.rotate(lp.a); ctx.scale(F, lg); ctx.globalAlpha = Math.min(1, lg * 1.3);
        ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(1.8, w * .07);
        ctx.beginPath(); ctx.arc(0, 0, LOGO / 2 - 1, 0, 6.28); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '800 ' + fs * .95 + 'px Inter, Arial, sans-serif'; ctx.fillText('Y', 0, .5); ctx.restore();
        ctx.font = '800 ' + fs + 'px Inter, Arial, sans-serif';
        var pos = s0 + (LOGO + GAP) * F;
        for (var c = 0; c < label.length; c++) {
          var cp = at(pos + adv[c] / 2), cg = gAt(pos + adv[c] / 2);
          ctx.save(); ctx.translate(cp.x, cp.y); ctx.rotate(cp.a); ctx.scale(F, cg); ctx.globalAlpha = Math.min(1, cg * 1.3);
          ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 1.5; ctx.shadowOffsetY = 1; ctx.fillStyle = '#f4f4f6'; ctx.fillText(label[c], 0, 0); ctx.restore();
          pos += adv[c];
        }
      }

      // small round split ring: top tucked behind the buckle, bottom dipping into the card slot
      var rp = at(cur - GAPB + rr - 4);
      ctx.save(); ctx.translate(rp.x, rp.y); ctx.rotate(rp.a - Math.PI / 2); ctx.scale(Math.max(.2, cs), 1);
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(0,0,0,.65)'; ctx.lineWidth = 6.6; ctx.beginPath(); ctx.arc(0, 0, rr, 0, 6.28); ctx.stroke();
      var rg = ctx.createLinearGradient(-rr, -rr, rr, rr); rg.addColorStop(0, '#ffffff'); rg.addColorStop(.45, '#a7adba'); rg.addColorStop(1, '#eef0f5');
      ctx.strokeStyle = rg; ctx.lineWidth = 4.6; ctx.beginPath(); ctx.arc(0, 0, rr, 0, 6.28); ctx.stroke();
      ctx.strokeStyle = 'rgba(40,44,56,.85)'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.arc(.7, .7, rr - 1.6, .2 * Math.PI, 1.1 * Math.PI); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(0, 0, rr + .2, 1.15 * Math.PI, 1.6 * Math.PI); ctx.stroke();
      ctx.restore();

      // metal buckle: light bevelled frame around a darker brushed panel
      var bp = at(bc), bw = bW + 6;
      ctx.save(); ctx.translate(bp.x, bp.y); ctx.rotate(bp.a - Math.PI / 2);
      ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 3;
      var fr = ctx.createLinearGradient(0, -hb / 2, 0, hb / 2);
      fr.addColorStop(0, '#f1f2f4'); fr.addColorStop(.35, '#c4c6cb'); fr.addColorStop(.7, '#8f929a'); fr.addColorStop(1, '#5d6068');
      ctx.fillStyle = fr; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-bw / 2, -hb / 2, bw, hb, 9) : ctx.rect(-bw / 2, -hb / 2, bw, hb); ctx.fill();
      ctx.shadowColor = 'transparent'; ctx.strokeStyle = 'rgba(0,0,0,.8)'; ctx.lineWidth = 1.2; ctx.stroke();
      var inset = 3.2, pg = ctx.createLinearGradient(0, -hb / 2, 0, hb / 2);
      pg.addColorStop(0, '#b4b7be'); pg.addColorStop(.4, '#92959d'); pg.addColorStop(1, '#585b63');
      ctx.fillStyle = pg; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-bw / 2 + inset, -hb / 2 + inset, bw - inset * 2, hb - inset * 2, 6.5) : ctx.rect(-bw / 2 + inset, -hb / 2 + inset, bw - inset * 2, hb - inset * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(-bw / 2 + inset + 3, -hb / 2 + inset + 1, bw - inset * 2 - 6, 1.2);
      ctx.restore();
    }

    /* pointer interaction */
    function local(e) { var r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    card.addEventListener('pointerdown', function (e) {
      var p = local(e);
      drag = { x: C.x, y: C.y, ox: C.x - p.x, oy: C.y - p.y, sx: e.clientX, sy: e.clientY, t: performance.now(), moved: false };
      card.classList.add('drag'); card.setPointerCapture(e.pointerId);
    });
    card.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var p = local(e);
      drag.x = p.x + drag.ox; drag.y = p.y + drag.oy;
      if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) > 6) drag.moved = true;
    });
    function release(e, cancelled) {
      if (!drag) return;
      var click = !cancelled && !drag.moved && performance.now() - drag.t < 450;
      drag = null; card.classList.remove('drag');
      if (click) base += Math.PI;
    }
    card.addEventListener('pointerup', function (e) { release(e, false); });
    card.addEventListener('pointercancel', function (e) { release(e, true); });
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); base += Math.PI; C.px += 16; }
    });

    /* loop */
    var last = 0, acc = 0, STEP = 1000 / 60;
    function frame(t) {
      if (visible) {
        acc += Math.min(t - last, 64);
        while (acc >= STEP) { step(); acc -= STEP; }
        render();
      }
      last = t; requestAnimationFrame(frame);
    }
    setup();
    var tmo; addEventListener('resize', function () { clearTimeout(tmo); tmo = setTimeout(setup, 150); });
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(stage);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(render);
    requestAnimationFrame(function (t) { last = t; frame(t); });
  })();
})();
