import express from 'express';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { Server } from 'socket.io';
import { TikTokLiveConnection, WebcastEvent, ControlEvent, SignConfig } from 'tiktok-live-connector';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import QRCode from 'qrcode';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const LEADERBOARD_FILE = path.join(DATA_DIR, 'leaderboard.json');

const CAST_KEYWORDS = new Set([
  '!cau', 'cau', 'câu', '!câu', '1', 'tha can', 'thả cần', '!fish', 'fish', 'câu cá', 'cau ca'
]);

const FRENZY_LIKE_THRESHOLD = 100;
const FRENZY_DURATION_MS = 12000;

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

app.use(express.static(path.join(__dirname, 'public')));

app.get('/control', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'control.html'));
});

// --- Vietnamese Neural TTS Endpoint (/api/tts) ---
const ALLOWED_VOICES = new Set(['vi-VN-HoaiMyNeural', 'vi-VN-NamMinhNeural']);
const ttsCache = new Map();
let ttsConfig = {
  enabled: true,
  voice: 'vi-VN-HoaiMyNeural'
};

async function synthesizeVietnameseTTS(text, voice = 'vi-VN-HoaiMyNeural') {
  const safeVoice = ALLOWED_VOICES.has(voice) ? voice : 'vi-VN-HoaiMyNeural';
  const cacheKey = `${safeVoice}::${text}`;
  if (ttsCache.has(cacheKey)) return ttsCache.get(cacheKey);

  const tts = new MsEdgeTTS();
  await tts.setMetadata(safeVoice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
  const { audioStream } = tts.toStream(text);
  const chunks = [];

  await Promise.race([
    (async () => {
      for await (const chunk of audioStream) {
        chunks.push(chunk);
      }
    })(),
    new Promise((_, reject) => setTimeout(() => reject(new Error('TTS timeout')), 6000))
  ]).finally(() => {
    try { tts.close(); } catch { /* ignore */ }
  });

  const buffer = Buffer.concat(chunks);
  if (buffer.length > 0) {
    ttsCache.set(cacheKey, buffer);
    if (ttsCache.size > 100) {
      const oldestKey = ttsCache.keys().next().value;
      ttsCache.delete(oldestKey);
    }
  }
  return buffer;
}

app.get('/api/tts', async (req, res) => {
  const rawText = String(req.query.text || '').trim().slice(0, 220);
  if (!rawText) {
    res.status(400).send('Missing text');
    return;
  }
  const voice = String(req.query.voice || ttsConfig.voice);
  try {
    const mp3 = await synthesizeVietnameseTTS(rawText, voice);
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(mp3);
  } catch (err) {
    console.warn('[TTS] Loi tao giong doc:', err.message);
    res.status(502).send('TTS unavailable');
  }
});

// --- LAN IP & QR Code Endpoint (/api/lan-qr) ---
function getLanUrls() {
  const nets = os.networkInterfaces();
  const candidates = [];
  for (const [ifaceName, addrs] of Object.entries(nets)) {
    if (!addrs) continue;
    const isVirtual = /virtual|vmware|vbox|vethernet|wsl|docker|loopback|hyper-v/i.test(ifaceName);
    for (const net of addrs) {
      if (net.family === 'IPv4' && !net.internal) {
        candidates.push({
          iface: ifaceName,
          ip: net.address,
          url: `http://${net.address}:${PORT}/`,
          isVirtual
        });
      }
    }
  }
  candidates.sort((a, b) => Number(a.isVirtual) - Number(b.isVirtual));
  return candidates;
}

app.get('/api/lan-qr', async (req, res) => {
  const candidates = getLanUrls();
  const requestedUrl = String(req.query.url || '').trim();
  const allowedSet = new Set(candidates.map((c) => c.url));
  const primaryUrl = allowedSet.has(requestedUrl)
    ? requestedUrl
    : (candidates[0]?.url || `http://localhost:${PORT}/`);

  try {
    const qrDataUrl = await QRCode.toDataURL(primaryUrl, {
      width: 220,
      margin: 2,
      color: { dark: '#0f172a', light: '#ffffff' }
    });
    res.json({ primaryUrl, candidates, qrDataUrl });
  } catch (err) {
    res.status(500).json({ error: err.message, primaryUrl, candidates });
  }
});

// --- Persistent Leaderboard & Fish Outcome Rolling ---
let leaderboardMap = new Map();
let saveTimer = null;
let castCounter = 0;
const processedCastIds = new Set();

const FISH_TABLE = [
  { id: 'boot', name: 'Ủng Cũ Bị Rơi', emoji: '🥾', sprite: 'assets/fish/boot.png', rarity: 'trash', minKg: 0.3, maxKg: 0.8, baseScore: 3, color: '#94a3b8', size: 36, weights: { normal: 10, gold: 0, shark: 0, mythic: 0 } },
  { id: 'anchor', name: 'Mỏ Neo Cổ', emoji: '⚓', sprite: 'assets/fish/anchor.png', rarity: 'trash', minKg: 2.0, maxKg: 5.0, baseScore: 8, color: '#cbd5e1', size: 38, weights: { normal: 7, gold: 0, shark: 0, mythic: 0 } },
  { id: 'carp', name: 'Cá Rô Biển Xanh', emoji: '🐟', sprite: 'assets/fish/fish_blue.png', rarity: 'common', minKg: 0.4, maxKg: 1.8, baseScore: 18, color: '#38bdf8', size: 42, weights: { normal: 30, gold: 10, shark: 0, mythic: 0 } },
  { id: 'clown', name: 'Cá Nhiệt Đới', emoji: '🐠', sprite: 'assets/fish/fish_tropical.png', rarity: 'common', minKg: 0.3, maxKg: 1.4, baseScore: 22, color: '#fb923c', size: 42, weights: { normal: 24, gold: 14, shark: 0, mythic: 0 } },
  { id: 'shrimp', name: 'Tôm Sú Vàng', emoji: '🦐', sprite: 'assets/fish/shrimp.png', rarity: 'common', minKg: 0.2, maxKg: 0.9, baseScore: 26, color: '#fb7185', size: 38, weights: { normal: 14, gold: 14, shark: 0, mythic: 0 } },
  { id: 'blowfish', name: 'Cá Nóc Độc', emoji: '🐡', sprite: 'assets/fish/blowfish.png', rarity: 'rare', minKg: 1.2, maxKg: 4.0, baseScore: 55, color: '#fde047', size: 46, weights: { normal: 7, gold: 22, shark: 4, mythic: 0 } },
  { id: 'crab', name: 'Cua Hoàng Đế', emoji: '🦀', sprite: 'assets/fish/crab.png', rarity: 'rare', minKg: 1.8, maxKg: 5.5, baseScore: 70, color: '#f87171', size: 48, weights: { normal: 4, gold: 18, shark: 8, mythic: 0 } },
  { id: 'lobster', name: 'Tôm Hùm Alaska', emoji: '🦞', sprite: 'assets/fish/lobster.png', rarity: 'rare', minKg: 1.5, maxKg: 4.8, baseScore: 85, color: '#ef4444', size: 48, weights: { normal: 2.5, gold: 12, shark: 10, mythic: 0 } },
  { id: 'turtle', name: 'Rùa Biển Cổ Đại', emoji: '🐢', sprite: 'assets/fish/turtle.png', rarity: 'epic', minKg: 8.0, maxKg: 26.0, baseScore: 150, color: '#4ade80', size: 54, weights: { normal: 1.0, gold: 6, shark: 20, mythic: 5 } },
  { id: 'squid', name: 'Mực Khổng Lồ', emoji: '🦑', sprite: 'assets/fish/squid.png', rarity: 'epic', minKg: 9.0, maxKg: 28.0, baseScore: 175, color: '#f472b6', size: 54, weights: { normal: 0.8, gold: 4, shark: 18, mythic: 8 } },
  { id: 'octopus', name: 'Bạch Tuộc Kraken', emoji: '🐙', sprite: 'assets/fish/octopus.png', rarity: 'epic', minKg: 12.0, maxKg: 38.0, baseScore: 210, color: '#c084fc', size: 58, weights: { normal: 0.5, gold: 3, shark: 16, mythic: 12 } },
  { id: 'shark', name: 'Cá Mập Trắng', emoji: '🦈', sprite: 'assets/fish/shark.png', rarity: 'legendary', minKg: 45.0, maxKg: 180.0, baseScore: 450, color: '#93c5fd', size: 70, weights: { normal: 0.3, gold: 1.2, shark: 20, mythic: 26 } },
  { id: 'whale', name: 'Cá Voi Phun Nước', emoji: '🐳', sprite: 'assets/fish/whale_spout.png', rarity: 'mythic', minKg: 160.0, maxKg: 520.0, baseScore: 980, color: '#38bdf8', size: 78, weights: { normal: 0.08, gold: 0.3, shark: 3.5, mythic: 28 } },
  { id: 'treasure', name: 'Vương Miện Vua Biển', emoji: '👑', sprite: 'assets/fish/crown.png', rarity: 'mythic', minKg: 12.0, maxKg: 45.0, baseScore: 1350, color: '#facc15', size: 64, weights: { normal: 0.05, gold: 0.25, shark: 1.5, mythic: 21 } }
];

function rollCatchOutcome(tier = 'normal') {
  const isFrenzy = Date.now() < frenzyState.activeUntil;
  const effectiveTier = isFrenzy && tier === 'normal' ? 'gold' : tier;

  let totalWeight = 0;
  const weighted = FISH_TABLE.map((fish) => {
    let w = fish.weights[effectiveTier] ?? fish.weights.normal;
    if (isFrenzy && (fish.rarity === 'epic' || fish.rarity === 'legendary' || fish.rarity === 'mythic')) {
      w *= 2.2;
    }
    totalWeight += w;
    return { fish, w };
  });

  let roll = Math.random() * totalWeight;
  let chosen = FISH_TABLE[2];
  for (const item of weighted) {
    roll -= item.w;
    if (roll <= 0) {
      chosen = item.fish;
      break;
    }
  }

  const weight = Number((chosen.minKg + Math.random() * (chosen.maxKg - chosen.minKg)).toFixed(2));
  const multiplier = effectiveTier === 'mythic' ? 2 : effectiveTier === 'shark' ? 1.5 : 1;
  const isCrit = chosen.rarity !== 'trash' && Math.random() < 0.16;
  const critMultiplier = isCrit ? 1.5 : 1;
  const score = Math.round((chosen.baseScore + weight * 4) * multiplier * critMultiplier);

  return {
    castId: `cast_${Date.now()}_${++castCounter}`,
    fish: chosen,
    weight,
    score,
    waitMs: 2800 + Math.floor(Math.random() * 2600),
    isFrenzy,
    isCrit,
    hasTease: Math.random() < 0.28
  };
}

function dispatchCast(payload) {
  const defaultCasts = payload.source === 'gift'
    ? 3
    : (payload.source === 'follow' || payload.source === 'share' ? 6 : 5);
  const sessionCasts = Math.max(1, Math.min(8, Number(payload.sessionCasts) || defaultCasts));
  const outcomes = Array.from({ length: sessionCasts }, () => rollCatchOutcome(payload.tier || 'normal'));
  io.emit('game:cast', {
    ...payload,
    ...outcomes[0],
    outcomes
  });
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function loadLeaderboard() {
  ensureDataDir();
  if (!fs.existsSync(LEADERBOARD_FILE)) return;
  try {
    const raw = fs.readFileSync(LEADERBOARD_FILE, 'utf8');
    const items = JSON.parse(raw);
    if (Array.isArray(items)) {
      leaderboardMap = new Map(items.map((item) => [item.userId, item]));
    }
  } catch (err) {
    console.warn('[Leaderboard] Khong doc duoc file cu, tao moi:', err.message);
  }
}

function scheduleSaveLeaderboard() {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    ensureDataDir();
    const list = Array.from(leaderboardMap.values());
    fs.writeFile(LEADERBOARD_FILE, JSON.stringify(list, null, 2), (err) => {
      if (err) console.error('[Leaderboard] Loi luu file:', err.message);
    });
  }, 1000);
}

