# The ground of Cannae, 216 BCE

What the ground was like on the day, for drawing `terrain` in `battle.yaml`:
where the battle was (which bank of the Aufidus, today's Ofanto), the hill of
Cannae, the river then and now, the coast and lagoons, the hills, roads and
towns, the camps and the opening lines, and which modern works to leave out
of the relief. Every coordinate is `[lon, lat]` (WGS 84) with its source;
**sure**, **fair** and **guess** say how far to trust it. Ancient words are
**[attested: author §]**, quoted; modern views **[modern: scholar, via
source]**.

The forces, people and timing are in the other notes of this folder; this
note only places things.

## Files

| File | What it is |
|---|---|
| `queries/named.overpassql`, `water.overpassql`, `modern.overpassql`, `roads.overpassql`, `toponyms.overpassql` | OpenStreetMap queries (bbox 41.22–41.46 N, 15.95–16.30 E; roads and names a smaller box round the battlefield). |
| `queries/cannae.overpassql` | Everything mapped on the hill of Cannae. |
| `queries/wikidata-around.sparql` | Wikidata items within 18 km of the battlefield, with Pleiades ids. |
| `fetch.d/topography.sh` | Fetches the above, the Pleiades entries, Wikipedia articles, the ancient texts, the modern studies quoted here, Kromayer's volume (text and scan) and the two Copernicus GLO-30 tiles (N41 E015, N41 E016) into `.terrain-cache/`. |
| `dem.mjs` | Samples today's surface: `at`, `top` (highest cell near a point), `line` (profile). |
| `osm-features.mjs` → `notes/osm-features.geojson` | Today's river, coast, salt pans, wetlands and canals, the sites, and the modern works to leave out, simplified to about 8 m; each feature lists its OSM ids. |
| `kromayer.mjs` | Kromayer and Veith's map (1912, Karte 8) fitted to today's map; prints their lines, camps and places in lon/lat. |

To rebuild: `sh research/fetch.sh`, then
`node research/osm-features.mjs > research/notes/osm-features.geojson`;
`node research/kromayer.mjs` needs the map page rendered first
(`pdftoppm -r 250 -f 542 -l 542 -png downloads/topo-kromayer-1912-bd3-1.pdf`)
only to read new points; the points it has are in the script.

## Sources used

Ancient (Perseus TEI from GitHub, and LacusCurtius for Paton's Polybius):

- Polybius 3.107–117 (Greek, Shuckburgh, Paton). The only account by a
  writer who knew the survivors' sons and (by his own claim elsewhere) the
  ground.
- Livy 22.43–52 (Latin; Roberts' English, which turns 22.46.8 round: see 1).
- Appian, *Hannibalic War* 17–26; Plutarch, *Fabius* 15–16.
- Strabo 6.3.9 (Canusium, the Aufidus, Salapia); Pliny, *NH* 3.103 (the
  Aufidus, Salapia, Canusium).

Modern:

- Kromayer and Veith, *Antike Schlachtfelder* III.1 (1912), c. pp. 278–307
  and Karte 8 (archive.org scan; `topo-kromayer-1912-bd3-1.txt`/`.pdf`). The
  site discussion is at lines ~15995–17790 of the text.
- Goldsworthy, *Cannae* (2001), chapters 3–5 (erenow.org copy).
- Daly, *Cannae* (2002): not open; his own summary of the site question is
  his blog post "Armageddon on the Aufidus: locating the battle" (2013,
  `topo-gargoyle-2013-locating.html`).
- *Princeton Encyclopedia of Classical Sites* (1976), "Cannae" (read on
  gtp.gr; the Perseus copy refuses scripts).
- Italian and English Wikipedia on Cannae, the battle, the Ofanto, Salapia,
  Lago Salso, the salt pans, the Tavoliere, Via Traiana; Pleiades 442523
  (Cannae), 442525 (Canusium), 442758/442759 (Salapia), 442760 (Salapina
  Palus), 442485 (Aufidus), 442727 (Pons Aufidi), 442498 (Barduli).
- Coast and lagoon: Goffredo et al., *Land* 13 (2024) 1550 (Salapia) and
  *Land* 12 (2023) 775 (Tavoliere), both open (MDPI).

Not open, so cited only through the above: De Sanctis, *Storia dei Romani*
III.2; Delbrück; Lehmann; Connolly, *Greece and Rome at War* (1981); Lazenby,
*Hannibal's War* (1978); Walbank, *Commentary on Polybius* I (1957); Brunt,
*Italian Manpower* (1971); Samuels, "The Reality of Cannae" (*MGZ* 47, 1990:
the De Gruyter copy answers scripts with an empty page); Goffredo, *Aufidus*
(2011).

## 1. Which bank, and where

### What the ancient writers say

- The Romans camped with two-thirds of the army "on the bank of the Aufidus"
  and the rest "on the farther side of the river, to the east of the ford
  (πέραν, ἀπὸ διαβάσεως πρὸς τὰς ἀνατολάς), about ten stades from his own
  camp and rather more from that of the enemy" **[attested: Polybius
  3.110.8–10]**. Ten stades is about 1.8 km.
- Hannibal then camped "by the same bank of the river with the larger camp
  of the enemy" **[attested: Polybius 3.111.11]**; Livy: the Aufidus flowed
  past both camps (*Aufidus amnis utrisque castris adfluens*), and the
  smaller camp lay "across the Aufidus" (*trans Aufidum*), where "the farther
  bank had no enemy post" **[attested: Livy 22.44.2–3]**.
- On the day, Varro "crossing the river with those from the larger camp at
  once put them in order of battle, drawing up those from the other camp next
  to them in the same line, the whole army facing south (πρὸς μεσημβρίαν). He
  stationed the Roman cavalry close to the river (παρ' αὐτὸν τὸν ποταμόν) on
  the right wing … The allied horse he drew up on his left wing" **[attested:
  Polybius 3.113.1–4]**. Livy: he "led the army across the river", and "having crossed, they joined to
  their own the troops they had in the smaller camp" **[attested: Livy
  22.45.5–6]**.
- Hannibal "crossed the stream in two places (κατὰ διττοὺς τόπους) and drew
  them up opposite the enemy"; "on his left close to the river" his Spanish and
  Celtic horse, on his right the Numidians **[attested: Polybius 3.113.6–8]**.
- "The Roman army … faced south and the Carthaginians north (πρὸς τὰς
  ἄρκτους)" **[attested: Polybius 3.114.8]**; *Romanis in meridiem, Poenis in
  septentrionem versis* **[attested: Livy 22.46.8]** (Roberts' English has it
  the wrong way round). The Volturnus wind blew dust into the Romans' faces
  **[attested: Livy 22.46.9; 22.43.10]**.
