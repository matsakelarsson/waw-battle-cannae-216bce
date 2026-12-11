// Today's ground round Cannae from the OpenStreetMap extracts in downloads/
// (sh research/fetch.sh): the Ofanto, the coast, the salt pans and wetlands
// as they are now, the archaeological sites, and the modern works the relief
// should leave out. Prints GeoJSON (lon/lat, 5 decimals, simplified to about
// 8 m); each feature carries the OSM ids it was built from.
//   node research/osm-features.mjs > research/notes/osm-features.geojson
// notes/topography.md says which of these stand for the ground of 216 BCE.
import { readFileSync, existsSync } from 'node:fs';

const dl = (f) => new URL(`downloads/${f}`, import.meta.url).pathname;
const hasGeom = (e) => Boolean(e.geometry || e.members?.some((m) => m.geometry));
const elements = new Map();
for (const f of ['water.json', 'modern.json', 'roads.json', 'named.json', 'cannae.json', 'toponyms.json']) {
  if (!existsSync(dl(f))) { console.error(`missing downloads/${f}; run research/fetch.sh`); continue; }
  for (const e of JSON.parse(readFileSync(dl(f))).elements) {
    const key = `${e.type}/${e.id}`, old = elements.get(key);
    if (!old || (hasGeom(e) && !hasGeom(old))) elements.set(key, e);
  }
}
const get = (type, id) => {
  const e = elements.get(`${type}/${id}`);
  if (!e) throw new Error(`${type} ${id} is not in the downloads`);
  return e;
};

// The map's view (notes/topography.md, "The view"), a little enlarged, used to
// clip the filtered sets.
const VIEW = { w: 16.11, s: 41.27, e: 16.25, n: 41.355 };
const inView = (g) => g.some((p) => p.lon >= VIEW.w && p.lon <= VIEW.e && p.lat >= VIEW.s && p.lat <= VIEW.n);

const kx = 83900, ky = 111100; // metres per degree at 41.3° N
function simplify(pts, tol = 8) {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts[pts.length - 1]];
  const dx = (b.lon - a.lon) * kx, dy = (b.lat - a.lat) * ky, L = Math.hypot(dx, dy);
  let worst = 0, at = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const px = (pts[i].lon - a.lon) * kx, py = (pts[i].lat - a.lat) * ky;
    const d = L === 0 ? Math.hypot(px, py) : Math.abs(px * dy - py * dx) / L;
    if (d > worst) { worst = d; at = i; }
  }
  if (worst <= tol) return [a, b];
  return [...simplify(pts.slice(0, at + 1), tol).slice(0, -1), ...simplify(pts.slice(at), tol)];
}
const coords = (pts) => simplify(pts).map((p) => [+p.lon.toFixed(5), +p.lat.toFixed(5)]);
const same = (p, q) => p.lat === q.lat && p.lon === q.lon;

// Joins way geometries end to end into as few lines (or rings) as they allow.
function chain(geoms) {
  const left = geoms.map((g) => [...g]), out = [];
  while (left.length) {
    let line = left.shift(), grew = true;
    while (grew) {
      grew = false;
      for (let i = 0; i < left.length; i++) {
        const g = left[i];
        if (same(line.at(-1), g[0])) line = [...line, ...g.slice(1)];
        else if (same(line.at(-1), g.at(-1))) line = [...line, ...[...g].reverse().slice(1)];
        else if (same(line[0], g.at(-1))) line = [...g, ...line.slice(1)];
        else if (same(line[0], g[0])) line = [...[...g].reverse(), ...line.slice(1)];
        else continue;
        left.splice(i, 1); grew = true; break;
      }
    }
    out.push(line);
  }
  return out;
}

function rings(ref) {
  const [type, id] = ref.split('/'), e = get(type, id);
  if (type === 'way') return [e.geometry];
  return chain(e.members.filter((m) => m.type === 'way' && m.role !== 'inner' && m.geometry).map((m) => m.geometry));
}

