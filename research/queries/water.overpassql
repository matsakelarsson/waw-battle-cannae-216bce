[out:json][timeout:180];
// The Ofanto, its old beds, canals and ditches; lakes, lagoons, wetlands, salt pans and
// the coastline, with geometry.
(
  way["waterway"](41.22,15.95,41.46,16.30);
  relation["waterway"](41.22,15.95,41.46,16.30);
  way["natural"~"^(water|wetland|coastline|beach|bay|spring)$"](41.22,15.95,41.46,16.30);
  relation["natural"~"^(water|wetland|bay)$"](41.22,15.95,41.46,16.30);
  node["natural"="spring"](41.22,15.95,41.46,16.30);
  way["water"](41.22,15.95,41.46,16.30);
  relation["water"](41.22,15.95,41.46,16.30);
  way["landuse"~"^(salt_pond|reservoir|basin)$"](41.22,15.95,41.46,16.30);
  relation["landuse"~"^(salt_pond|reservoir|basin)$"](41.22,15.95,41.46,16.30);
);
out geom;
