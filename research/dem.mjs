// Today's surface round Cannae (Copernicus GLO-30, the DEM tools/terrain.mjs
// uses), to find the heights and sample profiles for notes/topography.md. The
// two 1° tiles (N41 E015 and N41 E016) are fetched into .terrain-cache/ by
// fetch.d/topography.sh, or here if missing; tools/terrain.mjs then reuses them.
//   node research/dem.mjs at lon,lat [lon,lat …]         height at each point
//   node research/dem.mjs top lon,lat radius_m [label]    highest cell within radius_m
//   node research/dem.mjs low lon,lat radius_m [label]    lowest cell within radius_m
//   node research/dem.mjs line lon,lat lon,lat [step_m]   heights along a line
// The DEM is a surface model (tops of trees and buildings, the motorway and
// railway banks) with a vertical error of a few metres.
import { fromFile } from 'geotiff';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';

const cache = new URL('../.terrain-cache/', import.meta.url).pathname;
const tileName = (lon) => `Copernicus_DSM_COG_10_N41_00_E0${String(lon).padStart(2, '0')}_00_DEM`;
const tiles = {};

async function tile(lonDeg) {
  if (tiles[lonDeg]) return tiles[lonDeg];
  const name = tileName(lonDeg), file = `${cache}${name}.tif`;
  if (!existsSync(file)) {
    mkdirSync(cache, { recursive: true });
    const url = `https://copernicus-dem-30m.s3.amazonaws.com/${name}/${name}.tif`;
    console.error(`downloading ${url}`);
    const res = await fetch(url, { headers: { 'User-Agent': 'battle-map-research/1.0' } });
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  }
  const img = await (await fromFile(file)).getImage();
  const [w0, , , n0] = img.getBoundingBox(), [rx, ry] = img.getResolution();
  const data = await img.readRasters({ interleave: true });
  return (tiles[lonDeg] = { w0, n0, rx, ry, W: img.getWidth(), data });
}

export async function height(lon, lat) {
  if (Math.floor(lat) !== 41) throw new Error(`${lat} is outside the N41 tiles`);
  const t = await tile(Math.floor(lon));
  const i = Math.round((lon - t.w0) / t.rx), j = Math.round((lat - t.n0) / t.ry);
  return t.data[j * t.W + i];
}

export const kx = 83900, ky = 111100; // metres per degree at 41.3° N
const pt = (s) => s.split(',').map(Number);
const main = process.argv[1] === new URL(import.meta.url).pathname;
const [mode, ...args] = main ? process.argv.slice(2) : [];

async function extreme(sign) {
  const [lon0, lat0] = pt(args[0]), r = +args[1];
  let best = [-1e9, 0, 0];
  for (let dy = -r; dy <= r; dy += 15) for (let dx = -r; dx <= r; dx += 15) {
    if (dx * dx + dy * dy > r * r) continue;
    const lon = lon0 + dx / kx, lat = lat0 + dy / ky, h = sign * await height(lon, lat);
    if (h > best[0]) best = [h, lon, lat];
  }
  console.log(`${args[2] || ''}\t${best[1].toFixed(5)},${best[2].toFixed(5)}\t${(sign * best[0]).toFixed(1)} m`);
}

if (!main) {
  // imported for height()
} else if (mode === 'at') {
  for (const a of args) { const [lon, lat] = pt(a); console.log(lon.toFixed(5), lat.toFixed(5), (await height(lon, lat)).toFixed(1)); }
} else if (mode === 'top') {
  await extreme(1);
} else if (mode === 'low') {
  await extreme(-1);
} else if (mode === 'line') {
  const a = pt(args[0]), b = pt(args[1]), step = +(args[2] || 50);
  const L = Math.hypot((b[0] - a[0]) * kx, (b[1] - a[1]) * ky), n = Math.max(1, Math.round(L / step));
  for (let k = 0; k <= n; k++) {
    const f = k / n, lon = a[0] + f * (b[0] - a[0]), lat = a[1] + f * (b[1] - a[1]);
    console.log(String(Math.round(f * L)).padStart(5), lon.toFixed(5), lat.toFixed(5), (await height(lon, lat)).toFixed(1));
  }
} else {
  console.error('usage: node research/dem.mjs at|top|low|line …');
  process.exit(1);
}
