# CORA KART — Christmas 2026

Private family kart racer. One Dublin estate, exactly eight selectable racers:
Sencha, Saoirse, Ellie, Keelin, Caroline, Sean, Peanut and Cora.

## Current checkpoint: item boxes and four power-ups, v0.4.0

The user approved the scenery pass and asked to continue. The game now has an
actual single-player race: eight selectable family names, one human player and
seven computer-controlled karts; a three-second countdown; three ordered laps;
live standings/minimap dots; kart contact; wrong-way warning; recovery; pause,
restart and results with overall and best-lap times. Free practice is retained.

All eight use the same temporary empty engineering kart with identification
colours. These are not finished family vehicles or likenesses. Character assets
and personal vehicle designs remain unset; no personalities or photo likenesses
have been invented. Four power-ups are now implemented; sound and multiplayer remain pending.

The player starts eighth on a two-column grid behind the existing gantry.
AI uses the same fixed-step kart physics, looking ahead for turns and choosing
lateral passing lines. Stalled AI recovers to its last trusted course position.
There is no teleporting/rubber-band speed advantage. Finished opponents disappear
from the road so they do not block the finish. After the player finishes, the
others get up to 45 seconds; the player may close results sooner. Unfinished
opponents are explicitly marked DNF, never assigned fabricated finish times.

Every lap requires twelve forward checkpoint crossings in order, then the finish
line. Crossing the start before the first lap does not award a lap. Recovery keeps
earned progress and resets speed, with one second of contact ghosting; it never
awards a checkpoint. Finishing order uses interpolated line-crossing times,
including when multiple karts finish in the same simulation step.

The approved route, reverse direction, scenery, Cora's house and driving physics
are retained. Estate scenery is stylised and remains an approximation of the
surrounding houses rather than an exact facade survey. No paid dependencies,
multiplayer server, map requests or external art services were introduced.

## Play

Open the private deployed link in a browser signed into the owner's ChatGPT account.
Choose a family name and click **Race the family**, or choose **Free practice**.
Use Safari on an iPad in landscape, or a desktop browser with a keyboard.
WebGL 2 graphics are required. Touch devices default to Low graphics, with
on-screen steering arrows, BRAKE, DRIFT, Recover and Pause. Auto acceleration
starts enabled; turn it off to reveal a manual GO pedal. The selected name uses
a temporary coloured test kart until approved family assets arrive.

Landscape is required for touch play. Turning the iPad upright pauses the whole
session and shows a rotation prompt. Return to landscape and tap Resume. Touch
buttons support independent fingers; cancellation, page hiding, blur, pause and
rotation clear held actions. The existing keyboard controls remain available.

| Input | Action |
|---|---|
| W / Up | Accelerate |
| S / Down | Brake, then reverse |
| A / D or Left / Right | Steer |
| Space while steering | Drift; release after charging for boost |
| R | Recover to the closest valid track point, facing forward |
| E / touch USE | Activate your held item during a race |
| Escape | Pause / resume |

Losing focus pauses the whole session, including countdown, opponents and timer.
Restart clears the session. Recovering preserves race progress. Low graphics
disables shadows, hides optional estate detail and lowers pixel density.

## Run/edit locally (optional; not needed to test the link)

Install Node.js 22.18+ (or Node 24 LTS) from the official Node website.
Open a terminal in this project folder:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Initial installation needs internet.
Once dependencies are installed, the development server works without internet.
For a production folder: `npm run build`. Serve the `dist` folder using a local
HTTP server; double-clicking the normal `index.html` is not the supported path.
Do not assume a previously visited hosted link will be available offline.
An easy offline release bundle is a Milestone 7 deliverable.

## Checks and honest verification boundary

- `npm test`: twenty-eight tests pass, including two complete eight-kart, three-lap
  races with contact, forced recovery and items enabled. All eight finish both runs,
  and AI uses all four item types with real hits.
- Regression checks cover the grid/countdown, reverse/skipped/outside/teleport
  crossings, recovery progress, ranking, contacts, result reset and existing
  simulation/estate/scenery checks.
- `npm run build`: TypeScript and the production bundle pass.
- Browser UI checks cover name selection, race start, HUD, pause/help/resume,
  restart, real simulated-race results, menu return and free practice.
