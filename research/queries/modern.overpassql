[out:json][timeout:180];
// Modern works to leave out of the relief: the A14 and main roads, the railways, quarries,
// built-up land, embankments and levees, dams and reservoirs, the salt works.
(
  way["highway"~"^(motorway|trunk|primary|secondary)(_link)?$"](41.22,15.95,41.46,16.30);
  way["railway"~"^(rail|disused|abandoned|construction)$"](41.22,15.95,41.46,16.30);
  nwr["landuse"~"^(quarry|residential|industrial|commercial|retail|military|landfill|construction|brownfield|railway)$"](41.22,15.95,41.46,16.30);
  nwr["man_made"~"^(dam|dyke|embankment|breakwater|pier|groyne|reservoir_covered|wastewater_plant|bridge|weir)$"](41.22,15.95,41.46,16.30);
  way["embankment"](41.22,15.95,41.46,16.30);
  way["dyke"](41.22,15.95,41.46,16.30);
  nwr["waterway"~"^(dam|weir)$"](41.22,15.95,41.46,16.30);
  nwr["industrial"](41.22,15.95,41.46,16.30);
  nwr["power"="plant"](41.22,15.95,41.46,16.30);
  nwr["aeroway"](41.22,15.95,41.46,16.30);
);
out geom;