function getTopLeaderboard(limit = 10) {
  return Array.from(leaderboardMap.values())
    .sort((a, b) => b.score - a.score || b.bestWeight - a.bestWeight)
    .slice(0, limit);
}

let currentTop1Id = '';

// --- Round Timer (Reset theo ván: mặc định 5 phút) ---
const ALLOWED_ROUND_DURATIONS = new Set([300, 600, 900]);
let roundState = {
  roundNumber: 1,
  durationSec: 300,
  endsAt: Date.now() + 300 * 1000
};

function finishCurrentRound(manual = false) {
  const winner = getTopLeaderboard(1)[0] || null;
  const finishedRound = roundState.roundNumber;

  leaderboardMap.clear();
  currentTop1Id = '';
  scheduleSaveLeaderboard();

  roundState.roundNumber += 1;
  roundState.endsAt = Date.now() + roundState.durationSec * 1000;

  io.emit('leaderboard:update', []);
  io.emit('round:ended', {
    finishedRound,
    winner,
    manual,
    nextRound: { ...roundState }
  });
  io.emit('round:sync', { ...roundState });

  if (winner) {
    io.emit('log:event', {
      type: 'system',
      text: `🏆 Hết Ván #${finishedRound}! Quán quân: ${winner.nickname} (${winner.score} điểm). Bắt đầu Ván #${roundState.roundNumber}!`
    });
  } else {
    io.emit('log:event', {
      type: 'system',
      text: `⏱ Chuyển sang Ván #${roundState.roundNumber}`
    });
  }
}

