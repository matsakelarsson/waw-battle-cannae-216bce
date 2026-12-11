#!/bin/sh
# --- Sources and the day (notes/chronology.md, notes/time-of-day.md): the
# ancient accounts of the campaign and the day, as Perseus TEI XML from GitHub
# (the same files and names as fetch.d/forces.sh, so whichever runs first
# fetches them); Paton's Polybius, Frontinus, Dio/Zonaras, Florus, Gellius and
# Macrobius from LacusCurtius; Eutropius and Orosius from The Latin Library;
# Silius Italicus in Duff's Loeb (Internet Archive OCR); English Wikipedia
# (plain text through the API, and wikitext for its references); Bennett's
# Roman calendar tables and his note on attalus.org; BMCR reviews; Dodge
# (1891) and Kromayer (1912) on the Internet Archive; Goldsworthy (2001) as
# served by erenow.org.
# Skips files already present unless REFETCH=1; stops on the first failure.
set -e
cd "$(dirname "$0")/.."
mkdir -p downloads
UA="battle-map-research/1.0"
src() { # src <file> <url>
  if [ -s "downloads/$1" ] && [ -z "$REFETCH" ]; then return 0; fi
  curl -fsSL --retry 5 --retry-delay 30 -A "$UA" -o "downloads/$1" "$2" || { echo "fetch failed: $2" >&2; exit 1; }
  [ -s "downloads/$1" ] || { echo "fetch gave nothing: $2" >&2; exit 1; }
  echo "downloads/$1"
}
# HTML to plain text beside it (same name, .txt), for grep and quoting.
src_text() { # src_text <file.html>
  [ -s "downloads/${1%.html}.txt" ] && [ -z "$REFETCH" ] && return 0
  python3 -I -c '
import sys, html, re
t = open(sys.argv[1], encoding="utf-8", errors="replace").read()
t = re.sub(r"(?s)<(script|style).*?</\1>", "", t)
t = re.sub(r"<br\s*/?>|</p>|</div>|</h\d>|</li>|</tr>|</td>", "\n", t)
t = html.unescape(re.sub(r"<[^>]+>", "", t))
open(sys.argv[2], "w").write(re.sub(r"\n\s*\n+", "\n\n", t))' "downloads/$1" "downloads/${1%.html}.txt"
  echo "downloads/${1%.html}.txt"
}
GREEK=https://raw.githubusercontent.com/PerseusDL/canonical-greekLit/master/data
LATIN=https://raw.githubusercontent.com/PerseusDL/canonical-latinLit/master/data
LC=https://penelope.uchicago.edu/Thayer

# The main accounts (also in fetch.d/forces.sh): Polybius (Shuckburgh 1889, the
# Greek, Paton's Loeb book 3), Livy (Roberts 1905, the Latin), Appian (White
# 1899, the Greek), Plutarch's Fabius (Perrin 1916, the Greek), Frontinus
# book 2 (Bennett 1925), Dio book 15 with Zonaras 9.1 (Cary 1914).
src polybius-eng.xml "$GREEK/tlg0543/tlg001/tlg0543.tlg001.perseus-eng2.xml"
src polybius-grc.xml "$GREEK/tlg0543/tlg001/tlg0543.tlg001.perseus-grc2.xml"
src lacus-polybius-3.html "$LC/E/Roman/Texts/Polybius/3*.html"
src livy-eng.xml "$LATIN/phi0914/phi001/phi0914.phi001.perseus-eng3.xml"
src livy-lat.xml "$LATIN/phi0914/phi001/phi0914.phi001.perseus-lat4.xml"
src appian-hannibalic-eng.xml "$GREEK/tlg0551/tlg008/tlg0551.tlg008.perseus-eng2.xml"
src appian-hannibalic-grc.xml "$GREEK/tlg0551/tlg008/tlg0551.tlg008.perseus-grc2.xml"
src plutarch-fabius-eng.xml "$GREEK/tlg0007/tlg013/tlg0007.tlg013.perseus-eng2.xml"
src plutarch-fabius-grc.xml "$GREEK/tlg0007/tlg013/tlg0007.tlg013.perseus-grc2.xml"
src lacus-frontinus-2.html "$LC/E/Roman/Texts/Frontinus/Strategemata/2*.html"
src lacus-dio-15.html "$LC/E/Roman/Texts/Cassius_Dio/15*.html"
# Frontinus book 2 in Latin (2.2.7 on the sun, wind and dust).
src lacus-frontinus-2-lat.html "$LC/L/Roman/Texts/Frontinus/Strategemata/2*.html"
# Dio book 14 with Zonaras 8.24-26: the run-up from Trasimene.
src lacus-dio-14.html "$LC/E/Roman/Texts/Cassius_Dio/14*.html"
# Florus 1.22 (Forster's Loeb, 1929), and the Latin.
src lacus-florus-1g.html "$LC/E/Roman/Texts/Florus/Epitome/1G*.html"
src florus-lat.xml "$LATIN/phi1242/phi001/phi1242.phi001.perseus-lat1.xml"
# Gellius 5.17 (Rolfe's Loeb, 1927) and Macrobius, Saturnalia 1.16 (Latin):
# the date, a.d. IV Non. Sextiles, from Claudius Quadrigarius.
src lacus-gellius-5.html "$LC/E/Roman/Texts/Gellius/5*.html"
src lacus-macrobius-sat-1-lat.html "$LC/L/Roman/Texts/Macrobius/Saturnalia/1*.html"
# Valerius Maximus (Latin; 7.4 ext. 2 on Hannibal's stratagems at Cannae).
src valerius-maximus-lat.xml "$LATIN/phi1038/phi001/phi1038.phi001.perseus-lat1.xml"
# Silius Italicus, Punica: the Latin, and Duff's Loeb (1927; vol. 1 books 1-8,
# vol. 2 books 9-17) as Internet Archive OCR.
src silius-lat.xml "$LATIN/phi1345/phi001/phi1345.phi001.perseus-lat2.xml"
src silius-duff-vol1.txt "https://archive.org/download/punicasi01siliuoft/punicasi01siliuoft_djvu.txt"
src silius-duff-vol2.txt "https://archive.org/download/punicasi02siliuoft/punicasi02siliuoft_djvu.txt"
# Eutropius 3.10 and Orosius 4.16 (Latin).
src eutropius-3-lat.html "https://www.thelatinlibrary.com/eutropius/eutropius3.shtml"
src orosius-4-lat.html "https://www.thelatinlibrary.com/orosius/orosius4.shtml"
# English Wikipedia.
for p in Battle_of_Cannae Roman_calendar; do
  f=$(echo "$p" | tr -d '()')
  q=$(echo "$p" | sed 's/(/%28/g; s/)/%29/g')
  src "wp-$f.json" "https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&format=json&formatversion=2&redirects=1&titles=$q"
  src "wp-$f.wikitext" "https://en.wikipedia.org/w/index.php?title=$q&action=raw"
  sleep 5 # Wikipedia limits the request rate
