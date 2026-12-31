/* Pantallas de referencia de los productos J2F. Datos de ejemplo. Uso: <div data-mock="gps|tms|liq|flota|erp|dev"> */
(function () {
  'use strict';
  function speed() {
    var v = [0,18,42,64,71,68,73,70,52,0,0,34,61,66,69,72,62], pts = v.map(function (y, i) { return (30 + i * 33) + ',' + (54 - y * .6); });
    return '<svg viewBox="0 0 570 72" preserveAspectRatio="none" aria-hidden="true"><path d="M30 12H562M30 54H562" stroke="var(--m-line)" vector-effect="non-scaling-stroke"/>' +
      '<polyline points="' + pts.join(' ') + '" fill="none" stroke="var(--m-ac)" stroke-width="2.2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>';
  }
  var M = {
    gps: function () {
      var u = [['ABC-123', 'En ruta', 'Panamericana Norte', '62 km/h', 1], ['BDF-458', 'En ruta', 'Panamericana Sur', '74 km/h'], ['C2K-910', 'Detenida', 'Carretera Central', '0 km/h'], ['AXR-207', 'En ruta', 'Panamericana Norte', '55 km/h'], ['F7P-332', 'En base', 'Callao', '0 km/h'], ['D4M-816', 'En ruta', 'Panamericana Sur', '68 km/h']];
      return '<div class="m m-gps"><div class="m-top"><strong>Mapa</strong><span class="mu">24 unidades</span><div class="m-seg sp"><span class="on">En vivo</span><span>Historial</span><span>Reportes</span></div></div>' +
        '<div class="m-units">' + u.map(function (r) { return '<div' + (r[4] ? ' class="on"' : '') + '><b>' + r[0] + '</b><span class="m-tag ' + (r[1] === 'En ruta' ? 'ok' : r[1] === 'Detenida' ? 'warn' : '') + '">' + r[1] + '</span><span>' + r[2] + '</span><span>' + r[3] + '</span></div>'; }).join('') + '</div>' +
        '<div class="m-mapbox">' + Peru.svg({ box: [430, 860, 620, 540], fs: 15, cities: { Trujillo: 'l', Chimbote: 'l', Huarmey: 'l', Huacho: 'l', Lima: 'l', Huancayo: 'r' }, route: ['norte', 0, .43], live: [['norte', .02, .43, 46], ['sur', .03, .16, 40], ['central', .1, .5, 52], ['norte', .3, .12, 60]] }) +
        '<div class="m-float m-trip"><p><b style="font-size:1.25em">ABC-123</b> <span class="m-tag ok">En ruta</span></p><dl><dt>Velocidad</dt><dd>62 km/h</dd><dt>Destino</dt><dd>Trujillo</dd><dt>Última parada</dt><dd>12 min, Huacho</dd></dl></div>' +
        '<div class="m-float m-speed"><span><b>Velocidad del viaje</b> <span class="mu">km/h, de 06:00 a 11:17</span></span>' + speed() + '</div></div></div>';
    },
    tms: function () {
      var r = [['ABC-123', 'J. Ramos', [['run', 1, 78, 'OS-00871', 'Callao a Trujillo', 47]]], ['BDF-458', 'L. Quispe', [['done', 4, 27, 'OS-00869', 'Lurín a Cañete'], ['run', 36, 40, 'OS-00874', 'Cañete a Ica', 4]]], ['C2K-910', 'M. Salas', [['late', 10, 52, 'OS-00870', 'Ate a Huancayo', 53]]], ['AXR-207', 'R. Torres', [['done', 0, 38, 'OS-00868', 'Huacho a Callao'], ['', 52, 30, 'OS-00876', 'Callao a Ate']]], ['F7P-332', 'P. Díaz', [['', 48, 46, 'OS-00877', 'Callao a Chimbote']]]];
      return '<div class="m m-tms"><div class="m-top"><strong>Programación</strong><span class="mu">Martes, 5 unidades</span><div class="m-seg sp"><span class="on">Día</span><span>Semana</span></div><span class="m-btn">Nueva orden</span></div>' +
        '<div class="m-day"><span></span><div class="m-hours">' + ['06', '08', '10', '12', '14', '16', '18'].map(function (h) { return '<span>' + h + ':00</span>'; }).join('') + '</div></div>' +
        '<div class="m-rows"><span class="m-now"></span>' + r.map(function (x) {
          return '<div class="m-row"><div><b>' + x[0] + '</b><small>' + x[1] + '</small></div><div class="m-lane">' + x[2].map(function (j) {
            return '<div class="m-job ' + j[0] + '" style="left:' + j[1] + '%;width:' + j[2] + '%"><b>' + j[3] + '</b><small>' + j[4] + '</small>' + (j[5] ? '<i style="width:' + j[5] + '%"></i>' : '') + '</div>';
          }).join('') + '</div></div>';
        }).join('') + '</div></div>';
    },
    liq: function () {
      var g = [['Combustible', 'Factura', '420.00', 'Aprobado', 'ok'], ['Peajes de la ruta', '6 boletas', '186.40', 'Aprobado', 'ok'], ['Viáticos', 'Boleta', '120.00', 'Aprobado', 'ok'], ['Combustible', 'Misma factura', '420.00', 'Repetido', 'warn']];
      return '<div class="m m-liq"><div class="m-top"><strong>Liquidación OV-0142</strong><span class="mu">Callao a Trujillo</span><span class="m-btn sp">Liquidar viaje</span></div>' +
        '<div class="m-gas"><p class="mu">ABC-123, conductor J. Ramos</p><table><tr><th>Gasto</th><th>Comprobante</th><th>Estado</th><th>Monto</th></tr>' + g.map(function (r) { return '<tr' + (r[4] === 'warn' ? ' class="no"' : '') + '><td>' + r[0] + '</td><td>' + r[1] + '</td><td><span class="m-tag ' + r[4] + '">' + r[3] + '</span></td><td>S/ ' + r[2] + '</td></tr>'; }).join('') + '</table></div>' +
        '<div class="m-sal"><p><span>Adelanto</span><b>S/ 800.00</b></p><p><span>Gastos aprobados</span><b>S/ 726.40</b></p><p class="m-fin"><span>Por devolver</span><b>S/ 73.60</b></p></div></div>';
    },
    flota: function () {
      var u = [['ABC-123', 'En ruta', 'ok', 'Callao a Trujillo'], ['BDF-458', 'Disponible', '', 'Base Callao'], ['C2K-910', 'En taller', 'warn', 'Cambio de frenos'], ['AXR-207', 'Disponible', '', 'Base Callao'], ['F7P-332', 'En ruta', 'ok', 'Callao a Chimbote']];
      var v = [['SOAT', 'BDF-458', 'En 12 días'], ['Cambio de aceite', 'ABC-123', 'En 1,200 km'], ['Revisión técnica', 'AXR-207', 'En 20 días'], ['Licencia de conducir', 'L. Quispe', 'En 28 días']];
      return '<div class="m m-flota"><div class="m-top"><strong>Flota</strong><span class="mu">5 unidades</span><div class="m-seg sp"><span class="on">Unidades</span><span>Taller</span><span>Llantas</span></div></div>' +
        '<div class="m-uni"><table><tr><th>Unidad</th><th>Estado</th><th>Detalle</th></tr>' + u.map(function (r) { return '<tr><td><b>' + r[0] + '</b></td><td><span class="m-tag ' + r[2] + '">' + r[1] + '</span></td><td>' + r[3] + '</td></tr>'; }).join('') + '</table></div>' +
        '<div class="m-ven"><h4>Por vencer</h4>' + v.map(function (r) { return '<p><b>' + r[0] + '</b><span>' + r[2] + '</span><small>' + r[1] + '</small></p>'; }).join('') + '</div></div>';
    },
    erp: function () {
      return '<div class="m m-erp"><div class="m-top"><strong>iKARDEX</strong><div class="m-seg"><span class="on">Ventas</span><span>Inventario</span><span>Reportes</span></div><span class="m-btn sp">Emitir</span></div>' +
        '<div class="m-doc"><header><div><h4>Factura electrónica</h4><span class="mu">F001-000231</span></div><span class="m-tag ok" style="align-self:start">Aceptada por SUNAT</span></header><p><span class="mu">Cliente</span><br><b>Agroexport Norte</b></p>' +
        '<table><tr><th>Descripción</th><th>Importe</th></tr><tr><td>Flete Callao a Trujillo</td><td>S/ 3,200.00</td></tr></table>' +
        '<div class="m-tot"><span class="mu">Subtotal</span><span>S/ 3,200.00</span><span class="mu">IGV 18%</span><span>S/ 576.00</span><span class="big">Total</span><span class="big">S/ 3,776.00</span></div></div>' +
        '<div class="m-stock"><h4>Stock por almacén</h4><table><tr><th>Producto</th><th>Almacén</th><th>Unidades</th></tr><tr class="low"><td>Filtro de aceite</td><td>Ate</td><td>3, bajo</td></tr><tr><td>Llanta 295/80</td><td>Ate</td><td>18</td></tr><tr><td>Precinto de seguridad</td><td>Callao</td><td>640</td></tr><tr class="low"><td>Aceite 15W-40</td><td>Callao</td><td>6, bajo</td></tr><tr><td>Faja de carga</td><td>Callao</td><td>52</td></tr></table></div></div>';
    },
    dev: function () {
      return '<div class="m m-dev"><div class="m-top"><strong>Cotizador de carga</strong><div class="m-seg sp"><span>Aéreo</span><span class="on">Marítimo</span></div></div>' +
        '<div class="m-form"><div class="m-two"><div class="m-f"><span>Origen</span><span>Callao, PE</span></div><div class="m-f"><span>Destino</span><span>Valparaíso, CL</span></div></div><div class="m-two"><div class="m-f"><span>Peso</span><span>4,200 kg</span></div><div class="m-f"><span>Volumen</span><span>18 m³</span></div></div><div class="m-f"><span>Tipo de carga</span><span>Carga general</span></div><span class="m-btn" style="justify-self:start">Comparar tarifas</span></div>' +
        '<div class="m-quote"><b style="font-size:1.2em">2 tarifas para esta ruta</b><div class="m-opt on"><p><span>Tarifa A</span><span>US$ 1,480</span></p><p><span>Flete</span><span>US$ 1,210</span></p><p><span>Combustible</span><span>US$ 180</span></p><p><span>Seguridad</span><span>US$ 90</span></p></div><div class="m-opt"><p><span>Tarifa B</span><span>US$ 1,655</span></p><p><span>Flete</span><span>US$ 1,390</span></p><p><span>Recargos</span><span>US$ 265</span></p></div></div></div>';
    }
  };
  var label = { gps: 'Pantalla de rastreo GPS: lista de unidades, mapa de la costa y velocidad del viaje', tms: 'Pantalla de programación: viajes del día por unidad', liq: 'Pantalla de liquidación: gastos del viaje, comprobantes y saldo por devolver', flota: 'Pantalla de flota: estado de cada unidad y documentos o mantenimientos por vencer',erp: 'Pantalla de iKARDEX: factura electrónica y stock por almacén', dev: 'Pantalla del cotizador de carga: ruta, peso y comparación de tarifas' };
  window.J2FMock = M;
  document.querySelectorAll('[data-mock]').forEach(function (el) {
    var k = el.getAttribute('data-mock'); el.setAttribute('role', 'img'); el.setAttribute('aria-label', label[k] + '. Datos de ejemplo.'); el.innerHTML = M[k]();
  });
})();