- The cavalry on the river wing had no room: *hinc amnis, hinc peditum acies
  claudebant* ("on one side the river, on the other the line of foot hemmed
  them in") **[attested: Livy 22.47.2]**; the Romans fled "along the river"
  **[attested: Polybius 3.115.2–3]**.
- After the battle: "seven thousand men fled to the smaller camp, ten to the
  larger, about two thousand into the village of Cannae itself", which had no
  wall **[attested: Livy 22.49.13]**; Hannibal shut the small camp off from
  the river with a cross-wall (*bracchio obiecto a flumine*) **[attested: Livy
  22.52.1]**.

The constraints that place the field: the battle was on the bank of the
smaller camp (the Romans crossed from the larger); the Roman right touched the
river; the Romans faced roughly south; both armies were near both camps.

### The schools

- **Right bank, downstream (east) of Cannae** — Kromayer and Veith (1912):
  the Monte di Canne is the edge of a higher plain on the right bank that
  breaks to the Aufidus in a sharp *Rideau* (bank); the Roman line ran "from
  the rideau by Rione del Carcere to about Rione Vecchia on the road to
  Barletta", facing south-south-west, with the Carthaginians below Cannae
  facing them **[modern: Kromayer, *Antike Schlachtfelder* III.1 c. pp.
  293–305]**. Daly calls this the "generally accepted" view and returns to it,
  "the plain where the uplands near Cannae slope gently towards the sea at
  Barletta", while noting that the river's course in 216 is unknown **[modern:
  Daly 2002, via his 2013 blog]**. PECS: "on the right bank of the Ofanto,
  generally thought to be the battle site" **[modern: PECS 1976]**. Goldsworthy
  sums it up: the small camp "little more than 4 km from the sea and the Roman
  battle line a short distance in front of it", Hannibal's left near the hill
  of Cannae **[modern: Goldsworthy 2001 ch. 4]**.