setInterval(() => {
  if (Date.now() >= roundState.endsAt) {
    finishCurrentRound(false);
  }
}, 1000);

function recordCatchResult(payload) {
  const prevTop = getTopLeaderboard(1)[0];
  const prevTopId = prevTop ? prevTop.userId : currentTop1Id;

  const userId = String(payload.userId || payload.uniqueId || payload.nickname || 'guest');
  const existing = leaderboardMap.get(userId) || {
    userId,
    uniqueId: payload.uniqueId || userId,
    nickname: payload.nickname || payload.uniqueId || 'Ngư Dân',
    avatar: payload.avatar || '',
    score: 0,
    totalWeight: 0,
    bestWeight: 0,
    bestFish: '',
    fishCount: 0
  };

  existing.nickname = payload.nickname || existing.nickname;
  if (payload.avatar) existing.avatar = payload.avatar;
  existing.score += Number(payload.score) || 0;
  existing.totalWeight = Number((existing.totalWeight + (Number(payload.weight) || 0)).toFixed(2));
  existing.fishCount += 1;

  if ((Number(payload.weight) || 0) >= existing.bestWeight) {
    existing.bestWeight = Number(payload.weight) || 0;
    existing.bestFish = payload.fishName || existing.bestFish;
  }

  leaderboardMap.set(userId, existing);
  scheduleSaveLeaderboard();

  const topList = getTopLeaderboard(10);
  io.emit('leaderboard:update', topList);

  const newTop = topList[0];
  if (newTop && newTop.userId !== prevTopId) {
    currentTop1Id = newTop.userId;
    io.emit('game:newLeader', {
      user: newTop,
      previousLeaderId: prevTopId
    });
  }
}

