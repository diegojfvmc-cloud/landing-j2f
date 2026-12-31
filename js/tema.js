/* Cambio de tema: cada tema es su propia página. Se conserva la elección, la sección que estabas viendo y lo escrito en el formulario. */
(function () {
  'use strict';
  var KEY = 'j2f-tema', PASO = 'j2f-paso', b = document.querySelector('.tema'), form = document.getElementById('form');
  var secs = [].slice.call(document.querySelectorAll('[data-s]'));

  document.querySelectorAll('[data-tema]').forEach(function (a) { a.addEventListener('click', function (e) {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    var mid = innerHeight * .4, s = secs[0], datos = {};
    secs.forEach(function (x) { if (x.getBoundingClientRect().top <= mid) s = x; });
    var r = s.getBoundingClientRect(), f = (mid - r.top) / r.height, abierto = s.querySelector('[data-sis].on');
    if (form) [].forEach.call(form.elements, function (i) { if (i.name) datos[i.name] = i.value; });
    try {
      localStorage.setItem(KEY, b.dataset.tema);
      sessionStorage.setItem(PASO, JSON.stringify({ s: abierto ? abierto.dataset.sis : s.dataset.s, f: scrollY < 8 ? -1 : abierto ? .4 : f, datos: datos }));
    } catch (_) {}
    location.replace(b.href);
  }); });

  var p; try { p = JSON.parse(sessionStorage.getItem(PASO)); sessionStorage.removeItem(PASO); } catch (_) {}
  if (!p) return;
  if (form) Object.keys(p.datos).forEach(function (k) { var i = form.elements[k]; if (i && p.datos[k]) i.value = p.datos[k]; });
  b.focus({ preventScroll: true });
  var el = secs.filter(function (x) { return x.dataset.s === p.s; })[0], libre = false;
  if (p.f < 0) return;
  var fila = !el && document.querySelector('[data-sis="' + p.s + '"]'); // en Esencial los sistemas van en una sola sección: abre el que veías
  if (fila) { fila.querySelector('button').click(); el = fila.closest('[data-s]'); p.f = .4; }
  if (!el) return;
  function ir() { if (libre) return; var r = el.getBoundingClientRect(); scrollTo({ top: r.top + scrollY + r.height * p.f - innerHeight * .4, behavior: 'instant' }); }
  ['wheel', 'touchstart', 'keydown'].forEach(function (t) { addEventListener(t, function () { libre = true; }, { passive: true, once: true }); });
  ir(); addEventListener('load', ir); if (document.fonts) document.fonts.ready.then(ir);
})();
