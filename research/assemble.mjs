// Writes battle.yaml: battle.in.yaml with its outlines filled in from
// geometry.mjs (@@name@@ for one outline; @@EXCLUDES@@ and @@AREAS@@ for the
// lists of modern works and ground areas) and the units from units.mjs, put before the people.
// Needs downloads/ (fetch.sh) and the elevation tiles in .terrain-cache/.
//   node research/assemble.mjs && node research/check.mjs
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
const here = (f) => new URL(f, import.meta.url);
const run = (f) => execFileSync('node', [here(f).pathname], { encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'inherit'] });
writeFileSync(here('downloads/geometry.yaml'), run('geometry.mjs'));
const geo = readFileSync(here('downloads/geometry.yaml'), 'utf8').split('\n');
const shapes = []; for (let i = 0; i < geo.length; i += 2) if (geo[i].startsWith('# ')) shapes.push([geo[i].slice(2), geo[i + 1]]);
const shape = (name) => { const s = shapes.filter(([n]) => n === name || n.startsWith(`${name} `)); if (s.length !== 1) throw new Error(`${s.length} shapes named ${name}`); return s[0][1]; };
const q = JSON.stringify;

const excludes = shapes.filter(([n]) => n.startsWith('exclude')).map(([n, s]) => {
  const line = /^exclude line (\d+): (.*)$/.exec(n), name = (line ? line[2] : n.slice('exclude: '.length)).replace(/ in view/, '');
  const why = 'A modern work, left out of the relief and filled in from the ground round it (topography.md 9)';
  return line ? `      - { name: ${q(name)}, line: ${s}, width_m: ${line[1]}, source: "OpenStreetMap (notes/osm-features.geojson)", why: ${q(why)} }`
    : `      - { name: ${q(name)}, polygon: ${s}, source: "OpenStreetMap (notes/osm-features.geojson)", why: ${q(why)} }`;
});
const areas = [
  ...shapes.filter(([n]) => n.startsWith('meadow by the river')).map(([, s], i) => `      - { kind: meadow, name: ${q(`Meadow along the Aufidus${i ? ` ${i + 1}` : ''}`)}, polygon: ${s}, text: "Grass, reeds and scattered trees along the river.", source: "250 m either side of today's bed (topography.md 5)", estimate: true, why: "What grew by the river in 216 BCE is not known" }`),
  ...shapes.filter(([n]) => n.startsWith('hillside')).map(([, s], i) => `      - { kind: pasture, name: ${q(i ? 'Hillside' : 'Slopes of the Murge')}, polygon: ${s}, text: "Rough grazing on the hill of Cannae and the slopes behind it.", source: "Today's surface 45 m or more above the sea, smoothed (research/geometry.mjs)", estimate: true, why: "The cover of the hills in 216 BCE is not known" }`),
  ...shapes.filter(([n]) => n.startsWith('marsh at the mouth')).map(([, s], i) => `      - { kind: marsh, name: ${q(`Marsh at the river mouth${i ? ` ${i + 1}` : ''}`)}, polygon: ${s}, text: "Wet ground at the mouth of the Aufidus.", source: "Today's wetlands at the Ofanto mouth (OpenStreetMap)", estimate: true, why: "The mouth in 216 BCE is not known" }`),
];
let s = readFileSync(here('battle.in.yaml'), 'utf8');
s = s.replace('@@EXCLUDES@@', () => excludes.join('\n')).replace('@@AREAS@@', () => areas.join('\n'));
s = s.replace(/@@([^@]+)@@/g, (_, name) => shape(name));
const units = run('units.mjs').trimEnd();
if (!s.includes('\npeople:\n')) throw new Error('battle.in.yaml has no people: the units go before them');
s = s.replace('\npeople:\n', () => `\nunits:\n${units}\n\npeople:\n`);   // the units go before the people
writeFileSync(here('../battle.yaml'), s);
console.log('written', s.split('\n').length, 'lines');
