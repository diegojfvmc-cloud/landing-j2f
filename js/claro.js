/* Tema Esencial: listas donde cada fila abre su panel (sistemas y por qué J2F). */
(function () {
  'use strict';
  function lista(ul, js) {
    var filas = [].slice.call(ul.children);
    filas.forEach(function (li) {
      var b = li.querySelector('button');
      b.addEventListener('click', function (e) {
        if (e.isTrusted) { filas.forEach(function (x) { x.classList.remove('elegida'); }); li.classList.add('elegida'); } // el formulario usa el caso solo si la persona lo eligió
        if (li.classList.contains('on')) return;
        var y = b.getBoundingClientRect().top; ul.classList.add(js);
        filas.forEach(function (x) { var on = x === li; x.classList.toggle('on', on); x.querySelector('button').setAttribute('aria-expanded', String(on)); });
        var d = b.getBoundingClientRect().top - y; if (d) scrollBy({ top: d, behavior: 'instant' }); // en celular la fila tocada no se mueve
      });
    });
  }
  // fondo del banner del TMS: la costa y la ruta Callao a Trujillo
  var ruta = document.querySelector('[data-ruta]');
  if (ruta && window.Peru) ruta.innerHTML = Peru.svg({ box: [-60, 880, 1170, 450], fs: 13, cities: { Trujillo: 'l', Chimbote: 'l', Huarmey: 'l', Huacho: 'l', Lima: 'l' }, route: ['norte', 0, .47], live: [['norte', .02, .47, 46], ['central', .1, .5, 60]] });
  var sis = document.querySelector('.sis-l'), why = document.querySelector('.why-l');
  if (sis) lista(sis, 'sis-js');
  if (!why) return;
  lista(why, 'why-js');
  var mapa = why.querySelector('[data-mapa]');
  if (mapa && window.Peru) mapa.innerHTML = Peru.svg({ box: [560, 1060, 400, 330], fs: 13, cities: { Huarmey: 'r', Huacho: 'r', Lima: 'r' }, route: ['norte', 0, .43], live: [['norte', .02, .43, 46]] });
  // hora real de Lima
  var hora = why.querySelector('[data-lima]'), txt = why.querySelector('[data-lima-t]'), barras = why.querySelectorAll('.e-24 i');
  function reloj() {
    var h = new Intl.DateTimeFormat('en-GB', { timeZone: 'America/Lima', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date());
    if (hora.textContent === h) return; hora.textContent = h; txt.textContent = 'Es la hora en Lima ahora mismo, y el soporte GPS atiende.';
    barras.forEach(function (x, i) { x.classList.toggle('ya', i === +h.slice(0, 2)); });
  }
  reloj(); setInterval(reloj, 5000);
})();