- This remote browser cannot create a WebGL context. UI checks use a clearly
  labelled development-only `?ui-preview=1` mode that skips 3D rendering. A
  `?ui-preview=results` fixture runs the real race simulation with all AI before
  showing actual results. Vite removes both paths from production; no preview
  bypass is shipped. These UI checks do not establish 3D correctness or FPS.
- User review of actual racing visuals, camera, collisions and target-laptop
  performance remains required. No measured laptop FPS or final game acceptance
  is claimed. See `docs/TEST_CHECKLIST.md`.

## Source layout

| File | Responsibility |
|---|---|
| src/physics.ts | Render-independent kart state, fixed-step motion, collisions |
| src/track.ts | Licensed estate road curve, spawn, minimap bounds and street lookup |
| public/data/bayside.json | ODbL source geometry, footprint blocks and provenance |
| src/scene.ts | Three.js scenery, empty kart, camera, graphics quality |
| src/house.ts | Approved first-pass Cora house model |
| src/scenery-layout.ts | Deterministic prop placement and footprint frames |
| src/scenery.ts | Spatially batched houses, roofs, gardens, trees and lamps |
| src/main.ts | Session modes, racer choice, HUD, pause, results and animation loop |
| src/race.ts | Ordered gates, lap/rank state, AI, contact and race lifecycle |
| src/course.ts | Shared course metrics, distance sampling and checkpoint geometry |
| src/items.ts | Inventory, box pickup/respawn, four item effects, hits, immunity and AI item decisions |
| src/item-visuals.ts | Bounded visual pools for boxes, bolts, cones and shields |
| src/kart.ts | Shared temporary kart visuals and individual identification colours |
| src/controls.ts | Independent touch pointers, keyboard/auto inputs and touch rendering budget |
| qa/tablet.html | Development-only tablet layout fixture (not in the production bundle) |
| src/roster.ts | Exact eight names; references/assets pending |
| tests/physics.test.ts | Driving simulation regression checks |
| docs/DEVELOPMENT_PLAN.md | Scope, milestones, architecture, source policies |
| docs/REFERENCE_CHECKLIST.md | What the user needs to supply |

OSM provenance and all racing adaptations are recorded in `docs/ESTATE_LAYOUT.md`.
In-game attribution and an accessible ODbL geometry download accompany the map.

Preserve this baseline in source control. Tag each accepted milestone and keep a
short test record. Future track/character data must be separate from simulation.
No paid service, billing setup, generated asset purchase or recurring commitment
is authorised. Online play must remain optional and separate from single-player.


## Estate scenery pass — v0.2.2

The user approved v0.2.1 as "perfect" and authorised scenery development.
Road geometry, the reversed direction, spawn, driving physics and Cora's house
model are preserved. The added surrounding scenery is stylised and provisional:
618 pitched roofs, 388 detailed nearby houses, 175 trees, 72 streetlights and
169 shrubs, plus concrete footpaths/verges outside the existing race barriers.
Large/irregular footprints retain flat roofs; no shop identities were invented.
New props avoid the playable corridor, mapped buildings, side roads and Cora's
house area. Gardens are added only where space checks allow.

Scenery uses about 254,000 triangles in 560 spatial/material batches rather than
20,000 separate draw calls. Low mode hides optional windows, doors, garden walls
and shrubs, and retains the existing shadow/resolution reduction. These are
geometry budgets, not measured frame rates. Camera views of the actual generated
meshes were inspected with an offline geometry projection; real WebGL graphics,
shadow appearance and target-laptop FPS still need user review.


## iPad target — v0.3.1

Cora primarily uses an iPad; this is now the main release target. The user has
not yet supplied the model/iPadOS version. iPad compatibility is implemented,
not yet certified on her device. Safari/WebGL rendering and real finger gestures,
thermal behaviour, memory pressure and sustained FPS remain physical-device tests.
The existing private account access remains unchanged; family release access is
still a release task, not a public sharing change in this update.