// --- TikTok Live Connection State ---
let tiktokConnection = null;
let connectionState = {
  status: 'idle', // idle | connecting | connected | error | disconnected
  username: '',
  roomId: '',
  viewerCount: 0,
  message: 'Chưa kết nối kênh TikTok nào'
};

let frenzyState = {
  likesProgress: 0,
  threshold: FRENZY_LIKE_THRESHOLD,
  activeUntil: 0
};

function emitStatus() {
  io.emit('tiktok:status', connectionState);
}

function emitFrenzy() {
  io.emit('game:frenzy', {
    ...frenzyState,
    isActive: Date.now() < frenzyState.activeUntil
  });
}

function extractUser(data) {
  const user = data?.user || data || {};
  const uniqueId = user.displayId || user.uniqueId || data?.uniqueId || 'viewer';
  const nickname = user.nickname || data?.nickname || uniqueId;
  const avatar =
    user.avatarThumb?.urlList?.[0] ||
    user.avatarMedium?.urlList?.[0] ||
    user.avatarLarge?.urlList?.[0] ||
    user.profilePicture?.urls?.[0] ||
    user.profilePicture?.url?.[0] ||
    data?.profilePictureUrl ||
    '';

  return {
    userId: String(user.id || user.userId || uniqueId),
    uniqueId,
    nickname,
    avatar
  };
}

function extractGiftInfo(data) {
  const giftName =
    data?.gift?.name ||
    data?.extendedGiftInfo?.name ||
    data?.giftDetails?.giftName ||
    data?.giftName ||
    'Quà Tặng';
  const diamondCount = Number(
    data?.gift?.diamondCount ??
    data?.extendedGiftInfo?.diamond_count ??
    data?.giftDetails?.diamondCount ??
    data?.gift?.diamond_count ??
    data?.diamondCount ??
    1
  );
  const repeatCount = Math.max(1, Number(data?.repeatCount) || 1);
  const giftIcon =
    data?.gift?.image?.urlList?.[0] ||
    data?.gift?.icon?.urlList?.[0] ||
    data?.giftDetails?.giftImage?.urlList?.[0] ||
    data?.gift?.image?.url_list?.[0] ||
    '';
  return {
    giftName,
    giftEmoji: '🎁',
    giftIcon,
    diamondCount,
    repeatCount,
    totalDiamonds: diamondCount * repeatCount
  };
}

function resolveGiftSkill(gift) {
  const diamonds = gift.totalDiamonds || 1;
  const name = String(gift.giftName || '').toLowerCase();

  let emoji = gift.giftEmoji || '🎁';
  if (name.includes('rose') || name.includes('hoa')) emoji = '🌹';
  else if (name.includes('ice') || name.includes('kem')) emoji = '🍦';
  else if (name.includes('donut') || name.includes('doughnut') || name.includes('bánh')) emoji = '🍩';
  else if (name.includes('tea') || name.includes('trà sữa') || name.includes('boba')) emoji = '🧋';
  else if (name.includes('mic')) emoji = '🎤';
  else if (name.includes('ring') || name.includes('nhẫn') || name.includes('diamond') || name.includes('kim cương')) emoji = '💎';
  else if (name.includes('heart') || name.includes('tim')) emoji = '🫰';
  else if (name.includes('sunglass') || name.includes('kính')) emoji = '🕶️';
  else if (name.includes('perfume') || name.includes('nước hoa')) emoji = '🌸';
  else if (name.includes('firework') || name.includes('pháo')) emoji = '🎆';
  else if (name.includes('corgi') || name.includes('chó')) emoji = '🐶';
  else if (name.includes('swan') || name.includes('thiên nga')) emoji = '🦢';
  else if (name.includes('rocket') || name.includes('tên lửa')) emoji = '🚀';
  else if (name.includes('whale') || name.includes('cá voi')) emoji = '🐳';
  else if (name.includes('lion') || name.includes('sư tử')) emoji = '🦁';
  else if (name.includes('universe') || name.includes('galaxy') || name.includes('vũ trụ')) emoji = '🌌';

  if (diamonds >= 200) {
    return {
      tier: 'mythic',
      castCount: 3,
      triggerFrenzy: true,
      emoji,
      skillLabel: 'ĐẠI TIỆC THẦN BIỂN x3'
    };
  }
  if (diamonds >= 50) {
    return {
      tier: 'mythic',
      castCount: 2,
      triggerFrenzy: false,
      emoji,
      skillLabel: 'Bão Kho Báu x2'
    };
  }
  if (diamonds >= 10) {
    return {
      tier: 'shark',
      castCount: 1,
      triggerFrenzy: false,
      emoji,
      skillLabel: 'Triệu Hồi Cá Mập'
    };
  }
  if (diamonds >= 5) {
    return {
      tier: 'gold',
      castCount: 2,
      triggerFrenzy: false,
      emoji,
      skillLabel: 'Câu Đôi Mồi Vàng x2'
    };
  }
  return {
    tier: 'gold',
    castCount: Math.min(3, Math.max(1, gift.repeatCount >= 5 ? 2 : 1)),
    triggerFrenzy: false,
    emoji,
    skillLabel: 'Mồi Vàng May Mắn'
  };
}