const features = [];
function area(name, kind, refs, props = {}) {
  if (!refs.length) { console.error(`nothing for ${name}`); return; }
  const polys = refs.flatMap(rings).filter((r) => r.length > 3).map((r) => [coords(r)]);
  features.push({ type: 'Feature', properties: { name, kind, osm: refs, ...props },
    geometry: polys.length === 1 ? { type: 'Polygon', coordinates: polys[0] } : { type: 'MultiPolygon', coordinates: polys } });
}
function line(name, kind, refs, props = {}) {
  if (!refs.length) { console.error(`nothing for ${name}`); return; }
  const lines = chain(refs.flatMap((r) => {
    const [type, id] = r.split('/'), e = get(type, id);
    return type === 'way' ? [e.geometry] : e.members.filter((m) => m.type === 'way' && m.geometry).map((m) => m.geometry);
  })).map(coords);
  features.push({ type: 'Feature', properties: { name, kind, osm: refs, ...props },
    geometry: lines.length === 1 ? { type: 'LineString', coordinates: lines[0] } : { type: 'MultiLineString', coordinates: lines } });
}
function point(name, kind, ref, props = {}) {
  const e = get(...ref.split('/'));
  const c = e.center || (e.lat ? e : { lat: (e.bounds.minlat + e.bounds.maxlat) / 2, lon: (e.bounds.minlon + e.bounds.maxlon) / 2 });
  features.push({ type: 'Feature', properties: { name, kind, osm: [ref], ...props }, geometry: { type: 'Point', coordinates: [+c.lon.toFixed(5), +c.lat.toFixed(5)] } });
}
const geomOf = (e) => e.geometry || e.members?.flatMap((m) => m.geometry || []) || [];
const refs = (test, types = ['way']) => [...elements.values()]
  .filter((e) => types.includes(e.type) && hasGeom(e) && test(e.tags || {}) && inView(geomOf(e)))
  .map((e) => `${e.type}/${e.id}`);
const w = (...ids) => ids.map((i) => `way/${i}`);

// The ground today, for comparison with 216 BCE.
line('Ofanto today (centre line, San Ferdinando to the sea)', 'river-now', w(187900654));
area('Ofanto today, the water of its bed', 'river-now', ['relation/1076883']);
line('Coastline today', 'coast-now', refs((t) => t.natural === 'coastline'));
area('Wetlands at the Ofanto mouth today', 'wetland-now', refs((t) => t.natural === 'wetland', ['way', 'relation']));
area('Saline di Margherita di Savoia (salt pans, 18th century and later), on the old Salpi lagoon', 'saltpans-now', ['relation/9403']);
line('Canals and drains in view', 'canal-now', refs((t) => /^(canal|drain|ditch)$/.test(t.waterway || '')));
line('Derivativo Ofantino canal (1898; earlier the Contro Ofantino, 1843)', 'canal-now', w(42164140));
point('Chiuse Borboniche, the Bourbon sluices of the Derivativo Ofantino', 'modern', 'node/9412052477');

// Sites.
area('Parco archeologico di Canne della Battaglia (the hill of Cannae)', 'site', w(54512985));
point('Castello: medieval castle ruins on the citadel of Cannae', 'site', 'node/687085432');
point('Monte di Canne summit area (viewpoint "Piana di Cannae")', 'site', 'node/687085413');
area('Sepolcreto Canne Fontanella (necropolis south of the hill)', 'site', w(58308217));
point('Terme di San Mercurio (Roman baths)', 'site', 'node/9609317676');
point('Titolone (menhir)', 'site', 'node/9271113939');
point('Fontana di San Ruggero', 'site', 'way/343888076');
point('Masseria Paolostimolo (Kromayer: C. Paulustimolo)', 'place', 'node/1352411949');
point('Pozzo di Paulus Tumulus (the well of the 1738 "Paulus" stone)', 'site', 'node/1352411952');
point('Masseria di Basso (ruins; Kromayer: Mª di Basso)', 'place', 'way/408457588');
point('Villa La Fenice, old Masseria di Posta (Kromayer: La Felice)', 'place', 'way/408459478');
point('La Boccuta (Kromayer: Mas. Boccuto)', 'place', 'node/3506768479');
point('Torre Ofanto (watchtower near the mouth)', 'place', 'way/407389038');
point('Battaglia di Canne (OSM battlefield marker)', 'site', 'node/600406059');
point('Monte di Salpi (medieval Salpi; Roman Salapia beside it)', 'site', 'way/929555219');