Touch detection uses maxTouchPoints/pointer capabilities because iPad Safari can
present a desktop user agent. No motion/tilt permissions or fullscreen API are
required. Safari browser bars, rotation and canvas size changes are handled via
viewport/resize observation. Safe-area margins keep controls above the home
indicator. Menu/help/results remain scrollable when needed. Normal page zoom is
not disabled globally; gesture suppression is limited to the game canvas/controls.

Touch graphics start with antialiasing/shadows off, optional estate details hidden,
and a drawing-buffer budget of 0.9 million pixels (1.8 million on Standard).
Retina display density cannot multiply that budget. These are limits, not FPS
claims. Desktop graphics retain their previous resolution caps. Production syntax
targets Safari 15; Array.at use was removed from our runtime code. Recent iPadOS
is recommended; no test on an actual Safari/iPad device has been completed here.

Primary support references checked 27 October 2026:
- https://webkit.org/blog/11989/new-webkit-features-in-safari-15/ (WebGL 2)
- https://webkit.org/blog/9674/new-webkit-features-in-safari-13/ (iPad desktop UA,
  Pointer Events and capability-based responsive design)

Validation: 22 tests and TypeScript/production build pass. Tablet UI inspected
in Chrome iframe viewports at 1024×768, 1024×600 and 768×1024, with 3D explicitly
disabled. Checked default Low graphics, auto/manual throttle, momentary brake
release, recovery, race start, rotation/pause/resume and touch instructions.
Unit tests exercise simultaneous steering/drift/brake pointers and cancellation;
that is not a substitute for real multi-touch hardware testing. Tablet fixtures
and all UI-preview branches are excluded from the production build.


## Items — v0.4.0

The user reported v0.3.1 worked perfectly on their phone. No iPad/model is
available; the user explicitly chose to proceed. Do not repeatedly block or ask
for the model. Physical iPad certification remains a later check, with touch
support already implemented and phone playability confirmed by the user.

Race item boxes are now live: nine stations of three floating question boxes,
inside the approved road. Each shared box awards one item to the nearest eligible
kart, then disappears for seven seconds. Karts hold one item at a time; activation
has a short pickup delay, and a 1.2-second post-use pickup/use cooldown.

| Item | Effect |
|---|---|
| Boost | 1.65-second speed burst, using the existing boost physics |
| Bolt | Straight-ahead projectile, swept collision against moving karts, removed on impact/barrier/expiry |
| Road trap | Cone dropped behind, arms after 0.35 seconds, slows one opponent; owner-safe, 18-second expiry |
| Shield | Blocks one item hit, or expires after six seconds; kart bumps still apply |

Item hits reduce speed, interrupt boosts/drifts, and briefly suppress acceleration.
A 1.8-second hit immunity prevents repeated stun chains; shield blocks have a short
0.7-second immunity. Recovery ghosting also protects against items. Items never
award checkpoints or modify earned lap progress. Pause freezes race time and all
item timers. Countdown, finishing and results respect the existing race lifecycle.

AI uses exactly the same item inventory/effect rules as the player. It boosts
on straights, aims bolts at karts in front, drops traps for pursuers and raises
shields. Actual UI races get fresh seeds; tests use fixed reproducible seeds.
The HUD shows the held item, readiness and shield timer. Tap USE on touch screens
or press E on a keyboard. Free practice remains item-free.

The item world has fixed limits (27 boxes, 12 active bolts, 24 traps and 16 recent
events). Rendering uses pooled/instanced lightweight geometry and no additional
lights, external media, network services or subscriptions. Road/house/estate
geometry, normal handling, roster, touch controls and hosting audience are retained.
All family kart/character art is still temporary.

Validation: 28 tests and production build pass. Tests include single-slot/shared
pickups, respawn, all item activations/delays/cooldowns, shield and immunity, swept
projectile nearest-hit order, arming/owner safety/expiry, bounded pools and clean
restart. Both eight-kart, three-lap race tests finish with items enabled. Browser
UI-only checks verify phone 844×390 layout, touch USE activation, empty/disabled
slot with shield timer, and desktop E activation. The development-only item fixture
uses a preset held shield for UI checks; it is removed from production. This is
not GPU/actual iPad verification; new item visuals need user review on a device.


## Device feedback fixes — v0.4.1

