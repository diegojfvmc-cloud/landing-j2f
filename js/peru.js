/* Geografía del Perú (aproximada): contorno, carreteras y ciudades en lon/lat. */
(function (root) {
  'use strict';
  var COAST = [[-80.3,-3.4],[-80.85,-3.75],[-81.28,-4.22],[-81.33,-4.62],[-81.12,-5.05],[-81.2,-5.25],[-80.87,-5.6],[-81.14,-5.8],[-81.12,-6.05],[-80.4,-6.35],[-79.95,-6.84],[-79.6,-7.4],[-79.35,-7.9],[-79.1,-8.15],[-78.8,-8.55],[-78.6,-9.08],[-78.38,-9.5],[-78.2,-10.07],[-77.83,-10.78],[-77.64,-11.12],[-77.27,-11.6],[-77.15,-12.05],[-76.96,-12.3],[-76.78,-12.52],[-76.43,-13.08],[-76.22,-13.42],[-76.24,-13.72],[-76.4,-13.87],[-76.28,-14.2],[-75.93,-14.65],[-75.4,-15.1],[-75.15,-15.38],[-74.6,-15.75],[-74.2,-15.9],[-73.45,-16.28],[-72.71,-16.68],[-72.02,-17.05],[-71.4,-17.3],[-71.34,-17.66],[-70.9,-17.98],[-70.38,-18.35]];
  var BORDER = [[-69.95,-18.2],[-69.5,-17.5],[-69.04,-16.57],[-68.96,-16.2],[-69.38,-15.35],[-69.17,-15.2],[-69.35,-14.8],[-68.87,-14.2],[-69,-13.65],[-68.67,-12.5],[-69.58,-10.95],[-70.62,-11],[-70.63,-9.82],[-71.3,-10],[-72.18,-10],[-72.37,-9.5],[-73.21,-9.41],[-72.95,-8.98],[-73.55,-8.35],[-74,-7.55],[-73.72,-7.32],[-73.75,-6.9],[-73.13,-6.45],[-72.9,-5.15],[-71.9,-4.5],[-70.95,-4.38],[-69.95,-4.23],[-70.7,-3.8],[-70.07,-2.75],[-70.8,-2.25],[-71.45,-2.35],[-71.75,-2.15],[-72.4,-2.42],[-73.1,-2.3],[-73.65,-1.25],[-74.8,-.2],[-75.25,-.12],[-75.25,-.95],[-75.55,-1.55],[-76.65,-2.6],[-77.85,-3],[-78.3,-3.45],[-78.65,-4.6],[-79.2,-4.95],[-79.6,-4.45],[-80.4,-4.45],[-80.25,-3.9],[-80.2,-3.45]];
  var ROADS = {
    norte: [[-77.03,-12.05],[-77.1,-11.75],[-77.56,-11.1],[-77.72,-10.74],[-78.1,-10.05],[-78.26,-9.46],[-78.53,-9.08],[-78.72,-8.42],[-79,-8.11],[-79.5,-7.4],[-79.84,-6.77],[-80.05,-6.2],[-80.4,-5.6],[-80.62,-5.2],[-80.68,-4.9],[-80.9,-4.3],[-80.44,-3.6]],
    sur: [[-77.03,-12.05],[-76.86,-12.26],[-76.36,-13.05],[-76.11,-13.4],[-76.13,-13.7],[-75.73,-14.07],[-74.95,-14.83],[-74.18,-15.78],[-73.55,-16.1],[-72.68,-16.57],[-71.54,-16.4],[-70.94,-17.19],[-70.25,-18.01]],
    central: [[-77.03,-12.05],[-76.7,-11.94],[-76.38,-11.85],[-75.9,-11.52],[-75.5,-11.8],[-75.21,-12.07],[-74.6,-12.7],[-74.22,-13.16],[-73.4,-13.5],[-72.88,-13.63],[-72.4,-13.5],[-71.97,-13.53]],
    selva: [[-75.9,-11.52],[-76.2,-10.7],[-76.24,-9.93],[-76,-9.3],[-75.2,-8.9],[-74.55,-8.38]],
    altiplano: [[-71.54,-16.4],[-70.9,-15.8],[-70.13,-15.49],[-70.8,-14.7],[-71.4,-14.1],[-71.97,-13.53],[-71,-13.1],[-70.2,-12.9],[-69.19,-12.59]],
    nororiente: [[-79.84,-6.77],[-79.6,-6],[-78.8,-5.71],[-77.9,-5.9],[-76.97,-6.04],[-76.37,-6.49],[-76.11,-5.9]],
    puquio: [[-74.95,-14.83],[-74.13,-14.69],[-73.3,-14.2],[-72.88,-13.63]]
  };
  var CITIES = { Lima:[-77.03,-12.05], Huacho:[-77.56,-11.1], Huarmey:[-78.1,-10.05], Chimbote:[-78.53,-9.08], Trujillo:[-79,-8.11], Chiclayo:[-79.84,-6.77], Piura:[-80.62,-5.2], Ica:[-75.73,-14.07], Nasca:[-74.95,-14.83], Arequipa:[-71.54,-16.4], Tacna:[-70.25,-18.01], Huancayo:[-75.21,-12.07], Cusco:[-71.97,-13.53], Juliaca:[-70.13,-15.49], Pucallpa:[-74.55,-8.38], Tarapoto:[-76.37,-6.49], Cañete:[-76.36,-13.05] };
  function xy(p) { return [(p[0] + 84) * 100, (1 - p[1]) * 100]; }          // 100 px por grado, igual que relieve.webp
  function smooth(pts) {                                                     // Catmull-Rom → polilínea densa
    var out = [], n = pts.length, i, t;
    for (i = 0; i < n - 1; i++) {
      var a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(n - 1, i + 2)];
      for (t = 0; t < 1; t += .125) out.push([0, 1].map(function (k) {
        return .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
      }));
    }
    out.push(pts[n - 1]); return out;
  }
  function d(pts, close) { return 'M' + pts.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L') + (close ? 'Z' : ''); }
  var roads = {}; Object.keys(ROADS).forEach(function (k) { roads[k] = smooth(ROADS[k].map(xy)); });
  var land = COAST.concat(BORDER).map(xy);
  function along(pts, f) {                                                   // punto a la fracción f del recorrido
    var L = [0], i; for (i = 1; i < pts.length; i++) L[i] = L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    var T = L[L.length - 1] * Math.min(1, Math.max(0, f)); for (i = 1; i < L.length - 1 && L[i] < T; i++);
    var q = (T - L[i - 1]) / ((L[i] - L[i - 1]) || 1);
    return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * q, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * q];
  }
  /* SVG recortado a una zona. o: {box:[x,y,w,h], cities:{Nombre:'l|r'}, live:[[ruta,f0,f1,seg]], route:[ruta,f0,f1], fs} */
  function svg(o) {
    var b = o.box, s = '<svg class="pe-map" viewBox="' + b.join(' ') + '" preserveAspectRatio="xMinYMid slice" aria-hidden="true">';
    s += '<rect class="pe-sea" x="' + (b[0] - 900) + '" y="' + (b[1] - 900) + '" width="3600" height="3600"/>';
    s += '<path class="pe-shelf pe-shelf2" d="' + d(land, 1) + '"/><path class="pe-shelf" d="' + d(land, 1) + '"/><path class="pe-land" d="' + d(land, 1) + '"/>';
    Object.keys(roads).forEach(function (k) { s += '<path class="pe-road" d="' + d(roads[k]) + '"/>'; });
    function cut(k, a, z) { var r = [], i; for (i = 0; i <= 60; i++) r.push(along(roads[k], a + (z - a) * i / 60)); return r; }
    if (o.route) s += '<path class="pe-route" d="' + d(cut.apply(null, o.route)) + '"/>';
    var fs = o.fs || b[2] / 46;
    Object.keys(o.cities || {}).forEach(function (c) {
      var p = xy(CITIES[c]), l = o.cities[c] === 'l';
      s += '<circle class="pe-dot" cx="' + p[0] + '" cy="' + p[1] + '" r="' + fs * .28 + '"/><text class="pe-city" x="' + (p[0] + (l ? -fs * .8 : fs * .8)) + '" y="' + (p[1] + fs * .35) + '" font-size="' + fs + '" text-anchor="' + (l ? 'end' : 'start') + '">' + c + '</text>';
    });
    (o.live || []).forEach(function (v, i) {
      var pts = cut(v[0], v[1], v[2]), p = pts[18];
      s += '<g class="pe-unit' + (i === 0 ? ' is-on' : '') + '"><circle class="pe-halo" r="' + fs * 1.1 + '"/><circle class="pe-pin" r="' + fs * .5 + '"/>' +
        (root.matchMedia('(prefers-reduced-motion: reduce)').matches ? '' : '<animateMotion dur="' + v[3] + 's" repeatCount="indefinite" calcMode="linear" keyPoints="0.3;1;0.3" keyTimes="0;0.6;1" path="' + d(pts) + '"/>') +
        '</g>'; if (root.matchMedia('(prefers-reduced-motion: reduce)').matches) s = s.replace(/<g class="pe-unit([^>]*)"><circle class="pe-halo"(?!.*transform)/, '<g class="pe-unit$1" transform="translate(' + p[0] + ' ' + p[1] + ')"><circle class="pe-halo"');
    });
    return s + '</svg>';
  }
  root.Peru = { xy: xy, land: land, coast: COAST.map(xy), roads: roads, cities: CITIES, along: along, svg: svg };
})(window);
