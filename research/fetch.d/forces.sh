#!/bin/sh
# --- Forces and people (notes/forces.md, notes/people.md): Polybius, Livy,
# Appian, Plutarch and the Greek where it matters, as Perseus TEI XML from
# GitHub; Paton's Polybius, Frontinus and Dio/Zonaras from LacusCurtius;
# English Wikipedia (plain text through the API, and wikitext for its
# references); Livius.org; open modern studies and reviews.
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
GREEK=https://raw.githubusercontent.com/PerseusDL/canonical-greekLit/master/data
LATIN=https://raw.githubusercontent.com/PerseusDL/canonical-latinLit/master/data
LC=https://penelope.uchicago.edu/Thayer

# Polybius: Shuckburgh's translation (1889) and the Greek (Büttner-Wobst), all
# books; 3.106-118 is Cannae, 6.19-42 the Roman army, 18.28-32 legion and phalanx.
src polybius-eng.xml "$GREEK/tlg0543/tlg001/tlg0543.tlg001.perseus-eng2.xml"
src polybius-grc.xml "$GREEK/tlg0543/tlg001/tlg0543.tlg001.perseus-grc2.xml"
# Polybius: Paton's Loeb translation (1922-27) on LacusCurtius, books 3, 6, 18.
for b in 3 6 18; do src "lacus-polybius-$b.html" "$LC/E/Roman/Texts/Polybius/$b*.html"; done
# Livy, all books: Roberts' translation (1905) and the Latin; book 22 is Cannae.
src livy-eng.xml "$LATIN/phi0914/phi001/phi0914.phi001.perseus-eng3.xml"
src livy-lat.xml "$LATIN/phi0914/phi001/phi0914.phi001.perseus-lat4.xml"
# Appian, The Hannibalic War (White, 1899) and the Greek; 17-27 is Cannae.
src appian-hannibalic-eng.xml "$GREEK/tlg0551/tlg008/tlg0551.tlg008.perseus-eng2.xml"
src appian-hannibalic-grc.xml "$GREEK/tlg0551/tlg008/tlg0551.tlg008.perseus-grc2.xml"
# Plutarch, Fabius Maximus (Perrin, 1916) and the Greek; 14-16 is Cannae.
src plutarch-fabius-eng.xml "$GREEK/tlg0007/tlg013/tlg0007.tlg013.perseus-eng2.xml"
src plutarch-fabius-grc.xml "$GREEK/tlg0007/tlg013/tlg0007.tlg013.perseus-grc2.xml"
# Frontinus, Strategemata book 2 (Bennett's Loeb, 1925; 2.2.7, 2.3.7, 2.5.27).
src lacus-frontinus-2.html "$LC/E/Roman/Texts/Frontinus/Strategemata/2*.html"
# Cassius Dio book 15 as kept by Zonaras 9.1 (Cary's Loeb, 1914).
src lacus-dio-15.html "$LC/E/Roman/Texts/Cassius_Dio/15*.html"

# English Wikipedia: the battle, the arms of each side, and each person.
for p in Battle_of_Cannae Second_Punic_War Hannibal "Hasdrubal_(quartermaster)" Maharbal Mago_Barca "Hanno,_son_of_Bomilcar" Carthalo Gaius_Terentius_Varro "Lucius_Aemilius_Paullus_(consul_219_BC)" Gnaeus_Servilius_Geminus "Marcus_Atilius_Regulus_(consul_227_BC)" Marcus_Minucius_Rufus Scipio_Africanus "Appius_Claudius_Pulcher_(consul_212_BC)" "Gnaeus_Cornelius_Lentulus_(consul_201_BC)" Publius_Sempronius_Tuditanus Roman_army_of_the_mid-Republic Velites Hastati Principes Triarii Equites Socii Extraordinarii Military_of_Carthage Numidian_cavalry Balearic_slinger; do
  f=$(echo "$p" | tr -d '(),')
  q=$(echo "$p" | sed 's/(/%28/g; s/)/%29/g; s/,/%2C/g')
  src "wp-$f.json" "https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&format=json&formatversion=2&redirects=1&titles=$q"
  src "wp-$f.wikitext" "https://en.wikipedia.org/w/index.php?title=$q&action=raw"
  sleep 4 # Wikipedia limits the request rate
done
# Livius.org (Lendering) on Mago Barca.
src livius-mago-barca.html "https://www.livius.org/articles/person/mago-barca/"
# Goldsworthy, Cannae (Cassell's Fields of Battle, 2001), chapters on the two
# armies, the leaders, the deployment and the battle, the notes, and the
# appendices on numbers and casualties, as served by erenow.org.
for i in 7 8 9 10 11 14 15 16 17 18 19 20 24 25 26; do
  src "goldsworthy-cannae-$i.html" "https://erenow.org/ww/cannae-fields-of-battle/$i.php"
done