The user approved the items pass and requested device-neutral rotation wording,
a smaller/lower inventory display, and bouncy wall impacts. The rotation notice
now says “Turn your device sideways.” The touch inventory is a compact bottom
centre slot between the controls, with the drift meter above it; transient item
messages are smaller and lower too. USE retains a large touch target.

Barrier hits preserve 92% of along-wall velocity and reflect 65% of outward
velocity with a minimum inward rebound. They also turn the driven heading toward
the rebound, clear the boundary slightly and cancel boost/drift, so acceleration
does not immediately push the kart back into the wall. Forward and reverse
impacts on either side and sustained containment are covered by regression tests.

Validation: all 30 tests and production build pass, including two full AI races.
UI-only browser checks at 844×390 and 1024×768 show the inventory at the bottom
without overlapping steering/pedals; touch activation still works. This remote
browser cannot render WebGL, so actual device bounce feel remains user review.


## Clear touch HUD — v0.4.2

User screenshot showed that even the reduced HUD obscured the road in the short
landscape editor viewport. Touch gameplay now keeps the centre clear: a compact
street/time and position/lap strip at the top, smaller translucent edge controls,
no speed dial/minimap, and no permanent central drift instruction or item panel.
The held item name/icon appears in USE, with the active shield timer beside it.
Drift charge appears only during drift/boost, just above the DRIFT control.
Transient messages remain available to assistive technology without visual
centre overlays. Desktop HUD and driving mechanics are unchanged.

Validation: production TypeScript/Vite build and diff checks pass. UI-only
browser checks at 844×270 verify clear centre, held Shield label, activation,
disabled empty slot and active shield timer. WebGL is unavailable in this QA
browser, so this verifies layout and UI logic, not rendered gameplay.


## Original sound pass — v0.5.0

Local Web Audio synthesis adds a pitch-following engine, drift sound, impact and
boost cues, countdown/start, lap and finish notes, and distinct pickup/item/hit
sounds. No music track or family voice recordings are included. No downloads,
external sound libraries, accounts or paid service are needed. Sound unlocks on
Race/Practice/Resume gestures; unavailable browser audio does not block racing.

Mute and master volume are in the menu and pause/help dialog, with browser-local
persistence when available. No new gameplay HUD controls were added. Pause,
background and menu transitions silence the engine and stop pending effects;
restart clears cues. Only player events produce sound, with a capped voice pool.

Validation: 32 simulation/audio lifecycle tests pass and production build passes.
Audio tests cover unsupported audio/storage, single graph creation, single cues,
pause cancellation and mute without event replay. Browser UI checks at 844×270
verify mute, volume and dialog settings. This environment does not provide a
reliable audible device check: final tone balance and Safari unlock need user
phone review. Family art, custom vehicles and final release access remain pending.


## Scrollable touch menu — v0.5.1

User confirmed iPhone sound works after disabling Silent Mode. Audio code and
settings are retained. The touch menu now uses normal top-aligned flow and its
own vertical scroll region, instead of centring overflowing content inside a
fixed game viewport. Header and sound settings flow with the menu.

Validation: TypeScript/production build passes. In the 844×270 UI fixture the
508px menu scrolls from 0 to 238px, bringing the bottom volume control fully
inside the viewport. Gameplay HUD remains fixed. The existing 32-test suite
passed during this fix; final changes are menu styling only.


## Cora and rocket trike — v0.6.0

The user supplied five reference photos and requested a cool rocket trike.
Cora's first-pass original procedural mesh has a curly golden-brown ponytail,
blue eyes, freckles, a green jacket/cream tee and blue trousers. Clothing and
vehicle palette are proposed art choices pending user review. Her vehicle has
one front wheel, two rear wheels, handlebars and twin rocket pods; flame meshes
activate during the existing boost. Handling and collision footprint stay shared
with other karts for fair racing. The physical rockets are decorative unless a
normal drift/item boost is active; they do not add extra speed or projectiles.

The model appears for Cora as player, AI rival and practice/menu selection. Other
racers retain engineering karts pending references. No raw family photos are
copied into the source or deployment. The preview PNG is an offline projection
of actual game geometry, generated by qa/render-cora.mjs, not a WebGL screenshot.
Remote browser WebGL remains unavailable; in-game appearance needs device review.