- **Right bank, west of Cannae, with the river further north** — Connolly
  (1981): the Ofanto then ran near the northern edge of its valley, so the
  battle was "north of the line of hills around Cannae on a plain about 2 km
  in width", the Romans anchored on the river and on the high ground near
  Cannae, deployed at an angle; Hannibal's second camp on the San Ferdinando
  ridge. Goldsworthy finds it the more sensible position for Varro and a
  frontage of about 2 km fits **[modern: Connolly, via Goldsworthy 2001 ch.
  3–5]**. Daly rejects it: the Cannae hill was Hannibal's, the cavalry fight
  needs open plain, and the ridge is steep **[modern: Daly, via 2013 blog]**.
- **Right bank, upstream (south-west) of Cannae** — Hesselbarth (1874),
  Arnold (1886): ground too broken **[modern: via Daly 2013; Kromayer]**.
- **Left bank** — the early travellers (Chaupy, Swinburne, Riedesel), the
  local tradition of the "Pezza del Sangue" north of Masseria L'Appicato,
  Dodge (near the coast), Lehmann and Delbrück (west of Cannae, frontage under
  2 km), De Sanctis (left bank, Romans facing north-east, Polybius' "south"
  corrected) **[modern: via Kromayer c. pp. 279–293; Daly 2013; Goldsworthy ch.
  4]**. Against it: Polybius and Livy both have the army cross from the large
  camp to fight, and a left-bank line with its right on the river faces the
  sea, not south **[modern: Goldsworthy ch. 4]**.

### Chosen: Kromayer and Daly, right bank east of Cannae

- It meets every constraint above without correcting the texts: the Romans
  cross from the large (left-bank) camp to the small camp's side, form "next
  to" its men, stand with their right on the river and face south-south-west;
  the Carthaginians cross at two fords from the left bank and face
  north-north-east; Hannibal's left horse is pinned between the river bank and
  the infantry, as Livy's *hinc amnis* has it.
