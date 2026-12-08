# Bayside estate — first road layout

## User evidence received 27 October 2026

The user confirmed the initial playable prototype "works good", then supplied an
annotated Google Maps screenshot identifying their desired outer circuit and
Cora's house as 3 Verbena Lawn. The attachment is `IMG_0960.jpeg`, Library ID
`libfile_55899c0e0aac8191a1f989b15a8534c7`. It remains a private source reference,
not a game texture or coordinate source. Do not trace the map pixels.

The user's annotation identifies road choices. Actual geometry comes from the
OpenStreetMap API extract, retrieved on 27 October. No Google map/Street View
pixels, geometry, building textures or images have been copied into the game.

## Circuit

Proposed driving direction from the northern junction:

| Order | Road | OSM way | Selection |
|---|---|---|---|
| 1 | Verbena Avenue | 23750077 | Junction near house south to Sarto Park |
| 2 | Sarto Park | 23750089 | East around the southern edge |
| 3 | Bayside Square West | 1317295827 | North along shops-side edge |
| 4 | Bayside Square North | 23750169 | Only the short west/east connecting section |
| 5 | Bayside Boulevard North | 23750059 | Back to the northern junction |

The selected OSM ways share endpoint nodes; no connecting road was invented.
The original centreline totals **1,213.2 m**. The game's small corner easing
shortens it slightly. Grid is 14 m beyond the northern corner, beside the house.
Direction and grid placement remain reviewable choices.

OSM way **184053011** is tagged `addr:housenumber=3`, `addr:street=Verbena Lawn`.
This supports the provisional highlighted footprint. Its centric location is
about 20 m west of the race road. The user must verify the footprint/marker and
send photos before the frontage is modelled. Do not infer a finished house from
the street name, nearby property advertisements or a neighbouring house.

## Current blockout and adaptations

- 1 metre in local coordinates represents 1 real-world metre.
- Road positions/junctions follow the selected OSM geometry.
- Uniform 13 m race asphalt and 18.4 m barrier corridor are gameplay choices,
  not measured residential street widths. Centreline alignment is preserved.
- Corner joins trim at most 4 m along adjacent segments, using local quadratic
  easing. Tests ensure the resulting centreline stays within 2.1 m of OSM.
- No slopes have been inferred. User slope references remain pending.
- 670 OSM building footprints are rendered as neutral blocks. Heights use
  mapped levels × 3 m when present, otherwise a 6 m proxy. No roof/facade/garden
  details or exterior colours have been guessed.
- Footprints intersecting the widened playable corridor are omitted instead of
  relocated. This is an explicit prototype limitation.
- Nearby road segments and 12 mapped green areas give geographic context.
  Inactive side streets are closed by the race barrier; decorative roads are not
  additional playable tracks. Provisional context-road widths are uniform 6 m.
- Removed the fictional hills, random trees/flags and practice cones from M1.
- Block geometry is merged; barriers/kerbs use instancing. Shadow coverage follows
  the kart around the larger circuit. Standard/Low graphics remain available.

## Source and licence

Source request:
https://www.openstreetmap.org/api/0.6/map?bbox=-6.1489,53.3874,-6.1402,53.3921

Source hash, projection, date, OSM way IDs and adaptations are embedded in
`public/data/bayside.json`. This derived geographic dataset is distributed under
**ODbL 1.0**, with © OpenStreetMap contributors attribution. The software and
original artwork are separate works; this notice does not relicense them.

- https://www.openstreetmap.org/copyright
- https://opendatacommons.org/licenses/odbl/1-0/

`scripts/import-bayside.py` converts a downloaded XML extract to local metres.
`scripts/draw-route.py` produces the attributed route-review SVG and PNG.
Map data is bundled locally, with no map/API request during play. The private
site provides contributor credit, a licence link and access to the derived JSON.

## Still needed

1. User check that this connected loop matches the black route intent.
2. House front photo, then extra frontage/garden/wall angles as available.
3. Own photos along the circuit, labelled by road/corner, plus notable landmarks.
4. Any important slopes or real features missing/misrepresented in the blockout.

No family appearance, vehicle design, detailed house model or full racing mode
has been added at this checkpoint. Continue with references before scenery detail.


## Direction correction and house pass — 27 October 2026, v0.2.1

The user approved the layout and requested the opposite direction. Runtime curve
order is now reversed, while retaining the exact old spawn coordinate 14 m along
the original curve. The kart heads north up Verbena Avenue toward the junction,
then Bayside Boulevard North, the short Square North link, Square West, Sarto
Park and back north along Verbena Avenue. Recovery uses the reversed tangent.
The route-review SVG/PNG now shows the same direction and section order.

New private reference screenshots: IMG_0961.jpeg through IMG_0966.jpeg. They show
Cora's house frontage at 3 Verbena Lawn, its adjoining house and views of cream
walls along Verbena Avenue. A first original low-poly model replaces home OSM
footprint 184053011 and attached neighbour 184053014. It uses the visible cream,
red brick, dark door, hipped tiled roof, chimney, white frames, low white garden
wall and trees. Geometry remains an approximation; garden dimensions, facade
orientation, window sizes and heights need user visual review. The other 668
blocks remain unchanged. No pixels from these screenshots are hosted or used as
textures, and no new geographic coordinates were derived from them.

The earlier 'photo pending' notes above describe the v0.2.0 checkpoint. House
frontage references have now arrived. More route scenery and any slopes still
need references. Full AI racing, laps, positions and power-ups remain unimplemented.

Validation: nine tests pass and the production build passes. The full-circuit
validation driver traverses the new direction without leaving the road or touching
barriers. Browser preview still reports 'Error creating WebGL context'; 3D visual
QA remains unavailable in this environment and is not claimed as passed.


## Approved route and surrounding scenery — v0.2.2

The user described v0.2.1 as "perfect" and authorised building out the scenery.
Treat that version's route, direction, grid and Cora-house geometry as the accepted
baseline. No road, driving physics or house model changes were made in this pass.

The remaining mapped buildings now receive a shared original low-poly style
informed by the supplied cream/brick/hip-roof references. These references cover
a small area, so the other facades, roof choice, garden extent, greenery and
streetlights are stylistic approximations, not surveyed or photo-matched features.
Retain OSM footprint positions. Large/irregular roofs remain flat. Do not label
invented shops or claim every property is an exact replica. Cora's approved house
and attached neighbour remain the separate model.

618 ordinary pitched roofs; 388 nearby detailed houses; 175 trees; 72 lamps;
169 shrubs. Regular roadside props and sparse mapped-green planting are generated
deterministically. Ground props must clear the racing corridor, all mapped
building polygons and side roads, and avoid the Cora-house area. Garden corner
clearance is checked. Lamps are decorative daytime props, without point lights.
Footpaths run outside the approved barriers; they remain race-width adaptations.

Geometries merge by material in 80 m cells for frustum culling. Optional details
hide in Low mode. Scenery budget: about 254k triangles and 560 batches. Eleven
tests and the production build pass; no measured FPS or WebGL visual QA is claimed.
Offline camera projections of generated geometry were checked for major placement
or modelling defects. Real browser play remains the visual/performance gate.
