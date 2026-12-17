(() => {
  const LOGICAL_W = 540;
  const WORLD_W = 1080;
  const LOGICAL_H = 960;
  const PIER_DECK_Y = 468;
  const WATERLINE_Y = 560;
  const MAX_ACTIVE_SLOTS = 16;
  const MAX_QUEUE = 60;
  const SLOT_XS = Array.from({ length: MAX_ACTIVE_SLOTS }, (_, i) => Math.round(46 + i * 65.8));

  const LOCAL_FISH_TABLE = [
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

  const DEMO_NAMES = [
    'Minh Anh', 'Tuấn Kiệt', 'Bé Na', 'Hoàng Long', 'Linh Chi',
    'Quốc Bảo', 'Thảo Vy', 'Đức Huy', 'Ngọc Hân', 'Gia Bảo',
    'Khánh Linh', 'Trung Hiếu', 'Bảo Trâm', 'Anh Quân', 'Tú Quyên', 'Hải Đăng'
  ];

  const CHAR_IDS = [
    'chibi_1', 'chibi_2', 'chibi_3', 'chibi_4', 'chibi_5',
    'chibi_6', 'chibi_7', 'chibi_8', 'chibi_9', 'chibi_10'
  ];

  // --- DOM Refs ---
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const phoneFrame = document.getElementById('phoneFrame');
  const frenzyWrap = document.getElementById('frenzyWrap');
  const frenzyTitle = document.getElementById('frenzyTitle');
  const frenzyCounter = document.getElementById('frenzyCounter');
  const frenzyFill = document.getElementById('frenzyFill');
  const leaderboardList = document.getElementById('leaderboardList');
  const roundNumEl = document.getElementById('roundNumEl');
  const roundTimerEl = document.getElementById('roundTimerEl');
  const dockCountEl = document.getElementById('dockCount');
  const queuePill = document.getElementById('queuePill');
  const queueCountEl = document.getElementById('queueCount');
  const epicBanner = document.getElementById('epicBanner');
  const epicBadge = document.getElementById('epicBadge');
  const epicTitle = document.getElementById('epicTitle');
  const epicSub = document.getElementById('epicSub');
  const giftToast = document.getElementById('giftToast');
  const giftToastIcon = document.getElementById('giftToastIcon');
  const giftToastTitle = document.getElementById('giftToastTitle');
  const giftToastSub = document.getElementById('giftToastSub');
  const btnFullscreen = document.getElementById('btnFullscreen');

  // --- Sprite Preloader ---
  const spriteCache = new Map();
  function loadSprite(src) {
    if (!src) return null;
    if (spriteCache.has(src)) return spriteCache.get(src);
    const entry = { img: new Image(), loaded: false, failed: false };
    entry.img.onload = () => { entry.loaded = true; };
    entry.img.onerror = () => { entry.failed = true; };
    entry.img.src = src;
    spriteCache.set(src, entry);
    return entry;
  }

  const ASSETS = {
    bgDay: loadSprite('assets/scenery/bg_ocean_day.jpg'),
    bgFrenzy: loadSprite('assets/scenery/bg_ocean_frenzy.jpg'),
    clouds: [
      loadSprite('assets/scenery/cloud1.png'),
      loadSprite('assets/scenery/cloud2.png'),
      loadSprite('assets/scenery/cloud3.png')
    ],
    particles: {
      flare: loadSprite('assets/particles/flare.png'),
      light: loadSprite('assets/particles/light.png'),
      magic: loadSprite('assets/particles/magic.png'),
      star: loadSprite('assets/particles/star.png'),
      circle: loadSprite('assets/particles/circle.png'),
      twirl: loadSprite('assets/particles/twirl.png')
    },
    bubbles: [
      loadSprite('assets/fish/kenney_fish_124.png'),
      loadSprite('assets/fish/kenney_fish_125.png')
    ],
    ambientSprites: [
      { path: 'assets/fish/kenney_fish_072.png', facesRight: true, size: 32 },
      { path: 'assets/fish/kenney_fish_074.png', facesRight: true, size: 24 },
      { path: 'assets/fish/kenney_fish_076.png', facesRight: true, size: 34 },
      { path: 'assets/fish/kenney_fish_078.png', facesRight: true, size: 32 },
      { path: 'assets/fish/kenney_fish_080.png', facesRight: true, size: 28 },
      { path: 'assets/fish/kenney_fish_100.png', facesRight: true, size: 36 },
      { path: 'assets/fish/fish_tropical.png', facesRight: false, size: 34 },
      { path: 'assets/fish/fish_blue.png', facesRight: false, size: 34 },
      { path: 'assets/fish/turtle.png', facesRight: false, size: 42 },
      { path: 'assets/fish/shark.png', facesRight: false, size: 54 }
    ].map((item) => ({ ...item, sprite: loadSprite(item.path) })),
    chars: {}
  };

  for (const cid of CHAR_IDS) {
    ASSETS.chars[cid] = loadSprite(`assets/chars/${cid}.png`);
  }
  for (const f of LOCAL_FISH_TABLE) {
    loadSprite(f.sprite);
  }

  // --- Web Audio Synth ---
  class SoundEngine {
    constructor() {
      this.enabled = true;
      this.ctx = null;
    }

    ensureCtx() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    playTone(freq, duration, type = 'sine', gainVal = 0.08, slideTo = null) {
      const ac = this.ensureCtx();
      if (!ac) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + duration);
    }

    cast() {
      this.playTone(320, 0.14, 'triangle', 0.06, 620);
      setTimeout(() => this.playTone(180, 0.12, 'sine', 0.07, 90), 150);
    }

    bite() {
      this.playTone(740, 0.09, 'square', 0.05, 980);
      setTimeout(() => this.playTone(980, 0.1, 'square', 0.05, 1180), 90);
    }

    catchNormal() {
      this.playTone(523, 0.1, 'triangle', 0.08);
      setTimeout(() => this.playTone(659, 0.12, 'triangle', 0.08), 80);
      setTimeout(() => this.playTone(784, 0.18, 'triangle', 0.09), 160);
    }

    catchRare() {
      [523, 659, 784, 1046].forEach((n, idx) => {
        setTimeout(() => this.playTone(n, 0.18, 'triangle', 0.1), idx * 80);
      });
    }
  }
  const sfx = new SoundEngine();

  // --- Vietnamese AI Voice Announcer (Edge Neural TTS + Queue) ---
  class VoiceAnnouncer {
    constructor() {
      this.enabled = true;
      this.voice = 'vi-VN-HoaiMyNeural';
      this.queue = [];
      this.speaking = false;
      this.audio = null;
      this.lastNormalAt = 0;
    }

    setConfig(cfg) {
      if (!cfg) return;
      if (typeof cfg.enabled === 'boolean') {
        this.enabled = cfg.enabled;
        if (!this.enabled) this.stopAll();
      }
      if (cfg.voice) this.voice = cfg.voice;
    }

    stopAll() {
      this.queue = [];
      if (this.audio) {
        try {
          this.audio.pause();
          this.audio.src = '';
        } catch { /* ignore */ }
      }
      if (window.speechSynthesis) {
        try { window.speechSynthesis.cancel(); } catch { /* ignore */ }
      }
      this.speaking = false;
    }

    say(text, priority = 'normal') {
      if (!this.enabled || !text) return;
      const now = Date.now();
      if (priority === 'normal') {
        if (this.speaking || this.queue.length > 0) return;
        if (now - this.lastNormalAt < 7000) return;
        this.lastNormalAt = now;
      }

      if (priority === 'high') {
        // Giữ tối đa 3 câu quan trọng trong hàng đợi để không bị trễ
        if (this.queue.length >= 3) this.queue.shift();
      }

      this.queue.push({ text, priority });
      this.pump();
    }

    async pump() {
      if (this.speaking || this.queue.length === 0 || !this.enabled) return;
      const item = this.queue.shift();
      this.speaking = true;

      try {
        if (isServerOnline) {
          await this.playServerTTS(item.text);
        } else {
          await this.playWebSpeech(item.text);
        }
      } catch {
        // Chỉ fallback nếu thiết bị có giọng tiếng Việt thật (tránh đọc tiếng Anh ngọng)
        if (!isServerOnline) {
          await this.playWebSpeech(item.text).catch(() => {});
        }
      } finally {
        this.speaking = false;
        if (this.queue.length > 0) {
          setTimeout(() => this.pump(), 180);
        }
      }
    }

    playServerTTS(text) {
      return new Promise((resolve, reject) => {
        const url = `/api/tts?text=${encodeURIComponent(text)}&voice=${encodeURIComponent(this.voice)}`;
        const audio = new Audio(url);
        this.audio = audio;
        audio.volume = 0.92;
        const timeout = setTimeout(() => {
          cleanup();
          resolve();
        }, 9000);

        const cleanup = () => {
          clearTimeout(timeout);
          audio.onended = null;
          audio.onerror = null;
        };

        audio.onended = () => { cleanup(); resolve(); };
        audio.onerror = () => { cleanup(); reject(new Error('Audio error')); };
        audio.play().catch((err) => {
          cleanup();
          reject(err);
        });
      });
    }

    playWebSpeech(text) {
      return new Promise((resolve) => {
        if (!window.speechSynthesis) {
          resolve();
          return;
        }
        const voices = window.speechSynthesis.getVoices ? window.speechSynthesis.getVoices() : [];
        const viVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('vi'));
        if (!viVoice) {
          // Không có giọng tiếng Việt trên máy -> bỏ qua để tránh đọc giọng Anh
          resolve();
          return;
        }
        const utter = new SpeechSynthesisUtterance(text);
        utter.voice = viVoice;
        utter.lang = viVoice.lang;
        utter.rate = 1.05;
        utter.onend = () => resolve();
        utter.onerror = () => resolve();
        window.speechSynthesis.speak(utter);
      });
    }
  }
  const voice = new VoiceAnnouncer();

  // --- Avatar Cache ---
  const avatarCache = new Map();
  function getAvatarImage(url) {
    if (!url) return null;
    if (avatarCache.has(url)) return avatarCache.get(url);
    const entry = { img: new Image(), loaded: false, failed: false };
    entry.img.onload = () => { entry.loaded = true; };
    entry.img.onerror = () => { entry.failed = true; };
    entry.img.src = url;
    avatarCache.set(url, entry);
    return entry;
  }

  function hashString(str) {
    let hash = 0;
    const s = String(str || 'guest');
    for (let i = 0; i < s.length; i += 1) {
      hash = s.charCodeAt(i) + ((hash << 5) - hash);
    }
    return Math.abs(hash);
  }

  function stringToColor(str) {
    return `hsl(${hashString(str) % 360}, 72%, 52%)`;
  }

  function getCharacterForUser(user) {
    const idx = hashString(user?.userId || user?.nickname) % CHAR_IDS.length;
    return CHAR_IDS[idx];
  }

  // --- Game State ---
  const slots = Array.from({ length: MAX_ACTIVE_SLOTS }, (_, i) => ({
    index: i,
    x: SLOT_XS[i],
    angler: null
  }));
  const castQueue = [];
  const particles = [];
  const ripples = [];
  const bubbles = Array.from({ length: 28 }, () => ({
    x: 25 + Math.random() * (WORLD_W - 50),
    y: WATERLINE_Y + 40 + Math.random() * 280,
    speed: 22 + Math.random() * 34,
    size: 8 + Math.random() * 10,
    wobble: Math.random() * Math.PI * 2,
    type: Math.random() < 0.5 ? 0 : 1
  }));
  const clouds = Array.from({ length: 7 }, (_, i) => ({
    x: i * 170 - 40,
    y: 95 + (i % 2) * 52,
    scale: 0.42 + (i % 3) * 0.1,
    speed: 7 + (i % 3) * 3,
    spriteIdx: i % 3
  }));
  const ambientFish = Array.from({ length: 24 }, (_, i) => spawnAmbientFish(false, i < 18));
  const floatingTexts = [];
  const floatingHearts = [];

  let frenzyState = { likesProgress: 0, threshold: 100, activeUntil: 0, isActive: false };
  let frenzyBlend = 0;
  let cameraX = 0;
  let focusCameraX = null;
  let focusUntil = 0;
  let shakeTime = 0;
  let shakeIntensity = 0;
  let localLeaderboard = new Map();
  let epicTimer = null;
  let socket = null;
  let isServerOnline = false;
  let autoBotTimer = null;

  function focusCameraAt(worldX, durationMs = 3000) {
    focusCameraX = Math.max(0, Math.min(WORLD_W - LOGICAL_W, worldX - LOGICAL_W / 2));
    focusUntil = Date.now() + durationMs;
  }

  function spawnAmbientFish(forceRare = false, randomX = false) {
    const dir = Math.random() < 0.5 ? 1 : -1;
    const pool = forceRare
      ? ASSETS.ambientSprites.slice(5)
      : ASSETS.ambientSprites.slice(0, 9);
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    return {
      x: randomX ? Math.random() * WORLD_W : (dir === 1 ? -60 - Math.random() * 90 : WORLD_W + 60 + Math.random() * 90),
      y: WATERLINE_Y + 48 + Math.random() * (LOGICAL_H - WATERLINE_Y - 190),
      dir,
      speed: (24 + Math.random() * 34) * (forceRare ? 1.35 : 1),
      size: chosen.size * (0.85 + Math.random() * 0.3),
      facesRight: chosen.facesRight,
      sprite: chosen.sprite,
      wobble: Math.random() * Math.PI * 2
    };
  }

  function rollLocalOutcome(tier = 'normal') {
    const isFrenzy = Date.now() < frenzyState.activeUntil;
    const effectiveTier = isFrenzy && tier === 'normal' ? 'gold' : tier;
    let totalWeight = 0;
    const weighted = LOCAL_FISH_TABLE.map((fish) => {
      let w = fish.weights[effectiveTier] ?? fish.weights.normal;
      if (isFrenzy && (fish.rarity === 'epic' || fish.rarity === 'legendary' || fish.rarity === 'mythic')) {
        w *= 2.2;
      }
      totalWeight += w;
      return { fish, w };
    });

    let roll = Math.random() * totalWeight;
    let chosen = LOCAL_FISH_TABLE[2];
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
      castId: `local_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      fish: chosen,
      weight,
      score,
      waitMs: 2800 + Math.floor(Math.random() * 2600),
      isFrenzy,
      isCrit,
      hasTease: Math.random() < 0.28
    };
  }

  function buildOutcomesList(payload) {
    if (Array.isArray(payload.outcomes) && payload.outcomes.length > 0) {
      return payload.outcomes.map((o) => ({
        ...o,
        fish: { ...o.fish, sprite: o.fish?.sprite || 'assets/fish/fish_blue.png' }
      }));
    }
    const single = payload.fish ? payload : { ...payload, ...rollLocalOutcome(payload.tier) };
    return [{
      ...single,
      fish: { ...single.fish, sprite: single.fish?.sprite || 'assets/fish/fish_blue.png' }
    }];
  }

  function pickBotSlotToEvict() {
    const botSlots = slots.filter((s) => s.angler && s.angler.isBot);
    if (botSlots.length === 0) return null;
    const phaseRank = { waiting: 0, casting: 1, caught: 2, nibbling: 3, biting: 4, reeling: 5 };
    botSlots.sort((a, b) => {
      const pa = phaseRank[a.angler.phase] ?? 9;
      const pb = phaseRank[b.angler.phase] ?? 9;
      if (pa !== pb) return pa - pb;
      return (a.angler.spawnedAt || 0) - (b.angler.spawnedAt || 0);
    });
    return botSlots[0];
  }

  function enqueueCast(payload) {
    const isIncomingBot = Boolean(payload.isBot);
    const activeSame = slots.find((s) => s.angler && s.angler.user.userId === payload.user.userId);
    if (activeSame && (payload.tier === 'normal' || isIncomingBot)) {
      const a = activeSame.angler;
      if (!isIncomingBot) a.isBot = false;
      if (a.pendingOutcomes.length < 6) {
        const extra = buildOutcomesList(payload)[0];
        a.pendingOutcomes.push(extra);
        a.sessionTotal += 1;
      }
      a.chatBubble = { text: (payload.comment || 'Thả thêm mồi!').slice(0, 18), until: Date.now() + 2800 };
      if (a.phase === 'waiting') a.phaseTime += 0.45;
      return;
    }

    if (isIncomingBot) {
      // Nhân vật ảo chỉ vào chỗ còn trống và không chiếm hàng đợi
      if (castQueue.length > 0) return;
      const freeSlot = slots.find((s) => !s.angler);
      if (freeSlot) {
        startAnglerInSlot(freeSlot, payload);
      }
      return;
    }

    // Người dùng thật: ưu tiên chỗ trống -> hết chỗ thì đá 1 nhân vật ảo -> hết bot mới xếp hàng đợi
    if (castQueue.some((q) => q.isBot)) {
      castQueue = castQueue.filter((q) => !q.isBot);
    }
    const freeSlot = slots.find((s) => !s.angler);
    if (freeSlot) {
      startAnglerInSlot(freeSlot, payload);
      return;
    }

    const botSlot = pickBotSlotToEvict();
    if (botSlot) {
      spawnBurst(botSlot.x, PIER_DECK_Y - 26, 6, '#e2e8f0', 'drop');
      botSlot.angler = null;
      startAnglerInSlot(botSlot, payload);
      return;
    }

    if (castQueue.length < MAX_QUEUE) {
      castQueue.push(payload);
      updateQueueBadge();
    }
  }

  function updateDockBadge() {
    const activeCount = slots.filter((s) => s.angler).length;
    if (dockCountEl) {
      dockCountEl.textContent = `${activeCount} / ${MAX_ACTIVE_SLOTS}`;
    }
  }

  function updateQueueBadge() {
    updateDockBadge();
    if (castQueue.length > 0) {
      queuePill.hidden = false;
      queueCountEl.textContent = String(castQueue.length);
    } else {
      queuePill.hidden = true;
    }
  }

  function prepareNextCastOnAngler(slot, angler, outcome) {
    loadSprite(outcome.fish.sprite);
    const bobberY = WATERLINE_Y + 62 + (slot.index % 3) * 44 + Math.random() * 24;
    const approachDir = slot.x < WORLD_W / 2 ? -1 : 1;

    angler.castId = outcome.castId;
    angler.fish = outcome.fish;
    angler.weight = outcome.weight;
    angler.score = outcome.score;
    angler.isCrit = Boolean(outcome.isCrit);
    angler.hasTease = Boolean(outcome.hasTease);
    angler.teaseShown = false;
    angler.critShown = false;
    angler.phase = 'casting';
    angler.phaseTime = 0;
    angler.waitSec = Math.max(2.2, (outcome.waitMs || 3200) / 1000);
    angler.bobberX = slot.x + (Math.random() * 20 - 10);
    angler.bobberY = bobberY;
    angler.fishX = slot.x + approachDir * 90;
    angler.fishY = bobberY + 22;
    angler.approachDir = approachDir;
    angler.nibbleStep = 0;
    angler.surfaceSplashed = false;
    angler.resultReported = false;
    sfx.cast();
  }

  function startAnglerInSlot(slot, payload) {
    const outcomes = buildOutcomesList(payload);
    const first = outcomes[0];

    const angler = {
      ...payload,
      isBot: Boolean(payload.isBot),
      spawnedAt: Date.now(),
      streak: 0,
      user: payload.user,
      charId: getCharacterForUser(payload.user),
      pendingOutcomes: outcomes.slice(1),
      sessionIndex: 1,
      sessionTotal: outcomes.length,
      chatBubble: payload.comment ? { text: String(payload.comment).slice(0, 18), until: Date.now() + 2400 } : null
    };
    slot.angler = angler;
    prepareNextCastOnAngler(slot, angler, first);
    updateDockBadge();

    if (payload.tier === 'shark' || payload.tier === 'mythic') {
      focusCameraAt(slot.x, 3400);
      spawnBurst(slot.x, PIER_DECK_Y - 34, 14, '#fde047', 'star');
      ripples.push({ x: slot.x, y: WATERLINE_Y, radius: 8, maxRadius: 56, life: 0.7, maxLife: 0.7, color: '#fde047' });
    } else if (!payload.isBot && (payload.source === 'chat' || payload.source === 'sim')) {
      voice.say(`${payload.user.nickname} vừa lên cầu thả cần câu!`, 'normal');
    } else if (!payload.isBot && (payload.source === 'follow' || payload.source === 'share')) {
      voice.say(`Cảm ơn ${payload.user.nickname} đã thả mồi vàng!`, 'normal');
    }
  }

  function spawnBurst(x, y, count = 10, color = '#bae6fd', kind = 'drop') {
    for (let i = 0; i < count; i += 1) {
      particles.push({
        x,
        y,
        vx: (Math.random() - 0.5) * (kind === 'star' ? 190 : 140),
        vy: -60 - Math.random() * (kind === 'star' ? 140 : 100),
        radius: 2 + Math.random() * 3.5,
        life: 0.6 + Math.random() * 0.4,
        maxLife: 1.0,
        color,
        kind,
        rot: Math.random() * Math.PI * 2
      });
    }
  }

  function addFloatingText(x, y, text, color = '#fde047', size = 15) {
    floatingTexts.push({ x, y, text, color, size, life: 2.0, maxLife: 2.0 });
  }

  function showEpicBanner(badge, title, sub) {
    epicBadge.textContent = badge;
    epicTitle.textContent = title;
    epicSub.textContent = sub;
    epicBanner.hidden = false;
    if (epicTimer) clearTimeout(epicTimer);
    epicTimer = setTimeout(() => {
      epicBanner.hidden = true;
    }, 3600);
  }

  function reportCatch(angler) {
    if (angler.resultReported) return;
    angler.resultReported = true;

    if (angler.fish.rarity === 'legendary' || angler.fish.rarity === 'mythic') {
      sfx.catchRare();
      shakeTime = 0.45;
      shakeIntensity = 7;
      spawnBurst(angler.bobberX, WATERLINE_Y - 40, 26, '#facc15', 'star');
      showEpicBanner(
        angler.fish.rarity === 'mythic' ? '🌟 HUYỀN THOẠI ĐẠI DƯƠNG 🌟' : '🔥 CÁ KHỦNG CẮN CÂU 🔥',
        `${angler.user.nickname} kéo lên ${angler.fish.name}!`,
        `Nặng ${angler.weight} kg • +${angler.score} điểm`
      );
      voice.say(`Quá đỉnh! ${angler.user.nickname} vừa kéo lên ${angler.fish.name} nặng ${angler.weight} ki lô gam!`, 'high');
    } else if (angler.fish.rarity === 'epic' || angler.fish.rarity === 'rare') {
      sfx.catchRare();
      spawnBurst(angler.bobberX, WATERLINE_Y - 25, 14, '#7dd3fc', 'star');
      voice.say(`${angler.user.nickname} câu được ${angler.fish.name} cực xịn!`, 'normal');
    } else {
      sfx.catchNormal();
      if (angler.fish.rarity === 'trash') {
        voice.say(`Ôi trời, ${angler.user.nickname} vớt nhầm ${angler.fish.name} rồi!`, 'normal');
      } else {
        voice.say(`${angler.user.nickname} câu được ${angler.fish.name}!`, 'normal');
      }
    }

    const payload = {
      castId: angler.castId,
      userId: angler.user.userId,
      uniqueId: angler.user.uniqueId,
      nickname: angler.user.nickname,
      avatar: angler.user.avatar,
      fishName: angler.fish.name,
      weight: angler.weight,
      score: angler.score
    };

    if (isServerOnline && socket) {
      socket.emit('game:catchResult', payload);
    } else {
      updateLocalLeaderboard(payload);
    }
  }

  function updateLocalLeaderboard(payload) {
    const prev = localLeaderboard.get(payload.userId) || {
      userId: payload.userId,
      nickname: payload.nickname,
      avatar: payload.avatar,
      score: 0
    };
    prev.score += payload.score;
    localLeaderboard.set(payload.userId, prev);
    const top = Array.from(localLeaderboard.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
    renderLeaderboard(top);
  }

  function renderLeaderboard(list) {
    if (!Array.isArray(list) || list.length === 0) {
      leaderboardList.innerHTML = `<li class="lb-empty">Gõ <b>cau</b> để mở hàng bảng vàng!</li>`;
      return;
    }
    const medals = ['🥇', '🥈', '🥉'];
    leaderboardList.innerHTML = list.slice(0, 5).map((item, idx) => {
      const rank = medals[idx] || `#${idx + 1}`;
      const initials = escapeHtml((item.nickname || 'N').slice(0, 1).toUpperCase());
      const avatarHtml = item.avatar
        ? `<img class="lb-avatar" src="${escapeHtml(item.avatar)}" alt="" />`
        : `<span class="lb-avatar" style="background:${stringToColor(item.nickname || 'a')}">${initials}</span>`;
      return `
        <li class="lb-item">
          <span class="lb-left">
            <span class="lb-rank">${rank}</span>
            ${avatarHtml}
            <span class="lb-name">${escapeHtml(item.nickname)}</span>
          </span>
          <span class="lb-score">${Number(item.score).toLocaleString('vi-VN')}đ</span>
        </li>
      `;
    }).join('');
  }

  let roundState = {
    roundNumber: 1,
    durationSec: 300,
    endsAt: Date.now() + 300 * 1000
  };

  function renderRoundTimer() {
    if (!roundTimerEl || !roundNumEl) return;
    roundNumEl.textContent = `#${roundState.roundNumber || 1}`;
    const secLeft = Math.max(0, Math.ceil((roundState.endsAt - Date.now()) / 1000));
    const mm = String(Math.floor(secLeft / 60)).padStart(2, '0');
    const ss = String(secLeft % 60).padStart(2, '0');
    roundTimerEl.textContent = `${mm}:${ss}`;
    roundTimerEl.classList.toggle('urgent', secLeft <= 15);

    if (!isServerOnline && secLeft <= 0) {
      const top = Array.from(localLeaderboard.values()).sort((a, b) => b.score - a.score)[0];
      const finished = roundState.roundNumber;
      localLeaderboard.clear();
      renderLeaderboard([]);
      roundState.roundNumber += 1;
      roundState.endsAt = Date.now() + roundState.durationSec * 1000;
      if (top) {
        showEpicBanner(`🏆 QUÁN QUÂN VÁN #${finished} 🏆`, top.nickname, `${top.score.toLocaleString('vi-VN')} điểm • Bắt đầu Ván #${roundState.roundNumber}!`);
      }
    }
  }

  function renderFrenzyBar() {
    renderRoundTimer();
    const now = Date.now();
    const active = now < frenzyState.activeUntil;
    frenzyState.isActive = active;

    if (active) {
      const secLeft = Math.max(1, Math.ceil((frenzyState.activeUntil - now) / 1000));
      frenzyWrap.classList.add('active');
      frenzyTitle.textContent = '⚡ CƠN MƯA CÁ HIẾM ĐANG DIỄN RA!';
      frenzyCounter.textContent = `${secLeft}s`;
      frenzyFill.style.width = `${Math.min(100, (secLeft / 12) * 100)}%`;
    } else {
      frenzyWrap.classList.remove('active');
      frenzyTitle.textContent = '❤️ Thả tim gọi Cơn Mưa Cá';
      const progress = Math.min(frenzyState.threshold, frenzyState.likesProgress || 0);
      frenzyCounter.textContent = `${progress} / ${frenzyState.threshold}`;
      frenzyFill.style.width = `${(progress / frenzyState.threshold) * 100}%`;
    }
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function syncCanvasResolution() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = LOGICAL_W * dpr;
    canvas.height = LOGICAL_H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  syncCanvasResolution();
  window.addEventListener('resize', syncCanvasResolution);

  // --- Update Loop ---
  let lastTs = performance.now();
  function update(dt, nowSec) {
    renderFrenzyBar();

    // Smooth sky/frenzy transition
    const targetBlend = frenzyState.isActive ? 1 : 0;
    frenzyBlend += (targetBlend - frenzyBlend) * Math.min(1, dt * 2.5);

    if (shakeTime > 0) shakeTime = Math.max(0, shakeTime - dt);

    for (const c of clouds) {
      c.x += c.speed * dt;
      if (c.x > WORLD_W + 130) c.x = -130;
    }

    for (const b of bubbles) {
      b.y -= b.speed * dt;
      b.x += Math.sin(nowSec * 3 + b.wobble) * 10 * dt;
      if (b.y < WATERLINE_Y + 8) {
        b.y = LOGICAL_H - 95 - Math.random() * 45;
        b.x = 25 + Math.random() * (WORLD_W - 50);
      }
    }

    for (let i = 0; i < ambientFish.length; i += 1) {
      const f = ambientFish[i];
      f.x += f.dir * f.speed * dt;
      f.wobble += dt * 4;
      if ((f.dir === 1 && f.x > WORLD_W + 90) || (f.dir === -1 && f.x < -90)) {
        ambientFish[i] = spawnAmbientFish(frenzyState.isActive);
      }
    }

    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += (p.kind === 'star' ? 180 : 310) * dt;
      p.rot += dt * 4;
      if (p.life <= 0) particles.splice(i, 1);
    }

    for (let i = ripples.length - 1; i >= 0; i -= 1) {
      const r = ripples[i];
      r.life -= dt;
      const t = 1 - r.life / r.maxLife;
      r.radius = 6 + (r.maxRadius - 6) * t;
      if (r.life <= 0) ripples.splice(i, 1);
    }

    for (let i = floatingTexts.length - 1; i >= 0; i -= 1) {
      const t = floatingTexts[i];
      t.life -= dt;
      t.y -= 28 * dt;
      if (t.life <= 0) floatingTexts.splice(i, 1);
    }

    for (let i = floatingHearts.length - 1; i >= 0; i -= 1) {
      const h = floatingHearts[i];
      h.life -= dt;
      h.y -= 55 * dt;
      h.x += Math.sin(nowSec * 5 + h.seed) * 18 * dt;
      if (h.life <= 0) floatingHearts.splice(i, 1);
    }

    // Angler slots
    for (const slot of slots) {
      const a = slot.angler;
      if (!a) continue;
      a.phaseTime += dt;

      if (a.phase === 'casting') {
        if (a.phaseTime >= 0.45) {
          a.phase = 'waiting';
          a.phaseTime = 0;
          spawnBurst(a.bobberX, WATERLINE_Y, 8, '#e0f2fe', 'drop');
          ripples.push({ x: a.bobberX, y: WATERLINE_Y, radius: 6, maxRadius: 34, life: 0.6, maxLife: 0.6, color: '#bae6fd' });
        }
      } else if (a.phase === 'waiting') {
        const approachProgress = Math.max(0, (a.phaseTime - (a.waitSec - 1.2)) / 1.2);
        const startX = slot.x + a.approachDir * 95;
        a.fishX = startX + (a.bobberX + a.approachDir * 14 - startX) * Math.min(1, approachProgress);
        a.fishY = a.bobberY + 18 - Math.sin(approachProgress * Math.PI) * 8;

        if (a.phaseTime >= a.waitSec) {
          a.phase = 'nibbling';
          a.phaseTime = 0;
          a.nibbleStep = 0;
        }
      } else if (a.phase === 'nibbling') {
        const nibbleDur = a.hasTease ? 2.05 : 1.65;
        // Cá rỉa mồi nhiều nhịp trước khi đớp mạnh (hoặc nhấp nhá suýt sẩy)
        const pulse = Math.sin(a.phaseTime * Math.PI * 5);
        a.fishX = a.bobberX + a.approachDir * (8 + Math.max(0, -pulse) * 14);
        a.fishY = a.bobberY + 10 + pulse * 4.5;

        const step = Math.floor(a.phaseTime / 0.40);
        if (step > a.nibbleStep) {
          a.nibbleStep = step;
          ripples.push({ x: a.bobberX, y: WATERLINE_Y, radius: 4, maxRadius: 30, life: 0.55, maxLife: 0.55, color: '#e0f2fe' });
          sfx.playTone(540 + step * 60, 0.05, 'sine', 0.03);
        }

        if (a.hasTease && !a.teaseShown && a.phaseTime >= 0.78) {
          a.teaseShown = true;
          addFloatingText(slot.x, WATERLINE_Y - 22, '💨 Suýt sẩy!', '#bae6fd', 12);
          ripples.push({ x: a.bobberX, y: WATERLINE_Y, radius: 6, maxRadius: 40, life: 0.5, maxLife: 0.5, color: '#7dd3fc' });
        }

        if (a.phaseTime >= nibbleDur) {
          a.phase = 'biting';
          a.phaseTime = 0;
          a.fishX = a.bobberX;
          a.fishY = a.bobberY + 10;
          sfx.bite();
          spawnBurst(a.bobberX, WATERLINE_Y, 16, '#fde047', 'drop');
          ripples.push({ x: a.bobberX, y: WATERLINE_Y, radius: 8, maxRadius: 56, life: 0.7, maxLife: 0.7, color: '#fde047' });
        }
      } else if (a.phase === 'biting') {
        if (a.phaseTime >= 0.78) {
          a.phase = 'reeling';
          a.phaseTime = 0;
        }
      } else if (a.phase === 'reeling') {
        const isBig = a.fish.rarity === 'legendary' || a.fish.rarity === 'mythic';
        const isMed = a.fish.rarity === 'rare' || a.fish.rarity === 'epic';
        const reelDur = isBig ? 2.25 : isMed ? 1.65 : 1.25;
        const rawProgress = Math.min(1, a.phaseTime / reelDur);
        // Cá hiếm/lớn vùng vẫy giật ngược ở giữa đoạn kéo
        const surge = (isBig || isMed) ? Math.sin(rawProgress * Math.PI * 2) * (isBig ? 0.09 : 0.05) : 0;
        const progress = Math.max(0.02, Math.min(1, rawProgress - Math.max(0, surge)));
        const targetY = PIER_DECK_Y - 56;
        const struggleAmp = (isBig ? 18 : isMed ? 12 : 6) * (1 - rawProgress * 0.55);
        const struggleX = Math.sin(a.phaseTime * 22) * struggleAmp;

        a.fishY = a.bobberY + (targetY - a.bobberY) * progress;
        a.fishX = a.bobberX + (slot.x - a.bobberX) * progress + struggleX;

        if (a.isCrit && !a.critShown && rawProgress >= 0.35) {
          a.critShown = true;
          spawnBurst(a.fishX, a.fishY, 14, '#facc15', 'star');
          addFloatingText(slot.x, PIER_DECK_Y - 125, '⚡ BẠO KÍCH x1.5!', '#facc15', 13);
        }

        if (!a.surfaceSplashed && a.fishY <= WATERLINE_Y + 6) {
          a.surfaceSplashed = true;
          spawnBurst(a.fishX, WATERLINE_Y, isBig ? 26 : 14, '#e0f2fe', 'drop');
          ripples.push({ x: a.fishX, y: WATERLINE_Y, radius: 10, maxRadius: isBig ? 72 : 46, life: 0.7, maxLife: 0.7, color: '#ffffff' });
        }

        if (rawProgress >= 1) {
          a.phase = 'caught';
          a.phaseTime = 0;

          if (a.fish.rarity === 'trash') {
            a.streak = 0;
            a.chatBubble = { text: '🥾 Ôi giời ơi!', until: Date.now() + 1800 };
          } else {
            a.streak = (a.streak || 0) + 1;
            if (a.streak >= 2) {
              const bonusPct = Math.min(0.5, (a.streak - 1) * 0.1);
              a.score = Math.round(a.score * (1 + bonusPct));
              addFloatingText(slot.x, PIER_DECK_Y - 166, `🔥 COMBO x${a.streak}!`, '#fb923c', 13);
            }
          }

          spawnBurst(slot.x, targetY, a.isCrit ? 18 : 12, '#fde047', 'star');
          addFloatingText(slot.x, PIER_DECK_Y - 145, `+${a.score}đ`, a.isCrit ? '#facc15' : '#fde047', 17);
          reportCatch(a);
        }
      } else if (a.phase === 'caught') {
        if (a.phaseTime >= 2.2) {
          if (a.pendingOutcomes && a.pendingOutcomes.length > 0) {
            const nextOutcome = a.pendingOutcomes.shift();
            a.sessionIndex += 1;
            prepareNextCastOnAngler(slot, a, nextOutcome);
          } else {
            slot.angler = null;
            if (castQueue.length > 0) {
              const next = castQueue.shift();
              updateQueueBadge();
              startAnglerInSlot(slot, next);
            } else {
              updateDockBadge();
            }
          }
        }
      }
    }

    // Smart Horizontal Camera (follows big events or gently pans across busy pier)
    let targetCamX = 0;
    if (Date.now() < focusUntil && focusCameraX !== null) {
      targetCamX = focusCameraX;
    } else {
      let maxActiveX = 0;
      for (const s of slots) {
        if (s.angler && s.x > maxActiveX) maxActiveX = s.x;
      }
      if (maxActiveX > LOGICAL_W - 25) {
        const panSpan = Math.min(WORLD_W - LOGICAL_W, maxActiveX - LOGICAL_W + 65);
        targetCamX = panSpan * (0.5 - 0.5 * Math.cos(nowSec * 0.36));
      }
    }
    cameraX += (targetCamX - cameraX) * Math.min(1, dt * 2.4);
  }

  // --- Draw Loop ---
  function draw(nowSec) {
    ctx.save();
    if (shakeTime > 0) {
      const mag = shakeIntensity * (shakeTime / 0.45);
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    // Camera horizontal pan across panoramic 1080px pier
    ctx.translate(-cameraX, 0);

    // 1. High-Res 2D Seamless Panoramic Background (day + sunset crossfade)
    drawPanoramicBackground(ASSETS.bgDay, 1);
    if (frenzyBlend > 0.01) {
      drawPanoramicBackground(ASSETS.bgFrenzy, frenzyBlend);
    }

    // 2. Sweeping Lighthouse Beams on both bay islands (x = 148 & mirrored x = 932)
    for (const lx of [148, WORLD_W - 148]) {
      if (lx < cameraX - 280 || lx > cameraX + LOGICAL_W + 280) continue;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const dirSign = lx < WORLD_W / 2 ? 1 : -1;
      const beamAngle = Math.sin(nowSec * 0.75) * 0.45 + (dirSign === 1 ? 0.15 : Math.PI - 0.15);
      ctx.translate(lx, 305);
      ctx.rotate(beamAngle);
      const beamGrad = ctx.createLinearGradient(0, 0, 260, 0);
      beamGrad.addColorStop(0, frenzyState.isActive ? 'rgba(253, 224, 71, 0.35)' : 'rgba(254, 249, 195, 0.18)');
      beamGrad.addColorStop(1, 'rgba(254, 249, 195, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.lineTo(260, -34);
      ctx.lineTo(260, 34);
      ctx.lineTo(0, 4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 3. Drifting Kenney Clouds
    for (const c of clouds) {
      if (c.x < cameraX - 150 || c.x > cameraX + LOGICAL_W + 150) continue;
      const sprite = ASSETS.clouds[c.spriteIdx];
      if (sprite && sprite.loaded) {
        ctx.save();
        ctx.globalAlpha = frenzyState.isActive ? 0.4 : 0.72;
        const w = sprite.img.width * c.scale;
        const h = sprite.img.height * c.scale;
        ctx.drawImage(sprite.img, c.x - w / 2, c.y - h / 2, w, h);
        ctx.restore();
      }
    }

    // 4. Underwater Bubbles
    for (const b of bubbles) {
      if (b.x < cameraX - 30 || b.x > cameraX + LOGICAL_W + 30) continue;
      const sp = ASSETS.bubbles[b.type];
      if (sp && sp.loaded) {
        ctx.save();
        ctx.globalAlpha = 0.72;
        ctx.drawImage(sp.img, b.x - b.size / 2, b.y - b.size / 2, b.size, b.size);
        ctx.restore();
      }
    }

    // 5. Ambient Underwater PNG Fish
    for (const f of ambientFish) {
      if (f.x < cameraX - 90 || f.x > cameraX + LOGICAL_W + 90) continue;
      drawOrientedSprite(
        f.sprite,
        f.x,
        f.y + Math.sin(f.wobble) * 5,
        f.size,
        f.dir === 1 ? !f.facesRight : f.facesRight,
        Math.sin(f.wobble * 0.6) * 0.08,
        0.92
      );
    }

    // 6. Subtle Animated Water Shimmer at Waterline
    ctx.save();
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const startWaveX = Math.max(0, Math.floor(cameraX / 16) * 16);
    const endWaveX = Math.min(WORLD_W, cameraX + LOGICAL_W + 16);
    for (let x = startWaveX; x <= endWaveX; x += 16) {
      const y = WATERLINE_Y + Math.sin(x * 0.04 + nowSec * 3.2) * 2.5;
      if (x === startWaveX) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    // 7. Water Ripples
    for (const r of ripples) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, r.life / r.maxLife) * 0.85;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.radius, r.radius * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 8. Active 2D Cartoon Anglers on the Wooden Pier
    for (const slot of slots) {
      const a = slot.angler;
      if (!a) {
        // Subtle marker dot on pier deck
        ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.beginPath();
        ctx.ellipse(slot.x, PIER_DECK_Y, 10, 3.5, 0, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }
      drawAnglerSlot(slot, a, nowSec);
    }

    // 9. Particles (Water Drops & Additive Stars)
    for (const p of particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      if (p.kind === 'star' && ASSETS.particles.star?.loaded) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        const sz = p.radius * 5;
        ctx.drawImage(ASSETS.particles.star.img, -sz / 2, -sz / 2, sz, sz);
        ctx.restore();
      } else {
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 10. Floating Hearts (from TikTok Likes)
    for (const h of floatingHearts) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, h.life);
      ctx.font = '22px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('❤️', h.x, h.y);
      ctx.restore();
    }

    // 11. Floating Reward Texts
    for (const t of floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, t.life);
      ctx.font = `900 ${t.size}px 'Segoe UI', sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
      ctx.restore();
    }

    ctx.restore();
  }

  function drawPanoramicBackground(spriteEntry, alpha = 1) {
    if (!spriteEntry || !spriteEntry.loaded) {
      ctx.fillStyle = '#071324';
      ctx.fillRect(0, 0, WORLD_W, LOGICAL_H);
      return;
    }
    ctx.save();
    ctx.globalAlpha = alpha;
    const iw = spriteEntry.img.width;
    const ih = spriteEntry.img.height;
    const scale = Math.max(LOGICAL_W / iw, LOGICAL_H / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dy = (LOGICAL_H - dh) / 2;

    // Tile 1 (0..540)
    if (cameraX < LOGICAL_W) {
      ctx.drawImage(spriteEntry.img, (LOGICAL_W - dw) / 2, dy, dw, dh);
    }
    // Tile 2 (540..1080, horizontally mirrored for seamless continuous wooden pier)
    if (cameraX + LOGICAL_W > LOGICAL_W) {
      ctx.save();
      ctx.translate(WORLD_W, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(spriteEntry.img, (LOGICAL_W - dw) / 2, dy, dw, dh);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawOrientedSprite(spriteEntry, x, y, size, flipX = false, rot = 0, alpha = 1) {
    if (!spriteEntry || !spriteEntry.loaded) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    if (flipX) ctx.scale(-1, 1);
    const ratio = spriteEntry.img.width / Math.max(1, spriteEntry.img.height);
    const w = ratio >= 1 ? size : size * ratio;
    const h = ratio >= 1 ? size / ratio : size;
    ctx.drawImage(spriteEntry.img, -w / 2, -h / 2, w, h);
    ctx.restore();
  }

  function drawAnglerSlot(slot, a, nowSec) {
    const ax = slot.x;
    const feetY = PIER_DECK_Y;
    const isSpecial = a.tier === 'gold' || a.tier === 'shark' || a.tier === 'mythic';

    // Choose smooth chibi animation transforms
    let jumpOffset = 0;
    let tilt = 0;
    let scaleX = 1;
    let scaleY = 1;
    if (a.phase === 'casting') {
      const p = Math.min(1, a.phaseTime / 0.45);
      tilt = Math.sin(p * Math.PI) * 0.16;
      scaleY = 1.04;
    } else if (a.phase === 'waiting') {
      const breath = Math.sin(nowSec * 3.2 + slot.index);
      scaleY = 1 + breath * 0.025;
      scaleX = 1 - breath * 0.015;
    } else if (a.phase === 'nibbling') {
      tilt = Math.sin(nowSec * 12) * 0.04;
    } else if (a.phase === 'biting') {
      tilt = Math.sin(nowSec * 28) * 0.09;
      jumpOffset = Math.sin(nowSec * 28) * 2;
    } else if (a.phase === 'reeling') {
      tilt = -0.14 + Math.sin(nowSec * 22) * 0.06;
      jumpOffset = -3;
    } else if (a.phase === 'caught') {
      jumpOffset = -Math.abs(Math.sin(nowSec * 8)) * 10;
      tilt = Math.sin(nowSec * 10) * 0.06;
      scaleY = 1.04;
    }

    // Special golden aura behind character
    if (isSpecial && ASSETS.particles.magic?.loaded) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = a.tier === 'mythic' ? 0.78 : 0.55;
      ctx.translate(ax, feetY - 42);
      ctx.rotate(nowSec * 1.8);
      const auraSz = a.tier === 'mythic' ? 96 : 78;
      ctx.drawImage(ASSETS.particles.magic.img, -auraSz / 2, -auraSz / 2, auraSz, auraSz);
      ctx.restore();
    }

    // Ground shadow on wooden pier
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(ax, feetY + 1, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Draw Cute Chibi Anime Character Sprite (bottom-aligned to feetY)
    const charSprite = ASSETS.chars[a.charId];
    const charH = 74;
    if (charSprite && charSprite.loaded) {
      const charW = (charSprite.img.width / Math.max(1, charSprite.img.height)) * charH;
      ctx.save();
      ctx.translate(ax, feetY + jumpOffset);
      ctx.rotate(tilt);
      ctx.scale(scaleX, scaleY);
      ctx.drawImage(charSprite.img, -charW / 2, -charH, charW, charH);
      ctx.restore();
    }

    // TikTok Avatar + Name badge floating cleanly above chibi head
    const badgeY = feetY - charH - 16 + jumpOffset;
    const avRadius = 12;
    ctx.save();
    ctx.beginPath();
    ctx.arc(ax, badgeY, avRadius, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    const av = getAvatarImage(a.user.avatar);
    if (av && av.loaded && !av.failed) {
      ctx.drawImage(av.img, ax - avRadius, badgeY - avRadius, avRadius * 2, avRadius * 2);
    } else {
      ctx.fillStyle = stringToColor(a.user.nickname);
      ctx.fillRect(ax - avRadius, badgeY - avRadius, avRadius * 2, avRadius * 2);
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText((a.user.nickname || 'N').slice(0, 1).toUpperCase(), ax, badgeY + 1);
    }
    ctx.restore();

    ctx.lineWidth = isSpecial ? 2.5 : 1.8;
    ctx.strokeStyle = a.tier === 'mythic' ? '#facc15' : a.tier === 'gold' ? '#fde047' : '#ffffff';
    ctx.beginPath();
    ctx.arc(ax, badgeY, avRadius, 0, Math.PI * 2);
    ctx.stroke();

    const baseName = a.user.nickname.length > 8 ? `${a.user.nickname.slice(0, 7)}…` : a.user.nickname;
    const shortName = a.sessionTotal > 1 ? `${baseName} (${a.sessionIndex}/${a.sessionTotal})` : baseName;
    ctx.font = '700 9.5px sans-serif';
    const textW = Math.min(82, ctx.measureText(shortName).width + 8);
    const nameCenterX = Math.max(textW / 2 + 4, Math.min(WORLD_W - textW / 2 - 4, ax));
    ctx.fillStyle = 'rgba(10, 18, 34, 0.85)';
    roundRect(ctx, nameCenterX - textW / 2, badgeY - 27, textW, 13, 6);
    ctx.fill();
    ctx.fillStyle = isSpecial ? '#fde047' : '#f8fafc';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(shortName, nameCenterX, badgeY - 20.5);

    if ((a.streak || 0) >= 2 && a.phase !== 'caught') {
      ctx.font = '800 8.5px sans-serif';
      const streakTxt = `🔥x${a.streak}`;
      const sw = ctx.measureText(streakTxt).width + 8;
      ctx.fillStyle = 'rgba(234, 88, 12, 0.92)';
      roundRect(ctx, nameCenterX - sw / 2, badgeY - 40, sw, 11, 5);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.fillText(streakTxt, nameCenterX, badgeY - 34.5);
    }

    // Speech bubble when viewer chats
    if (a.chatBubble && Date.now() < a.chatBubble.until && a.phase !== 'caught') {
      ctx.font = '700 9.5px sans-serif';
      const bText = a.chatBubble.text;
      const bw = Math.min(110, ctx.measureText(bText).width + 12);
      const bx = Math.max(bw / 2 + 4, Math.min(WORLD_W - bw / 2 - 4, ax));
      const by = (a.streak || 0) >= 2 ? badgeY - 58 : badgeY - 46;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      roundRect(ctx, bx - bw / 2, by, bw, 15, 7);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillText(bText, bx, by + 7.5);
    }

    // Curved Fishing Rod with tension bend
    const handX = ax + 11;
    const handY = feetY - 23 + jumpOffset;
    const bend = a.phase === 'reeling' ? 18 : a.phase === 'biting' ? 14 : a.phase === 'nibbling' ? 7 : 4;
    const rodTipX = ax + 25 + (a.phase === 'reeling' ? Math.sin(nowSec * 28) * 4 : 0);
    const rodTipY = feetY - 58 + bend + jumpOffset;

    ctx.strokeStyle = isSpecial ? '#facc15' : '#fef3c7';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(handX, handY);
    ctx.quadraticCurveTo(handX + 12, handY - 36, rodTipX, rodTipY);
    ctx.stroke();

    // Calculate current hook / bobber coordinates
    let hx = a.bobberX;
    let hy = a.bobberY;
    if (a.phase === 'casting') {
      const t = Math.min(1, a.phaseTime / 0.45);
      hx = rodTipX + (a.bobberX - rodTipX) * t;
      hy = rodTipY + (a.bobberY - rodTipY) * t - Math.sin(t * Math.PI) * 55;
    } else if (a.phase === 'waiting') {
      hy += Math.sin(nowSec * 4 + slot.index) * 3;
    } else if (a.phase === 'nibbling') {
      hx += Math.sin(nowSec * 18) * 2.5;
      hy += Math.sin(a.phaseTime * Math.PI * 5) * 5;
    } else if (a.phase === 'biting') {
      hx += Math.sin(nowSec * 40) * 5;
      hy += 8 + Math.cos(nowSec * 40) * 4;
    } else if (a.phase === 'reeling' || a.phase === 'caught') {
      hx = a.phase === 'reeling' ? a.fishX : ax;
      hy = a.phase === 'reeling' ? a.fishY : feetY - 122;
    }

    // Fishing Line (hidden once caught & displayed in celebration halo)
    if (a.phase !== 'caught') {
      ctx.strokeStyle = a.phase === 'reeling' ? 'rgba(253, 224, 71, 0.92)' : 'rgba(255, 255, 255, 0.78)';
      ctx.lineWidth = a.phase === 'reeling' ? 1.8 : 1.4;
      ctx.beginPath();
      ctx.moveTo(rodTipX, rodTipY);
      ctx.lineTo(hx, hy);
      ctx.stroke();

      // Surface bobber float at waterline
      if (hy > WATERLINE_Y) {
        const surfaceX = rodTipX + ((hx - rodTipX) * (WATERLINE_Y - rodTipY)) / Math.max(1, hy - rodTipY);
        const nibbleDip = a.phase === 'nibbling' ? Math.max(0, Math.sin(a.phaseTime * Math.PI * 5)) * 4 : 0;
        const bobFloatY = WATERLINE_Y + Math.sin(nowSec * 5 + slot.index) * 2.5 + nibbleDip + (a.phase === 'biting' ? 5 : 0);
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(surfaceX, bobFloatY, 5, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(surfaceX, bobFloatY, 5, 0, Math.PI);
        ctx.fill();
      }
      // Glowing underwater baited hook & lure bubbles while waiting/nibbling
      if ((a.phase === 'waiting' || a.phase === 'nibbling') && hy > WATERLINE_Y) {
        const lurePulse = 0.55 + 0.35 * Math.sin(nowSec * 6 + slot.index);
        ctx.fillStyle = isSpecial ? `rgba(250, 204, 21, ${lurePulse})` : `rgba(125, 211, 252, ${lurePulse * 0.8})`;
        ctx.beginPath();
        ctx.arc(hx, hy, isSpecial ? 4.5 : 3.2, 0, Math.PI * 2);
        ctx.fill();
        // Tiny rising lure bubble
        const bOff = ((nowSec * 24 + slot.index * 7) % 24);
        ctx.fillStyle = 'rgba(224, 242, 254, 0.55)';
        ctx.beginPath();
        ctx.arc(hx + Math.sin(nowSec * 4 + slot.index) * 3, hy - 6 - bOff, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Target Fish PNG approaching, nibbling, biting, or reeling
    const fishSprite = loadSprite(a.fish.sprite);
    if (a.phase === 'waiting' && a.phaseTime >= a.waitSec - 1.5) {
      drawOrientedSprite(
        fishSprite,
        a.fishX,
        a.fishY,
        a.fish.size * 0.9,
        a.approachDir === -1,
        Math.sin(nowSec * 8) * 0.08,
        0.92
      );
    } else if (a.phase === 'nibbling') {
      drawOrientedSprite(fishSprite, a.fishX, a.fishY, a.fish.size * 0.92, a.approachDir === -1, Math.sin(nowSec * 15) * 0.12, 0.96);
      ctx.font = '700 9.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#bae6fd';
      ctx.fillText('rỉa mồi...', hx, WATERLINE_Y - 12);
    } else if (a.phase === 'biting') {
      drawOrientedSprite(fishSprite, hx, hy + 10, a.fish.size * 0.95, a.approachDir === -1, Math.sin(nowSec * 22) * 0.15, 1);
      ctx.font = '900 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#facc15';
      ctx.fillText('❗CẮN CÂU!', hx, WATERLINE_Y - 14);
    } else if (a.phase === 'reeling') {
      drawOrientedSprite(fishSprite, hx, hy, a.fish.size, false, Math.sin(nowSec * 18) * 0.22, 1);

      // Thanh lực căng dây (Tension Bar)
      const isBig = a.fish.rarity === 'legendary' || a.fish.rarity === 'mythic';
      const tension = Math.min(0.98, (isBig ? 0.55 : 0.35) + 0.4 * Math.abs(Math.sin(nowSec * 9 + slot.index)));
      const barW = 38;
      const barX = ax - barW / 2;
      const barY = WATERLINE_Y - 18;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      roundRect(ctx, barX, barY, barW, 6, 3);
      ctx.fill();
      ctx.fillStyle = tension > 0.78 ? '#ef4444' : tension > 0.55 ? '#facc15' : '#22c55e';
      roundRect(ctx, barX + 1, barY + 1, (barW - 2) * tension, 4, 2);
      ctx.fill();

      if (tension > 0.78) {
        ctx.font = '800 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fca5a5';
        ctx.fillText('⚡ CĂNG DÂY!', ax, barY - 6);
      }
    } else if (a.phase === 'caught') {
      const popScale = Math.min(1, a.phaseTime / 0.22);
      const dispY = feetY - 138;

      // Additive Flare Burst Behind Caught Fish
      if (ASSETS.particles.flare?.loaded) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.85;
        ctx.translate(ax, dispY);
        ctx.rotate(nowSec * 1.4);
        const glowSz = (a.fish.rarity === 'mythic' || a.fish.rarity === 'legendary') ? 115 : 85;
        ctx.drawImage(ASSETS.particles.flare.img, -glowSz / 2, -glowSz / 2, glowSz, glowSz);
        ctx.restore();
      }

      drawOrientedSprite(fishSprite, ax, dispY, a.fish.size * 1.12 * popScale, false, Math.sin(nowSec * 4) * 0.06, 1);

      ctx.font = '800 10.5px sans-serif';
      ctx.textAlign = 'center';
      const label = `${a.fish.name} • ${a.weight}kg`;
      const lw = Math.min(124, ctx.measureText(label).width + 12);
      const lx = Math.max(lw / 2 + 4, Math.min(WORLD_W - lw / 2 - 4, ax));
      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      roundRect(ctx, lx - lw / 2, dispY + 24, lw, 16, 7);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, lx, dispY + 32);
    }
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function frame(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt, ts / 1000);
    draw(ts / 1000);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  let giftToastTimer = null;

  function showGiftToast(data) {
    if (!data) return;
    giftToastIcon.textContent = data.giftEmoji || '🎁';
    giftToastTitle.textContent = `${data.user?.nickname || 'Ngư Dân'} tặng ${data.giftName || 'Quà'} x${data.repeatCount || 1}`;
    giftToastSub.textContent = `⚡ ${data.skillLabel || 'Kích hoạt Quà Tặng!'}`;
    giftToast.hidden = false;
    if (giftToastTimer) clearTimeout(giftToastTimer);
    giftToastTimer = setTimeout(() => {
      giftToast.hidden = true;
    }, 3000);

    spawnBurst(cameraX + LOGICAL_W / 2, PIER_DECK_Y - 60, 16, '#fde047', 'star');
    voice.say(`Cảm ơn ${data.user?.nickname || 'bạn'} đã tặng ${data.giftName || 'quà'}, kích hoạt ${data.skillLabel || 'hiệu ứng đặc biệt'}!`, 'high');
    if (data.triggerFrenzy) {
      showEpicBanner(`${data.giftEmoji || '🎁'} SIÊU QUÀ TẶNG ${data.giftEmoji || '🎁'}`, `${data.user?.nickname} kích hoạt Mưa Cá!`, data.skillLabel);
      sfx.catchRare();
    }
  }

  // --- Socket.IO & Offline Demo Mode ---
  function initConnection() {
    if (window.__HAS_SOCKET_IO__ && typeof window.io === 'function') {
      socket = window.io();
      socket.on('connect', () => { isServerOnline = true; });
      socket.on('disconnect', () => {
        isServerOnline = false;
      });
      socket.on('state:sync', (data) => {
        if (data.leaderboard) renderLeaderboard(data.leaderboard);
        if (data.frenzy) frenzyState = data.frenzy;
        if (data.tts) voice.setConfig(data.tts);
        if (data.round) roundState = data.round;
      });
      socket.on('round:sync', (round) => {
        if (round) roundState = round;
      });
      socket.on('round:ended', (data) => {
        if (data?.nextRound) roundState = data.nextRound;
        if (data?.winner) {
          sfx.catchRare();
          spawnBurst(cameraX + LOGICAL_W / 2, PIER_DECK_Y - 60, 26, '#facc15', 'star');
          showEpicBanner(
            `🏆 QUÁN QUÂN VÁN #${data.finishedRound} 🏆`,
            `${data.winner.nickname} Vô Địch!`,
            `${Number(data.winner.score || 0).toLocaleString('vi-VN')} điểm • Bắt đầu Ván #${roundState.roundNumber}!`
          );
          voice.say(`Hết giờ ván ${data.finishedRound}! Chúc mừng quán quân ${data.winner.nickname} với ${data.winner.score} điểm! Bắt đầu ván mới!`, 'high');
        }
      });
      socket.on('tts:config', (cfg) => voice.setConfig(cfg));
      socket.on('leaderboard:update', renderLeaderboard);
      socket.on('game:frenzy', (frenzy) => { frenzyState = frenzy; });
      socket.on('game:cast', (payload) => { enqueueCast(payload); });
      socket.on('game:clearBots', () => {
        for (const s of slots) {
          if (s.angler && s.angler.isBot) {
            s.angler = null;
          }
        }
        castQueue = castQueue.filter((q) => !q.isBot);
        updateQueueBadge();
      });
      socket.on('game:chat', ({ user, comment }) => {
        if (!user || !comment) return;
        const activeSlot = slots.find((s) => s.angler && s.angler.user.userId === user.userId);
        if (activeSlot) {
          activeSlot.angler.chatBubble = { text: String(comment).slice(0, 18), until: Date.now() + 2800 };
          if (activeSlot.angler.phase === 'waiting') activeSlot.angler.phaseTime += 0.35;
        }
      });
      socket.on('game:giftAlert', showGiftToast);
      socket.on('game:newLeader', (data) => {
        if (data?.user?.nickname) {
          voice.say(`Chúc mừng ${data.user.nickname} đã vươn lên top một bảng xếp hạng!`, 'high');
        }
      });
      socket.on('game:like', (data) => {
        const bursts = Math.min(8, Math.max(1, Math.round((data.count || 1) / 3)));
        for (let i = 0; i < bursts; i += 1) {
          floatingHearts.push({
            x: cameraX + 60 + Math.random() * (LOGICAL_W - 120),
            y: WATERLINE_Y - 12 + Math.random() * 26,
            life: 1.6,
            seed: Math.random() * 10
          });
        }
        if (data.triggeredFrenzy) {
          showEpicBanner('❤️ ĐỦ MỐC TIM ❤️', 'CƠN MƯA CÁ HIẾM BẮT ĐẦU!', 'Tỉ lệ cá khủng tăng vọt trong 12 giây!');
          sfx.catchRare();
          voice.say('Đủ một trăm tim rồi! Cơn mưa cá hiếm bắt đầu!', 'high');
        }
      });

      if (new URLSearchParams(window.location.search).get('demo') === '1') {
        toggleAutoBot(true);
      }
    } else {
      isServerOnline = false;
      toggleAutoBot(true);
    }
  }

  function randomDemoUser() {
    const name = DEMO_NAMES[Math.floor(Math.random() * DEMO_NAMES.length)];
    return {
      userId: `demo_${name}`,
      uniqueId: name.toLowerCase().replace(/\s+/g, ''),
      nickname: name,
      avatar: ''
    };
  }

  const DEMO_GIFT_KINDS = [
    'gift_rose', 'gift_rose', 'gift_icecream', 'gift_icecream',
    'gift_donut', 'gift_donut', 'gift_sunglasses', 'gift_fireworks',
    'gift_corgi', 'gift_whale'
  ];

  function triggerDemoCast(tier = 'normal') {
    const user = randomDemoUser();
    if (isServerOnline && socket) {
      let kind = 'cast';
      if (tier === 'random_gift') {
        kind = DEMO_GIFT_KINDS[Math.floor(Math.random() * DEMO_GIFT_KINDS.length)];
      } else if (tier === 'mythic') {
        kind = Math.random() < 0.5 ? 'gift_corgi' : 'gift_whale';
      } else if (tier === 'gold') {
        kind = Math.random() < 0.5 ? 'gift_donut' : 'gift_icecream';
      }
      socket.emit('sim:event', { kind, username: user.nickname });
    } else {
      enqueueCast({ user, tier: tier === 'random_gift' ? 'gold' : tier, source: 'demo' });
    }
  }

  function toggleAutoBot(forceState) {
    const next = typeof forceState === 'boolean' ? forceState : !autoBotTimer;
    if (autoBotTimer) {
      clearInterval(autoBotTimer);
      autoBotTimer = null;
    }

    if (next) {
      triggerDemoCast('normal');
      autoBotTimer = setInterval(() => {
        const r = Math.random();
        if (r < 0.78) {
          triggerDemoCast('normal');
        } else if (r < 0.87) {
          if (isServerOnline && socket) {
            socket.emit('sim:event', { kind: 'like25', username: randomDemoUser().nickname });
          } else {
            if (Date.now() >= frenzyState.activeUntil) {
              frenzyState.likesProgress += 25;
              if (frenzyState.likesProgress >= frenzyState.threshold) {
                frenzyState.likesProgress = 0;
                frenzyState.activeUntil = Date.now() + 12000;
                showEpicBanner('❤️ ĐỦ MỐC TIM ❤️', 'CƠN MƯA CÁ HIẾM BẮT ĐẦU!', 'Tỉ lệ cá khủng tăng vọt trong 12 giây!');
              }
            }
            floatingHearts.push({ x: cameraX + 180 + Math.random() * 180, y: WATERLINE_Y, life: 1.5, seed: Math.random() * 5 });
          }
        } else {
          triggerDemoCast('random_gift');
        }
      }, 1500);
    }
  }

  if (btnFullscreen) {
    btnFullscreen.addEventListener('click', async () => {
      try {
        if (!document.fullscreenElement && !document.webkitFullscreenElement) {
          const el = document.documentElement;
          if (el.requestFullscreen) await el.requestFullscreen();
          else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
          btnFullscreen.textContent = '✕';
          btnFullscreen.title = 'Thoát Toàn Màn Hình';
          btnFullscreen.classList.add('active');
        } else {
          if (document.exitFullscreen) await document.exitFullscreen();
          else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
          btnFullscreen.textContent = '⛶';
          btnFullscreen.title = 'Toàn Màn Hình';
          btnFullscreen.classList.remove('active');
        }
      } catch {
        // Ignore if browser restricts fullscreen
      }
    });
  }

  phoneFrame.addEventListener('pointerdown', () => sfx.ensureCtx(), { once: true });

  initConnection();
})();
