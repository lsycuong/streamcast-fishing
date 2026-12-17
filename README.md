# StreamCast Fishing — Real-Time Livestream Interactive Game

A vertical `9:16` real-time interactive browser game engineered for **OBS Studio** and **TikTok LIVE Studio** overlays, bridging live viewer events (chat commands, likes, follows, gifts) directly into game physics, sound effects, TTS callouts, and persistent round leaderboards.

![Preview](docs/screenshots/preview.png)

## Features

- **Real-Time Stream Ingestion (`server.js`)**: Connects to TikTok LIVE rooms via `tiktok-live-connector` and broadcasts state updates over **Socket.IO**.
- **9:16 Canvas Overlay (`public/index.html`, `public/game.js`, `public/style.css`)**: Renders a `540x960` logical viewport over a `1080`px-wide panning world (`16` pier slots, `60`-cast queue) inside a `9:16` frame sized for `1080x1920` Browser Sources, with frenzy mode (`100` likes -> `12s` boost) and an offline/URL demo mode (`/?demo=1`).
- **Operator Control Console (`public/control.html`, `public/control.js`, `/control`)**: Local dashboard for connecting rooms, simulating viewer commands/likes/gifts offline, toggling auto-demo bots, configuring round durations (`5`/`10`/`15` min) and TTS voices, and generating LAN QR joins (`/api/lan-qr`) via `qrcode`.
- **Neural Text-to-Speech (`msedge-tts`, `/api/tts`)**: Synthesizes and caches Vietnamese MP3 callouts (`vi-VN-HoaiMyNeural`, `vi-VN-NamMinhNeural`) for milestone catches, new leaders, and gift triggers.
- **Persistent Leaderboard (`data/leaderboard.json`)**: Tracks cumulative score, total/best weight, and catch count across each round.

## Project Structure

- `server.js` — Express HTTP server, Socket.IO gateway, TikTok LIVE ingestion, fish RNG, round timer, TTS & LAN QR endpoints
- `public/` — Overlay client (`index.html`, `game.js`, `style.css`), operator console (`control.html`, `control.js`), and sprites under `public/assets/{chars,fish,particles,scenery,ships}`
- `data/leaderboard.json` — Persisted round leaderboard state
- `start.bat` — Windows launcher that checks Node.js, installs dependencies if missing, and runs `server.js`

## Architecture

- **Backend**: Node.js (ESM) + Express + Socket.IO + `tiktok-live-connector` + `msedge-tts` + `qrcode`
- **Frontend**: Vanilla HTML5/CSS/JS Canvas engine + Web Audio API synth + `/control` operator UI

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the event pipeline, Mermaid flow diagram, and core endpoints/commands/controls reference.

## Quick Start

```bash
npm install
npm start
```

On Windows, you can also run `start.bat`.

### Environment Variables

- `PORT` — HTTP/Socket.IO port (default: `3000`)
- `EULER_API_KEY` — Optional EulerStream signing API key for `tiktok-live-connector`

### URLs & Verification

- **Overlay Scene URL**: `http://localhost:3000/` (set Browser Source to `1080x1920`; append `?demo=1` to auto-run simulated casts for previewing or capturing `docs/screenshots/preview.png`)
- **Operator Control Panel**: `http://localhost:3000/control`
- **Syntax Check**: `npm run check` (`node --check server.js`)

## License

Source-available for viewing and evaluation only. Modification, redistribution, or commercial use requires prior written permission from [Le Sy Cuong](mailto:lesycuong0167@gmail.com) — see [LICENSE](LICENSE).