function processGiftEvent(user, gift, isTest = false) {
  const skill = resolveGiftSkill(gift);

  if (skill.triggerFrenzy) {
    const now = Date.now();
    if (now < frenzyState.activeUntil) {
      frenzyState.activeUntil = Math.min(now + 15000, frenzyState.activeUntil + 4000);
    } else {
      frenzyState.activeUntil = now + FRENZY_DURATION_MS;
    }
    emitFrenzy();
  }

  const prefix = isTest ? '[TEST] ' : '';
  io.emit('log:event', {
    type: 'gift',
    text: `${prefix}${user.nickname} tặng ${skill.emoji} ${gift.giftName} x${gift.repeatCount} (${gift.totalDiamonds} xu) -> ${skill.skillLabel}`
  });

  io.emit('game:giftAlert', {
    user,
    giftName: gift.giftName,
    giftEmoji: skill.emoji,
    giftIcon: gift.giftIcon || '',
    repeatCount: gift.repeatCount,
    totalDiamonds: gift.totalDiamonds,
    skillLabel: skill.skillLabel,
    tier: skill.tier,
    castCount: skill.castCount,
    triggerFrenzy: skill.triggerFrenzy
  });

  for (let i = 0; i < skill.castCount; i += 1) {
    setTimeout(() => {
      dispatchCast({
        user,
        tier: skill.tier,
        source: 'gift',
        giftName: gift.giftName,
        giftEmoji: skill.emoji,
        repeatCount: gift.repeatCount,
        totalDiamonds: gift.totalDiamonds
      });
    }, i * 240);
  }
}

function isCastComment(text) {
  if (!text) return false;
  const normalized = text.trim().toLowerCase();
  if (CAST_KEYWORDS.has(normalized)) return true;
  return (
    normalized === '1' ||
    normalized.startsWith('cau') ||
    normalized.startsWith('câu') ||
    normalized.startsWith('!cau') ||
    normalized.startsWith('!câu') ||
    normalized.includes('thả cần') ||
    normalized.includes('tha can')
  );
}

function handleLikes(user, count) {
  const add = Math.max(1, Math.min(30, Number(count) || 1));
  const now = Date.now();
  let triggered = false;

  // Chỉ tích lũy mốc tim khi chưa ở trạng thái Cơn Mưa Cá để tránh lặp vô tận
  if (now >= frenzyState.activeUntil) {
    frenzyState.likesProgress += add;
    if (frenzyState.likesProgress >= frenzyState.threshold) {
      frenzyState.likesProgress -= frenzyState.threshold;
      frenzyState.activeUntil = now + FRENZY_DURATION_MS;
      triggered = true;
    }
    emitFrenzy();
  }

  io.emit('game:like', {
    user,
    count: add,
    triggeredFrenzy: triggered,
    frenzyActiveUntil: frenzyState.activeUntil
  });
}

async function disconnectTikTok(reason = 'Đã ngắt kết nối') {
  if (tiktokConnection) {
    try {
      tiktokConnection.removeAllListeners();
      await tiktokConnection.disconnect();
    } catch {
      // Ignore cleanup errors
    }
    tiktokConnection = null;
  }
  connectionState = {
    status: 'disconnected',
    username: '',
    roomId: '',
    viewerCount: 0,
    message: reason
  };
  emitStatus();
}

