[out:json][timeout:180];
// Named roads and the tracks of the plain round Cannae (Canosa to the sea), to trace the
// old routes (the Canosa–Cannae–Barletta road, the Via Traiana and the tratturi).
(
  way["highway"]["name"](41.24,16.00,41.38,16.28);
  way["highway"~"^(track|unclassified)$"](41.26,16.04,41.36,16.24);
  way["historic"~"road|roman_road"](41.22,15.95,41.46,16.30);
  way["roman_road"](41.22,15.95,41.46,16.30);
  way["name"~"[Tt]ratturo|[Tt]raiana|[Aa]ppia"](41.22,15.95,41.46,16.30);
  relation["route"]["name"~"[Tt]ratturo|[Tt]raiana|[Aa]ppia"](41.22,15.95,41.46,16.30);
);
out geom;
