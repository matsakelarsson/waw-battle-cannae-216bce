#!/bin/sh
# --- Topography (notes/topography.md): the ground of 216 BCE. The ancient
# passages on the site (Polybius, Livy, Strabo, Pliny; Perseus TEI XML from
# GitHub, the same files fetch.d/forces.sh fetches, so whichever runs first
# fetches them); OpenStreetMap extracts from Overpass (queries/*.overpassql);
# Wikidata items and Pleiades entries round the hill; Wikipedia articles on the
# ground; the modern discussions open online; the Copernicus GLO-30 tiles into
# ../.terrain-cache/ (what tools/terrain.mjs and dem.mjs read).
# Skips files already present unless REFETCH=1; stops on the first failure.
set -e
cd "$(dirname "$0")/.."
mkdir -p downloads
UA="battle-map-research/1.0"
topo_src() { # topo_src <file> <url>
  if [ -s "downloads/$1" ] && [ -z "$REFETCH" ]; then return 0; fi
  curl -fsSL --retry 3 --retry-delay 20 -A "$UA" -o "downloads/$1" "$2" || { echo "fetch failed: $2" >&2; exit 1; }
  [ -s "downloads/$1" ] || { echo "fetch gave nothing: $2" >&2; exit 1; }
  echo "downloads/$1"
}
# HTML to plain text beside it (same name, .txt), for grep and quoting.
topo_text() { # topo_text <file.html>
  [ -s "downloads/${1%.html}.txt" ] && [ -z "$REFETCH" ] && return 0
  python3 -I -c '
import sys, html, re
t = open(sys.argv[1], encoding="utf-8", errors="replace").read()
t = re.sub(r"(?s)<(script|style).*?</\1>", "", t)
t = re.sub(r"<br\s*/?>|</p>|</div>|</h\d>|</li>|</tr>", "\n", t)
t = html.unescape(re.sub(r"<[^>]+>", "", t))
open(sys.argv[2], "w").write(re.sub(r"\n\s*\n+", "\n\n", t))' "downloads/$1" "downloads/${1%.html}.txt"
}
GREEK=https://raw.githubusercontent.com/PerseusDL/canonical-greekLit/master/data
LATIN=https://raw.githubusercontent.com/PerseusDL/canonical-latinLit/master/data

# Ancient texts. Polybius 3.107-117 and Livy 22.43-52 (the camps, the crossing,
# the lines); Strabo 6.3.9 (the Aufidus, Canusium, Salapia's harbour) and Pliny,
# Natural History 3.103 (the Aufidus, Cannae, Salapia, the Salapina palus);
# Plutarch, Fabius 15 (Hannibal on a rise watching the Romans deploy).
topo_src polybius-eng.xml "$GREEK/tlg0543/tlg001/tlg0543.tlg001.perseus-eng2.xml"
topo_src polybius-grc.xml "$GREEK/tlg0543/tlg001/tlg0543.tlg001.perseus-grc2.xml"
topo_src livy-eng.xml "$LATIN/phi0914/phi001/phi0914.phi001.perseus-eng3.xml"
topo_src livy-lat.xml "$LATIN/phi0914/phi001/phi0914.phi001.perseus-lat4.xml"
topo_src strabo-eng.xml "$GREEK/tlg0099/tlg001/tlg0099.tlg001.perseus-eng4.xml"
topo_src strabo-grc.xml "$GREEK/tlg0099/tlg001/tlg0099.tlg001.perseus-grc2.xml"
topo_src pliny-nh-eng.xml "$LATIN/phi0978/phi001/phi0978.phi001.perseus-eng1.xml"
topo_src pliny-nh-lat.xml "$LATIN/phi0978/phi001/phi0978.phi001.perseus-lat2.xml"
topo_src plutarch-fabius-eng.xml "$GREEK/tlg0007/tlg013/tlg0007.tlg013.perseus-eng2.xml"
topo_src lacus-polybius-3.html "https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Polybius/3*.html"

# OpenStreetMap extracts from Overpass, one per file in queries/, tried on three
# servers in turn, with backoff when all are busy.
for q in named water modern roads cannae toponyms; do
  head -c 1 "downloads/$q.json" 2>/dev/null | grep -q "{" && [ -z "$REFETCH" ] && continue
  wait=15
  for round in 1 2 3 4 5; do
    for ep in https://overpass-api.de/api/interpreter https://overpass.kumi.systems/api/interpreter https://overpass.private.coffee/api/interpreter; do
      curl -s -A "$UA" --data-urlencode "data@queries/$q.overpassql" "$ep" -o "downloads/$q.json" || true
      head -c 1 "downloads/$q.json" 2>/dev/null | grep -q '{' && break 2
      rm -f "downloads/$q.json"
    done
    sleep $wait; wait=$((wait * 2))
  done
  [ -f "downloads/$q.json" ] || { echo "Overpass gave no answer for queries/$q.overpassql" >&2; exit 1; }
  echo "downloads/$q.json"
done