done
# C. Bennett's Roman calendar conversion table (Julian dates of each Kalends,
# with the evidence for each year in its notes), on Trismegistos.
src bennett-roman-civil.html "https://www.trismegistos.org/calendar/Bennett/ptolemies/chron/roman/roman_civil.htm"
# Bennett's short guide to the calendars on attalus.org (the 355-day year).
src attalus-calendars.html "https://www.attalus.org/info/calendars.html"
# BMCR reviews: Derow's collected papers (his Roman calendar, Cannae = 1 July
# 216), and Hornblower and Briscoe's Livy 22 (its chronology section).
for r in 2016/2016.11.40 2021/2021.11.04; do
  f="bmcr-${r#*/}.html"
  src "$f" "https://bmcr.brynmawr.edu/$r/"
  src_text "$f"
done
# Ovid, Fasti (Latin): 6.767-768 dates Trasimene, a.d. X Kal. Quinct.
src ovid-fasti-lat.xml "$LATIN/phi0959/phi007/phi0959.phi007.perseus-lat2.xml"
# Dodge, Hannibal (1891; the Google scan whose text runs from 216 BC, with
# Cannae), and Kromayer, Antike Schlachtfelder III.1 (1912; Cannae, pp.
# 278-388), as Internet Archive OCR.
src dodge-1891-hannibal.txt "https://archive.org/download/hannibalahistor01dodggoog/hannibalahistor01dodggoog_djvu.txt"
src topo-kromayer-1912-bd3-1.txt "https://archive.org/download/antikeschlachtbd3abt1krom/antikeschlachtbd3abt1krom_djvu.txt" # also in fetch.d/topography.sh
# Goldsworthy, Cannae (2001), the battle and its end, as served by erenow.org
# (the same files and names as fetch.d/forces.sh; the campaign chapters are in
# fetch.d/topography.sh as topo-goldsworthy-2001-ch*), with plain text.
for n in 15 18 19 20; do
  src "goldsworthy-cannae-$n.html" "https://erenow.org/ww/cannae-fields-of-battle/$n.php"
  src_text "goldsworthy-cannae-$n.html"
done
# Plain text of the LacusCurtius and Latin Library pages, for grep and quoting.
for f in lacus-polybius-3.html lacus-frontinus-2.html lacus-frontinus-2-lat.html lacus-dio-14.html lacus-dio-15.html lacus-florus-1g.html lacus-gellius-5.html lacus-macrobius-sat-1-lat.html eutropius-3-lat.html orosius-4-lat.html bennett-roman-civil.html attalus-calendars.html; do
  src_text "$f"
done
