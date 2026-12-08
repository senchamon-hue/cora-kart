# CORA KART — delivery plan

Prepared 27 October 2026. Target: family-ready build by 20 December, with a buffer
before Christmas Day. There are 59 days to Christmas. Dates below are planning
targets, dependent on prompt references, feedback and working sessions; they are
not promises of unattended work or a completed console-quality game.

Progress update: the estate route, direction, house and scenery are user-approved.
v0.3.0 now adds the first complete eight-kart single-player race, using temporary
engineering karts. Family models await references; racing logic was advanced
while those inputs are pending. Seventeen tests and the production build pass.
Visual/performance acceptance on the user's laptop is still pending.

## Technical decision

Use **Three.js + TypeScript + Vite**, a 60 Hz fixed-step arcade simulation, and
GLB/glTF assets for later characters/props. Keep game state independent from
rendering. Use regular HTML/CSS for menus and HUD. No React or game server needed.
Pinned dependencies and a lockfile make the prototype reproducible.

Three.js' official guide recommends npm/build tooling and gives Vite as its
example: https://threejs.org/manual/pages/installation.html . Its current
WebGLRenderer requires WebGL 2: https://threejs.org/docs/pages/WebGLRenderer .

This is a best-fit engineering judgment, not a claim that Three.js is universally
faster. It gives direct control over a small browser-first racing game. Babylon.js
is a credible alternative with more built-in engine facilities, but those do not
remove the custom handling/AI work here. Godot is attractive if native desktop
export becomes the main goal; its web export has its own platform requirements,
so switching now adds a second workflow without a clear practical advantage.

Alternatives reviewed:
- https://www.babylonjs.com/specifications/
- https://docs.godotengine.org/en/4.5/tutorials/export/exporting_for_web.html

## Scope and quality targets

- One real estate circuit. Test circuit is discarded when the estate is ready.
- Exactly eight selectable racers with unique user-approved vehicles.
- Toy-like low-poly characters, recognisable hair/face silhouettes and key features.
  Photographs do not automatically become polished 3D characters. Approve one
  character in-game before producing the remaining seven; use a common technical
  base, individual meshes/materials and minimal seated animation.
- Start with matching handling across vehicles. Add small balanced trade-offs
  only if time permits. Peanut gets appropriate dog proportions and mini kart.
- Solid arcade handling and three-lap races take precedence over advanced animation,
  weather, jumps, detailed interiors, complex physics or online features.
- Target 60 FPS at 720p/1080p on the named target laptop, with a usable 30 FPS low
  mode. These are targets, not measured results. Cap display pixel ratio, instance
  repeated props, limit shadows and avoid heavy post-processing.
- Indicative content budgets: a few thousand triangles per seated character,
  compact shared materials, typically 512/1024 textures, sensible LOD for repeated
  houses. Set actual budgets after the first in-estate performance profile.
- No ongoing spend. No paid generation is required by this plan.

## Milestones and acceptance gates

| Milestone | Target window | Deliverable and exit gate |
|---|---|---|
| 1. Technical foundation | 27–30 Oct | Basic kart, chase camera, controls, recover/pause; user drives for 5 minutes on target laptop. Simulation tests/build pass. Hardware browser check currently pending. |
| 2. Estate | 31 Oct–8 Nov | Verify licensed road data; annotated route and greybox; user recognises junctions/home; full course drivable without blocking geometry. Record every width/route adaptation. |
| 3. Family/vehicles | 9–22 Nov | First approved Cora+vehicle sample, then all eight; consistent scale/style, readable selection portraits and distinct approved vehicles. |
| 4. Full single-player | 23 Nov–4 Dec | Countdown, 8 racers, 3 laps, ordered checkpoints, ranking/results, AI recovery/overtaking, collisions, 4 power-ups used by player and AI; repeated full races finish. |
| 5. Polish | 5–12 Dec | Final menu/character select, original or licensed sound/music, simple victory, difficulty tuning, performance pass and bug fixes. |
| 6. Optional online | 13–15 Dec, only if M5 stable | Time-boxed free connectivity/latency test. Keep only if actual family networks work without paid dependencies; cut immediately if deadline threatened. |
| 7. Release | 16–20 Dec | Test two computers, package offline fallback, verify published link and required access, freeze release and retain rollback. |

Reserve 21–24 December for defects only. If references run late, simplify scenery
and animation and cut multiplayer first. Never replace the estate with a generic
neighbourhood or quietly invent family designs to meet a date.

## Estate construction

1. Obtain estate name/pin, boundaries and exact house identification from the user.
2. Inspect OSM coverage and record the source/licence/date of road geometry and
   usable building footprints. Do not assume every estate road/building exists.
3. Convert licensed coordinates to local metres; keep provenance with data. Use
   the user's own photos/sketches/measurements to fill gaps.
4. Propose one connected circuit that passes Cora's house. If dead ends prevent
   a loop, show feasible real-road options (e.g. turnarounds/shared sections) and
   obtain the user's decision before adding any fictional connection.
5. Approve the top-down route, then the driveable greybox, before detailed models.
6. Build modular houses/walls/gardens and prioritise Cora's frontage and landmarks.
   Make modest width/safety-margin changes explicit; keep recognisable topology.