# Wikidata items round the hill (queries/wikidata-around.sparql).
if ! head -c 1 downloads/wikidata-around.json 2>/dev/null | grep -q "{" || [ -n "$REFETCH" ]; then
  curl -fsS -A "$UA" -H "Accept: application/sparql-results+json" --data-urlencode "query@queries/wikidata-around.sparql" https://query.wikidata.org/sparql -o downloads/wikidata-around.json
  echo downloads/wikidata-around.json
fi

# Pleiades: Cannae, Canusium, Salapia (Elpia) and the later Salapia/Salinae, the
# Salapina Palus, the Aufidus, Pons Aufidi, Barduli (Barletta), the Vergellus,
# Diomedis Campi, Trajan's arch at Canosa.
for p in 442523 442525 442758 442759 442760 442485 442727 442498 446305 442568 829122898; do
  topo_src "pleiades-$p.json" "https://pleiades.stoa.org/places/$p/json"
done

# Wikipedia (raw wikitext): the battle, the places, the river and the lagoons.
for p in en:Battle_of_Cannae en:Cannae en:Ofanto en:Salapia en:Canosa_di_Puglia en:Via_Traiana \
  it:Battaglia_di_Canne "it:Canne_(città_antica)" it:Ofanto it:Salapia it:Lago_Salso it:Oasi_Lago_Salso \
  it:Riserva_naturale_Salina_di_Margherita_di_Savoia it:Tavoliere_delle_Puglie it:Via_Traiana \
  it:San_Ferdinando_di_Puglia it:Parco_naturale_regionale_Fiume_Ofanto de:Schlacht_von_Cannae; do
  lang=${p%%:*}; t=${p#*:}
  f="topo-wp-$lang-$(echo "$t" | tr -d '()')"
  topo_src "$f.wikitext" "https://$lang.wikipedia.org/w/index.php?title=$(python3 -I -c 'import sys, urllib.parse; print(urllib.parse.quote(sys.argv[1]))' "$t")&action=raw"
  sleep 1
done

# Modern discussion open online: Daly's own summary of a dozen site theories
# (The Thirsty Gargoyle, 2013); Goldsworthy, Cannae (2001), chs. "The campaign",
# "Locating the battlefield", "Initial deployment" (erenow copy); Livius.org's
# map; Kromayer and Veith, Antike Schlachtfelder III.1 (1912), the Cannae
# chapter pp. 278-340, OCR from the Internet Archive; the Salpi lagoon and the
# Tavoliere coast in two open papers (Land, MDPI, 2024 and 2023).
topo_src topo-gargoyle-2013-locating.html "https://thethirstygargoyle.blogspot.com/2013/07/armageddon-on-aufidus-locating-battle.html"
topo_src topo-goldsworthy-2001-ch3.html "https://erenow.org/ww/cannae-fields-of-battle/12.php"
topo_src topo-goldsworthy-2001-ch4.html "https://erenow.org/ww/cannae-fields-of-battle/13.php"
topo_src topo-goldsworthy-2001-ch5.html "https://erenow.org/ww/cannae-fields-of-battle/14.php"
topo_src topo-livius-cannae-map.html "https://www.livius.org/pictures/a/maps/map-of-the-battle-at-cannae/"
topo_src topo-kromayer-1912-bd3-1.txt "https://archive.org/download/antikeschlachtbd3abt1krom/antikeschlachtbd3abt1krom_djvu.txt"
# The scan with the plates (45 MB); Karte 8, Cannae, is page 542 (research/kromayer.mjs).
topo_src topo-kromayer-1912-bd3-1.pdf "https://archive.org/download/antikeschlachtbd3abt1krom/antikeschlachtbd3abt1krom.pdf"
topo_src topo-mdpi-land-2024-salapia.html "https://www.mdpi.com/2073-445X/13/10/1550/htm"
topo_src topo-mdpi-land-2023-tavoliere.html "https://www.mdpi.com/2073-445X/12/4/775/htm"
for f in topo-gargoyle-2013-locating topo-goldsworthy-2001-ch3 topo-goldsworthy-2001-ch4 topo-goldsworthy-2001-ch5 \
  topo-livius-cannae-map topo-mdpi-land-2024-salapia topo-mdpi-land-2023-tavoliere lacus-polybius-3; do
  topo_text "$f.html"
done

# Copernicus GLO-30 tiles (N41 E015 for Salapia and Lago Salpi, N41 E016 for the
# rest), fetched the way tools/terrain.mjs fetches them.
mkdir -p ../.terrain-cache
for t in N41_00_E015 N41_00_E016; do
  name="Copernicus_DSM_COG_10_${t}_00_DEM"
  if [ ! -s "../.terrain-cache/$name.tif" ] || [ -n "$REFETCH" ]; then
    curl -fsSL -A "$UA" -o "../.terrain-cache/$name.tif" "https://copernicus-dem-30m.s3.amazonaws.com/$name/$name.tif" || { echo "fetch failed: $name" >&2; exit 1; }
    echo ".terrain-cache/$name.tif"
  fi
done
