/* Mapa vivo: una sola cámara recorre el Perú con el scroll. Canvas 2D, sin dependencias. */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); };
  var cv = $('map'), c = cv.getContext('2d', { alpha: false });
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var secs = [].slice.call(document.querySelectorAll('[data-cam]')).map(function (el) { return { el: el, cam: el.dataset.cam.split(',').map(Number), mid: 0 }; });
  var call = $('call'), trip = document.querySelector('[data-trip]');
  var W, H, D, cam, img = new Image(), ready = false;

  function resize() {
    D = Math.min(1.5, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D;
    secs.forEach(function (s) { var r = s.el.getBoundingClientRect(); s.mid = r.top + scrollY + r.height / 2; });
    cam = null; draw(0);
  }
  function target() {
    var y = scrollY + H / 2, i = 0; while (i < secs.length - 1 && y > secs[i + 1].mid) i++;
    var a = secs[i], b = secs[Math.min(i + 1, secs.length - 1)], t = b === a ? 0 : (y - a.mid) / (b.mid - a.mid);
    t = Math.max(0, Math.min(1, (t - .18) / .64)); t = t * t * (3 - 2 * t);
    var k = W < 641 ? .62 : Math.min(1.2, Math.max(.7, W / 1440));
    return a.cam.map(function (v, j) { return (v + (b.cam[j] - v) * t) * (j === 2 ? k : 1); });
  }

  // Carreteras con su largo ya medido, para ubicar unidades sin recalcular en cada cuadro
  var VIA = { norte: 'Panamericana Norte', sur: 'Panamericana Sur', central: 'Carretera Central' };
  var R = {}; Object.keys(Peru.roads).forEach(function (k) {
    var p = Peru.roads[k], L = [0]; for (var i = 1; i < p.length; i++) L[i] = L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    R[k] = { p: p, L: L, T: L[L.length - 1] };
  });
  function at(k, s) {
    var r = R[k], a = 0, b = r.L.length - 1, h; s = Math.max(0, Math.min(r.T, s));
    while (b - a > 1) { h = (a + b) >> 1; if (r.L[h] <= s) a = h; else b = h; }
    var q = (s - r.L[a]) / ((r.L[b] - r.L[a]) || 1); return [r.p[a][0] + (r.p[b][0] - r.p[a][0]) * q, r.p[a][1] + (r.p[b][1] - r.p[a][1]) * q];
  }
  var cities = Object.keys(Peru.cities).map(function (n) { return { n: n, p: Peru.xy(Peru.cities[n]), t: 9, izq: /Lima|Huacho|Huarmey|Chimbote|Trujillo|Chiclayo|Piura/.test(n), menor: /Huacho|Huarmey|Cañete|Nasca|Juliaca/.test(n) }; });

  // Unidades: cada una recorre su carretera y deja una estela de luz. La primera es la que se sigue al inicio.
  var units = [{ k: 'norte', s: R.norte.T * .22, v: 9, d: 1, placa: 'ABC-123' }], LET = 'ABCDEFHJKLMNPRTVXZ';
  Object.keys(R).forEach(function (k, i) {
    for (var n = 0, N = VIA[k] ? 6 : 3; n < N; n++) {
      var z = units.length * 37;
      units.push({ k: k, s: R[k].T * ((n + .5) / N + i * .05) % R[k].T, v: 6 + (n * 7 + i) % 5 * 1.3, d: n % 2 ? 1 : -1, placa: LET[z % 18] + LET[(z >> 2) % 18] + LET[(z >> 4) % 18] + '-' + (100 + z * 7 % 900) });
    }
  });
  var fol = units[0], over = null, mouse = null, par = [0, 0], T = 0, intro = 0, txtT = 9;
  var min = 0, playing = !reduce, raf = 0, last = 0, quieta = false, setMin, setPlay;
  var conIntro = !reduce && scrollY < 8 && !document.documentElement.classList.contains('llega');

  function P(p) { return [(p[0] - cam[0]) * cam[2] + W / 2, (p[1] - cam[1]) * cam[2] + (W < 641 ? H * .34 : H / 2)]; }
  function path(pts) { c.beginPath(); pts.forEach(function (p, i) { var q = P(p); if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); }
  function dot(q, r, col) { c.fillStyle = col; c.beginPath(); c.arc(q[0], q[1], r, 0, 7); c.fill(); }
  function ring(q, r, col, w) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(q[0], q[1], r, 0, 7); c.stroke(); }
  function part(z) { var a = [], i; for (i = 0; i <= 60; i++) a.push(at('norte', R.norte.T * z * i / 60)); return a; }
  function kmh(u) { return Math.round(u.v * 6.2 + 4 * Math.sin(T * .5 + u.v * 9)); }
  function cerca(p) { var m = null, d = 1e9; cities.forEach(function (x) { var e = Math.hypot(x.p[0] - p[0], x.p[1] - p[1]); if (e < d) { d = e; m = x; } }); return m; }

  // Curvas de mar que se alejan de la costa, como en una carta náutica
  function mar(k) {
    c.lineWidth = 1;
    for (var i = 0; i < 8; i++) {
      var f = (i + T * .07 % 1) / 8, a = Math.sin(Math.PI * Math.min(1, f * 1.25 + .02)) * .2 * k; if (a < .008) continue;
      var dx = -230 * f - 6, dy = 120 * f; c.strokeStyle = 'rgba(150,200,232,' + a + ')'; c.beginPath();
      for (var j = 0, co = Peru.coast, q, n; j < co.length - 1; j++) {
        q = P([co[j][0] + dx, co[j][1] + dy]); n = P([co[j + 1][0] + dx, co[j + 1][1] + dy]);
        if (!j) c.moveTo(q[0], q[1]); else c.quadraticCurveTo(q[0], q[1], (q[0] + n[0]) / 2, (q[1] + n[1]) / 2);
      }
      c.stroke();
    }
  }
  // Estela + faro. A los extremos de la vía la unidad se desvanece, así no aparece de golpe.
  function unidad(u, k) {
    var r = R[u.k], a = Math.min(1, u.s / 30, (r.T - u.s) / 30) * k, q = P(at(u.k, u.s)); u.q = q; u.a = a;
    if (a <= 0 || q[0] < -80 || q[0] > W + 80 || q[1] < -80 || q[1] > H + 80) { u.q = null; return; }
    var sel = u === fol || u === over, col = sel ? '255,183,142' : '255,226,204', l = 34 / Math.max(.8, cam[2] * .7), prev = q, i, n;
    for (i = 1; i <= 9; i++) {
      n = P(at(u.k, u.s - u.d * l * i / 9)); c.strokeStyle = 'rgba(' + col + ',' + a * .75 * Math.pow(1 - i / 10, 1.6) + ')'; c.lineWidth = (sel ? 4.4 : 3) * (1 - i / 13);
      c.beginPath(); c.moveTo(prev[0], prev[1]); c.lineTo(n[0], n[1]); c.stroke(); prev = n;
    }
    dot(q, sel ? 12 : 6.5, 'rgba(' + col + ',' + .22 * a + ')'); dot(q, sel ? 5.5 : 2.7, sel ? 'rgba(255,183,142,' + a + ')' : 'rgba(255,246,238,' + a + ')');
  }

  // Zonas con texto encima del mapa: ahí se ocultan los nombres de ciudades
  var bloques = [].slice.call(document.querySelectorAll('.dock,.hero-t,.trust p,.intro>*,.cinta,.sol-t,.win,.units,.spd,.act-t,.log,.scrub,.why h2,.why-g,.steps,.proc h2,.cta-t,.card,.d-faq>*,.d-hero>*,.d-what>*,.d-work>*,.priv-c')), zonas = [], zy = -1, zt = 0;
  function medir() { if (scrollY === zy && T - zt < .5) return; zy = scrollY; zt = T; zonas = bloques.map(function (e) { return e.getBoundingClientRect(); }).filter(function (r) { return r.bottom > 0 && r.top < H; }); }
  function tapada(x, y, w) { return zonas.some(function (r) { return x < r.right + 10 && x + w > r.left - 10 && y + 10 > r.top && y - 10 < r.bottom; }); }

  function draw(dt) {
    if (!ready) return;
    T += dt;
    var tg = target();
    if (conIntro && intro < 1) { // la cámara baja desde el país hasta la costa, una sola vez
      intro = scrollY > 60 ? 1 : Math.min(1, intro + dt / 2.6); var e = 1 - Math.pow(1 - intro, 4), de = [640, 1130, tg[2] * .58, 0];
      cam = tg.map(function (v, i) { return de[i] + (v - de[i]) * e; }); quieta = false;
    } else {
      var go = !cam || reduce ? tg : cam.map(function (v, i) { return v + (tg[i] - v) * Math.min(1, dt * 5); });
      quieta = !!cam && Math.abs(go[0] - cam[0]) + Math.abs(go[1] - cam[1]) + Math.abs(go[2] - cam[2]) * 400 < .25; cam = go;
    }
    var fija = cam;
    if (!reduce) { // deriva leve y respuesta al cursor
      par[0] += ((mouse ? mouse[0] / W - .5 : 0) - par[0]) * Math.min(1, dt * 2); par[1] += ((mouse ? mouse[1] / H - .5 : 0) - par[1]) * Math.min(1, dt * 2);
      cam = [cam[0] + (par[0] * 26 + Math.sin(T * .16) * 7) / cam[2], cam[1] + (par[1] * 18 + Math.cos(T * .13) * 6) / cam[2], cam[2], cam[3]];
    }
    c.setTransform(D, 0, 0, D, 0, 0); c.fillStyle = '#071b31'; c.fillRect(0, 0, W, H);
    var o = P([0, 0]); c.imageSmoothingQuality = 'high'; c.drawImage(img, o[0], o[1], 1700 * cam[2], 2100 * cam[2]);
    var rect = trip && trip.getBoundingClientRect(), inTrip = trip && rect.top < H * .45 && rect.bottom > H * .4;
    c.lineJoin = c.lineCap = 'round'; mar(1 - cam[3]);

    // Las tres vías principales brillan más que las secundarias
    Object.keys(R).forEach(function (k) {
      path(R[k].p); if (VIA[k] && !inTrip) { c.lineWidth = 7; c.strokeStyle = 'rgba(255,190,150,.1)'; c.stroke(); }
      c.lineWidth = VIA[k] ? 1.9 : 1.2; c.strokeStyle = 'rgba(255,232,214,' + (inTrip ? .2 : VIA[k] ? .5 : .28) + ')'; c.stroke();
    });
    units.forEach(function (u) {
      var r = R[u.k]; u.s += u.v * u.d * dt; if (u.s > r.T) u.s = 0; if (u.s < 0) u.s = r.T;
      if (u === fol && u === units[0]) { if (u.s > r.T * .36) u.d = -1; if (u.s < r.T * .1) u.d = 1; } // la del inicio no sale de cuadro
      if (inTrip) u.q = null; else unidad(u, 1);
    });

    // Ciudades: emiten un pulso cuando pasa una unidad
    var la = Math.max(0, 1 - cam[3] * 5); medir();
    cities.forEach(function (x) {
      x.t += dt; var q = P(x.p); if (q[0] < -60 || q[0] > W + 60 || q[1] < -40 || q[1] > H + 40 || la < .02) return;
      if (!inTrip && !reduce && x.t > 5 && units.some(function (u) { return u.q && Math.hypot(u.q[0] - q[0], u.q[1] - q[1]) < 9; })) x.t = 0;
      if (x.t < 1.6) { var z = x.t / 1.6; ring(q, 4 + 24 * (1 - Math.pow(1 - z, 3)), 'rgba(255,205,172,' + .8 * (1 - z) * la + ')', 1.6); }
      if (W <= 960 || x.menor && cam[2] < 1.15) return;
      var an = x.n.length * 8.2, meta = tapada(x.izq ? q[0] - 11 - an : q[0] + 11, q[1], an) ? 0 : 1; x.o = x.o === undefined || reduce ? meta : x.o + (meta - x.o) * Math.min(1, dt * 7);
      dot(q, 3, 'rgba(255,255,255,' + la * (.35 + .65 * x.o) + ')'); if (x.o < .03) return; c.font = '500 14px Onest, sans-serif'; c.textBaseline = 'middle'; c.textAlign = x.izq ? 'right' : 'left';
      c.fillStyle = 'rgba(241,247,252,' + .92 * la * x.o + ')'; c.fillText(x.n, q[0] + (x.izq ? -11 : 11), q[1]);
    });

    if (inTrip) {
      var f = Math.max(0, Math.min(1, (min - 10) / 560)) * .43;
      path(part(.43)); c.lineWidth = 3; c.strokeStyle = 'rgba(255,232,214,.35)'; c.stroke();
      path(part(f)); c.lineWidth = 12; c.strokeStyle = 'rgba(255,183,142,.16)'; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#ffb78e'; c.stroke();
      [[160, '08:40'], [292, '10:52']].forEach(function (h) { // los mismos eventos del registro, sobre la ruta
        if (min < h[0]) return; var q = P(at('norte', R.norte.T * (h[0] - 10) / 560 * .43)); dot(q, 6, '#071b31'); ring(q, 6, '#ffe8d6', 2.5);
        c.font = '600 14px Onest, sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#ffe8d6'; c.fillText(h[1], q[0] + 16, q[1]);
      });
      var t = P(at('norte', R.norte.T * f)); if (!reduce && playing) ring(t, 9 + 20 * (T * .7 % 1), 'rgba(255,183,142,' + .7 * (1 - T * .7 % 1) + ')', 1.8);
      dot(t, 17, 'rgba(255,183,142,.28)'); dot(t, 9, '#ffb78e'); dot(t, 4, '#2b1308');
    }

    // Unidad bajo el cursor: anillo y placa
    over = null; if (mouse && mouse[2] && !inTrip && cam[3] < .2) { var cd = 24; units.forEach(function (u) { if (!u.q || u.a < .5) return; var d = Math.hypot(u.q[0] - mouse[0], u.q[1] - mouse[1]); if (d < cd) { cd = d; over = u; } }); }
    document.documentElement.classList.toggle('sobre', !!over);
    if (over && (over !== fol || scrollY >= H * .45)) {
      ring(over.q, 15, '#ffb78e', 1.6); c.font = '600 14px Onest, sans-serif'; var tx = over.placa + '  ' + kmh(over) + ' km/h', w = c.measureText(tx).width + 22, x0 = Math.min(W - w - 8, over.q[0] + 22);
      c.fillStyle = 'rgba(6,24,43,.92)'; c.beginPath(); c.rect(x0, over.q[1] - 16, w, 32); c.fill(); c.fillStyle = '#f1f7fc'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(tx, x0 + 11, over.q[1] + 1);
    }

    // Ficha de la unidad que se sigue
    if (call) {
      var q = fol.q, dentro = q && q[0] > 0 && q[0] < W && q[1] > 0 && q[1] < H; if (fol !== units[0] && !dentro && scrollY < H * .45) { fol = units[0]; txtT = 9; }
      var vis = scrollY < H * .45 && dentro; call.style.opacity = vis ? 1 : 0;
      if (vis) {
        if ((txtT += dt) > .9) { txtT = 0; var z2 = cerca(at(fol.k, fol.s)); $('c-placa').textContent = fol.placa; $('c-vel').textContent = kmh(fol) + ' km/h'; $('c-via').textContent = 'Cerca de ' + z2.n; }
        if (!reduce) ring(q, 8 + 22 * (T * .55 % 1), 'rgba(255,183,142,' + .65 * (1 - T * .55 % 1) + ')', 1.6);
        var izq = q[0] + 38 + call.offsetWidth > W - 14, cx = izq ? Math.max(14, q[0] - 38 - call.offsetWidth) : q[0] + 38;
        var movil = W < 641; if (movil) cx = Math.max(14, Math.min(W - call.offsetWidth - 14, q[0] - call.offsetWidth / 2)); // en celular va encima de la unidad
        c.lineWidth = 1.5; c.strokeStyle = 'rgba(255,240,228,.8)'; c.beginPath(); if (movil) { c.moveTo(q[0], q[1] - 9); c.lineTo(q[0], q[1] - 24); } else { c.moveTo(q[0] + (izq ? -9 : 9), q[1]); c.lineTo(q[0] + (izq ? -40 : 40), q[1]); } c.stroke();
        var tope = W < 961 ? document.querySelector('h1').getBoundingClientRect().top - call.offsetHeight - 14 : H; // no tapa el titular
        call.style.transform = 'translate(' + cx + 'px,' + Math.min(q[1] - (movil ? call.offsetHeight + 22 : call.offsetHeight / 2), tope) + 'px)';
      }
    }
    if (cam[3] > .01) { c.fillStyle = 'rgba(7,27,49,' + cam[3] + ')'; c.fillRect(0, 0, W, H); }
    cam = fija;
  }

  // El mapa está detrás de la página: solo responde donde no hay texto ni controles encima
  function libre(e) { return e.target.matches && e.target.matches('html,body,main,section,.gps-ui,.acts'); }
  addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') mouse = [e.clientX, e.clientY, libre(e)]; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', function () { mouse = null; });
  addEventListener('click', function (e) {
    if (!call || !libre(e) || scrollY >= H * .45) return; var cd = 30, hit = null;
    units.forEach(function (u) { if (!u.q || u.a < .5) return; var d = Math.hypot(u.q[0] - e.clientX, u.q[1] - e.clientY); if (d < cd) { cd = d; hit = u; } });
    if (hit) { fol = hit; txtT = 9; if (!raf) draw(0); }
  });

  // Control del viaje
  if (trip) {
  var range = $('hour'), clock = $('clock'), play = $('play'), bar = range.parentNode, log = [].slice.call(document.querySelectorAll('#log li'));
  function two(n) { return ('0' + n).slice(-2); }
  setMin = function (m) {
    min = m; range.value = m; range.style.setProperty('--p', m / 6 + '%');
    var t = 360 + Math.round(m), s = two(Math.floor(t / 60)) + ':' + two(t % 60), now = -1;
    clock.textContent = s; range.setAttribute('aria-valuetext', s);
    log.forEach(function (li, i) { var on = m >= +li.dataset.at; li.classList.toggle('on', on); li.classList.remove('now'); if (on) now = i; });
    if (now > -1) log[now].classList.add('now');
  };
  setPlay = function (p) { playing = p; bar.classList.toggle('paused', !p); play.setAttribute('aria-label', p ? 'Pausar viaje' : 'Reproducir viaje'); };
  range.addEventListener('input', function () { setPlay(false); setMin(+range.value); if (!raf) draw(0); });
  play.addEventListener('click', function () { if (!playing && min >= 600) setMin(0); setPlay(!playing); if (!raf) start(); });
  setMin(reduce ? 300 : 0); setPlay(playing);
  }

  function loop(now) {
    raf = requestAnimationFrame(loop); if (quieta && now - last < 30) return; var dt = Math.min(.1, (now - last) / 1000); last = now;
    if (trip && playing) { var r = trip.getBoundingClientRect(); if (r.top < H * .4 && r.bottom > H * .5) { setMin(Math.min(600, min + dt * 38)); if (min >= 600) setPlay(false); } }
    draw(dt);
  }
  function start() { last = performance.now(); raf = requestAnimationFrame(loop); }

  // Lente: refracción en el borde del vidrio (Chromium). En otros navegadores queda el desenfoque normal.
  function lens(el, id) {
    var w = el.offsetWidth, h = el.offsetHeight, R = 18, B = 16, k = document.createElement('canvas'), X, Y, i = 0; if (!w || !h) return;
    k.width = w; k.height = h; var x = k.getContext('2d'), im = x.createImageData(w, h);
    for (Y = 0; Y < h; Y++) for (X = 0; X < w; X++, i += 4) {
      var dx = Math.max(R - X, X - (w - R), 0), dy = Math.max(R - Y, Y - (h - R), 0), sx = X < w / 2 ? -1 : 1, sy = Y < h / 2 ? -1 : 1, dist, nx, ny;
      if (dx && dy) { var l = Math.hypot(dx, dy) || 1; dist = R - l; nx = dx / l * sx; ny = dy / l * sy; }
      else { var ex = Math.min(X, w - X), ey = Math.min(Y, h - Y); if (ex < ey) { dist = ex; nx = sx; ny = 0; } else { dist = ey; nx = 0; ny = sy; } }
      var a = dist < B ? Math.pow(1 - Math.max(0, dist) / B, 2) : 0;
      im.data[i] = 128 - nx * a * 127; im.data[i + 1] = 128 - ny * a * 127; im.data[i + 2] = 128; im.data[i + 3] = 255;
    }
    x.putImageData(im, 0, 0); var old = $(id); if (old) old.remove();
    $('lens').insertAdjacentHTML('beforeend', '<filter id="' + id + '" x="0" y="0" width="' + w + '" height="' + h + '" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b"/><feImage href="' + k.toDataURL() + '" width="' + w + '" height="' + h + '" result="m"/><feDisplacementMap in="b" in2="m" scale="44" xChannelSelector="R" yChannelSelector="G"/></filter>');
    el.style.backdropFilter = 'url(#' + id + ') saturate(1.5)';
  }
  var chromium = navigator.userAgentData && navigator.userAgentData.brands.some(function (b) { return b.brand === 'Chromium'; });
  function fit() { resize(); if (chromium) document.querySelectorAll('[data-lens]').forEach(function (e, i) { lens(e, 'lens' + i); }); }

  var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(fit, 120); });
  addEventListener('load', fit); if (document.fonts) document.fonts.ready.then(fit);
  img.onload = function () { ready = true; fit(); }; img.src = 'assets/relieve.webp';
  if (reduce) addEventListener('scroll', function () { requestAnimationFrame(function () { if (!raf) draw(0); }); }, { passive: true }); else start();
  document.addEventListener('visibilitychange', function () { if (!raf && reduce) return; cancelAnimationFrame(raf); raf = 0; if (!document.hidden) start(); });
})();