- The ground fits: an open plain, "flat and bare" **[attested: Polybius
  3.110.2]**, wide enough for ~80,000 foot and 6,000 horse even at Kromayer's
  4.7 km frontage, and sloping only about 0.6% (the lines between the 20 and 40
  m contours) **[modern: Kromayer c. p. 294; today's surface, `dem.mjs`]**.
- It is the reading most later scholarship works from (Daly, PECS, Wikipedia's
  map), so the map agrees with the books its readers have.
- Its weakness: it assumes the river ran about where it did in 1912. In the
  battle stretch Kromayer's river lies within about 300 m of today's, and both
  touch the rideau near C. Carcere, so the Roman right can rest on the river
  there on either course.

The map follows Kromayer's drawn positions (from `kromayer.mjs`) but takes
the frontage from `notes/forces.md` (Goldsworthy's ~2 km is the main modern
alternative to Kromayer's 4.7 km): pinning the right end at the rideau by
C. Carcere and shortening the line eastward keeps the sources' constraints.

## 2. Kromayer's map, on today's ground

`kromayer.mjs` fits five places on Karte 8 that still exist (Monte di Canne,
C. Paulustimolo, La Felice, Barletta, Mas. S. Maria) with an affine
transform; residuals 70–400 m (largest at the hill of Cannae, where the
summit is a broad top). All points below are **fair** for "where Kromayer
put it" (±~300 m) and, as history, as good as his reconstruction. Heights
are today's (GLO-30).

| What | Kromayer (lon, lat) | Height | Note |
|---|---|---|---|
| Roman line, right end (Roman horse, at the river) | 16.1761, 41.3131 | 22 m | On the rideau by R. del Carcere; today's river 220 m away below the bank |
| Roman horse / legions | 16.1910, 41.3096 | 22 m | |
| Legions / allied horse | 16.2152, 41.3038 | 25 m | |
| Roman line, left end (allied horse) | 16.2295, 41.3005 | 23 m | At Cas' Vecchie, on the old Canosa–Barletta road. Line 4.7 km, bearing 107°, facing ~197° |
| Roman light troops, W / E ends | 16.1735, 41.3099 / 16.2279, 41.2980 | | In front of the line |
| Carthaginian line, left end (Spanish and Celtic horse) | 16.1693, 41.3029 | 31 m | At the foot of the scarp; today's river ~1 km north, below the rideau |
| Horse / Libyans | 16.1843, 41.2994 | | |
| Libyans / Gauls and Spaniards | 16.1875, 41.2987 | | |
| Front of the crescent | 16.1942, 41.2996 | 32 m | |
| Gauls and Spaniards / Libyans | 16.2087, 41.2933 | | |
| Libyans / Numidians | 16.2092, 41.2931 | | |
| Carthaginian line, right end (Numidians) | 16.2227, 41.2898 | 39 m | Facing ~17° |
| Small Roman camp, centre | 16.1920, 41.3177 | 26 m | "auf der Höhe von Madonna del Petto" (a low rise, top 26.9 m at 16.1875, 41.3161). Corners NW 16.1890, 41.3215; NE 16.1983, 41.3193; SE 16.1951, 41.3139; SW 16.1857, 41.3161 (635 × 845 m) |
| Large Roman camp, centre | 16.1617, 41.3328 | 9 m | Left bank, on the floodplain. Corners N 16.1573, 41.3388; E 16.1713, 41.3340; S 16.1659, 41.3268; W 16.1519, 41.3334 (845 × 1270 m) |
| Hannibal's second camp, centre | 16.1302, 41.3140 | 17 m | Left bank at L'Oliva. Corners N 16.1292, 41.3204; E 16.1398, 41.3125; S 16.1318, 41.3075; W 16.1206, 41.3151. Today a solar plant (way 127957795) covers it |
| Hannibal's first camp | 16.1412, 41.2922 | 22 m | On the south-west slope of Monte di Canne, by the citadel he had taken |
| Aufidena | 16.1810, 41.3405 | | Kromayer's name for a site on the left bank |
| Remains of old bridges | 16.2080, 41.3339 | | The coast road's crossing (Pons Aufidi?) |

Points to watch:

- **Camp distances.** Kromayer draws the large and small camps 3.0 km apart
  centre to centre; Polybius has ten stades (~1.8 km) from the small camp to
  the large. From the small camp to Hannibal's second camp he draws 5.2 km
  where Polybius has "rather more" than ten stades. Kromayer counts from the
  ford and the camp walls, not the centres, and his camps are large; still,
  the map may draw the large camp nearer, about 16.175, 41.330 (just north of
  today's river loop; **guess**), if it wants Polybius' figure.
- **Hannibal's camp on the left bank** fits Polybius 3.111.11 (same bank as
  the large Roman camp). The "first camp" by Cannae is Kromayer's reading of
  Polybius 3.107 and Livy 22.43.10 (*prope eum vicum*, back to the Volturnus).

## 3. The river, 216 BCE and now

- Ancient: the Aufidus runs from the Apennines to the Adriatic
  **[attested: Polybius 3.110.9]**; Canusium's river port lay on it, 90
  stades upriver from the mouth **[attested: Strabo 6.3.9]**. Polybius seems to
  have thought it ran south to north **[modern: Goldsworthy ch. 4]**.
- Today (OSM way 187900654; area relation 1076883): it leaves the hills at
  Canosa, crosses a floodplain 1.5–2.5 km wide (5–15 m), keeps to the
  south-east side of it under the Cannae hill (1.1 km north-west of the
  citadel), touches the rideau at C. Carcere (16.176, 41.316), loops north
  (16.168–16.182, 41.319–41.330) and turns north-east to the sea at Torre
  Ofanto (16.207, 41.350). It is held between levees (see 9).
- The course "changed often" in the twentieth century; the valley allows
  several kilometres of play **[modern: Goldsworthy ch. 4]**; Kromayer notes
  Strachan-Davidson's view that it may have run nearer the rideau, and Reusch
  0.5–1 km further west **[modern: Kromayer c. pp. 278–280]**.
- **To draw: today's course, from San Ferdinando to the sea**, simplified, as
  `kind: river` (**fair** in the battle stretch, where Kromayer's 1912 course
  and today's agree within ~300 m and both meet the rideau; **guess**
  upstream and at the loop). Fords: Kromayer found it knee-deep every ~100 m
  in March near the station **[modern: Kromayer c. p. 304]**; in August lower.
  Mark two fords for Hannibal's crossing between his camp and the field,
  e.g. 16.140, 41.306 and 16.153, 41.310 (**guess**; OSM has "Guado" fords
  further upstream, nodes 963684164, 963684358).
- River corridor: the bed with gravel bars and a strip of trees and reeds,
  some 100–300 m wide **[guess]**.

## 4. The hill of Cannae

- Cannae: a hill town on the right bank, 8–9 km from the sea, razed the year
  before; its citadel (ἄκρα) held the Romans' grain from the Canusium district
  and "commanded the surrounding district" **[attested: Polybius
  3.107.2–5]**; *vicus* in Livy **[attested: Livy 22.43.10, 22.49.13]**.
- Today's summit: 61 m at **16.1508, 41.2965** (GLO-30); the medieval castle
  on the citadel, OSM node 687085432 at **16.1524, 41.2965** (**sure** for
  the citadel; Wikidata Q568611, Pleiades 442523). The archaeological park:
  way 54512985 (centre 16.152, 41.297).
- The ridge runs north-east from the citadel as the scarp (rideau) to C.
  Carcere: 30–35 m high at Cannae, 15 m by C. Carcere, gone by 16.195
  (`dem.mjs`, steepest-slope profiles: 16.1516, 41.2988; 16.1585, 41.3046;
  16.1681, 41.3085; 16.1758, 41.3129; 16.1818, 41.3174; 16.1866, 41.3221)
  **[sure for today; fair for 216]**.
- Other sites: Terme di San Mercurio, Roman baths (node 9609317676, 16.146,
  41.294); Sepolcreto Canne Fontanella (way 58308217; the "immense necropolis"
  of 1937 proved medieval **[modern: PECS]**); Fontana di San Ruggero (way
  343888076); Titolone menhir (node 9271113939). Bronze-age sites at Pozzo di
  Canne, Canne Fontanella and Madonna del Petto **[modern: it.wikipedia,
  "Canne (città antica)"]**.
- Masseria Paolostimolo (node 1352411949, 16.1556, 41.3178) and the well
  "Pozzo di Paulus Tumulus" (node 1352411952): named from the 1738 find of a
  stone read as "Paulus tumulus", the alleged tomb of the consul **[modern:
  it.wikipedia; Kromayer c. p. 283]**. A legend, not a site; do not draw.
- OSM's "Battaglia di Canne" marker (node 600406059, 16.149, 41.305) sits on
  the left-bank floodplain, nobody's reconstruction: ignore.

## 5. The plain and its ground cover

- "Flat and bare" (ἐπιπέδους καὶ ψιλούς) **[attested: Polybius 3.110.2]**;
  "the parched plains" (*campis torridis siccitate*) from which the Volturnus
  raised clouds of dust **[attested: Livy 22.43.10]**. 2 August by the Roman
  calendar, perhaps 1 July in the solar year (Derow; `time-of-day.md`):
  grain cut, stubble and bare earth.
- Heights (`dem.mjs`): Roman line 22–25 m, Carthaginian line 31–39 m; the
  right-bank plain rises from 18 m at 16.195, 41.325 to 40 m at 16.195,
  41.285. Left-bank floodplain 9–15 m, rising to the San Ferdinando ridge
  (70–80 m at 16.0755, 41.2991) and La Fenice (28 m).
- Ground to draw: **default stubble** (sure as "open, treeless and dry";
  guess as to the crop). River corridor **meadow** with scattered trees
  (guess). Floodplain low spots and the mouth **marsh** (guess, smaller than
  today's mouth wetlands). The Cannae hill and the Murge slopes to the south
  and south-west (above ~60 m) **pasture/heath** (guess).

## 6. Coast and lagoons

- The coast from the Gargano to the Ofanto mouth was a barrier beach with a
  lagoon behind it, already closed and shrinking by the 4th century BCE; by
  the Roman period it was two lagoons, Salpi (south) and Salso (north)
  **[modern: Goffredo et al. 2023, 2024]**. The Salapina Palus (Pleiades
  442760). Today the Saline di Margherita di Savoia (relation 9403) cover the
  Salpi lagoon, 8–20 km north-west of the battlefield: **outside the view**.
- At the Ofanto mouth no study gives the line of 216 BCE: draw **today's
  coastline** (ways 95628940, 1154011980, 1191619854–61) (**guess**, ±500
  m; the coast has retreated since the dams).
- Sea: only the north-east corner of the view, 4–6 km from the Roman left.
  Appian has the Roman left horse "toward the sea" ("especially those on the left toward the sea") **[attested: Appian,
  *Hann.* 21; modern: Kromayer c. p. 305]**.

## 7. Roads

- **Canusium–Cannae–Barletta road** (Kromayer's "Chaussee nach Barletta"):
  today's SS 93 (Via Canosa) east of the hill runs where Kromayer's line ends
  (Cas' Vecchie, 16.2274, 41.2998), and the old Strada Vicinale "Tratturo
  Regio" and "Via Vecchia per Canosa" (ways 297203058, 297203059, 48168309)
  follow it. Draw a track from Cannae (16.152, 41.297) east past Cas' Vecchie
  towards Barletta (**fair** as an old route; nothing attests it in 216).
- **Coast road across the lower Ofanto**: Kromayer's "remains of old
  bridges" at 16.208, 41.334 (**fair** for the crossing, Pleiades 442727 Pons
  Aufidi; the bridge is Roman-period, probably later than 216).
- **Via Traiana** (109 CE) passes Canosa to the south-west: **not of 216**;
  leave out.
- **Tratturo** (the sheep-droving way, medieval and later): leave out.
- A track from the large camp to the ford and the small camp (**guess**,
  implied by Polybius 3.110.11 and Livy 22.45).

## 8. Towns

| Place | lon, lat | Source | How sure |
|---|---|---|---|
| Cannae (citadel, village) | 16.1524, 41.2965 | Polybius 3.107; OSM node 687085432; Wikidata Q568611 | sure |
| Canusium (Canosa) | 16.066, 41.2225 | Strabo 6.3.9; Wikidata Q1033927; Pleiades 442525 | sure; 9 km SW, **outside the view** (arrow for the fugitives) |
| Salapia (the town of 216, "Salpia vetus") | Torretta dei Monaci–Lupara, ~15.96, 41.40 | Goffredo et al. 2024; Pleiades 442758 | fair; 18 km NW, outside |
| Barduli (Barletta) | 16.287, 41.320 | Pleiades 442498 | fair; 8 km E, outside |
| Aufidena (Kromayer) | 16.181, 41.341 | Kromayer, Karte 8 | guess |

## 9. Modern works to leave out of the relief

All in `notes/osm-features.geojson` with their ids (view box 16.11–16.25 E,
41.27–41.355 N).

| Work | OSM | Note |
|---|---|---|
| Ofanto levees and mouth embankments | ways 68632901, 407382555, 407382556, 1193606972, 1193606973, 1193606974, 1315076719, 1315076720, 1315076721, 1315076722 | Along the river 16.136–16.209 E; flatten to the floodplain |
| Road and rail on embankments | 24 ways (e.g. 23167579, 31239706, 34288399), 16.218–16.25 E | East edge |
| Ferrovia Adriatica (1864) | 22 ways (ref 132; e.g. 25891953, 49822115, 177810143) | Crosses the river near 16.20, 41.33; embankment and cuttings |
| Ferrovia Barletta–Spinazzola (1895) | 8 ways (ref 137; e.g. 23032904, 270207898) | Runs past the foot of Cannae; halt Canne della Battaglia (node 13073916436) |
| Disused Margherita di Savoia branch, sidings | 15 ways (177810165 … 177810233) | |
| Bridges | ways 444728269, 1478914107, 1478914108, 1478914109 | Over the Ofanto |
| A14 Autostrada | 30 ways (40220177, 95799839, …) | South edge, ~41.262: just outside the view |
| SS 16, SS 93, NSA 113, NSA 370, SP 19, secondary roads | 71 + 18 + 140 ways | Small banks; smoothing should take them |
| Quarries | ways 1190593166, 1190593168, 1190593169, 1191884576, 1191884733, 1191884735, 1191884738 | South-east corner, 16.228–16.250 E, 41.270–41.280 N: pits up to tens of metres |
| Landfill | way 1191884637 (16.216, 41.271) | A raised mound |
| Solar plants | ways 127957795 (16.125, 41.312, on Hannibal's second camp), 129767697, 1197816204 | Levelled |
| Wastewater plants | 1191884800, 1197816243, relation 11278150 | |
| Built-up land | 23 ways and relations (Barletta west edge, farm hamlets) | |
| Farm reservoirs and basins | 57 ways | Dug ponds with banks |
| Derivativo Ofantino canal (1898), Chiuse Borboniche sluices | way 42164140; node 9412052477 | Canals and drains: 8 ways |
| Antiquarium (1958) | way 407382553 | On the hill; small |
| BatFly airstrip | node 8093352129 | |

## 10. The view

**Centre [16.180, 41.310], size [11, 8] km** (west 16.114, east 16.246,
south 41.274, north 41.346).

- West: Hannibal's second camp (16.121–16.140) and the left-bank floodplain;
  the San Ferdinando ridge (16.07) falls outside.
- South: the hill of Cannae (41.297) and the Murge slope behind it, 2 km of
  rising ground south of the Carthaginian right.
- East: Kromayer's Roman left (16.2295) with 1.4 km to spare, so a ~2 km
  line moved east of the river still fits.
- North: the large Roman camp (to 41.339) and the river loop; the river mouth
  (41.350) and the sea in the north-east corner fall just outside (enlarge to
  north 41.355 to show them).
- For the fight itself a moment can zoom to about **[16.198, 41.304], 6 × 4
  km**.

## 11. Proposed relief and ground

```yaml
relief:
  base_smoothing_m: 150   # keeps the rideau (15-30 m high over 100-200 m), drops field banks and ditches
  exaggeration: 3         # the plain slopes 0.6%; at 3 the rise from Roman to Carthaginian line reads
  contour_interval_m: 5   # the lines lie between the 20 and 40 m contours
  exclude: the works in 9 (levees, railway banks, quarries, landfill, solar plants, reservoirs, built-up)
  landforms: []           # the rideau and Cannae hill are in the surface model; no others attested
ground:
  default: stubble        # "flat and bare" (Polybius 3.110.2), parched (Livy 22.43.10)
  areas:
    - meadow: the river corridor, ~250 m either side of today's course (guess)
    - marsh: low ground at the mouth, below ~2 m, smaller than today's wetlands (guess)
    - pasture or heath: the hill of Cannae and the slopes above ~60 m to the south and south-west (guess)
```

A 250 m corridor round today's river, for a first meadow polygon: buffer
the river line in `osm-features.geojson` (kind `river-now`) by 250 m.

## Uncertainties, in short

- Bank: right bank east of Cannae (Kromayer, Daly) chosen; Connolly's
  right bank west of the hill and the left-bank schools are the
  alternatives.
- River: today's course, fair in the battle stretch, guess elsewhere.
- Lines and camps: Kromayer's, ±300 m from the fit; their frontage (4.7 km)
  is at the long end of modern estimates (Goldsworthy ~2 km).
- Camp distances: Kromayer's 3 km between the Roman camps against Polybius'
  1.8 km.
- Coast: today's line (guess). Ground cover: open, dry stubble (fair).
