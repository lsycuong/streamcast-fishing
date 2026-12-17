# StreamCast Fishing — Architecture

## Event Pipeline

1. **Ingress (`server.js`)**: `TikTokLiveConnection` listens to live room chat, likes, follows, shares, and gifts; offline simulation controls on `/control` (`public/control.js`) emit `sim:event` and `sim:auto` payloads through the same dispatch path.
2. **State & Physics Dispatch (`server.js`)**: `isCastComment()` matches viewer chat keywords (`CAST_KEYWORDS`), `handleLikes()` accumulates likes toward `FRENZY_LIKE_THRESHOLD` (`100`) to trigger `FRENZY_DURATION_MS` (`12000` ms), `resolveGiftSkill()` maps gift diamonds to cast tiers (`gold`, `shark`, `mythic`), and `rollCatchOutcome()` generates catch outcomes across 14 species in `FISH_TABLE`. Completed catches emitted via `game:catchResult` update `data/leaderboard.json` (debounced 1s save) on a configurable round timer (`300s` / `600s` / `900s`).
3. **Audio & TTS (`server.js`, `public/game.js`)**: `msedge-tts` synthesizes MP3 clips via `GET /api/tts` (LRU-100 cache, voices `vi-VN-HoaiMyNeural` and `vi-VN-NamMinhNeural`), while `SoundEngine` in `public/game.js` generates Web Audio API cast/bite/catch effects.
4. **Rendering (`public/index.html`, `public/style.css`, `public/game.js`)**: Renders a `540x960` logical viewport over a `1080`px-wide world (`16` pier slots, `60`-cast queue) scaled by `devicePixelRatio` inside a `9:16` frame (`1080x1920` OBS Browser Source), loading sprites from `public/assets/{chars,fish,particles,scenery}` (`public/assets/ships` is also stored under assets).

## Data Flow

```mermaid
flowchart LR
  TT["TikTok LIVE Room"] -->|chat / like / follow / share / gift| SRV["server.js"]
  CTRL["/control UI"] -->|Socket.IO sim & config| SRV
  SRV -->|game:cast / game:like / game:frenzy / game:giftAlert| OV["Overlay / Canvas"]
  SRV -->|leaderboard:update / round:sync| OV
  SRV -->|leaderboard:update / log:event| CTRL
  OV -->|game:catchResult| SRV
  OV -->|GET /api/tts| TTS["msedge-tts Cache"]
  CTRL -->|GET /api/lan-qr| QR["qrcode LAN URL"]
  SRV <-->|read / debounced write| DB[("data/leaderboard.json")]
```

## Core Endpoints / Commands / Controls

### HTTP Endpoints (`server.js`)

| Route | Method | Description |
| --- | --- | --- |
| `/` | `GET` | Serves `public/index.html` overlay (`?demo=1` starts auto-cast demo mode) |
| `/control` | `GET` | Serves `public/control.html` operator console |
| `/api/tts` | `GET` | Synthesizes MP3 voice clip (`?text=...&voice=vi-VN-HoaiMyNeural\|vi-VN-NamMinhNeural`, max 220 chars) |
| `/api/lan-qr` | `GET` | Lists local IPv4 candidate URLs (`?url=...` override) and returns a QR PNG data URL |

### Viewer Chat & Stream Triggers (`server.js`)

| Trigger | Rule / Threshold | Effect |
| --- | --- | --- |
| Cast chat command | Exact: `!cau`, `cau`, `câu`, `!câu`, `1`, `tha can`, `thả cần`, `!fish`, `fish`, `câu cá`, `cau ca` (or prefix `cau`/`câu`/`!cau`/`!câu`, or substring `thả cần`/`tha can`) | Queues a `normal` tier cast (up to 5 outcomes) |
| Regular chat | Any non-cast `WebcastEvent.CHAT` message | Displays speech bubble on active angler (`game:chat`) |
| Likes | Cumulative `100` likes (`FRENZY_LIKE_THRESHOLD`) | Activates `12s` Frenzy Mode (`FRENZY_DURATION_MS`) boosting rare fish weights |
| Follow / Share | `WebcastEvent.FOLLOW`, `SHARE`, or `SOCIAL` | Dispatches `gold` tier cast (6 outcomes) |
| Gifts | Total diamonds: `>=1` (`gold` x1–2), `>=5` (`gold` x2), `>=10` (`shark` x1), `>=50` (`mythic` x2), `>=200` (`mythic` x3 + Frenzy) | Triggers gift toast, TTS shoutout, and tiered casts |

### Socket.IO Events & UI Controls

| Surface | Events / Controls | Purpose |
| --- | --- | --- |
| Overlay (`/`) | `#btnFullscreen`, first pointer-down; listens to `state:sync`, `game:*`, `leaderboard:update`, `round:*`, `tts:config`; emits `game:catchResult` | Toggles fullscreen, unlocks Web Audio, renders anglers/fish, reports completed catches |
| Operator (`/control`) | TikTok connect/disconnect (`tiktok:connect`, `tiktok:disconnect`), simulation triggers (`sim:event`, `sim:auto`), round settings (`round:config` `300`/`600`/`900`s, `round:finishNow`, `leaderboard:reset`), TTS (`tts:config`, `/api/tts` test) | Manages live room connection, offline testing, round lifecycle, and voice announcements |
