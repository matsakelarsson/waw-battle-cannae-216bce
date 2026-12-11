// Kromayer and Veith's map of Cannae (Antike Schlachtfelder III.1, 1912, Karte 8:
// page 542 of downloads/topo-kromayer-1912-bd3-1.pdf) put on today's map. The
// page rendered at 250 dpi (pdftoppm -r 250 -f 542 -l 542 -png) is 3348 × 3518
// px; the control points below are places on that image that can still be
// found today, and an affine fit (least squares) turns the other points read
// off the image (Kromayer's lines, camps and places) into lon/lat.
//   node research/kromayer.mjs          the fit's residuals, then every point
// The fit's residuals are 50–400 m (the scan is of a folded plate); the
// battle lines lie within about 200 m of the rideau and the road they are
// drawn against (notes/topography.md, "Kromayer's map").
const control = [ // name, px, py, lon, lat (today's place, its OSM source)
  ['Monte di Canne, the citadel', 1830, 1080, 16.1520, 41.2968], // park, way 54512985
  ['C. Paulustimolo', 1868, 833, 16.1556, 41.3178], // Masseria Paolostimolo, node 1352411949
  ['La Felice', 1385, 680, 16.1099, 41.3285], // Villa La Fenice, way 408459478
  ['Barletta, the old town', 3075, 855, 16.2840, 41.3200], // castle at 16.2887, 41.3212
  ['Mas. S. Maria', 1793, 1712, 16.1504, 41.2571], // node 4826082612
];

// Points read off the image (full-page pixel coordinates).
const points = {
  'Roman line: right end, at the rideau by R. del Carcere': [2045, 905],
  'Roman line: Roman horse | legions': [2188, 960],
  'Roman line: legions | allied horse': [2422, 1053],
  'Roman line: left end, by Cas\' Vecchie on the road to Barletta': [2560, 1105],
  'Roman light troops: west end': [2020, 950],
  'Roman light troops: east end': [2545, 1140],
  'Carthaginian line: left end (Spanish and Celtic horse)': [1980, 1048],
  'Carthaginian line: horse | Libyans': [2125, 1103],
  'Carthaginian line: Libyans | Gauls and Spaniards': [2155, 1115],
  'Carthaginian line: front of the crescent': [2220, 1105],
  'Carthaginian line: Gauls and Spaniards | Libyans': [2360, 1200],
  'Carthaginian line: Libyans | Numidians': [2365, 1203],
  'Carthaginian line: right end (Numidian horse)': [2495, 1255],
  'Small Roman camp: centre (Madonna del Petto)': [2197, 845],
  'Small Roman camp: corner NW': [2168, 790],
  'Small Roman camp: corner NE': [2258, 825],
  'Small Roman camp: corner SE': [2228, 900],
  'Small Roman camp: corner SW': [2137, 865],
  'Large Roman camp: centre': [1905, 618],
  'Large Roman camp: corner N': [1862, 530],
  'Large Roman camp: corner E': [1997, 605],
  'Large Roman camp: corner S': [1945, 705],
  'Large Roman camp: corner W': [1810, 605],
  'Hannibal\'s second camp: centre (L\'Oliva)': [1603, 875],
  'Hannibal\'s second camp: corner N': [1592, 782],
  'Hannibal\'s second camp: corner E': [1695, 900],
  'Hannibal\'s second camp: corner S': [1618, 968],
  'Hannibal\'s second camp: corner W': [1510, 855],
  'Hannibal\'s first camp: centre (SW foot of Monte di Canne)': [1710, 1190],
  'Aufidena': [2090, 515],
  'C. Carcere': [2110, 838],
  'Cas\' Vecchie': [2540, 1115],
  'Reste alter Brücken (old bridges)': [2350, 620],
  'Monte Altino (83 m)': [2445, 1345],
  'Mass. S. Vincenzo': [2083, 1358],
};

// Least squares for lon = a·px + b·py + c (and lat alike).
function fit(k) {
  const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], v = [0, 0, 0];
  for (const c of control) {
    const r = [c[1], c[2], 1];
    for (let i = 0; i < 3; i++) { v[i] += r[i] * c[k]; for (let j = 0; j < 3; j++) A[i][j] += r[i] * r[j]; }
  }
  for (let i = 0; i < 3; i++) { // Gauss–Jordan
    const p = A[i][i];
    for (let j = 0; j < 3; j++) A[i][j] /= p;
    v[i] /= p;
    for (let r = 0; r < 3; r++) if (r !== i) { const f = A[r][i]; for (let j = 0; j < 3; j++) A[r][j] -= f * A[i][j]; v[r] -= f * v[i]; }
  }
  return v;
}
const [ax, ay] = [fit(3), fit(4)];
const toLonLat = ([px, py]) => [ax[0] * px + ax[1] * py + ax[2], ay[0] * px + ay[1] * py + ay[2]];

const kx = 83900, ky = 111100;
console.log('control point residuals (m, east and north):');
for (const c of control) {
  const [lon, lat] = toLonLat([c[1], c[2]]);
  console.log(`  ${c[0].padEnd(30)} ${String(Math.round((lon - c[3]) * kx)).padStart(5)} ${String(Math.round((lat - c[4]) * ky)).padStart(5)}`);
}
console.log('\npoints:');
for (const [name, p] of Object.entries(points)) {
  const [lon, lat] = toLonLat(p);
  console.log(`  [${lon.toFixed(4)}, ${lat.toFixed(4)}]  ${name}`);
}