async function connectTikTok(rawUsername, rawApiKey = '') {
  const username = String(rawUsername || '').trim().replace(/^@+/, '');
  const apiKey = String(rawApiKey || process.env.EULER_API_KEY || '').trim();
  SignConfig.apiKey = apiKey || undefined;
  SignConfig.cachedInstance = undefined;

  if (!username) {
    connectionState = {
      status: 'error',
      username: '',
      roomId: '',
      viewerCount: 0,
      message: 'Vui lòng nhập @username TikTok hợp lệ'
    };
    emitStatus();
    return;
  }

  await disconnectTikTok('Đang chuyển kết nối...');

  connectionState = {
    status: 'connecting',
    username,
    roomId: '',
    viewerCount: 0,
    message: `Đang kết nối tới @${username}...`
  };
  emitStatus();

  const connOptions = {
    enableExtendedGiftInfo: false,
    processInitialData: false
  };
  if (apiKey) connOptions.signApiKey = apiKey;

  const conn = new TikTokLiveConnection(username, connOptions);
  tiktokConnection = conn;

  conn.on(ControlEvent.CONNECTED, (state) => {
    if (tiktokConnection !== conn) return;
    connectionState = {
      status: 'connected',
      username,
      roomId: String(state?.roomId || ''),
      viewerCount: Number(state?.roomInfo?.user_count || 0),
      message: `Đã kết nối phòng live @${username}`
    };
    emitStatus();
    io.emit('log:event', {
      type: 'system',
      text: `Kết nối thành công tới @${username} (Room: ${connectionState.roomId})`
    });
  });

  conn.on(ControlEvent.DISCONNECTED, () => {
    if (tiktokConnection !== conn) return;
    connectionState = {
      ...connectionState,
      status: 'disconnected',
      message: `Phòng live @${username} đã ngắt kết nối`
    };
    emitStatus();
    io.emit('log:event', { type: 'system', text: `Mất kết nối tới @${username}` });
  });

  conn.on(ControlEvent.ERROR, (err) => {
    if (tiktokConnection !== conn) return;
    const msg = err?.info || err?.message || 'Lỗi kết nối TikTok';
    io.emit('log:event', { type: 'error', text: msg });
  });

  conn.on(WebcastEvent.ROOM_USER, (data) => {
    if (tiktokConnection !== conn) return;
    connectionState.viewerCount = Number(data?.total ?? data?.viewerCount ?? connectionState.viewerCount);
    emitStatus();
  });

  conn.on(WebcastEvent.CHAT, (data) => {
    if (tiktokConnection !== conn) return;
    const user = extractUser(data);
    const comment = String(data?.content ?? data?.comment ?? '');
    io.emit('log:event', { type: 'chat', text: `${user.nickname}: ${comment}` });

    if (isCastComment(comment)) {
      dispatchCast({
        user,
        tier: 'normal',
        source: 'chat',
        comment
      });
    } else {
      io.emit('game:chat', { user, comment });
    }
  });

  conn.on(WebcastEvent.LIKE, (data) => {
    if (tiktokConnection !== conn) return;
    const user = extractUser(data);
    const likeCount = Number(data?.count ?? data?.likeCount ?? 1);
    handleLikes(user, likeCount);
  });

  const handleSocialAction = (actionLabel, data) => {
    if (tiktokConnection !== conn) return;
    const user = extractUser(data);
    io.emit('log:event', { type: 'social', text: `${user.nickname} đã ${actionLabel} -> Thả mồi vàng!` });
    dispatchCast({
      user,
      tier: 'gold',
      source: actionLabel.toLowerCase(),
      comment: `${actionLabel} tặng Mồi Vàng!`
    });
  };

  conn.on(WebcastEvent.FOLLOW, (data) => handleSocialAction('Follow', data));
  conn.on(WebcastEvent.SHARE, (data) => handleSocialAction('Share', data));
  conn.on(WebcastEvent.SOCIAL, (data) => {
    const key = String(data?.common?.displayText?.key || data?.displayType || '').toLowerCase();
    if (key.includes('follow')) handleSocialAction('Follow', data);
    else if (key.includes('share')) handleSocialAction('Share', data);
  });

  conn.on(WebcastEvent.GIFT, (data) => {
    if (tiktokConnection !== conn) return;
    // Đợi kết thúc combo quà streak (type === 1) để tránh spam lặp sự kiện
    if (data?.gift?.type === 1 && !data?.repeatEnd) {
      return;
    }

    const user = extractUser(data);
    const gift = extractGiftInfo(data);
    processGiftEvent(user, gift, false);
  });

  try {
    await conn.connect();
  } catch (err) {
    if (tiktokConnection !== conn) return;
    const rawMsg = err?.message || String(err);
    const friendlyMsg = rawMsg.toLowerCase().includes('offline')
      ? `Kênh @${username} hiện chưa bật LIVE (phải đang phát live mới kết nối được).`
      : `Không kết nối được @${username}: ${rawMsg}`;

    connectionState = {
      status: 'error',
      username,
      roomId: '',
      viewerCount: 0,
      message: friendlyMsg
    };
    emitStatus();
    io.emit('log:event', { type: 'error', text: friendlyMsg });
  }
}

// --- Socket.IO Communication ---
const VIRTUAL_VIEWER_NAMES = [
  'Minh Anh', 'Tuấn Kiệt', 'Ngọc Hân', 'Hoàng Long', 'Thảo Vy',
  'Quốc Bảo', 'Khánh Linh', 'Hải Đăng', 'Anh Quân', 'Bảo Trâm',
  'Gia Huy', 'Thanh Trúc', 'Nhật Minh', 'Phương Thảo', 'Thành Đạt',
  'Yến Nhi', 'Trọng Nghĩa', 'Mai Phương', 'Đức Anh', 'Hà My',
  'Khôi Nguyên', 'Ngọc Diệp', 'Tiến Dũng', 'Kim Ngân', 'Phúc Thịnh',
  'Tuyết Mai', 'Văn Toàn', 'Mỹ Linh', 'Hồng Nhung', 'Trung Kiên',
  'Cẩm Tú', 'Hoài Nam', 'Bích Ngọc', 'Thái Sơn', 'Thu Hà',
  'Lan Phương', 'Hoàng Nam', 'Ngọc Ánh', 'Huy Hoàng', 'Quỳnh Như',
  'Đăng Khoa', 'Thanh Tâm', 'Gia Khánh', 'Thiên Ân', 'Bảo Ngọc',
  'Minh Khang', 'Tường Vy', 'Nhật Hạ'
];