## Sencha and black coupe — v0.6.1

User supplied four personal photos and one front three-quarter car reference,
requesting that pictured black 3 Series model. The new original stylised two-door
coupe follows the photo's long bonnet, compact sloped cabin, paired chrome kidney
grilles, twin circular headlight rings and silver multi-spoke wheels. Rear details
are provisional interpretations because no rear photo was supplied. This is a
low-poly family-game model, not a dimensionally exact manufacturer asset.

Sencha has short swept brown hair, blue eyes, short beard, black tee and a
right-hand driving position inside the lightly tinted closed cabin. His custom
car is used for player, practice and AI. Neither selection colours nor other
racers overwrite its black paint. Cora's accepted model is retained. Normal
handling and collision limits remain shared. Raw photos and the real plate
are not packaged. The preview is an offline projection of actual model geometry.

Validation includes finite geometry, four wheels, boost effects, unchanged black
paint and model switching with attached name labels following world transforms.
Device WebGL appearance and likeness still require user review.


## Live selection garage — v0.7.0

User rejected the coupe's uneven details and hidden driver, and requested a
rotating selection view with vehicle/character and stats. The menu now renders
a dedicated lit 3D stage in the existing canvas, with a rotating selected vehicle
and a separate enlarged copy of its real driver mesh beside it. Cora and Sencha
have drivers; six unfinished racers explicitly await references. Static preview
links are removed from the selection flow. No new GPU context is created.

Fixed a real alloy animation defect: spoke rotations were overwritten individually
every frame. A rotating hub now preserves evenly spaced spoke angles. Grille
proportions and driver seating are adjusted; accepted Cora shapes are retained
while splitting her character meshes for the garage.

Stats show the current shared 76 km/h ordinary top speed, standard acceleration
and balanced handling. The page explicitly says vehicles share performance;
individual differences have not been invented. Touch menu remains scrollable
in short landscape views.

Validation: full previous 36-test suite passes, plus new spoke-spacing and garage
rotation/driver tests. TypeScript and production build pass. Browser UI-only
checks cover selection labels and stats at tablet/short phone widths. Actual
WebGL rotating presentation and final likeness remain device review because
remote browser WebGL is disabled.


## Animated selection characters — v0.7.1

User rejected seated selection duplicates and requested Sencha shadow boxing
and Cora flying with pixie wings. Dedicated standing rigs replace the cloned
seated models. Approved head geometry is reused, while fresh torso, articulated
arms/legs and shoes are built without seats or steering wheels. Sencha cycles
jab/cross, guard, torso turns and foot bounce. Cora hovers/sways with paired
fluttering pixie wings and gentle arm/leg movement. The vehicle continues its
independent rotation, with existing stats. Seated drivers remain in gameplay.

Fixed Sencha's source grouping: both car seats had accidentally been included in
the driver group. They now remain part of the vehicle body. Animation uses the
existing frame clock and adds no files, services or animation dependencies.
Selection rig geometry is disposed when switching characters; shared head
materials are retained safely.

Validation: TypeScript/production build and eight focused model/selection tests
pass. Front/rear offline geometry projections inspected for each standing rig.
Animation tests sample both rigs over 15 seconds for finite transforms, verify
movement and wing counts, and reject copied seat boxes. Actual WebGL playback
and animation feel still need device review.


## Empty selector vehicles — v0.7.2

User approved the character animations and requested removal of the duplicate
character inside each rotating vehicle. Garage vehicles now hide the seated
driver group after creating the independent animated selection actor. This is
scoped to the selector; the separate race vehicle instances retain their drivers.
Validation: garage/animation tests and production build pass.


## Saoirse and Dublin bus — v0.8.0

User supplied four reference images and requested a Dublin bus. Saoirse has an
original pink-haired, blue-eyed cartoon head with over-ear headphones, a blue
top and jeans. Proposed selection animation is a hand-to-headphones music bop.
Her compact yellow/navy double-decker has two window decks, left-side entrance,
mirrors, lamps, rear vents and geometric “26” route display. This is a stylised
classic Dublin bus interpretation, not a claimed exact fleet model.

