// The outlines battle.yaml draws for the ground of 216 BCE, traced from
// today's data as notes/topography.md decides: the Aufidus in today's bed
// (fair in the battle stretch, where Kromayer's course of 1912 and today's
// agree within ~300 m), the sea from today's coastline, the meadow along the
// river, the marsh at its mouth, the hillsides from the elevation, the camps
// from Kromayer's map (kromayer.mjs), and the modern works to leave out of
// the relief. assemble.mjs runs it into downloads/geometry.yaml.
//   node research/geometry.mjs
// Prints one YAML flow line per outline, after a "# name" line.
import { contours } from 'd3-contour';
import { readFileSync } from 'node:fs';
import YAML from 'yaml';
import { height, kx, ky } from './dem.mjs';

const read = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url)));
const r5 = (v) => +v.toFixed(5);
const pt = ([lon, lat]) => `[${r5(lon)}, ${r5(lat)}]`;
const flow = (pts) => `[${pts.map(pt).join(', ')}]`;
const lines = [];
const say = (name, s) => lines.push(`# ${name}\n${s}`);

// Douglas-Peucker in metres.
function simplify(pts, tol = 20) {
  if (pts.length < 3) return pts;
  const d = (p, a, b) => {
    const [px, py, ax, ay, bx, by] = [p[0] * kx, p[1] * ky, a[0] * kx, a[1] * ky, b[0] * kx, b[1] * ky];
    const vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy;
    const t = L ? Math.max(0, Math.min(1, ((px - ax) * vx + (py - ay) * vy) / L)) : 0;
    return Math.hypot(px - ax - t * vx, py - ay - t * vy);
  };
  let k = 0, m = 0;
  for (let i = 1; i < pts.length - 1; i++) { const x = d(pts[i], pts[0], pts.at(-1)); if (x > m) { m = x; k = i; } }
  if (m <= tol) return [pts[0], pts.at(-1)];
  return [...simplify(pts.slice(0, k + 1), tol).slice(0, -1), ...simplify(pts.slice(k), tol)];
}
const ring = (pts, tol) => { const s = simplify([...pts, pts[0]], tol); return s.slice(0, -1); };
const area = (r) => { let a = 0; for (let k = 0; k < r.length; k++) { const p = r[k], q = r[(k + 1) % r.length]; a += p[0] * kx * q[1] * ky - q[0] * kx * p[1] * ky; } return Math.abs(a / 2) / 1e4; };

// Sutherland-Hodgman clip of a polygon to a lon/lat box.
function clip(poly, b) {
  const edges = [
    [(p) => p[0] >= b.w, (p, q) => [b.w, p[1] + (q[1] - p[1]) * (b.w - p[0]) / (q[0] - p[0])]],
    [(p) => p[0] <= b.e, (p, q) => [b.e, p[1] + (q[1] - p[1]) * (b.e - p[0]) / (q[0] - p[0])]],
    [(p) => p[1] >= b.s, (p, q) => [p[0] + (q[0] - p[0]) * (b.s - p[1]) / (q[1] - p[1]), b.s]],
    [(p) => p[1] <= b.n, (p, q) => [p[0] + (q[0] - p[0]) * (b.n - p[1]) / (q[1] - p[1]), b.n]],
  ];
  let out = poly;
  for (const [inside, cut] of edges) {
    const src = out; out = [];
    for (let i = 0; i < src.length; i++) {
      const p = src[i], q = src[(i + 1) % src.length];
      if (inside(p)) { out.push(p); if (!inside(q)) out.push(cut(p, q)); } else if (inside(q)) out.push(cut(p, q));
    }
  }
  return out;
}
const within = (b, m = 0) => ([lon, lat]) => lon >= b.w - m && lon <= b.e + m && lat >= b.s - m && lat <= b.n + m;

// The area tools/terrain.mjs covers: the view and a quarter of it again on each side.
// Only the view line: the rest of battle.in.yaml holds @@placeholders@@ that are not YAML yet.
const { view } = YAML.parse(readFileSync(new URL('battle.in.yaml', import.meta.url), 'utf8').split('\n').find((l) => l.startsWith('view:')));
const [lon0, lat0] = view.center, [wKm, hKm] = view.size_km;
const tkx = 111320 * Math.cos((lat0 * Math.PI) / 180), tky = 110540;
const box = { w: r5(lon0 - (wKm * 750) / tkx), e: r5(lon0 + (wKm * 750) / tkx), s: r5(lat0 - (hKm * 750) / tky), n: r5(lat0 + (hKm * 750) / tky) };

const feats = read('notes/osm-features.geojson').features;
const named = (s) => feats.find((f) => f.properties.name.startsWith(s));
const rings = (f) => f.geometry.type === 'Polygon' ? [f.geometry.coordinates[0]] : f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates.map((p) => p[0]) : [];
const paths = (f) => f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.type === 'MultiLineString' ? f.geometry.coordinates : [];

// The Aufidus: today's centre line (way 187900654), in the box, simplified.
const river = named('Ofanto today (centre line').geometry.coordinates.filter(within(box, 0.01));
say('Aufidus', flow(simplify(river, 15)));

// The sea: today's coastline from Barletta to the mouth, carried on north-west
// along the shore towards Margherita di Savoia (outside the box), closed far out
// to the north-east and clipped to the box.
{
  const coast = named('Coastline today').geometry.coordinates;
  const sea = clip([...simplify(coast, 20), [16.10, 41.42], [16.0, 41.6], [16.6, 41.6], [16.6, 41.2]], box);
  if (sea.length > 2) say('sea', flow(sea));
}

