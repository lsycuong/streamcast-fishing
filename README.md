# StreamCast Fishing — Real-Time Livestream Interactive Game

A vertical `9:16` real-time interactive browser game engineered for **OBS Studio** and **TikTok LIVE Studio** overlays, bridging live viewer events (chat commands, likes, follows, gifts) directly into game physics, sound effects, TTS callouts, and persistent leaderboards.

## Features

- **Real-Time Stream Ingestion (`server.js`)**: Connects to live room events via `tiktok-live-connector` and broadcasts state updates over **Socket.IO**.
- **9:16 Canvas Overlay (`public/index.html`, `public/game.js`)**: Designed for `1080x1920` Browser Sources with animated avatars, fish physics, particle bursts, and frenzy mode triggers on like thresholds.
- **Operator Control Console (`public/control.html`, `/control`)**: Local dashboard for simulating viewer commands/gifts offline, adjusting frenzy thresholds, and generating QR joins without going live.
- **Neural Text-to-Speech (`msedge-tts`)**: Real-time voice callouts for top catches and gift milestones.
- **Persistent Leaderboard (`data/leaderboard.json`)**: Tracks cumulative score, catch count, and record weights across sessions.

## Architecture

- **Backend**: Node.js + Express + Socket.IO + `tiktok-live-connector` + `msedge-tts`
- **Frontend**: Vanilla HTML5/CSS/JS Canvas engine + dedicated `/control` operator UI

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for event flow and overlay sizing specs.

## Quick Start

```bash
npm install
npm start
```

- **Overlay Scene URL**: `http://localhost:3000/` (set Browser Source to `1080x1920`)
- **Operator Control Panel**: `http://localhost:3000/control`

## License

Licensed under the [MIT License](LICENSE).
