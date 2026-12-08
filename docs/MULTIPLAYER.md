# Internet multiplayer implementation

Status: implemented and tested locally; not connected to a hosted race server.
The existing deployed solo game is unchanged until the server is ready.

## Flow

Each browser chooses a character, creates or joins a six-character room, and
readies up. The host starts when at least two connected players are ready.
Each family character can be selected once. Unclaimed seats use the existing AI.
The server simulates all eight karts at 60 Hz and sends shared snapshots at 20 Hz.
Clients send controls at up to 30 Hz; clients cannot submit positions or results.
Items, collisions, checkpoints and results run on the server.

Disconnected seats use AI. Reconnect tokens stay private to the owning browser;
they are retained in session storage for refreshing the same tab. Pausing online
stops the local controls while the shared race continues. The host can reopen the
lobby after results; host responsibility transfers to a connected player if the
host disconnects. Rooms expire after two hours or 60 seconds with no connections.
Server restarts lose rooms. Client-side prediction/latency compensation and
real internet/mobile testing are still required before calling multiplayer ready.

## Local setup

Node 24 is required for native TypeScript execution. Run `npm ci`, then:

1. `npm run race-server` (port 8787).
2. `npm run dev` (Vite port 5173).
3. Open two browsers at the Vite URL and choose different characters.
4. Use Play online, create a room, join its code, ready both, then start.

`ALLOWED_ORIGINS` is a comma-separated list of exact browser origins. The server
defaults to localhost:5173 and localhost:4173 for local tests. Room data stays in
memory; no family photos or map files are served by the race server.

## Deploy

`render.yaml` prepares a single free Docker service in Frankfurt. A Render account
and a GitHub/GitLab repository accessible to it are needed. The Sites-managed Git
repository is not automatically available to Render. Keep the source repository
private. Set no paid plan or billing upgrade without the owner's approval.

After the service is deployed:

1. Check `https://<service>/health` returns protocol 1.
2. Build the game with `VITE_RACE_SERVER_URL=wss://<service>/race`.
3. Publish the client to the existing Site ID.
4. Set Site access to public as requested, once the online flow is verified.
5. Check two physical devices on different internet connections, then all eight.

Render's free service sleeps when idle and can restart. See its current free-tier
documentation before relying on it for Christmas. A single instance is required:
rooms are in process memory and cannot be spread across independent instances.

## Checks

`npm test` includes real two-client WebSocket tests and room-state tests.
`npm run build` checks and builds the browser game. Hosting and device performance
are not proven by these local tests.
