[out:json][timeout:120];
// Named natural features, places, historic and archaeological sites between Canosa,
// Lago Salpi and Barletta (the Ofanto plain round Cannae).
(
  nwr["natural"~"^(peak|hill|ridge|saddle|valley|wetland|beach|spring|cape|bay|sand|scrub|heath)$"](41.22,15.95,41.46,16.30);
  nwr["place"](41.22,15.95,41.46,16.30);
  nwr["historic"](41.22,15.95,41.46,16.30);
  nwr["archaeological_site"](41.22,15.95,41.46,16.30);
  nwr["site_type"](41.22,15.95,41.46,16.30);
  nwr["tourism"~"^(attraction|museum|viewpoint)$"](41.22,15.95,41.46,16.30);
  nwr["leisure"="nature_reserve"](41.22,15.95,41.46,16.30);
  nwr["boundary"="protected_area"](41.22,15.95,41.46,16.30);
);
out tags center;