The bus works for selected player, AI and free practice. Garage retains the
approved empty rotating vehicle plus independent animated character layout.
Handling, stats and collision footprint stay shared; no music track is added.
No raw reference photos are packaged. Five family models still await references.

Validation: 10 focused model/garage/animation checks and production build pass.
Geometry bounds, wheel count, boost effect, selection switching, finite animated
poses and label text checked. Offline front/rear geometry projections inspected;
large body triangle occlusion is approximate in that painter-style QA renderer.
Actual WebGL visuals and Saoirse likeness need user device review.


## Saoirse princess crown — v0.8.1

User requested a princess crown. Added a gold band with six evenly spaced
points and pink jewels to Saoirse's head geometry. It appears on her animated
selector character and seated race driver; headphones and approved animation
remain. Focused model/selection checks and production build pass.


## Ellie doughnut car and microphone performance — v0.9.0

User supplied Ellie references and requested a doughnut car/eating animation,
and replaced Saoirse's understated music bop with microphone singing. Ellie
has a blonde updo, blue eyes, eyeliner, gold hoops and a light jacket/top. Her
vehicle is an original pink-iced doughnut with sprinkles and four wheels.
The selector uses a separate doughnut prop raised towards her mouth, with a
chewing-mouth loop. Saoirse holds a microphone and visibly gestures, sways and
moves her mouth. Singing is visual animation; no vocal recording was added.
The approved empty selector vehicles, crown, boxing and fairy animation remain.

Focused model/animation tests and production build pass. Geometry projections
checked for the car and standing Ellie. Device appearance/animation feel remains
user review because remote WebGL is unavailable. Raw references are not shipped.


## Keelin blue 4×4 and selfie vlog — v0.10.0

User supplied four Keelin references and requested a very boxy blue Suzuki jeep,
then specified a phone-vlogging animation. Added an original stylised compact
4×4 with flat roof, upright windows, round lamps, black bumpers, chunky tyres and
rear spare. No exact Suzuki model/year was specified; the design is deliberately
boxy rather than a claim of manufacturer-exact geometry. Keelin has dark hair,
blue eyes, hoops and a cream top. Her selector rig holds out a phone, moves her
mouth and gestures with the free hand. No recorded dialogue is included.

Garage keeps the vehicle empty and rotating with the separate animated character.
Player, AI and practice use her jeep, with shared handling/stats. Model and
selection tests plus production build pass. Offline geometry views inspected;
actual WebGL appearance and likeness remain user review. References stay private
and are not packaged. Caroline, Sean and Peanut still await references/designs.


## Sean white SUV and reading/smoking — v0.11.0

User supplied Sean references and requested a white Range Rover with smoking
while reading. Added an original stylised white SUV with black roof/pillars,
horizontal grille, rectangular lamps and silver wheels. No precise Range Rover
year/model was specified. Sean has a bald head, reddish beard, blue eyes and
dark jumper. Separate selector rig holds an open book and cigarette, looks
down to read and raises the cigarette periodically. Five pooled smoke meshes
rise/fade without unbounded allocation. No raw photos or recorded voice shipped.

Garage vehicles remain empty and rotating. Driving uses the shared physics and
performance stats. Caroline and Peanut remain to be designed. Thirteen focused
model/selection tests and production build pass. Front/rear geometry projections
reviewed; actual WebGL appearance and likeness remain user device review.


## Caroline Leaf, floor cleaning and Sean exhale — v0.12.0

User supplied three Caroline references and specified permanent pale glasses, a
white Nissan Leaf and floor-cleaning animation. New original stylised white
hatchback has a rounded lower body, sloped windscreen/rear hatch, dark side
windows, compact wheels and V-shaped front trim. No exact Leaf year was supplied.
Caroline has a dark bob, pale round frames with bridge, blue eyes and navy top.
Her selection rig holds a mop with two hands and moves its head along the floor.
Glasses are built into head geometry and therefore retained in all appearances.

Sean's previously subtle continuous smoke now emits a larger, denser pooled
cloud from the mouth after each puff, expanding forward/up then fading. Shared
vehicle handling and empty rotating selector vehicles remain. Peanut is the last
character awaiting references. Fourteen focused model/selection tests and build
pass. Offline geometry views inspected; actual WebGL/likeness remain device review.