// Cells over the box: today's surface (smoothed over r cells), or the distance to the river.
function cells(b, dx, dy, f) {
  const W = Math.round((b.e - b.w) / dx), H = Math.round((b.n - b.s) / dy), g = new Float64Array(W * H);
  return { W, H, g, f, toLL: ([x, y]) => [b.w + x * dx, b.n - y * dy], at: (i, j) => [b.w + (i + 0.5) * dx, b.n - (j + 0.5) * dy] };
}
async function surface(b, dx, dy, r) {
  const c = cells(b, dx, dy), raw = new Float64Array(c.W * c.H);
  for (let j = 0; j < c.H; j++) for (let i = 0; i < c.W; i++) raw[j * c.W + i] = await height(...c.at(i, j));
  for (let j = 0; j < c.H; j++) for (let i = 0; i < c.W; i++) {
    let s = 0, n = 0;
    for (let v = -r; v <= r; v++) for (let u = -r; u <= r; u++) { const ii = i + u, jj = j + v; if (ii >= 0 && jj >= 0 && ii < c.W && jj < c.H) { s += raw[jj * c.W + ii]; n++; } }
    c.g[j * c.W + i] = s / n;
  }
  return c;
}
const segDist = ([x, y], line) => {
  let best = Infinity;
  for (let k = 1; k < line.length; k++) {
    const [ax, ay] = [line[k - 1][0] * kx, line[k - 1][1] * ky], [bx, by] = [line[k][0] * kx, line[k][1] * ky];
    const vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy, t = L ? Math.max(0, Math.min(1, ((x * kx - ax) * vx + (y * ky - ay) * vy) / L)) : 0;
    best = Math.min(best, Math.hypot(x * kx - ax - t * vx, y * ky - ay - t * vy));
  }
  return best;
};

// The meadow along the river: 250 m either side of today's bed (topography.md 5, a guess).
{
  const c = cells(box, 0.0003, 0.00025);
  const line = simplify(river, 10);
  // The contours take the cells at or above the threshold: the distance negated, they are those within 250 m.
  for (let j = 0; j < c.H; j++) for (let i = 0; i < c.W; i++) c.g[j * c.W + i] = -segDist(c.at(i, j), line);
  for (const p of contours().size([c.W, c.H]).thresholds([-250])(c.g)[0].coordinates) {
    const ll = p[0].map(c.toLL);
    if (area(ll) >= 30) say(`meadow by the river ${Math.round(area(ll))} ha`, flow(ring(ll, 25)));
  }
}

// The hillsides: today's surface 45 m or more above the sea, smoothed over
// about 150 m: the hill of Cannae and the slopes of the Murge behind it.
{
  const c = await surface(box, 0.0006, 0.0005, 2);
  const polys = contours().size([c.W, c.H]).thresholds([45])(c.g)[0].coordinates;
  for (const p of polys) {
    const outer = p[0].map(c.toLL), ha = area(outer);
    if (ha < 20) continue;
    const m = outer.reduce((s, q) => [s[0] + q[0] / outer.length, s[1] + q[1] / outer.length], [0, 0]);
    say(`hillside ${Math.round(ha)} ha round ${pt(m)}`, flow(ring(outer, 30)));
  }
}

// The marsh at the mouth: today's wetlands there, in the box (a guess for 216).
rings(named('Wetlands at the Ofanto mouth')).map((r) => clip(r, box)).filter((r) => r.length > 2 && area(r) > 1)
  .forEach((r, i) => say(`marsh at the mouth ${i + 1}`, flow(ring(r, 15))));

// The camps, from Kromayer's corners (topography.md 2), closed rings of rampart.
const camps = {
  'small Roman camp': [[16.1890, 41.3215], [16.1983, 41.3193], [16.1951, 41.3139], [16.1857, 41.3161]],
  'large Roman camp': [[16.1573, 41.3388], [16.1713, 41.3340], [16.1659, 41.3268], [16.1519, 41.3334]],
  "Hannibal's camp": [[16.1292, 41.3204], [16.1398, 41.3125], [16.1318, 41.3075], [16.1206, 41.3151]],
};
for (const [name, r] of Object.entries(camps)) say(name, flow([...r, r[0]]));

// The old road from Cannae east past Cas' Vecchie towards Barletta (Kromayer's
// "Chaussee"; ways 297203059 and 48168309 east of Cas' Vecchie): a guess as to 216.
{
  const roads = read('downloads/roads.json').elements;
  const way = (id) => roads.find((e) => e.id === id).geometry.map((p) => [p.lon, p.lat]);
  const east = way(48168309);
  say('road to Barletta', flow(simplify([[16.1524, 41.2965], [16.1610, 41.2972], [16.1760, 41.2978], [16.1940, 41.2985], [16.2120, 41.2992], [16.2274, 41.2998], ...east], 10)));
}

// Modern works whose ground the relief fills in from round them (topography.md 9).
for (const name of ['Quarries in view', 'Landfill in view', 'Power and solar plants in view', 'Wastewater plants in view', 'Built-up land in view', 'Farm reservoirs and basins in view', 'Bridges in view', 'Antiquarium']) {
  const f = named(name);
  rings(f).map((r) => clip(r, box)).filter((r) => r.length > 2 && area(r) > 0.2)
    .forEach((r, i) => say(`exclude: ${name} ${i + 1}`, flow(ring(r, 10))));
}
for (const [name, width] of [['Embankments in view', 60], ['Roads and railways mapped on an embankment', 40], ['Ferrovia Adriatica', 30], ['Ferrovia Barletta', 30], ['Other railway tracks', 20]]) {
  paths(named(name)).map((l) => l.filter(within(box))).filter((l) => l.length > 1)
    .forEach((l, i) => say(`exclude line ${width}: ${name} ${i + 1}`, flow(simplify(l, 10))));
}

console.log(lines.join('\n'));