let virtualNameCursor = 0;
const shuffledVirtualNames = [...VIRTUAL_VIEWER_NAMES].sort(() => Math.random() - 0.5);

function nextRealisticName() {
  const name = shuffledVirtualNames[virtualNameCursor % shuffledVirtualNames.length];
  virtualNameCursor += 1;
  return name;
}

function buildSimulatedUser(name, isBot = false) {
  const slug = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '') || 'viewer';
  return {
    userId: `${isBot ? 'bot' : 'sim'}_${slug}`,
    uniqueId: slug,
    nickname: name,
    avatar: ''
  };
}

const SIM_GIFTS = {
  gift_small: { giftName: 'Hoa Hồng', giftEmoji: '🌹', diamondCount: 1, repeatCount: 1, totalDiamonds: 1 },
  gift_rose: { giftName: 'Hoa Hồng', giftEmoji: '🌹', diamondCount: 1, repeatCount: 1, totalDiamonds: 1 },
  gift_icecream: { giftName: 'Que Kem', giftEmoji: '🍦', diamondCount: 1, repeatCount: 1, totalDiamonds: 1 },
  gift_donut: { giftName: 'Bánh Donut', giftEmoji: '🍩', diamondCount: 5, repeatCount: 1, totalDiamonds: 5 },
  gift_medium: { giftName: 'Kính Râm', giftEmoji: '🕶️', diamondCount: 10, repeatCount: 1, totalDiamonds: 10 },
  gift_sunglasses: { giftName: 'Kính Râm', giftEmoji: '🕶️', diamondCount: 10, repeatCount: 1, totalDiamonds: 10 },
  gift_fireworks: { giftName: 'Pháo Hoa', giftEmoji: '🎆', diamondCount: 30, repeatCount: 1, totalDiamonds: 30 },
  gift_corgi: { giftName: 'Corgi Dễ Thương', giftEmoji: '🐶', diamondCount: 99, repeatCount: 1, totalDiamonds: 99 },
  gift_big: { giftName: 'Cá Voi Thần', giftEmoji: '🐳', diamondCount: 250, repeatCount: 1, totalDiamonds: 250 },
  gift_whale: { giftName: 'Cá Voi Thần', giftEmoji: '🐳', diamondCount: 250, repeatCount: 1, totalDiamonds: 250 }
};

const BOT_GIFTS = [
  'gift_rose', 'gift_rose', 'gift_icecream', 'gift_donut', 'gift_sunglasses'
];

const simAutoState = {
  enabled: false,
  timer: null,
  burstTimers: []
};

function spawnVirtualAnglerCast() {
  const user = buildSimulatedUser(nextRealisticName(), true);
  dispatchCast({
    user,
    tier: 'normal',
    source: 'sim',
    isBot: true,
    comment: Math.random() < 0.5 ? 'cau' : '1'
  });
}

function stopSimAuto(clearActiveBots = true) {
  simAutoState.enabled = false;
  if (simAutoState.timer) {
    clearInterval(simAutoState.timer);
    simAutoState.timer = null;
  }
  while (simAutoState.burstTimers.length > 0) {
    clearTimeout(simAutoState.burstTimers.pop());
  }
  io.emit('sim:autoSync', { enabled: false });
  if (clearActiveBots) {
    io.emit('game:clearBots');
  }
  io.emit('log:event', { type: 'system', text: '🤖 Đã TẮT chế độ giả lập nhân vật ảo' });
}

function startSimAuto() {
  stopSimAuto(false);
  simAutoState.enabled = true;
  io.emit('sim:autoSync', { enabled: true });
  io.emit('log:event', {
    type: 'system',
    text: '🤖 Đã BẬT chế độ giả lập — Đang thả nhân vật ảo vào các chỗ trống (tối đa 16, tự nhường chỗ khi có người thật)'
  });

  // Đổ 16 nhân vật ảo giãn nhịp để lấp đầy cầu (game.js chỉ nhét vào chỗ trống, không đẩy người thật)
  for (let i = 0; i < 16; i += 1) {
    const t = setTimeout(() => {
      if (!simAutoState.enabled) return;
      spawnVirtualAnglerCast();
    }, i * 130);
    simAutoState.burstTimers.push(t);
  }

  simAutoState.timer = setInterval(() => {
    if (!simAutoState.enabled) return;
    const r = Math.random();
    if (r < 0.78) {
      spawnVirtualAnglerCast();
    } else if (r < 0.90) {
      const botUser = buildSimulatedUser(nextRealisticName(), true);
      handleLikes(botUser, 15);
    } else {
      const botUser = buildSimulatedUser(nextRealisticName(), true);
      const giftKey = BOT_GIFTS[Math.floor(Math.random() * BOT_GIFTS.length)];
      const gift = SIM_GIFTS[giftKey];
      const skill = resolveGiftSkill(gift);
      io.emit('game:giftAlert', {
        user: botUser,
        giftName: gift.giftName,
        giftEmoji: skill.emoji,
        giftIcon: '',
        repeatCount: 1,
        totalDiamonds: gift.totalDiamonds,
        skillLabel: skill.skillLabel,
        tier: skill.tier,
        castCount: 1,
        triggerFrenzy: false
      });
      dispatchCast({
        user: botUser,
        tier: skill.tier,
        source: 'gift',
        isBot: true,
        giftName: gift.giftName,
        giftEmoji: skill.emoji,
        repeatCount: 1,
        totalDiamonds: gift.totalDiamonds
      });
    }
  }, 2000);
}

