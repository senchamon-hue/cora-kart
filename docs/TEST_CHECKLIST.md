# Milestone 1 acceptance — 5-minute laptop test

Status 27 October: the user reported the initial prototype "works good". This is
positive laptop playability feedback, not a per-step test record or FPS measurement.
Automated simulation tests and production build passed. Cloud browser rendering
remains unavailable because its graphics driver is disabled.

1. Open the private link on a desktop/laptop signed into the owner's account.
   Confirm the 3D kart/course is visible and labels identify it as a test circuit.
2. Open/close controls. Click Take a test drive. W/Up should accelerate;
   A/D or arrows should turn. Confirm camera follows smoothly.
3. Hold S/Down to brake, then reverse; release to coast. Watch speed readout.
4. At speed, hold a steering direction + Space for about one second. Release
   Space while on the road: drift charge should produce a short boost.
5. Touch grass and barriers. Grass should slow the kart; barrier should contain
   it. Reverse away or press R; R should place it on the road facing forward.
6. Hit a cone; the kart should not pass through it. No permanent stuck state.
7. Escape pauses motion/timer; resume continues. Switching tab pauses too.
8. Pause → Restart practice returns to grid with zero timer. Main menu works.
9. If frame rate is low, use Graphics: Low on the menu. Report laptop model,
   browser, typical FPS and whether steering/camera feels too twitchy/sluggish.

Keep feedback concrete: what you pressed, what happened, what should happen.
Do not judge missing estate/characters as a prototype defect: they are explicitly
pending source references and are separate milestones.

## Automated coverage at this checkpoint

- Acceleration / ordinary speed limit, braking and reverse.
- Steering at standstill and while reversing.
- Charged drift release and boost expiry; no boost for an uncharged tap.
- Containment under sustained full-throttle wall contact.
- Obstacle penetration rejection and grass speed reduction.

Future race gates: legal checkpoint/lap progression, 7 AI finishers, correct
results under close finishes, item/shield interactions, pause/restart cleanup,
20 complete races per difficulty, two real computers and disconnected offline test.

## Milestone 2 route preview

Eight tests pass, including new checks for closed/connected route geometry,
proximity to the original OSM centreline after corner easing, the house footprint
beside the road, and a full-circuit validation driver using ordinary kart inputs
without hitting barriers or leaving the road. This validation driver is a test
fixture, not a completed AI opponent system.

User review pending: open View circuit and compare the chosen roads, including the
short shop-side dogleg. Drive the full loop and check street progression, recognisable
junction layout, house marker placement, minimap fit and acceptable FPS. Plain
building blocks use mapped footprints; facade details, gardens and heights await
photos. Do not claim the new 3D scene has been visually verified in the cloud browser.


### v0.2.2 scenery check (27 October)

- PASS: eleven automated tests, including prop clearance from the entire race
  corridor, buildings and side roads; finite mesh positions/normals; scenery
  triangle/batch budgets; meaningful Low-mode detail removal/restoration.
- PASS: existing complete-estate driving simulation in the approved direction.
- PASS: TypeScript and production build (see current execution record).
- REVIEWED: offline projections of generated mesh geometry at the house junction
  and another street, without WebGL or rendered game UI/shadows.
- PENDING: user drive, browser graphics, shadows and FPS on the actual laptop.


### v0.3.0 first family race (27 October)

- PASS: seventeen automated tests. New cases cover eight unique selectable names,
  non-overlapping grid, frozen countdown, ordered checkpoints, no reverse/skip/
  outside-course/teleport lap awards, recovery without extra progress, three-lap
  finish, ranking, contact/ghosting and clean result/new-race state.
- PASS: two full eight-kart three-lap simulations (Cora and Sencha selected),
  including forced recovery and real kart contact. All eight finish each run;
  times and positions are consistent and no excessive recovery occurs.
- PASS: all prior handling, route and scenery regressions.
- PASS: TypeScript and Vite production build.
- PASS: browser UI mode selection (Peanut), start/countdown/HUD, pause/help/resume,
  keyboard pause, restart, actual full-race simulated results, menu and practice.
  Menu, HUD and results layouts visually inspected. This is development-only UI
  mode because this remote browser has no WebGL; it does not verify 3D/FPS.
- PENDING: actual playthrough on the user's laptop, seven opponents visibly on
  track, labels/colours, collisions, camera, subjective handling and FPS.
- PENDING: gameplay items, audio and photo-driven family likeness/vehicles.


### v0.3.1 iPad/touch support (27 October)

- PASS: 22 tests, including independent simultaneous steering/drift/brake touches,
  duplicate fingers on one button, cancellation/clear, keyboard/manual throttle,
  brake priority, opposite-direction cancellation, Retina pixel budgets and all
  previous race/scenery/physics regressions.
- PASS: production build with Safari 15 syntax target. Tablet QA page and DEV
  UI-preview flags are absent from production assets.
- CHECKED: Chrome UI-only iframe viewports 1024×768, 1024×600, 768×1024: menu,
  default Low graphics, touch HUD, auto-throttle off/manual pedal, brake release,
  Recover, touch controls help, race start and orientation pause/resume.
- LIMIT: viewport/layout checks and pointer-event checks in Chrome are not Safari
  certification, real multi-touch tests or GPU performance measurements.
- PENDING: exact iPad model/iPadOS; real Safari race with all seven opponents;
  sustained FPS/heat/memory; multi-finger drift and Safari gesture interruptions;
  private preview access versus final family release access.


### v0.4.0 items (27 October)

- USER ACCEPTANCE: v0.3.1 "worked perfect" on the user's phone. No actual iPad/model
  available; user accepts proceeding. Do not infer measured FPS or iPad testing.
- PASS: 28 automated tests. Six new cases cover box positions/single-slot/shared
  pickup/respawn; four item effects/delay/cooldown/phase gating; shield, immunity,
  stun/boost cancellation; swept nearest bolt target/owner safety/shield consumption;
  trap arming, one-hit removal, owner safety and expiry; pool bounds and new-race reset.
- PASS: existing two full eight-kart three-lap tests now run with items enabled,
  actual AI use of all four types, real hits and a forced recovery. All racers finish.
- PASS: TypeScript and production build, with development fixtures excluded.
- CHECKED: Chrome UI-only 844×390 phone HUD and USE button activating a shield,
  inventory clearing/button disabling/shield timer; desktop E activates the item.
- PENDING: actual-device visual review of boxes, bolts, cones and shield effects,
  item balance and sustained performance. No actual iPad/WebGL test is claimed.
