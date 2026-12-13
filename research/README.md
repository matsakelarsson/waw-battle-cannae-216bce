# Research for the Battle of Cannae (216 BCE)

`downloads/` is git-ignored. Rebuild it with:

```sh
sh research/fetch.sh            # fetch what is missing
REFETCH=1 sh research/fetch.sh  # fetch everything again
```

`fetch.sh` runs each block in `fetch.d/*.sh` in turn. They send the
User-Agent `battle-map-research/1.0` and stop at the first failed request.

## Sources: texts and modern studies

### Notes

| File | What it holds |
|---|---|
| `notes/forces.md` | Numbers on each side (Polybius, Livy, Appian, Plutarch, modern), the legion and the alae (Polybius 6), the order of battle, file depth and frontage in metres (Polybius 18.30, Kromayer, Goldsworthy), a proposed split into map units, losses, and what the map has to choose. |
| `notes/people.md` | Each person to follow: role, where they stood and when, what became of them. Inferred places are marked. |
| `notes/chronology.md` | The campaign from Trasimene to the camps at Cannae (A1–A11, with Polybius' count of days and the Roman dates), the day step by step (B1–B15: Varro's signal, the crossing, the order of battle, sun and wind, light troops, the river-wing cavalry fight, the crescent, the Libyans, Hasdrubal behind the line, the killing and the deaths, the camps, Varro's flight, Maharbal), the night and the day after (C1–C5), and where the sources disagree (D). |
| `notes/time-of-day.md` | Every time word in the sources (Polybius' sunrise, Appian's second hour and "two hours before night", Zonaras' noon), modern views of the hour, how long each phase lasted, the date (Quadrigarius' a.d. IV Non. Sext.; Derow's 1 July, Bennett's about 14 August, the nominal 2 August), sun times at Cannae for each, and the recommended date and clock for the map. |

### Downloads

Greek and Latin texts are Perseus TEI XML from the `canonical-greekLit` and
`canonical-latinLit` repositories on GitHub. Cite them by the section numbers
in their `n` attributes.

| File | Text | Fetched by |
|---|---|---|
| `polybius-eng.xml`, `polybius-grc.xml` | Polybius: Shuckburgh's translation (1889, no section numbers) and the Greek | `fetch.d/forces.sh` |
| `lacus-polybius-{3,6,18}.html` | Polybius books 3, 6 and 18 in Paton's Loeb translation, LacusCurtius; quoted in the notes | `fetch.d/forces.sh` |
| `livy-eng.xml`, `livy-lat.xml` | Livy: Roberts' translation (1905) and the Latin; book 22. The Latin's section numbers run one lower in places. | `fetch.d/forces.sh` |
| `appian-hannibalic-{eng,grc}.xml` | Appian, *Hannibalic War* (White, 1899) and the Greek; 17–27 is Cannae | `fetch.d/forces.sh` |
| `plutarch-fabius-{eng,grc}.xml` | Plutarch, *Fabius Maximus* (Perrin, 1916); 14–16 is Cannae, 15.2 the Gisgo jest | `fetch.d/forces.sh` |
| `lacus-frontinus-2.html` | Frontinus, *Strategemata* 2 (Bennett, 1925); 2.2.7 wind, 2.3.7 the line, 2.5.27 the feigned deserters | `fetch.d/forces.sh` |
| `lacus-dio-15.html` | Cassius Dio book 15 as kept by Zonaras 9.1 (Cary, 1914) | `fetch.d/forces.sh` |
| `wp-*.json`, `wp-*.wikitext` | English Wikipedia: plain text from the API, and the wikitext for its references. Articles: Battle of Cannae, Second Punic War, Hannibal, Hasdrubal (quartermaster), Maharbal, Mago Barca, Hanno son of Bomilcar, Carthalo, Gaius Terentius Varro, Lucius Aemilius Paullus (consul 219 BC), Gnaeus Servilius Geminus, Marcus Atilius Regulus (consul 227 BC), Marcus Minucius Rufus, Scipio Africanus, Appius Claudius Pulcher (consul 212 BC), Gnaeus Cornelius Lentulus (consul 201 BC), Publius Sempronius Tuditanus, Roman army of the mid-Republic, Velites, Hastati, Principes, Triarii, Equites, Socii, Extraordinarii, Military of Carthage, Numidian cavalry, Balearic slinger | `fetch.d/forces.sh` |
| `livius-mago-barca.html` | Livius.org (Lendering) on Mago | `fetch.d/forces.sh` |
| `goldsworthy-cannae-*.html` | Goldsworthy, *Cannae* (Cassell's Fields of Battle, 2001), as served by erenow.org: 7 Roman military system, 8 Carthaginian army, 9 leaders, 10 the led, 11 plan, 14 initial deployment, 15–19 the battle, 20 mopping up, 24 notes, 25 App. 1 Numbers, 26 App. 2 Casualties | `fetch.d/forces.sh` |
| `polybius-*.xml`, `lacus-polybius-3.html`, `livy-*.xml`, `appian-hannibalic-*.xml`, `plutarch-fabius-*.xml`, `lacus-frontinus-2.html`, `lacus-dio-15.html` | The same files as above, fetched again by name if missing; `chronology.md` and `time-of-day.md` quote them. Livy is cited by the Latin's section numbers. Roberts' English swaps the facing at 22.46.8; the Latin has the Romans facing south. | `fetch.d/sources.sh` |
| `lacus-frontinus-2-lat.html` | Frontinus, *Strategemata* 2 in Latin (LacusCurtius); 2.2.7 the Volturnus "mane" | `fetch.d/sources.sh` |
| `lacus-dio-14.html` | Dio book 14 with Zonaras 8 (Cary, 1914): the run-up from Trasimene | `fetch.d/sources.sh` |
| `lacus-florus-1g.html`, `florus-lat.xml` | Florus 1.22.15–19 (Forster's Loeb, 1929) and the Latin: sun, dust and wind "from the east"; Maharbal | `fetch.d/sources.sh` |
| `lacus-gellius-5.html`, `lacus-macrobius-sat-1-lat.html` | Gellius 5.17 (Rolfe, 1927) and Macrobius, *Saturnalia* 1.16 (Latin): Quadrigarius' date, a.d. IV Non. Sextiles | `fetch.d/sources.sh` |
| `valerius-maximus-lat.xml` | Valerius Maximus (Latin); 7.4 ext. 2 on sun, dust, the feigned flight and 400 false deserters | `fetch.d/sources.sh` |
| `silius-lat.xml`, `silius-duff-vol{1,2}.txt` | Silius Italicus, *Punica*: the Latin, and Duff's Loeb (1927–34) as Internet Archive OCR; 9.491–524 the Volturnus personified, with Duff's note ("An E.S.E. wind that got up daily about the same hour") | `fetch.d/sources.sh` |
| `eutropius-3-lat.html`, `orosius-4-lat.html` | Eutropius 3.10 and Orosius 4.16 (Latin, The Latin Library) | `fetch.d/sources.sh` |
| `ovid-fasti-lat.xml` | Ovid, *Fasti* (Latin); 6.767–768 dates Trasimene | `fetch.d/sources.sh` |
| `wp-Battle_of_Cannae.*`, `wp-Roman_calendar.*` | English Wikipedia (as above); "Battle of Cannae" gives Derow's 1 July and the eclipse of 168; "Roman calendar" the drift in 190 and 168 | `fetch.d/sources.sh` (Battle of Cannae also `fetch.d/forces.sh`) |
| `bennett-roman-civil.html` | C. Bennett, Roman calendar conversion table (Trismegistos): the Julian date of each Kalends, 263 BCE on, with the evidence in its notes; 216's row and note 48 give Cannae | `fetch.d/sources.sh` |
| `attalus-calendars.html` | attalus.org, "Some ancient calendars": the republican months and the 355-day year | `fetch.d/sources.sh` |
| `bmcr-2016.11.40.html` | BMCR review of Derow, *Rome, Polybius, and the East* (2015): his calendar, Trasimene = 9 May 217, Cannae = 1 July 216 | `fetch.d/sources.sh` |
| `bmcr-2021.11.04.html` | BMCR review of Hornblower and Briscoe, *Livy Book XXII* (Cambridge, 2020); their chronology section is mentioned, not quoted | `fetch.d/sources.sh` |
| `dodge-1891-hannibal.txt` | Dodge, *Hannibal* (1891), the volume from 216 BCE (Internet Archive OCR): Cannae in June, the battle opening "probably" at sunrise | `fetch.d/sources.sh` |
| `topo-kromayer-1912-bd3-1.txt` | Kromayer, *Antike Schlachtfelder* III.1 (1912), OCR; Cannae pp. 278–388: fight began "several hours after sunrise" (290), the wind "apocryphal" (285 n., 291 n.2) | `fetch.d/topography.sh`, `fetch.d/sources.sh` |
| `goldsworthy-cannae-{15,18,19,20}.txt` | Plain text of the Goldsworthy pages above (opening moves, the charge to contact, encirclement, mopping up) | `fetch.d/sources.sh` |
| `*.txt` beside `lacus-*.html`, `eutropius-*`, `orosius-*`, `bennett-*`, `attalus-*`, `bmcr-*` | Plain text of those pages, for grep and quoting | `fetch.d/sources.sh` |

### What could not be fetched

- Samuels, "The Reality of Cannae", *Militärgeschichtliche Zeitschrift* 47
  (1990): marked free on De Gruyter, but the server answers automated requests
  with an empty 202; the academia.edu copy needs a login. Cited via Wikipedia.
- Not open online: Daly, *Cannae* (2002); Lazenby, *Hannibal's War* (1978);
  Sabin, "The mechanics of battle in the Second Punic War" (1996) and *Lost
  Battles*; Connolly, *Greece and Rome at War*; Delbrück; Taylor, "Roman
  infantry tactics in the mid-Republic" (*Historia* 2014). Cited only through
  Goldsworthy, Kromayer and Wikipedia. No BMCR review of Daly or Goldsworthy
  was found (the JRS review by Rich, 2005, is behind a paywall).
- Livius.org has no Cannae battle article or page on Hannibal at the expected
  addresses (404).
- On the date: Derow, "The Roman Calendar, 218–191 B.C.", *Phoenix* 30
  (1976), and his collected papers (2015), are not open; known only through
  Wikipedia and BMCR 2016.11.40. Not found online: Brind'Amour, *Le
  calendrier romain* (1983); Marchetti on the calendar (BMCR cites him only
  for an intercalation in 194); Hornblower and Briscoe's chronology section.
- Hanson's encyclopaedia entry (cited by Wikipedia for "six hundred
  legionaries ... each minute"): the Internet Archive copy came back empty.
- Dodge's first volume on the Internet Archive (`cu31924030986438`) stops
  before Cannae; the second (`hannibalahistor01dodggoog`) is used.

## Topography: the ground of 216 BCE

`notes/topography.md` weighs where the battle was (chosen: the right bank
east of Cannae, after Kromayer and Daly), places the hill of Cannae, the
river, coast, roads, towns, camps and opening lines, each with its source and
how sure it is, lists the modern works to leave out of the relief with their
OpenStreetMap ids, and proposes the view, relief and ground.

| File | What it does |
|---|---|
| `fetch.d/topography.sh` | Fetches the ancient texts on the ground (Polybius, Livy, Strabo, Pliny, Plutarch), the OSM and Wikidata queries, Pleiades, Wikipedia (en, it, de), Daly's and Goldsworthy's site discussions, Kromayer and Veith 1912 (text and scan) and two open papers on the Salpi lagoon into `downloads/`, and the Copernicus GLO-30 tiles into `.terrain-cache/`. |
| `queries/*.overpassql`, `queries/wikidata-around.sparql` | The OpenStreetMap and Wikidata queries it sends. |
| `dem.mjs` | Today's surface (GLO-30 in `.terrain-cache/`): `node research/dem.mjs at lon,lat`, `top lon,lat radius_m`, `line lon,lat lon,lat [step_m]`. |
| `osm-features.mjs` | Writes `notes/osm-features.geojson`: today's Ofanto, coast, wetlands, salt pans and canals, the sites on and round the hill of Cannae, and the modern works, with their OSM ids. |
| `kromayer.mjs` | Fits Kromayer and Veith's map of Cannae (Karte 8, page 542 of the scan) to today's map and prints their lines, camps and places in lon/lat. |
| `geometry.mjs` | The outlines `battle.yaml` draws, traced from the above: the Aufidus (today's bed), the sea (today's coast, carried on north-west and clipped to the relief), the meadow 250 m either side of the river, the hillsides above 45 m, the marsh at the mouth, the three camps from Kromayer's corners, the road from Cannae towards Barletta and the modern works left out of the relief. `node research/geometry.mjs` prints them as YAML. |
| `battle.in.yaml`, `units.mjs`, `assemble.mjs` | `battle.yaml` is made, not written by hand: `battle.in.yaml` holds everything but the outlines (`@@name@@`, `@@EXCLUDES@@` and `@@AREAS@@`, from `geometry.mjs`) and the units (from `units.mjs`, which works out their tracks in metres along the Roman line from its right end, and warns of a point in the river or the sea). Edit those two, then `node research/assemble.mjs` writes `battle.yaml`. |

`npm run tracks` checks what the build does not in `battle.yaml`: opposing
units close but neither engaged, friendly blocks over each other, legs faster
than a man runs, events far from their person, and units formed at a point yet
far off at the next. Findings the battle means go in `check-allow.txt`, each
with a reason.