io.on('connection', (socket) => {
  socket.emit('state:sync', {
    connection: connectionState,
    leaderboard: getTopLeaderboard(10),
    frenzy: {
      ...frenzyState,
      isActive: Date.now() < frenzyState.activeUntil
    },
    tts: ttsConfig,
    round: { ...roundState },
    simAuto: simAutoState.enabled
  });

  socket.on('sim:auto', (cfg) => {
    if (cfg?.enabled) startSimAuto();
    else stopSimAuto(true);
  });

  socket.on('round:config', (cfg) => {
    const sec = Number(cfg?.durationSec);
    if (!ALLOWED_ROUND_DURATIONS.has(sec)) return;
    roundState.durationSec = sec;
    roundState.endsAt = Date.now() + sec * 1000;
    io.emit('round:sync', { ...roundState });
    io.emit('log:event', {
      type: 'system',
      text: `⏱ Đã chỉnh thời lượng ván thành ${sec / 60} phút`
    });
  });

  socket.on('round:finishNow', () => {
    finishCurrentRound(true);
  });

  socket.on('tts:config', (cfg) => {
    if (!cfg || typeof cfg !== 'object') return;
    if (typeof cfg.enabled === 'boolean') ttsConfig.enabled = cfg.enabled;
    if (typeof cfg.voice === 'string' && ALLOWED_VOICES.has(cfg.voice)) ttsConfig.voice = cfg.voice;
    io.emit('tts:config', ttsConfig);
  });

  socket.on('tiktok:connect', async ({ username, apiKey }) => {
    await connectTikTok(username, apiKey);
  });

  socket.on('tiktok:disconnect', async () => {
    await disconnectTikTok('Đã ngắt kết nối theo yêu cầu');
  });

  socket.on('game:catchResult', (payload) => {
    if (!payload || !payload.fishName) return;
    if (payload.castId) {
      if (processedCastIds.has(payload.castId)) return;
      processedCastIds.add(payload.castId);
      if (processedCastIds.size > 300) {
        const oldest = processedCastIds.values().next().value;
        processedCastIds.delete(oldest);
      }
    }
    recordCatchResult(payload);
  });

  socket.on('leaderboard:reset', () => {
    leaderboardMap.clear();
    currentTop1Id = '';
    roundState.endsAt = Date.now() + roundState.durationSec * 1000;
    scheduleSaveLeaderboard();
    io.emit('leaderboard:update', []);
    io.emit('round:sync', { ...roundState });
    io.emit('log:event', { type: 'system', text: 'Đã reset bảng xếp hạng & đếm lại thời gian ván' });
  });

  socket.on('sim:event', ({ kind, username, comment, isBot }) => {
    const cleanName = String(username || '').trim() || nextRealisticName();
    const botFlag = Boolean(isBot);
    const user = buildSimulatedUser(cleanName, botFlag);

    if (SIM_GIFTS[kind]) {
      processGiftEvent(user, SIM_GIFTS[kind], true);
      return;
    }

    if (kind === 'cast') {
      io.emit('log:event', { type: 'chat', text: `[TEST] ${user.nickname}: ${comment || 'cau'}` });
      dispatchCast({ user, tier: 'normal', source: 'sim', isBot: botFlag, comment: comment || 'cau' });
    } else if (kind === 'follow') {
      io.emit('log:event', { type: 'social', text: `[TEST] ${user.nickname} Follow -> Mồi Vàng` });
      dispatchCast({ user, tier: 'gold', source: 'follow', isBot: botFlag, comment: 'Follow!' });
    } else if (kind === 'like25') {
      io.emit('log:event', { type: 'system', text: `[TEST] ${user.nickname} thả 25 tim` });
      handleLikes(user, 25);
    } else if (kind === 'like100') {
      io.emit('log:event', { type: 'system', text: `[TEST] Kích hoạt Cơn Mưa Cá (+100 tim)` });
      handleLikes(user, 100);
    }
  });
});

loadLeaderboard();

server.listen(PORT, () => {
  console.log('====================================================');
  console.log('  TIKTOK LIVE - CAU CA ONLINE DA SAN SANG!');
  console.log(`  1. Man hinh Live (OBS / TikTok Studio): http://localhost:${PORT}/`);
  console.log(`  2. Bang Dieu Khien (Streamer Control):  http://localhost:${PORT}/control`);
  console.log('====================================================');
});