Google Maps/Street View can be viewed for orientation only. Do not scrape, trace,
extract geometry or use restricted imagery as textures. OSM is under ODbL;
include contributor attribution and licence information and retain the derived
map data separately to meet applicable distribution requirements. Do not describe
OSM as public domain or rely on live OSM map/tile services during gameplay.

Source: https://www.openstreetmap.org/copyright . Keep the source manifest and
check the specific derivative database/produced-work requirements at map export.

## Race architecture

- Track data: road meshes, simplified collider segments, centreline, ordered gate
  checkpoints, spawn grid, item positions and recovery points.
- Simulation: fixed 60 Hz state update. Render interpolation can be added when
  measured motion warrants it. Keep pure state suitable for future host authority.
- Ranking: completed laps + ordered gate progress + projected distance within the
  current valid segment. Crossing start alone cannot award a lap or allow shortcuts.
- AI: look-ahead waypoint following, curvature-based speeds, lateral passing
  offsets, capped assistance and timed recovery when progress stops. AI uses the
  same item/collision rules. Test full race completion, not merely movement.
- Items initially: one boost, one simple forward projectile, one rear trap, one
  temporary shield. Define cooldowns, hit immunity and box respawn; prevent item
  spam. Family jokes/skins later. Do not count two similar boosts as separate items.
- UI states: menu, selection, countdown, racing, paused, finished/results.
- Audio: local original synthesis or verified CC0/licensed files with credits;
  user interaction unlocks browser audio. Mute/volume controls required.

## Free hosting and single-player independence

The current test site is owner-private. It is not yet a family-shareable release.
No database, paid API, domain purchase or multiplayer server has been added.
The build is static and portable. Cloudflare Pages' documented free static asset
hosting is a candidate for the final public/family link, or retain supported
Sites hosting after confirming the desired access. Do not promise perpetual free
third-party hosting; preserve a local playable copy.

Cloudflare source checked 27 Oct 2026:
https://developers.cloudflare.com/pages/functions/pricing/

For release, package all art/audio/code locally with an offline route that is
actually tested disconnected. Options: a self-contained browser package if size
permits, or a small bundled local launcher. Do not rely on CDN dependencies or
assume browser cache is a durable offline installer.

## Optional multiplayer decision gate

PeerJS supports free cloud signalling, but direct WebRTC can fail behind NAT or
firewall combinations. TURN relays may be needed; a free signalling service is
not a guaranteed free relay or an uptime promise.

Sources: https://peerjs.com/client/faq and https://peerjs.com/server/getting-started .

If attempted: one authoritative host, client input messages, host snapshots and
interpolation; seven peer connections maximum. AI fills unoccupied slots. Host
disconnection ends the session cleanly; no host migration in this small project.
Guest disconnection hands their slot to AI. Do not allow a guest to submit its own
lap/position as authoritative truth.

Test separate actual households, not just tabs on one Wi-Fi: 2, 4 then up to 8
racers; broadband/mobile hotspot and restrictive NAT; simulated packet loss and
latency; guest and host disconnects; at least three completed races per supported
configuration. Record connection rate, RTT, visible corrections and host FPS.
No network tests have been performed yet.

Cut online if a required household cannot connect at zero cost, if rubber-banding
spoils driving, if host load harms single-player quality, or if it consumes the
release buffer. No billing accounts, subscriptions or paid TURN without explicit
user approval. Single-player must start without signalling/network availability.

## Preservation

Commit source and lockfile, keep milestone tags and record accepted asset versions.
Keep originals separate from optimised game assets. Store family references
privately; ship only approved game assets, not raw photographs or address notes.
Keep the current private audience until the user explicitly chooses release access.


## Current race implementation — v0.3.0

Implemented from the race milestone: grid, countdown, three ordered laps, live
ranking, seven AI opponents with look-ahead speeds/passing/recovery, kart contact,
results and full-session pause/restart. Two automated eight-AI races complete
through real fixed-step simulation. No physics, scenery or road changes.

Still pending: all photo-driven family/vehicle assets; four distinct power-ups;
AI item use; original/licensed audio; difficulty/performance tuning; final release
and optional online gate. Do not describe the whole single-player milestone as
complete while items, assets and actual user race review are outstanding.


## Device target correction — v0.3.1

The user clarified Cora primarily uses her iPad. Treat iPad Safari/landscape/touch
as the main delivery target; retain desktop keyboard support for development and
other family players. v0.3.1 adds touch controls, auto acceleration, safe margins,
orientation pause, viewport sizing and a default Low graphics/pixel budget.
This does not require a native App Store build or change private hosting access.
Obtain the actual model/iPadOS before finalising performance budgets. Actual
Safari/WebGL and sustained hardware performance remain unverified.


## Items and phone acceptance — v0.4.0

The user confirmed the touch build worked perfectly on their phone, has no iPad
or model available and explicitly accepts proceeding. Retain iPad as target but
do not make model lookup or unavailable hardware a blocker for ongoing work.

Four distinct items, question boxes, single-slot inventory, AI item use and HUD
are implemented. Two complete eight-kart races pass with all item types used.
The accepted route/scenery/touch foundation is unchanged. Remaining work includes
photo-driven family characters/custom vehicles, sound/music, presentation and
handling polish, actual target-device acceptance and final family/offline access.
The core race systems now exist, but the finished personal game is not complete.
