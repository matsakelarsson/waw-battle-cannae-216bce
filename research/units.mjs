// The units of battle.yaml, their tracks worked out in metres in the frame
// of the battle lines (notes/forces.md, chronology.md, topography.md): `s`
// along the Roman line from its right end, by the river on the scarp below
// Cannae (Kromayer's point, topography.md 2), east-south-east (bearing 107°);
// `f` forward from the Roman line towards the Carthaginian, south-south-west
// (bearing 197°). The fronts are about 2 km a side (Goldsworthy's figures,
// forces.md), not Kromayer's 4.7 km; the right ends are pinned where he has
// them. Run by assemble.mjs, which first writes downloads/geometry.yaml;
// prints YAML, and warns on stderr of a point in the river or the sea.
import { readFileSync } from 'node:fs';
import { kx, ky } from './dem.mjs';

const geo = readFileSync(new URL('downloads/geometry.yaml', import.meta.url), 'utf8').split('\n');
const shape = (name) => JSON.parse(geo[geo.findIndex((l) => l.startsWith(`# ${name}`)) + 1]);
const river = shape('Aufidus'), sea = shape('sea');
const inside = ([x, y], poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
const toRiver = ([x, y]) => {
  let best = Infinity;
  for (let k = 1; k < river.length; k++) {
    const [ax, ay] = [river[k - 1][0] * kx, river[k - 1][1] * ky], [bx, by] = [river[k][0] * kx, river[k][1] * ky];
    const vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy, t = L ? Math.max(0, Math.min(1, ((x * kx - ax) * vx + (y * ky - ay) * vy) / L)) : 0;
    best = Math.min(best, Math.hypot(x * kx - ax - t * vx, y * ky - ay - t * vy));
  }
  return best;
};

const T = (hm) => `"-216-08-02T${hm}"`;
const hm = (m) => `${String((m / 60) | 0).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const rad = (d) => (d * Math.PI) / 180;
const R0 = [16.1761, 41.3131], ALONG = 107, FWD = 197;
/** The point `s` m along the Roman line and `f` m forward of it. */
const go = (s, f) => {
  const e = s * Math.sin(rad(ALONG)) + f * Math.sin(rad(FWD)), n = s * Math.cos(rad(ALONG)) + f * Math.cos(rad(FWD));
  return [+(R0[0] + e / kx).toFixed(5), +(R0[1] + n / ky).toFixed(5)];
};
const near = (p, de, dn) => [+(p[0] + de / kx).toFixed(5), +(p[1] + dn / ky).toFixed(5)];

const LARGE = [16.1617, 41.3328], SMALL = [16.1920, 41.3177], HANNIBAL = [16.1302, 41.3140];
const FORD_R = [16.1700, 41.3240];                          // the Romans' ford, between the camps (guess)
const BEND = [16.1790, 41.3180];                            // past the meander's southern bend, on the right bank
const FORD_1 = [16.1400, 41.3060], FORD_2 = [16.1540, 41.3097]; // Hannibal's two crossings (guess, topography.md 3)

const out = [];
const warn = (m) => process.stderr.write(m + '\n');
const FORDS = [FORD_R, FORD_1, FORD_2];
const metres = (a, b) => Math.hypot((a[0] - b[0]) * kx, (a[1] - b[1]) * ky);
/** Where the leg a-b crosses the river, as points. */
const crossings = (a, b) => {
  const hits = [];
  for (let k = 1; k < river.length; k++) {
    const p = river[k - 1], q = river[k], d = (b[0] - a[0]) * (q[1] - p[1]) - (b[1] - a[1]) * (q[0] - p[0]);
    if (!d) continue;
    const t = ((p[0] - a[0]) * (q[1] - p[1]) - (p[1] - a[1]) * (q[0] - p[0])) / d, v = ((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) / d;
    if (t >= 0 && t <= 1 && v >= 0 && v <= 1) hits.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]);
  }
  return hits;
};
function unit(u, pts) {
  out.push(`  - id: ${u.id}\n    side: ${u.side}\n    name: ${JSON.stringify(u.name)}${u.short ? `\n    short: ${JSON.stringify(u.short)}` : ''}\n    type: ${u.type}\n    echelon: ${u.echelon}${u.strength ? `\n    strength: ${u.strength}` : ''}${u.commander ? `\n    commander: ${u.commander}` : ''}\n    track:`);
  let last = null;
  for (const p of pts) {
    const at = p.at || go(p.s, p.f);
    if (!FORDS.includes(at) && toRiver(at) < 30) warn(`${u.id} ${p.t}: ${JSON.stringify(at)} is in the river (${Math.round(toRiver(at))} m)`);
    if (last) for (const x of crossings(last, at)) if (!FORDS.some((f) => metres(f, x) < 80)) warn(`${u.id} ${p.t}: crosses the river at ${JSON.stringify(x.map((v) => +v.toFixed(5)))}, not at a ford`);
    last = at;
    if (inside(at, sea)) warn(`${u.id} ${p.t}: in the sea`);
    const facing = p.facing ?? (u.side === 'romans' ? FWD : (FWD + 180) % 360);
    out.push(`      - { t: ${T(p.t)}, at: [${at.join(', ')}], facing: ${facing}, frontage_m: ${p.fr}, depth_m: ${p.d}${p.state ? `, state: ${p.state}` : ''}${p.note ? `, note: ${JSON.stringify(p.note)}` : ''} }`);
  }
}

// ---- Romans, from the river (their right) to the left ----
// [id, name, short, type, strength, s (centre on the line), front, depth, camp, commander]
const romans = [
  ['roman-horse', 'Roman cavalry', 'Roman horse', 'cavalry', 2400, 180, 360, 40, 'large', 'paullus'],
  ['legions-right', 'Legions of the right (two)', 'Legions', 'infantry', 7000, 435, 150, 140, 'large', null],
  ['legions-right-centre', 'Legions (two)', 'Legions', 'infantry', 7000, 585, 150, 140, 'large', null],
  ['legions-centre', 'Legions of the centre (three)', 'Legions', 'infantry', 10600, 772, 225, 140, 'large', 'servilius'],
  ['allies-centre', 'Allied alae of the centre (three)', 'Allies', 'infantry', 10600, 997, 225, 140, 'large', null],
  ['allies-left-centre', 'Allied alae (two)', 'Allies', 'infantry', 7000, 1185, 150, 140, 'small', null],
  ['allies-left', 'Allied alae of the left (two)', 'Allies', 'infantry', 7000, 1335, 150, 140, 'small', null],
  ['allied-horse', 'Allied cavalry', 'Allied horse', 'cavalry', 3600, 1680, 540, 40, 'small', 'varro'],
];
// Where each body of foot is as the crescent gives (09:00 contact, 10:15 level, 11:30 hollow), then hemmed in:
// `c` forward, and side by side, crowding in on the centre, narrower and deeper as they are pressed together
// (`k`, the share of the frontage they keep, packed about `mid`), never one body over another.
const press = {
  'legions-right': { c: [995, 1020, 1080] },
  'legions-right-centre': { c: [995, 1020, 1100] },
  'legions-centre': { c: [920, 1020, 1170] },
  'allies-centre': { c: [920, 1020, 1170] },
  'allies-left-centre': { c: [995, 1020, 1100] },
  'allies-left': { c: [995, 1020, 1080] },
};
const FOOT = romans.filter(([id]) => press[id]);
/** The centres of the bodies of foot side by side, each `k` of its frontage, about `mid`. */
const pack = (k, mid) => { const w = FOOT.map((r) => r[6] * k), tot = w.reduce((a, b) => a + b, 0); let x = mid - tot / 2; return FOOT.map((r, i) => { const c = x + w[i] / 2; x += w[i]; return [r[0], Math.round(c)]; }); };
const PHASE = { contact: [1, 885], level: [0.94, 870], hollow: [0.87, 855], hemmed: [0.65, 852], end: [0.6, 852] };
for (const [ph, [k, mid]] of Object.entries(PHASE)) for (const [id, c] of pack(k, mid)) (press[id].s ??= {})[ph] = c;
romans.forEach(([id, name, short, type, strength, s, fr, d, camp, commander], k) => {
  const big = camp === 'large', home = big ? near(LARGE, (k - 2) * 90, (k % 2) * 120 - 60) : near(SMALL, (k - 6) * 120, 0);
  const leave = big ? 290 + k * 9 : 330 + (k - 5) * 10;  // minutes after midnight: 04:50 on, the larger camp first
  const pts = [
    { t: '04:15', at: home, facing: big ? 120 : 200, fr: 60, d: 60, state: 'formed', note: big ? 'In the larger camp, on the left bank, with two thirds of the army (Polybius 3.110.8); the bank as Kromayer places it.' : 'In the smaller camp, across the river, east of the ford (Polybius 3.110.10).' },
    { t: hm(leave), at: home, facing: big ? 120 : 200, fr: 60, d: 60, state: 'moving', note: 'Out of the camp just after sunrise, Varro commanding this day (Polybius 3.113.1).' },
  ];
  if (big) pts.push({ t: hm(leave + 20), at: FORD_R, facing: 140, fr: 40, d: 120, state: 'moving', note: 'Across the river to the bank of the smaller camp (Polybius 3.113.2); where they crossed is a guess.' }, { t: hm(leave + 35), at: BEND, facing: 170, fr: 40, d: 120, state: 'moving' });
  pts.push({ t: hm(leave + (big ? 55 : 35)), s, f: 0, fr, d, state: 'formed', note: id.startsWith('legions') ? "The maniples closer together than usual, each 'many times deeper than broad' (Polybius 3.113.3); seven legions in the line, the eighth among the 10,000 left in the larger camp, as Kromayer and Goldsworthy think (forces.md)." : id.startsWith('allies') ? 'The Latin and Italian allies, armed as the legions, on the left of them (Livy 22.45.7).' : id === 'roman-horse' ? 'The Roman citizen horse, on the right by the river, Paullus commanding (Polybius 3.113.3, 3.114.5-6).' : 'The allied horse on the left wing, Varro commanding (Polybius 3.113.4, 3.114.6).' });
  pts.push({ t: '07:00', s, f: 0, fr, d, state: 'formed' });
  if (id === 'roman-horse') {
    pts.push(
      { t: '07:30', s, f: 0, fr, d, state: 'moving' },
      { t: '07:40', s, f: 150, fr, d, state: 'engaged', note: "Against the Spanish and Celtic horse, between the river and the foot: no room to wheel, the riders dismount and fight man to man (Polybius 3.115.2-3; Livy 22.47.2-3)." },
      { t: '08:20', s: 100, f: 120, fr: 300, d: 50, state: 'routed', note: "'Fierce but short' (Livy 22.47.3): the Roman horse is repulsed, most cut down; the rest are driven along the river (Polybius 3.115.4)." },
      { t: '08:40', s: -150, f: 80, fr: 200, d: 60, state: 'destroyed', note: 'Cut down along the river (Polybius 3.115.4).' },
    );
  } else if (id === 'allied-horse') {
    pts.push(
      { t: '07:35', s, f: 0, fr, d, state: 'moving' },
      { t: '07:45', s, f: 200, fr, d, state: 'engaged', note: "The Numidians 'neither gained any great advantage nor suffered any serious loss', but kept this horse out of the fight (Polybius 3.116.5); 'slack at first' (Livy 22.48.1)." },
      { t: '11:45', s, f: 200, fr, d, state: 'engaged' },
      { t: '11:55', s: 1900, f: 0, fr: 400, d: 80, state: 'routed', note: "Seeing Hasdrubal's horse coming from behind, the allied horse breaks and flees, the Numidians after it (Polybius 3.116.6-7)." },
      { t: '12:30', s: 2600, f: 1600, fr: 300, d: 100, state: 'routed', note: 'Off the field, which way is not told; Varro escapes with seventy horse to Venusia (Polybius 3.117.2), fifty in Livy (22.49.14).' },
      { t: '12:40', s: 2850, f: 1850, fr: 300, d: 100, state: 'gone' },
    );
  } else {
    const p = press[id];
    pts.push(
      { t: '08:30', s, f: 0, fr, d, state: 'moving', note: 'The foot goes forward as the fight of the horse by the river ends (Livy 22.47.4).' },
      { t: '09:00', s: p.s.contact, f: p.c[0], fr, d, state: 'engaged', note: k >= 3 && k <= 4 ? 'The centre meets the bulge of the crescent first (Polybius 3.115.7).' : 'Pressing on the Spaniards and Gauls.' },
      { t: '10:15', s: p.s.level, f: p.c[1], fr: Math.round(fr * PHASE.level[0]), d, state: 'engaged', note: "The Spaniards and Gauls give way under the weight of the legions; the line becomes level (Polybius 3.115.5; Livy 22.47.5-8)." },
      { t: '11:30', s: p.s.hollow, f: p.c[2], fr: Math.round(fr * PHASE.hollow[0]), d: d + 10, state: 'engaged', note: "Crowding in from the wings on the centre, the Romans follow the Gauls into the hollow of the crescent, the Africans now on both flanks (Polybius 3.115.6-8)." },
      { t: '12:15', s: p.s.hollow, f: p.c[2], fr: Math.round(fr * PHASE.hollow[0]), d: d + 10, state: 'engaged', note: "Attacked in front, on both flanks, and now in the rear by Hasdrubal's horse (Polybius 3.116.8)." },
      { t: '14:00', s: p.s.hemmed, f: 1120, fr: Math.round(fr * PHASE.hemmed[0]), d: d + 20, state: 'engaged', note: 'Surrounded and pressed together; no longer in their ranks, they turn singly or in companies to face the enemy on every side (Polybius 3.115.12).' },
      { t: '16:50', s: p.s.end, f: 1120, fr: Math.round(fr * PHASE.end[0]), d: d + 20, state: 'destroyed', note: "Cut down where they stood (Polybius 3.116.9-11). Of the Romans, Livy has 7,000 escape to the smaller camp, 10,000 to the larger and 2,000 to Cannae (22.49.13); the dead 48,200 (Livy 22.49.15) or about 70,000 (Polybius 3.117.4)." },
    );
  }
  unit({ id, side: 'romans', name, short, type, echelon: type === 'cavalry' ? 'brigade' : 'division', strength, commander }, pts);
});

// The light troops, in front of the line.
for (const [id, name, s, fr] of [['velites-right', 'Velites (right)', 622, 525], ['velites-left', 'Allied light foot (left)', 1147, 525]]) {
  const home = id.endsWith('right') ? near(LARGE, 150, 260) : near(SMALL, 0, -160);
  unit({ id, side: 'romans', name, short: 'Light foot', type: 'infantry', echelon: 'brigade', strength: 8000 }, [
    { t: '04:15', at: home, facing: 140, fr: 80, d: 40, state: 'formed', note: id.endsWith('right') ? 'In the larger camp.' : 'In the smaller camp.' },
    // The right's light foot crosses the ford between the horse and the first pair of legions, not alongside them.
    ...(id.endsWith('right')
      ? [{ t: '04:55', at: home, facing: 140, fr: 80, d: 40, state: 'moving' }, { t: '05:15', at: FORD_R, facing: 140, fr: 40, d: 80, state: 'moving' }, { t: '05:30', at: BEND, facing: 170, fr: 40, d: 80, state: 'moving' }]
      : [{ t: '05:00', at: home, facing: 140, fr: 80, d: 40, state: 'moving' }]),
    { t: id.endsWith('right') ? '05:55' : '06:00', s, f: 250, fr, d: 20, state: 'formed', note: "The light-armed in front of the whole army 'at some distance' (Polybius 3.113.4)." },
    { t: '07:00', s, f: 250, fr, d: 20, state: 'moving' },
    { t: '07:12', s, f: 470, fr, d: 20, state: 'engaged', note: "The battle opens with the light troops, 'neither side had the advantage' (Polybius 3.115.1; Livy 22.47.1); after the second hour (Appian 25). Paullus is hit by a sling stone (Livy 22.49.1)." },
    { t: '07:40', s, f: 470, fr, d: 20, state: 'moving', note: 'Back through the intervals of the maniples as the heavy foot comes up (Polybius 3.115.4).' },
    { t: '08:00', s, f: -150, fr, d: 20, state: 'formed' },
    { t: '08:30', s, f: -150, fr, d: 20, state: 'moving' },
    { t: '09:00', s, f: 760, fr, d: 20, state: 'formed', note: 'Behind the heavy foot (a guess: the sources do not follow them after the opening).' },
    { t: '10:15', s: s - 15 * Math.sign(s - 885), f: 860, fr: 490, d: 20, state: 'formed' },
    { t: '11:30', s: s - 30 * Math.sign(s - 885), f: 960, fr: 450, d: 20, state: 'formed' },
    { t: '12:15', s: s - 30 * Math.sign(s - 885), f: 960, fr: 450, d: 20, state: 'engaged', note: "Caught by Hasdrubal's horse coming on the rear (Polybius 3.116.8)." },
    { t: '14:00', s: 885 + (s - 885) * 0.5, f: 1000, fr: 200, d: 30, state: 'destroyed' },
  ]);
}

// The 10,000 left in the larger camp, to take Hannibal's camp during the battle (Polybius 3.117.8-11).
unit({ id: 'camp-force', side: 'romans', name: 'Force left in the larger camp', short: 'Camp force', type: 'infantry', echelon: 'division', strength: 10000 }, [
  { t: '04:15', at: near(LARGE, -150, 150), facing: 240, fr: 120, d: 80, state: 'formed', note: 'Ten thousand foot left by Paullus in the larger camp, to attack Hannibal\'s camp during the battle (Polybius 3.117.8).' },
  { t: '07:30', at: near(LARGE, -150, 150), facing: 240, fr: 120, d: 80, state: 'moving' },
  { t: '08:15', at: near(HANNIBAL, 470, 380), facing: 230, fr: 400, d: 60, state: 'engaged', note: "They attack the camp; its guard 'at first held out' (Polybius 3.117.10)." },
  { t: '17:50', at: near(HANNIBAL, 470, 380), facing: 230, fr: 400, d: 60, state: 'engaged', note: 'Hard pressed, the guard is relieved by Hannibal, now victorious everywhere (Polybius 3.117.11).' },
  { t: '18:00', at: near(HANNIBAL, 700, 650), facing: 50, fr: 300, d: 80, state: 'routed', note: 'Routed and shut up in their camp: two thousand killed, the rest taken prisoner (Polybius 3.117.11). Polybius seems to put it that evening, as drawn; Livy the next day (22.52.4), which Goldsworthy thinks more likely.' },
  { t: '18:40', at: near(LARGE, -150, 150), facing: 50, fr: 120, d: 80, state: 'routed' },
]);

// ---- Carthaginians, from the river (their left) to their right ----
// [id, name, short, type, strength, s, f, front, depth, commander, ford]
const carth = [
  ['spanish-celtic-horse', 'Spanish and Celtic horse', 'Spanish horse', 'cavalry', 6500, -15, 1130, 360, 60, 'hasdrubal', FORD_2],
  ['libyans-left', 'Libyan foot (left)', 'Libyans', 'infantry', 5000, 275, 1150, 220, 16, null, FORD_1],
  ['gauls-spaniards-left', 'Gauls and Spaniards (left)', 'Gauls, Spaniards', 'infantry', 5500, 510, 1075, 250, 16, null, FORD_1],
  ['gauls-spaniards-centre-left', 'Gauls and Spaniards (centre left)', 'Gauls, Spaniards', 'infantry', 5500, 760, 1000, 250, 16, null, FORD_1],
  ['gauls-spaniards-centre-right', 'Gauls and Spaniards (centre right)', 'Gauls, Spaniards', 'infantry', 5500, 1010, 1000, 250, 16, null, FORD_1],
  ['gauls-spaniards-right', 'Gauls and Spaniards (right)', 'Gauls, Spaniards', 'infantry', 5500, 1260, 1075, 250, 16, null, FORD_1],
  ['libyans-right', 'Libyan foot (right)', 'Libyans', 'infantry', 5000, 1495, 1150, 220, 16, null, FORD_1],
  ['numidians', 'Numidian horse', 'Numidians', 'cavalry', 3500, 1875, 1150, 540, 50, 'hanno', FORD_2],
];
carth.forEach(([id, name, short, type, strength, s, f, fr, d, commander, ford], k) => {
  const home = near(HANNIBAL, (k - 4) * 70, (k % 2) * 140 - 70), leave = 300 + k * 8;
  const pts = [
    { t: '04:15', at: home, facing: 120, fr: 60, d: 60, state: 'formed', note: "In Hannibal's camp on the left bank, the same bank as the larger Roman camp (Polybius 3.111.11; topography.md)." },
    { t: hm(leave), at: home, facing: 120, fr: 60, d: 60, state: 'moving', note: 'Hannibal leads the army out and crosses the river in two places (Polybius 3.113.6); as each division came over he gave it its place (Livy 22.46.1).' },
    { t: hm(leave + 15), at: ford, facing: 130, fr: 40, d: 150, state: 'moving' },
    { t: hm(leave + 55), s, f, fr, d, state: 'formed', note: {
      'spanish-celtic-horse': 'The Spanish and Celtic horse on the left by the river, facing the Roman horse, Hasdrubal commanding (Polybius 3.113.7, 3.114.7).',
      'libyans-left': 'Half of the African heavy foot, armed with Roman arms taken in the earlier battles (Polybius 3.114.1), at the Trebia and Trasimene in Livy (22.46.4), on the inner side of the horse.',
      'numidians': 'The Numidian horse on the right wing, under Hanno (Polybius 3.114.7); Livy has Maharbal (22.46.7).',
      'libyans-right': 'The other half of the Africans, at the right end of the foot (Polybius 3.113.7), held back as the crescent goes forward (3.113.9).',
    }[id] || "Gauls and Spaniards in alternate companies, 'the Gauls naked and the Spaniards in short tunics bordered with purple' (Polybius 3.114.4). The centre pushed forward into a crescent, the companies thinner towards its ends (Polybius 3.113.8-9)." },
    { t: '07:00', s, f, fr, d, state: 'formed' },
  ];
  if (id === 'spanish-celtic-horse') {
    pts.push(
      { t: '07:30', s, f, fr, d, state: 'moving' },
      { t: '07:40', s: 180, f: 240, fr, d, state: 'engaged', note: 'The fight of the horse by the river: once met, they dismount and fight man to man (Polybius 3.115.3).' },
      { t: '08:20', s: 120, f: 220, fr, d, state: 'engaged' },
      { t: '08:40', s: -100, f: 130, fr, d, state: 'engaged', note: 'Driving the last of the Roman horse along the river, cutting them down (Polybius 3.115.4).' },
      { t: '09:10', s: 300, f: -150, fr, d, state: 'formed', note: 'Rallied behind the Roman line (where they waited is a guess).' },
      { t: '11:20', s: 300, f: -150, fr, d, state: 'moving', note: 'Hasdrubal rides behind the Roman army to the other wing, to help the Numidians (Polybius 3.116.6).' },
      { t: '11:50', s: 1650, f: -250, fr, d, state: 'moving' },
      { t: '12:00', s: 1300, f: 700, fr, d, state: 'moving', note: 'Leaving the Numidians to chase the allied horse, he leads his squadrons on to the rear of the foot (Polybius 3.116.7).' },
      { t: '12:15', s: 820, f: 900, fr: 600, d: 60, state: 'engaged', note: 'Charging the legions in the rear, again and again at many points (Polybius 3.116.8).' },
      { t: '14:00', s: 850, f: 940, fr: 600, d: 60, state: 'engaged' },
      { t: '16:50', s: 850, f: 940, fr: 600, d: 60, state: 'formed' },
    );
  } else if (id === 'numidians') {
    pts.push(
      { t: '07:35', s, f, fr, d, state: 'moving' },
      { t: '07:45', s: 1700, f: 330, fr, d, state: 'engaged', note: "Riding in, throwing and riding off: 'their peculiar mode of fighting' (Polybius 3.116.5)." },
      { t: '11:50', s: 1700, f: 330, fr, d, state: 'engaged' },
      { t: '12:00', s: 2000, f: 0, fr: 400, d: 80, state: 'moving', note: 'After the fleeing allied horse (Polybius 3.116.7; Livy 22.48.5).' },
      { t: '12:40', s: 2700, f: 1550, fr: 400, d: 80, state: 'moving' },
      { t: '12:50', s: 2950, f: 1800, fr: 400, d: 80, state: 'gone', note: 'Off the field in pursuit; later they reduce the strongholds where fugitives had fled (Polybius 3.117.12).' },
    );
  } else if (id.startsWith('libyans')) {
    const left = id.endsWith('left');
    pts.push(
      { t: '11:20', s, f, fr, d, state: 'formed', note: 'The Romans, pressing on into the crescent, now have the Africans on both flanks (Polybius 3.115.8).' },
      { t: '11:30', s, f, fr, d, state: 'moving', facing: left ? 107 : 287, note: left ? 'Turning to their right and dressing by the left, they charge into the Roman flank (Polybius 3.115.9-10).' : 'Turning to their left, they charge into the Roman flank from the right (Polybius 3.115.9).' },
      { t: '11:40', s: left ? 375 : 1340, f: 1100, fr, d: 30, facing: left ? 107 : 287, state: 'engaged' },
      { t: '14:00', s: left ? 490 : 1215, f: 1120, fr, d: 30, facing: left ? 107 : 287, state: 'engaged' },
      { t: '16:50', s: left ? 490 : 1215, f: 1120, fr, d: 30, facing: left ? 107 : 287, state: 'formed' },
    );
  } else {
    // [f at 10:15, f at 11:30, s at 14:00; s and frontage at 11:30]: the wings of the hollow line draw in to leave room for the Libyans.
    const back = { 'gauls-spaniards-left': [1100, 1180, 590, 520, 240], 'gauls-spaniards-centre-left': [1100, 1250, 760, s, fr], 'gauls-spaniards-centre-right': [1100, 1250, 930, s, fr], 'gauls-spaniards-right': [1100, 1180, 1110, 1205, 240] }[id];
    pts.push(
      { t: '08:45', s, f, fr, d, state: 'formed' },
      { t: '08:55', s, f, fr, d, state: 'engaged', note: id.includes('centre') ? 'The bulge of the crescent meets the Roman centre first (Polybius 3.115.7).' : 'In the fight with the Roman foot.' },
      { t: '10:15', s, f: back[0], fr, d: 20, state: 'engaged', note: "Borne down by the weight of the legions, they give way, step by step: the crescent is level (Polybius 3.115.5; Livy 22.47.8)." },
      ...(back[3] !== s ? [{ t: '10:45', s, f: Math.round(back[0] + (back[1] - back[0]) * 0.4), fr, d: 20, state: 'engaged' }] : []),
      { t: '11:30', s: back[3], f: back[1], fr: back[4], d: 20, state: 'engaged', note: 'Still giving ground, the line is now hollow, the Africans its horns (Livy 22.47.8).' },
      { t: '14:00', s: back[2], f: 1240, fr: 165, d: 24, state: 'engaged', note: 'Turning to face the Romans again as the ring closes.' },
      { t: '16:50', s: back[2], f: 1240, fr: 165, d: 24, state: 'formed', note: "Of Hannibal's men about 4,000 Celts, 1,500 Spaniards and Africans and 200 horse fell (Polybius 3.117.6); Livy has about 8,000 (22.52.6)." },
    );
  }
  unit({ id, side: 'carthaginians', name, short, type, echelon: type === 'cavalry' ? 'brigade' : 'division', strength, commander }, pts);
});

// Light troops in front of Hannibal's line.
// Each has its own place in the camp; the slingers go over ten minutes ahead of the spearmen.
for (const [id, name, s, fr, strength, de, out] of [['balearic-slingers', 'Balearic slingers', 510, 500, 2000, -60, 290], ['spearmen', 'Spearmen (lonchophoroi)', 1260, 1000, 6000, 60, 300]]) {
  unit({ id, side: 'carthaginians', name, short: id === 'spearmen' ? 'Spearmen' : 'Slingers', type: 'infantry', echelon: 'brigade', strength }, [
    { t: '04:15', at: near(HANNIBAL, de, -320), facing: 120, fr: 80, d: 40, state: 'formed' },
    { t: hm(out), at: near(HANNIBAL, de, -320), facing: 120, fr: 80, d: 40, state: 'moving', note: 'Sent over the river first, to stand in front of the army (Polybius 3.113.6); at first light (Livy 22.46.1).' },
    { t: hm(out + 15), at: FORD_1, facing: 130, fr: 40, d: 120, state: 'moving' },
    { t: '06:00', s, f: 800, fr, d: 20, state: 'formed' },
    { t: '07:00', s, f: 800, fr, d: 20, state: 'moving' },
    { t: '07:12', s, f: 560, fr, d: 20, state: 'engaged', note: id === 'balearic-slingers' ? 'Slingers from the Balearic islands; one of their stones wounds Paullus at the start (Livy 22.49.1).' : 'Light foot with spears.' },
    { t: '07:40', s, f: 560, fr, d: 20, state: 'moving', note: 'Back behind their line as the heavy foot meet (Polybius 3.115.4).' },
    { t: '08:10', s, f: 1550, fr: Math.round(fr / 3), d: 50, state: 'formed', note: 'Behind the line; the sources do not follow them after the opening (where they stood is a guess).' },
  ]);
}

// The guard on Hannibal's camp (Polybius 3.117.9-10): how many is not said.
unit({ id: 'camp-guard', side: 'carthaginians', name: "Guard on Hannibal's camp", short: 'Camp guard', type: 'infantry', echelon: 'brigade', strength: null }, [
  { t: '04:15', at: near(HANNIBAL, 300, 250), facing: 40, fr: 300, d: 40, state: 'formed', note: "Left to hold the camp; Polybius does not say how many (3.117.9)." },
  { t: '08:15', at: near(HANNIBAL, 330, 280), facing: 40, fr: 300, d: 40, state: 'engaged' },
  { t: '18:00', at: near(HANNIBAL, 330, 280), facing: 40, fr: 300, d: 40, state: 'formed' },
]);

console.log(out.join('\n'));
warn('no more warnings');
