/* Comportamiento común a los dos temas: menú, formulario, enlaces con interés y año. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  $$('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); });

  var burger = $('[data-burger]'), menu = $('[data-menu]');
  if (burger) {
    var set = function (on) { document.body.classList.toggle('menu-open', on); burger.setAttribute('aria-expanded', String(on)); burger.setAttribute('aria-label', on ? 'Cerrar menú' : 'Abrir menú'); };
    burger.addEventListener('click', function () { set(!document.body.classList.contains('menu-open')); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('menu-open')) { set(false); burger.focus(); } });
  }

  $$('[data-cinta]').forEach(function (b) { b.addEventListener('click', function () { var p = b.parentNode.classList.toggle('quieta'); b.setAttribute('aria-label', p ? 'Mover los logos' : 'Pausar los logos'); }); });

  $$('[data-interes]').forEach(function (a) { a.addEventListener('click', function () { var s = $('#f-interes'); if (s) s.value = a.getAttribute('data-interes');
    var li = a.closest('.elegida'), c = li ? $('b', li).textContent + '.' : '', m = $('#f-mensaje'); // deja escrito el problema que eligió, sin pisar lo que ya escribió
    if (m && (!m.value || m.value === m.dataset.guia)) m.value = m.dataset.guia = c; }); });

  // WhatsApp fijo: aparece al pasar la portada y se esconde donde estorba o ya hay otro igual
  var wa = $('.wa-f');
  if (wa) {
    var tapan = $$('.hero,.d-hero,.cta,.tema-oscuro .act,.tema-claro .why,.tema-claro .sis');
    var ver = function () { wa.classList.toggle('fuera', tapan.some(function (e) { var r = e.getBoundingClientRect(); return r.bottom > 80 && r.top < innerHeight - 40; })); };
    addEventListener('scroll', ver, { passive: true }); addEventListener('resize', ver); addEventListener('load', ver); ver();
  }

  var form = $('#form'); if (!form) return;
  var ok = $('#form-ok');
  var rules = {
    nombre: function (v) { return v ? '' : 'Escribe tu nombre para saber con quién hablamos.'; },
    telefono: function (v) { return v.replace(/\D/g, '').length >= 9 ? '' : 'Escribe un celular de 9 dígitos.'; },
    correo: function (v) { return !v || /^\S+@\S+\.\S+$/.test(v) ? '' : 'Revisa tu correo: falta la @ o el dominio.'; }
  };
  function check(i) { var r = rules[i.name]; if (!r) return true; var m = r(i.value.trim()); i.setAttribute('aria-invalid', m ? 'true' : 'false'); $('#e-' + i.name).textContent = m; return !m; }
  var campos = $$('input', form).filter(function (i) { return rules[i.name]; });
  campos.forEach(function (i) {
    i.addEventListener('blur', function () { if (i.value) check(i); });
    i.addEventListener('input', function () { if (i.getAttribute('aria-invalid') === 'true') check(i); });
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = campos.filter(function (i) { return !check(i); }); if (bad.length) { bad[0].focus(); return; }
    if (form.elements._gotcha.value) return; // bot
    var d = new FormData(form), subject = 'Consulta J2F: ' + d.get('interes');
    var text = ['Nombre: ' + d.get('nombre'), 'Empresa: ' + (d.get('empresa') || '-'), 'Celular: ' + d.get('telefono'), 'Correo: ' + (d.get('correo') || '-'), 'Me interesa: ' + d.get('interes'), '', d.get('mensaje') || ''].join('\n');
    function alterno(intro) { ok.innerHTML = '<b>' + intro + '</b> Tu mensaje ya va escrito.<span class="send"><a class="btn" target="_blank" rel="noopener" href="https://wa.me/51946180268?text=' + encodeURIComponent(subject + '\n\n' + text) + '">Enviar por WhatsApp</a><a class="btn btn2" href="mailto:informes@j2f.pe?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text) + '">Enviar por correo</a></span>'; ok.focus(); }
    var url = form.dataset.endpoint, btn = $('[type=submit]', form);
    if (!url) { alterno('Último paso: elige por dónde enviarlo.'); return; }
    btn.disabled = true; ok.textContent = 'Enviando…'; d.append('_subject', subject);
    fetch(url, { method: 'POST', body: d, headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error(r.status); form.reset(); ok.innerHTML = '<b>Listo, recibimos tus datos.</b> Te escribimos o llamamos para coordinar.'; ok.focus(); })
      .catch(function () { alterno('No pudimos enviar el formulario. Elige otro medio.'); })
      .then(function () { btn.disabled = false; });
  });
})();
