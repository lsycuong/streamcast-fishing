# StreamCast Fishing — Architecture

## Event Pipeline

1. **Ingress**: `TikTokLiveConnection` listens to live chat, likes, follows, and gift events; offline simulation routes from `/control` inject identical synthetic payloads.
2. **State & Physics Dispatch**: `server.js` normalizes chat keywords (`CAST_KEYWORDS`), tracks cumulative like counters for `FRENZY_DURATION_MS` triggers, persists top scores to `data/leaderboard.json`, and emits Socket.IO events to all connected overlays.
3. **Audio & TTS**: `msedge-tts` synthesizes announcement clips on milestone catches and streams audio triggers to the browser scene.
4. **Rendering (`public/game.js`)**: Renders at `1080x1920` portrait layout with sprite layers under `public/assets/{chars,fish,particles,scenery,ships}`.