// Modern works to leave out of the relief.
area('Antiquarium di Canne della Battaglia (museum, 1958)', 'modern', w(407382553));
line('A14 Autostrada Adriatica (south of the view)', 'modern-road', [...elements.values()]
  .filter((e) => e.type === 'way' && e.geometry && (e.tags || {}).highway === 'motorway' && e.geometry.some((p) => p.lon > 16.05 && p.lon < 16.30))
  .map((e) => `way/${e.id}`));
line('SS16 Adriatica in view', 'modern-road', refs((t) => /^SS16/.test(t.ref || '') || (/^trunk/.test(t.highway || '') && !t.ref)));
line('SS93 Appulo Lucana (Canosa to Barletta) in view', 'modern-road', refs((t) => /SS93/.test(t.ref || '')));
line('Other main roads in view (NSA 113, NSA 370, SP 19, secondary roads)', 'modern-road',
  refs((t) => /^(primary|secondary)/.test(t.highway || '') && !/SS93|SS16/.test(t.ref || '')));
line('Ferrovia Adriatica (1864) in view', 'modern-rail', refs((t) => t.railway === 'rail' && /Adriatica/.test(t.name || '')));
line('Ferrovia Barletta–Spinazzola (1895) in view', 'modern-rail', refs((t) => t.railway === 'rail' && /Spinazzola/.test(t.name || '')));
line('Other railway tracks in view (sidings, the disused Margherita di Savoia branch)', 'modern-rail',
  refs((t) => /^(rail|disused|abandoned)$/.test(t.railway || '') && !/Adriatica|Spinazzola/.test(t.name || '')));
line('Embankments in view (levees of the Ofanto and its mouth, road and rail banks)', 'modern-embankment',
  refs((t) => t.man_made === 'embankment' || t.man_made === 'dyke' || 'dyke' in t));
line('Roads and railways mapped on an embankment in view', 'modern-embankment',
  refs((t) => t.embankment && t.embankment !== 'no' && (t.highway || t.railway)));
area('Bridges in view', 'modern', refs((t) => t.man_made === 'bridge'));
area('Quarries in view', 'modern', refs((t) => t.landuse === 'quarry'));
area('Landfill in view', 'modern', refs((t) => t.landuse === 'landfill'));
area('Power and solar plants in view', 'modern', refs((t) => t.power === 'plant', ['way', 'relation']));
area('Wastewater plants in view', 'modern', refs((t) => t.man_made === 'wastewater_plant', ['way', 'relation']));
area('Built-up land in view (Barletta west, farm hamlets)', 'modern',
  refs((t) => /^(residential|industrial|commercial|retail|brownfield|construction)$/.test(t.landuse || ''), ['way', 'relation']));
area('Farm reservoirs and basins in view', 'modern',
  refs((t) => t.landuse === 'reservoir' || t.landuse === 'basin' || /^(reservoir|basin|wastewater)$/.test(t.water || '')));
point('Campo di Volo BatFly (airstrip)', 'modern', 'node/8093352129');

console.log(JSON.stringify({ type: 'FeatureCollection', features }, null, 0).replace(/\},\{"type":"Feature"/g, '},\n{"type":"Feature"'));
