# The Battle of Cannae, 216 BCE

The battle hour by hour, from the Roman camps before first light to
Maharbal's words to Hannibal in the evening: part of
[World at War](https://matsakelarsson.github.io/world-at-war/#/war/second-punic-war/5),
where it opens from the Second Punic War's step "Cannae".

**Site:** https://matsakelarsson.github.io/waw-battle-cannae-216bce/
(`#/t/08:40/follow/paullus` follows the consul from the horse by the river
into the centre).

- 22 units: the Roman and allied horse, the legions and allied alae in
  blocks of two or three, the light troops and the ten thousand left in the
  larger camp; Hasdrubal's Spanish and Celtic horse, the Libyans, the Gauls
  and Spaniards of the crescent, the Numidians, the slingers and spearmen, and
  the guard on Hannibal's camp.
- 10 people to follow: Hannibal, Mago, Hasdrubal, Hanno and Maharbal; Varro,
  Paullus, Servilius, Minucius and the young Scipio.
- 14 moments: the crossings, the two lines, the light troops, the horse by
  the river, the crescent giving way, the Africans turning in, Hasdrubal
  behind the line, the killing, the camps and Maharbal. Where the sources and
  the modern reconstructions disagree (the bank, the frontage, the date and
  the hours, the deserters and the wind) the text says so.

Polybius gives the order of events and one hour, "just after sunrise"; the
clock is a modern sketch fitted to that, to Appian's start after the second
hour and end two hours before nightfall, and to Zonaras' noon, on the
conventional date of 2 August 216 BCE, in local solar time. The battle is
placed as Kromayer (1912) and Daly (2002) place it, on the right bank of the
Aufidus east of the hill of Cannae; the other placements are in the notes in
`battle.yaml`.

## Sources

- Polybius 3.106-118 (Paton's Loeb, LacusCurtius) and Livy 22.34-61
  (Roberts, Perseus), with Appian, Plutarch, Zonaras, Frontinus and Gellius
  for what they add
- J. Kromayer and G. Veith, *Antike Schlachtfelder* III.1 (1912), with its
  map of the field, fitted to today's map
- A. Goldsworthy, *Cannae* (2001), for the frontages and numbers; Daly,
  Connolly, Delbrück, Derow and others cited through the notes
- English Wikipedia; Dodge, *Hannibal* (1891)
- OpenStreetMap (the river, the coast and today's works)

What each source says, step by step and marked attested or modern, is in
`research/notes/`.

## The ground

The ground is the battle's, not today's. The relief is estimated: today's
elevation (Copernicus GLO-30 DEM, © DLR e.V. 2010–2014 and © Airbus Defence and
Space GmbH 2014–2018, provided under COPERNICUS by the European Union and ESA)
smoothed over 150 m to its broad lie, with the quarries, embankments,
railways, reservoirs, solar plants and other modern works left out and filled
in from the ground round them. Contours are every 5 m.

The river is drawn in today's bed, which in the stretch of the battle lies
within about 300 m of Kromayer's course of 1912; its bed in 216 BCE is not
known. The camps follow Kromayer's map, and nothing of them has been found.
The coast is today's. The crops are a guess: high summer, the grain cut. How
each outline was traced: `research/README.md`.

## Working on it

Made from [waw-battle-template](https://github.com/matsakelarsson/waw-battle-template):
its README tells the `battle.yaml` format and BATTLES.md how battle sites
work. `npm install`, `npm test`, `npm run build`, `node tools/serve.mjs`.
`battle.yaml` is made from `research/battle.in.yaml` and `research/units.mjs`
by `node research/assemble.mjs` (research/README.md): edit those, not it.
`npm run tracks` checks the tracks; findings the battle means are in
`research/check-allow.txt`.

GPL-3.0 (LICENSE), with the attribution terms in NOTICE.md.
