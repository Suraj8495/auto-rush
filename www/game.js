(() => {
  'use strict';

  // ---------- Persistent Save Data ----------
  const SAVE_KEY = 'auto_rush_save_v2';

  const SKINS = [
    {
      id: 'classic',
      name: 'Classic Green',
      desc: 'Iconic emerald & marigold',
      price: 0,
      body: '#166534',
      fender: '#facc15',
      canopy: '#f59e0b',
      stripe: '#fcd34d',
      rib: 'rgba(146, 64, 14, 0.28)'
    },
    {
      id: 'kaalipeeli',
      name: 'Kaali-Peeli',
      desc: 'Mumbai street legend',
      price: 150,
      body: '#1f2937',
      fender: '#facc15',
      canopy: '#eab308',
      stripe: '#fef08a',
      rib: 'rgba(113, 63, 18, 0.3)'
    },
    {
      id: 'jaipur',
      name: 'Jaipur Pink',
      desc: 'Hawa Mahal rose & ivory',
      price: 350,
      body: '#be185d',
      fender: '#fde68a',
      canopy: '#fb7185',
      stripe: '#ffe4e6',
      rib: 'rgba(136, 19, 55, 0.25)'
    },
    {
      id: 'royal',
      name: 'Royal Brass',
      desc: 'Festival gold & ruby',
      price: 700,
      body: '#7c2d12',
      fender: '#fbbf24',
      canopy: '#d97706',
      stripe: '#fef3c7',
      rib: 'rgba(120, 53, 15, 0.32)'
    },
    {
      id: 'truckart',
      name: 'Highway King',
      desc: 'Teal & saffron truck art',
      price: 1200,
      body: '#0f766e',
      fender: '#fb923c',
      canopy: '#ea580c',
      stripe: '#fde047',
      rib: 'rgba(124, 45, 18, 0.3)'
    }
  ];

  const MISSION_POOL = [
    { id: 'coins_25', label: 'Collect 25 Coins', stat: 'coins', target: 25, reward: 60 },
    { id: 'dist_300', label: 'Drive 300m in total', stat: 'dist', target: 300, reward: 70 },
    { id: 'miss_5', label: 'Pull 5 Near Misses', stat: 'misses', target: 5, reward: 80 },
    { id: 'chai_2', label: 'Sip 2 Cutting Chai', stat: 'chai', target: 2, reward: 65 },
    { id: 'horn_3', label: 'Blast 3 Obstacles', stat: 'blasts', target: 3, reward: 75 },
    { id: 'dist_700', label: 'Drive 700m in total', stat: 'dist', target: 700, reward: 120 },
    { id: 'coins_60', label: 'Collect 60 Coins', stat: 'coins', target: 60, reward: 110 },
    { id: 'miss_10', label: 'Pull 10 Near Misses', stat: 'misses', target: 10, reward: 130 }
  ];

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }

  function createDailyMissions() {
    const pool = [...MISSION_POOL];
    const picked = [];
    for (let i = 0; i < 3 && pool.length > 0; i++) {
      const idx = Math.floor(Math.random() * pool.length);
      const m = pool.splice(idx, 1)[0];
      picked.push({ ...m, progress: 0, claimed: false });
    }
    return picked;
  }

  const ACHIEVEMENTS = [
    { id: 'first_ride', icon: '🛺', name: 'First Ride', desc: 'Complete 1 ride', reward: 25, val: (s) => s.stats.rides, target: 1 },
    { id: 'chai_lover', icon: '☕', name: 'Chai Lover', desc: 'Sip 5 Cutting Chai', reward: 60, val: (s) => s.stats.chai, target: 5 },
    { id: 'cow_whisperer', icon: '🐄', name: 'Gaay Whisperer', desc: 'Honk 5 Road Cows aside', reward: 75, val: (s) => s.stats.cows, target: 5 },
    { id: 'zero_challan', icon: '👮', name: 'Zero Challan', desc: 'Pass 5 Traffic Police cleanly', reward: 80, val: (s) => s.stats.police, target: 5 },
    { id: 'combo_king', icon: '🔥', name: 'Combo King', desc: 'Reach a x5 combo streak', reward: 90, val: (s) => s.stats.maxCombo, target: 5 },
    { id: 'diwali_driver', icon: '🪔', name: 'Diwali Driver', desc: 'Drive 500m in Diwali Night', reward: 100, val: (s) => Math.floor(s.stats.diwaliDist), target: 500 },
    { id: 'road_raja', icon: '🏆', name: 'Road Raja', desc: 'Score 1,000+ in a ride', reward: 120, val: (s) => s.best, target: 1000 },
    { id: 'full_garage', icon: '🎨', name: 'Full Garage', desc: 'Unlock all 5 Auto Skins', reward: 200, val: (s) => s.unlocked.length, target: 5 }
  ];

  function defaultStats() {
    return { rides: 0, chai: 0, cows: 0, police: 0, maxCombo: 1, diwaliDist: 0 };
  }

  function defaultSave() {
    return {
      best: 0,
      coins: 0,
      muted: false,
      theme: 'dusk',
      unlocked: ['classic'],
      equipped: 'classic',
      topRuns: [],
      achievements: [],
      unseenBadge: false,
      stats: defaultStats(),
      missionDay: todayKey(),
      missions: createDailyMissions()
    };
  }

  let save = defaultSave();
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      save = { ...defaultSave(), ...parsed };
      if (!Array.isArray(save.unlocked) || !save.unlocked.includes('classic')) save.unlocked = ['classic'];
      if (!Array.isArray(save.topRuns)) save.topRuns = [];
      if (!Array.isArray(save.achievements)) save.achievements = [];
      save.stats = { ...defaultStats(), ...(parsed.stats || {}) };
      if (save.missionDay !== todayKey() || !Array.isArray(save.missions) || save.missions.length === 0) {
        save.missionDay = todayKey();
        save.missions = createDailyMissions();
      }
    }
  } catch (_) {}

  function persist() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (_) {}
  }

  function getSkin() {
    return SKINS.find((s) => s.id === save.equipped) || SKINS[0];
  }

  // ---------- DOM Refs ----------
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const hudScore = document.getElementById('hudScore');
  const hudCoins = document.getElementById('hudCoins');
  const hudComboPill = document.getElementById('hudComboPill');
  const hudDist = document.getElementById('hudDist');
  const themeBtn = document.getElementById('themeBtn');
  const muteBtn = document.getElementById('muteBtn');
  const pauseBtn = document.getElementById('pauseBtn');
  const controlsBar = document.getElementById('controlsBar');
  const hornFab = document.getElementById('hornFab');
  const hornFill = document.getElementById('hornFill');
  const hornLabel = document.getElementById('hornLabel');
  const leftBtn = document.getElementById('leftBtn');
  const rightBtn = document.getElementById('rightBtn');
  const toastEl = document.getElementById('toast');

  const menuOverlay = document.getElementById('menuOverlay');
  const pauseOverlay = document.getElementById('pauseOverlay');
  const reviveOverlay = document.getElementById('reviveOverlay');
  const gameOverOverlay = document.getElementById('gameOverOverlay');
  const garageOverlay = document.getElementById('garageOverlay');
  const missionsOverlay = document.getElementById('missionsOverlay');
  const recordsOverlay = document.getElementById('recordsOverlay');

  const menuCoins = document.getElementById('menuCoins');
  const menuBest = document.getElementById('menuBest');
  const garageCoins = document.getElementById('garageCoins');
  const missionCoins = document.getElementById('missionCoins');
  const recordsTitle = document.getElementById('recordsTitle');
  const recordsPill = document.getElementById('recordsPill');
  const tabBadgesBtn = document.getElementById('tabBadgesBtn');
  const tabTopBtn = document.getElementById('tabTopBtn');
  const recordsBtn = document.getElementById('recordsBtn');
  const missionsBtn = document.getElementById('missionsBtn');
  const skinList = document.getElementById('skinList');
  const missionList = document.getElementById('missionList');
  const badgesList = document.getElementById('badgesList');
  const recordsList = document.getElementById('recordsList');

  const reviveAdBtn = document.getElementById('reviveAdBtn');
  const reviveAdStatus = document.getElementById('reviveAdStatus');
  const doubleCoinsBtn = document.getElementById('doubleCoinsBtn');
  const doubleAdStatus = document.getElementById('doubleAdStatus');

  const newBestBadge = document.getElementById('newBestBadge');
  const overScore = document.getElementById('overScore');
  const overDist = document.getElementById('overDist');
  const overCoins = document.getElementById('overCoins');
  const overMeta = document.getElementById('overMeta');

  // ---------- Toast ----------
  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 1800);
  }

  // ---------- Web Audio SFX ----------
  let audioCtx = null;
  function ensureAudio() {
    if (save.muted) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playTone(type, freqA, freqB, dur, vol = 0.08, delay = 0) {
    const ac = ensureAudio();
    if (!ac) return;
    const t = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqA, t);
    if (freqB !== freqA) osc.frequency.exponentialRampToValueAtTime(freqB, t + dur);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function playHorn() {
    const ac = ensureAudio();
    if (!ac) return;
    const now = ac.currentTime;
    [0, 0.14].forEach((offset, idx) => {
      const o1 = ac.createOscillator();
      const o2 = ac.createOscillator();
      const filter = ac.createBiquadFilter();
      const g = ac.createGain();
      o1.type = 'sawtooth';
      o2.type = 'triangle';
      const bf = idx === 0 ? 440 : 492;
      o1.frequency.setValueAtTime(bf, now + offset);
      o2.frequency.setValueAtTime(bf * 1.25, now + offset);
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1100, now + offset);
      filter.Q.setValueAtTime(1.8, now + offset);
      g.gain.setValueAtTime(0.0001, now + offset);
      g.gain.linearRampToValueAtTime(0.11, now + offset + 0.015);
      g.gain.setValueAtTime(0.09, now + offset + 0.075);
      g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.115);
      o1.connect(filter); o2.connect(filter); filter.connect(g); g.connect(ac.destination);
      o1.start(now + offset); o2.start(now + offset);
      o1.stop(now + offset + 0.12); o2.stop(now + offset + 0.12);
    });
  }

  function playCoin(comboLvl) {
    const f = 740 * Math.pow(2, Math.min(comboLvl - 1, 6) / 12);
    playTone('sine', f, f * 1.33, 0.14, 0.085);
  }

  function playChai() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone('triangle', f, f, 0.2, 0.085, i * 0.05));
  }

  function playCrash() {
    const ac = ensureAudio();
    if (!ac) return;
    playTone('triangle', 140, 38, 0.3, 0.2);
    const len = Math.floor(ac.sampleRate * 0.22);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.28));
    const src = ac.createBufferSource();
    src.buffer = buf;
    const f = ac.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(920, ac.currentTime);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.14, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.22);
    src.connect(f); f.connect(g); g.connect(ac.destination);
    src.start();
  }

  function playMoo() {
    playTone('sawtooth', 165, 130, 0.28, 0.055);
    playTone('triangle', 150, 118, 0.34, 0.05, 0.05);
  }

  function playMilestone() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => playTone('triangle', f, f, 0.18, 0.07, i * 0.055));
  }

  // ---------- Theme ----------
  function applyTheme() {
    document.body.classList.toggle('theme-light', save.theme === 'day');
    document.body.classList.toggle('theme-diwali', save.theme === 'diwali');
    themeBtn.textContent = save.theme === 'day' ? '🪔' : (save.theme === 'diwali' ? '🌙' : '☀');
  }

  function getPalette() {
    if (save.theme === 'day') {
      return {
        grassOuter: '#d7c39c',
        grassStripe: '#ccb488',
        sidewalk: '#eadbc2',
        curbA: '#d96b38',
        curbB: '#f7efe1',
        road: '#494e54',
        roadGrain: 'rgba(255, 248, 232, 0.05)',
        roadEdge: '#f2e6cf',
        laneLine: 'rgba(248, 224, 152, 0.78)',
        shadow: 'rgba(30, 22, 14, 0.28)',
        treeDark: '#2f6d46',
        treeMid: '#3f8a58',
        treeLight: '#59a66b',
        lampGlow: 'rgba(255, 204, 102, 0.14)',
        headlight: 'rgba(255, 234, 150, 0.18)',
        popupFill: '#24180d',
        bunting: ['#e0533c', '#f59e0b', '#16a34a', '#e8c547']
      };
    }
    if (save.theme === 'diwali') {
      return {
        grassOuter: '#24111b',
        grassStripe: '#1c0d16',
        sidewalk: '#422026',
        curbA: '#f59e0b',
        curbB: '#b91c1c',
        road: '#1b1824',
        roadGrain: 'rgba(253, 224, 71, 0.045)',
        roadEdge: '#f59e0b',
        laneLine: 'rgba(253, 224, 71, 0.74)',
        shadow: 'rgba(0, 0, 0, 0.56)',
        treeDark: '#2b1f29',
        treeMid: '#3b2633',
        treeLight: '#543542',
        lampGlow: 'rgba(251, 191, 36, 0.36)',
        headlight: 'rgba(254, 240, 138, 0.34)',
        popupFill: '#220b14',
        bunting: ['#facc15', '#fb923c', '#f43f5e', '#fef08a']
      };
    }
    return {
      grassOuter: '#1f2823',
      grassStripe: '#19211d',
      sidewalk: '#36302b',
      curbA: '#b8502c',
      curbB: '#d6c8b2',
      road: '#24272c',
      roadGrain: 'rgba(255, 244, 214, 0.032)',
      roadEdge: '#a89f91',
      laneLine: 'rgba(245, 198, 84, 0.68)',
      shadow: 'rgba(0, 0, 0, 0.48)',
      treeDark: '#1b3d2b',
      treeMid: '#245238',
      treeLight: '#316b48',
      lampGlow: 'rgba(255, 194, 92, 0.24)',
      headlight: 'rgba(255, 232, 140, 0.28)',
      popupFill: '#1b140d',
      bunting: ['#d94e34', '#eab308', '#15803d', '#fb923c']
    };
  }

  // ---------- Viewport & Road Geometry ----------
  let width = 390;
  let height = 740;
  let dpr = 1;
  let roadLeft = 40;
  let roadRight = 350;
  let roadW = 310;
  let laneW = 310 / 3;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (width < 460) {
      roadW = Math.min(width - 34, 340);
    } else {
      roadW = Math.min(Math.max(width * 0.56, 310), 390);
    }
    roadLeft = (width - roadW) / 2;
    roadRight = roadLeft + roadW;
    laneW = roadW / 3;
    player.y = Math.max(height * 0.68, height - 155);
  }

  function laneX(l) {
    return roadLeft + laneW * (l + 0.5);
  }

  // ---------- Game State ----------
  const STATE = { MENU: 'menu', PLAYING: 'playing', PAUSED: 'paused', REVIVE: 'revive', OVER: 'over' };
  let state = STATE.MENU;
  let subModal = null; // 'garage' | 'missions' | null
  let prevStateBeforeModal = STATE.MENU;

  const HORN_COOLDOWN = 6.0;
  const SHIELD_DURATION = 3.2;

  const player = {
    lane: 1,
    x: 0,
    y: 520,
    w: 44,
    h: 68,
    tilt: 0,
    bob: 0,
    shieldTimer: 0,
    hornCooldown: 0,
    crashSpin: 0
  };

  let score = 0;
  let distance = 0;
  let lastDistInt = 0;
  let nextMilestone = 250;
  let runCoins = 0;
  let runCoinsDoubled = false;
  let reviveUsed = false;
  let scrollOffset = 0;
  let baseSpeed = 285;
  let currentSpeed = 285;
  let combo = 1;
  let comboTimer = 0;
  let nearMisses = 0;
  let chaiCount = 0;
  let shakeTime = 0;
  let shakeMag = 0;
  let hitstopTimer = 0;
  let elapsed = 0;
  let isNewBest = false;
  let adBusy = false;

  let spawnDistAccum = 0;
  let nextSpawnDist = 240;
  let buntingY = 200;

  let obstacles = [];
  let pickups = [];
  let particles = [];
  let popups = [];
  let hornWaves = [];
  let scenery = [];

  function initScenery() {
    scenery = [];
    for (let y = -80; y < height + 120; y += 84) {
      [-1, 1].forEach((side) => {
        const r = Math.random();
        scenery.push({
          side,
          y: y + (Math.random() * 20 - 10),
          type: r > 0.78 ? 'lamp' : (r > 0.62 ? 'stall' : 'tree'),
          size: 18 + Math.random() * 12,
          colorIdx: Math.floor(Math.random() * 4),
          offset: 28 + Math.random() * 38
        });
      });
    }
  }

  // ---------- Mission Tracking ----------
  function addMissionProgress(stat, amount) {
    let anyReady = false;
    save.missions.forEach((m) => {
      if (m.stat === stat && !m.claimed) {
        m.progress = Math.min(m.target, m.progress + amount);
      }
      if (m.progress >= m.target && !m.claimed) anyReady = true;
    });
    missionsBtn.classList.toggle('dot-notify', anyReady);
  }

  function checkAchievements() {
    let unlockedAny = false;
    ACHIEVEMENTS.forEach((a) => {
      if (save.achievements.includes(a.id)) return;
      if (a.val(save) >= a.target) {
        save.achievements.push(a.id);
        save.coins += a.reward;
        save.unseenBadge = true;
        unlockedAny = true;
        showToast(`${a.icon} ${a.name} unlocked! +₹${a.reward}`);
        playMilestone();
      }
    });
    if (unlockedAny) {
      persist();
      recordsBtn.classList.toggle('dot-notify', Boolean(save.unseenBadge));
    }
  }

  function updateMissionDot() {
    const anyReady = save.missions.some((m) => m.progress >= m.target && !m.claimed);
    missionsBtn.classList.toggle('dot-notify', anyReady);
    recordsBtn.classList.toggle('dot-notify', Boolean(save.unseenBadge));
  }

  // ---------- UI Sync ----------
  function updateUI() {
    hudScore.textContent = Math.floor(score).toLocaleString();
    hudCoins.textContent = save.coins.toLocaleString();
    menuCoins.textContent = save.coins.toLocaleString();
    menuBest.textContent = save.best.toLocaleString();
    garageCoins.textContent = save.coins.toLocaleString();
    missionCoins.textContent = save.coins.toLocaleString();
    hudDist.textContent = Math.floor(distance) + 'm';
    muteBtn.textContent = save.muted ? '🔇' : '🔊';

    if (combo > 1) {
      hudComboPill.textContent = 'x' + combo;
      hudComboPill.classList.remove('hidden');
    } else {
      hudComboPill.classList.add('hidden');
    }

    const pct = player.hornCooldown <= 0 ? 100 : Math.max(0, (1 - player.hornCooldown / HORN_COOLDOWN) * 100);
    hornFill.style.width = pct.toFixed(0) + '%';
    hornLabel.textContent = player.hornCooldown <= 0 ? 'HORN' : Math.ceil(player.hornCooldown) + 's';
    hornFab.style.opacity = player.hornCooldown <= 0 ? '1' : '0.8';
    updateMissionDot();
  }

  function syncOverlays() {
    menuOverlay.classList.toggle('hidden', subModal !== null || state !== STATE.MENU);
    pauseOverlay.classList.toggle('hidden', subModal !== null || state !== STATE.PAUSED);
    reviveOverlay.classList.toggle('hidden', subModal !== null || state !== STATE.REVIVE);
    gameOverOverlay.classList.toggle('hidden', subModal !== null || state !== STATE.OVER);
    garageOverlay.classList.toggle('hidden', subModal !== 'garage');
    missionsOverlay.classList.toggle('hidden', subModal !== 'missions');
    recordsOverlay.classList.toggle('hidden', subModal !== 'records');

    const active = state === STATE.PLAYING && subModal === null;
    pauseBtn.classList.toggle('hidden', !active);
    controlsBar.classList.toggle('hidden', !active);
  }

  let recordsTab = 'badges';
  function setRecordsTab(tab) {
    recordsTab = tab;
    const showBadges = tab === 'badges';
    tabBadgesBtn.classList.toggle('active', showBadges);
    tabTopBtn.classList.toggle('active', !showBadges);
    badgesList.classList.toggle('hidden', !showBadges);
    recordsList.classList.toggle('hidden', showBadges);
    if (showBadges) {
      recordsTitle.textContent = '🏆 Badges';
      recordsPill.textContent = `${save.achievements.length} / ${ACHIEVEMENTS.length}`;
      renderBadges();
    } else {
      recordsTitle.textContent = '🏆 Top 5 Runs';
      recordsPill.textContent = `Best: ${save.best.toLocaleString()}`;
      renderRecords();
    }
  }

  function renderBadges() {
    badgesList.innerHTML = '';
    ACHIEVEMENTS.forEach((a) => {
      const done = save.achievements.includes(a.id);
      const cur = Math.min(a.target, a.val(save));
      const pct = Math.min(100, Math.round((cur / a.target) * 100));
      const row = document.createElement('div');
      row.className = 'mission-item' + (done ? ' badge-item-done' : '');
      row.innerHTML = `
        <div style="font-size:22px;width:32px;text-align:center;flex-shrink:0;opacity:${done ? '1' : '0.45'};">${a.icon}</div>
        <div class="mission-info">
          <div class="mission-name">${a.name}</div>
          <div class="mission-meta">${a.desc} • ${done ? `Earned ₹${a.reward}` : `${Math.floor(cur)}/${a.target} (+₹${a.reward})`}</div>
          <div class="progress-track"><div class="progress-fill" style="width:${done ? 100 : pct}%"></div></div>
        </div>
        ${done ? '<span class="skin-action active">Done</span>' : ''}
      `;
      badgesList.appendChild(row);
    });
  }

  function renderRecords() {
    recordsList.innerHTML = '';
    if (!save.topRuns || save.topRuns.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'mission-item';
      empty.innerHTML = '<div class="mission-info"><div class="mission-name">No runs yet</div><div class="mission-meta">Play a ride to set your first record!</div></div>';
      recordsList.appendChild(empty);
      return;
    }
    const medals = ['🥇', '🥈', '🥉', '4.', '5.'];
    save.topRuns.slice(0, 5).forEach((run, idx) => {
      const sk = SKINS.find((s) => s.id === run.skin) || SKINS[0];
      const row = document.createElement('div');
      row.className = 'mission-item';
      row.innerHTML = `
        <div style="font-size:18px;width:28px;text-align:center;flex-shrink:0;">${medals[idx] || idx + 1}</div>
        <div class="mission-info">
          <div class="mission-name">${Number(run.score || 0).toLocaleString()} pts</div>
          <div class="mission-meta">${Math.floor(run.dist || 0)}m • ${sk.name} • ${run.theme === 'diwali' ? 'Diwali' : (run.theme === 'day' ? 'Day' : 'Dusk')}</div>
        </div>
      `;
      recordsList.appendChild(row);
    });
  }

  function renderGarage() {
    skinList.innerHTML = '';
    SKINS.forEach((sk) => {
      const owned = save.unlocked.includes(sk.id);
      const equipped = save.equipped === sk.id;
      const row = document.createElement('div');
      row.className = 'skin-item' + (equipped ? ' equipped' : '');

      const swatch = document.createElement('div');
      swatch.className = 'skin-swatch';
      swatch.style.background = sk.body;
      const roof = document.createElement('div');
      roof.className = 'skin-swatch-roof';
      roof.style.background = sk.canopy;
      swatch.appendChild(roof);

      const info = document.createElement('div');
      info.className = 'skin-info';
      info.innerHTML = `<div class="skin-name">${sk.name}</div><div class="skin-desc">${sk.desc}</div>`;

      const btn = document.createElement('button');
      btn.type = 'button';
      if (equipped) {
        btn.className = 'skin-action active';
        btn.textContent = 'Active';
        btn.disabled = true;
      } else if (owned) {
        btn.className = 'skin-action equip';
        btn.textContent = 'Equip';
        btn.addEventListener('click', () => {
          save.equipped = sk.id;
          persist();
          playTone('triangle', 520, 680, 0.09, 0.06);
          renderGarage();
          showToast(sk.name + ' ready!');
        });
      } else {
        btn.className = 'skin-action buy';
        btn.textContent = `₹ ${sk.price}`;
        btn.addEventListener('click', () => {
          if (save.coins < sk.price) {
            showToast(`Need ${sk.price - save.coins} more coins!`);
            playTone('sine', 220, 150, 0.14, 0.06);
            return;
          }
          save.coins -= sk.price;
          save.unlocked.push(sk.id);
          save.equipped = sk.id;
          checkAchievements();
          persist();
          playChai();
          updateUI();
          renderGarage();
          showToast(`Unlocked ${sk.name}!`);
        });
      }

      row.appendChild(swatch);
      row.appendChild(info);
      row.appendChild(btn);
      skinList.appendChild(row);
    });
  }

  function renderMissions() {
    missionList.innerHTML = '';
    save.missions.forEach((m) => {
      const done = m.progress >= m.target;
      const pct = Math.min(100, Math.round((m.progress / m.target) * 100));
      const row = document.createElement('div');
      row.className = 'mission-item';

      const info = document.createElement('div');
      info.className = 'mission-info';
      info.innerHTML = `
        <div class="mission-name">${m.label}</div>
        <div class="mission-meta">${Math.floor(m.progress)} / ${m.target} • Reward: ₹${m.reward}</div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
      `;
      row.appendChild(info);

      if (m.claimed) {
        const tag = document.createElement('span');
        tag.className = 'skin-action active';
        tag.textContent = 'Done';
        row.appendChild(tag);
      } else if (done) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mission-claim';
        btn.textContent = `Claim`;
        btn.addEventListener('click', () => {
          m.claimed = true;
          save.coins += m.reward;
          persist();
          playChai();
          updateUI();
          renderMissions();
          showToast(`+₹${m.reward} claimed!`);
        });
        row.appendChild(btn);
      }
      missionList.appendChild(row);
    });
  }

  // ---------- Gameplay Control ----------
  function resetRun() {
    score = 0;
    distance = 0;
    lastDistInt = 0;
    nextMilestone = 250;
    runCoins = 0;
    runCoinsDoubled = false;
    reviveUsed = false;
    baseSpeed = 285;
    currentSpeed = 285;
    combo = 1;
    comboTimer = 0;
    nearMisses = 0;
    chaiCount = 0;
    shakeTime = 0;
    shakeMag = 0;
    hitstopTimer = 0;
    isNewBest = false;
    spawnDistAccum = 0;
    nextSpawnDist = 230;
    player.lane = 1;
    player.x = laneX(1);
    player.tilt = 0;
    player.shieldTimer = 0;
    player.hornCooldown = 0;
    player.crashSpin = 0;
    obstacles = [];
    pickups = [];
    particles = [];
    popups = [];
    hornWaves = [];
    initScenery();
    updateUI();
  }

  function startGame() {
    ensureAudio();
    subModal = null;
    resetRun();
    state = STATE.PLAYING;
    if (window.AutoRushAds) window.AutoRushAds.hideBanner();
    syncOverlays();
    playHorn();
    spawnHornWave(false);
    canvas.focus({ preventScroll: true });
  }

  function goMenu() {
    subModal = null;
    state = STATE.MENU;
    resetRun();
    persist();
    updateUI();
    syncOverlays();
    if (window.AutoRushAds) window.AutoRushAds.showBanner();
  }

  function togglePause() {
    if (subModal) return;
    if (state === STATE.PLAYING) {
      state = STATE.PAUSED;
      syncOverlays();
    } else if (state === STATE.PAUSED) {
      state = STATE.PLAYING;
      lastTime = performance.now();
      syncOverlays();
    }
  }

  function steer(dir) {
    if (state !== STATE.PLAYING) return;
    const next = Math.max(0, Math.min(2, player.lane + dir));
    if (next !== player.lane) {
      player.lane = next;
      playTone('sine', 210, 140, 0.045, 0.032);
      for (let i = 0; i < 4; i++) {
        particles.push({
          x: player.x - dir * 16 + (Math.random() - 0.5) * 8,
          y: player.y + 26 + Math.random() * 6,
          vx: -dir * (30 + Math.random() * 45),
          vy: 45 + Math.random() * 45,
          life: 0.3,
          maxLife: 0.3,
          size: 3 + Math.random() * 3,
          color: save.theme === 'day' ? '#e6d8bd' : '#a8a29e'
        });
      }
    }
  }

  function spawnHornWave(apply = true) {
    for (let i = 0; i < 3; i++) {
      hornWaves.push({ x: player.x, y: player.y - 30, r: 16 + i * 9, maxR: 205 + i * 26, delay: i * 0.06, alpha: 1 });
    }
    if (!apply) return;
    let blasted = 0;
    let mooed = 0;
    obstacles.forEach((ob) => {
      if (ob.blasted) return;
      const dy = player.y - ob.y;
      const dx = Math.abs(ob.x - player.x);
      if (dy > -20 && dy < 280 && dx < laneW * 1.15) {
        if (ob.type === 'cow') {
          ob.blasted = true;
          const dir = ob.x < player.x ? -1 : (ob.x > player.x ? 1 : (Math.random() < 0.5 ? -1 : 1));
          ob.vx = dir * 185;
          ob.vy = -30;
          ob.rotSpeed = dir * 0.4;
          blasted++;
          mooed++;
          burst(ob.x, ob.y, '#fef3c7', 10);
          playMoo();
        } else if (ob.type === 'barricade' || ob.type === 'scooter') {
          ob.blasted = true;
          const dir = ob.x < player.x ? -1 : (ob.x > player.x ? 1 : (Math.random() < 0.5 ? -1 : 1));
          ob.vx = dir * (ob.type === 'barricade' ? 320 : 230);
          ob.vy = -130;
          ob.rotSpeed = dir * 8;
          blasted++;
          burst(ob.x, ob.y, save.theme === 'diwali' ? '#fde047' : '#fb923c', save.theme === 'diwali' ? 18 : 12);
          if (save.theme === 'diwali') burst(ob.x, ob.y, '#f43f5e', 10);
          playTone('square', 280, 90, 0.12, 0.055);
        } else {
          ob.flashed = 0.35;
        }
      }
    });
    if (blasted > 0) {
      const pts = (blasted * 25 + mooed * 10) * combo;
      addScore(pts);
      addMissionProgress('blasts', blasted);
      addPopup(player.x, player.y - 52, mooed > 0 ? `MOOO! +${pts}` : `BEEEP! +${pts}`, '#fbbf24');
      if (mooed > 0) {
        save.stats.cows += mooed;
        checkAchievements();
      }
      bumpCombo();
      shake(0.14, 4.5);
    } else {
      addPopup(player.x, player.y - 50, 'PEE-PEE!', '#fde68a');
    }
  }

  function triggerHorn() {
    if (state !== STATE.PLAYING || player.hornCooldown > 0) return;
    player.hornCooldown = HORN_COOLDOWN;
    playHorn();
    spawnHornWave(true);
    updateUI();
  }

  function bumpCombo() {
    combo = Math.min(5, combo + 1);
    comboTimer = 4.2;
    if (combo > save.stats.maxCombo) {
      save.stats.maxCombo = combo;
      checkAchievements();
    }
  }

  function addScore(pts) {
    score += pts;
    if (score > save.best) {
      save.best = Math.floor(score);
      isNewBest = true;
    }
  }

  function shake(dur, mag) {
    shakeTime = Math.max(shakeTime, dur);
    shakeMag = Math.max(shakeMag, mag);
  }

  function addPopup(x, y, text, color) {
    let py = y;
    for (let i = 0; i < popups.length; i++) {
      const other = popups[i];
      if (Math.abs(other.x - x) < 120 && Math.abs(other.y - py) < 24) {
        py = Math.min(py, other.y - 24);
      }
    }
    popups.push({ x, y: py, text, color, life: 0.92, maxLife: 0.92 });
  }

  function burst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 165;
      particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 20,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
        size: 2.5 + Math.random() * 3.8,
        color
      });
    }
  }

  function handleCrash() {
    hitstopTimer = 0.08;
    shake(0.32, 10);
    playCrash();
    burst(player.x, player.y - 12, '#f59e0b', 20);
    burst(player.x, player.y - 12, '#ef4444', 12);

    if (!reviveUsed) {
      state = STATE.REVIVE;
      reviveAdStatus.classList.add('hidden');
      reviveAdBtn.disabled = false;
      syncOverlays();
      return;
    }
    finalizeGameOver();
  }

  function finalizeGameOver() {
    state = STATE.OVER;
    save.stats.rides += 1;
    const finalScore = Math.floor(score);
    if (finalScore > 0) {
      if (!Array.isArray(save.topRuns)) save.topRuns = [];
      save.topRuns.push({ score: finalScore, dist: Math.floor(distance), skin: save.equipped, theme: save.theme });
      save.topRuns.sort((a, b) => b.score - a.score);
      save.topRuns = save.topRuns.slice(0, 5);
    }
    checkAchievements();
    persist();
    overScore.textContent = finalScore.toLocaleString();
    overDist.textContent = Math.floor(distance) + 'm';
    overCoins.textContent = `+${runCoins}`;
    overMeta.textContent = `Best: ${save.best.toLocaleString()} • Near misses: ${nearMisses}`;
    newBestBadge.classList.toggle('hidden', !isNewBest);
    doubleAdStatus.classList.add('hidden');
    doubleCoinsBtn.disabled = false;
    doubleCoinsBtn.classList.toggle('hidden', runCoins <= 0 || runCoinsDoubled);
    updateUI();
    syncOverlays();
    if (window.AutoRushAds) {
      window.AutoRushAds.showBanner();
      window.AutoRushAds.maybeShowInterstitial();
    }
  }

  // ---------- Spawner ----------
  function spawnWave() {
    const diff = Math.min(1, distance / 1300);
    const twoChance = 0.24 + diff * 0.38;
    const count = Math.random() < twoChance ? 2 : 1;
    const lanes = [0, 1, 2];
    for (let i = lanes.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [lanes[i], lanes[j]] = [lanes[j], lanes[i]];
    }
    const chosen = lanes.slice(0, count);
    const freeLane = lanes[count];

    chosen.forEach((lane, idx) => {
      const r = Math.random();
      let type = 'barricade', w = 50, h = 24, relSpeed = 0, color = '#e0533c';
      if (r < 0.18) {
        type = 'barricade'; w = 50; h = 24; relSpeed = 0;
      } else if (r < 0.32) {
        type = 'cow'; w = 48; h = 42; relSpeed = 0;
      } else if (r < 0.44) {
        type = 'police'; w = 42; h = 38; relSpeed = 0;
      } else if (r < 0.66) {
        type = 'scooter'; w = 26; h = 48; relSpeed = 62 + Math.random() * 25;
        color = ['#38bdf8', '#f97316', '#f43f5e', '#10b981'][Math.floor(Math.random() * 4)];
      } else if (r < 0.84) {
        type = 'tempo'; w = 48; h = 80; relSpeed = 76 + Math.random() * 24;
        color = ['#2563eb', '#0d9488', '#d97706'][Math.floor(Math.random() * 3)];
      } else {
        type = 'bus'; w = 52; h = 112; relSpeed = 95 + Math.random() * 18;
        color = '#c23b2b';
      }
      obstacles.push({
        type, lane, x: laneX(lane), y: -h - 30 - idx * 18, w, h, relSpeed, color,
        nearMissed: false, blasted: false, vx: 0, vy: 0, rot: 0, rotSpeed: 0, flashed: 0
      });
    });

    if (Math.random() < 0.82) {
      if (Math.random() < 0.2 && player.shieldTimer <= 0.5) {
        pickups.push({ type: 'chai', lane: freeLane, x: laneX(freeLane), y: -42, r: 15, bobOffset: Math.random() * 6 });
      } else {
        const n = 1 + Math.floor(Math.random() * 3);
        for (let c = 0; c < n; c++) {
          pickups.push({ type: 'coin', lane: freeLane, x: laneX(freeLane), y: -28 - c * 40, r: 11, bobOffset: c * 0.6 });
        }
      }
    }

    nextSpawnDist = (255 - diff * 36) + Math.random() * 65;
  }

  // ---------- Input ----------
  window.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) e.preventDefault();
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (k === 'arrowleft' || k === 'a') steer(-1);
    else if (k === 'arrowright' || k === 'd') steer(1);
    else if (k === ' ' || k === 'arrowup' || k === 'w') {
      if (state === STATE.PLAYING) triggerHorn();
      else if (state === STATE.MENU && !subModal) startGame();
    } else if (k === 'enter') {
      if (state === STATE.MENU && !subModal) startGame();
      else if (state === STATE.OVER && !subModal) startGame();
      else if (state === STATE.PAUSED) togglePause();
    } else if (k === 'p') togglePause();
    else if (k === 'm') { save.muted = !save.muted; persist(); updateUI(); }
  });

  let ptrStartX = 0, ptrStartY = 0, ptrActive = false;
  canvas.addEventListener('pointerdown', (e) => {
    if (state !== STATE.PLAYING) return;
    ptrActive = true;
    ptrStartX = e.clientX;
    ptrStartY = e.clientY;
    ensureAudio();
  });
  canvas.addEventListener('pointerup', (e) => {
    if (!ptrActive || state !== STATE.PLAYING) return;
    ptrActive = false;
    const dx = e.clientX - ptrStartX;
    const dy = e.clientY - ptrStartY;
    if (Math.abs(dx) > 28 && Math.abs(dx) > Math.abs(dy)) {
      steer(dx > 0 ? 1 : -1);
    } else if (dy < -36 && Math.abs(dy) > Math.abs(dx)) {
      triggerHorn();
    } else {
      steer(e.clientX < width * 0.5 ? -1 : 1);
    }
  });

  leftBtn.addEventListener('click', (e) => { e.stopPropagation(); ensureAudio(); steer(-1); });
  rightBtn.addEventListener('click', (e) => { e.stopPropagation(); ensureAudio(); steer(1); });
  hornFab.addEventListener('click', (e) => { e.stopPropagation(); ensureAudio(); triggerHorn(); });

  document.getElementById('startBtn').addEventListener('click', startGame);
  document.getElementById('retryBtn').addEventListener('click', startGame);
  document.getElementById('restartPauseBtn').addEventListener('click', startGame);
  document.getElementById('resumeBtn').addEventListener('click', togglePause);
  document.getElementById('homePauseBtn').addEventListener('click', goMenu);
  document.getElementById('overMenuBtn').addEventListener('click', goMenu);
  pauseBtn.addEventListener('click', togglePause);

  themeBtn.addEventListener('click', () => {
    const order = ['dusk', 'day', 'diwali'];
    const idx = order.indexOf(save.theme);
    save.theme = order[(idx + 1) % order.length];
    persist();
    applyTheme();
    showToast(save.theme === 'diwali' ? 'Diwali Night!' : (save.theme === 'day' ? 'Golden Day!' : 'Twilight Dusk!'));
  });

  muteBtn.addEventListener('click', () => {
    save.muted = !save.muted;
    persist();
    updateUI();
  });

  function openGarage() {
    prevStateBeforeModal = state;
    subModal = 'garage';
    renderGarage();
    updateUI();
    syncOverlays();
  }
  function openMissions() {
    prevStateBeforeModal = state;
    subModal = 'missions';
    renderMissions();
    updateUI();
    syncOverlays();
  }
  function openRecords() {
    prevStateBeforeModal = state;
    subModal = 'records';
    save.unseenBadge = false;
    persist();
    setRecordsTab(recordsTab || 'badges');
    updateUI();
    syncOverlays();
  }
  function closeModal() {
    subModal = null;
    state = prevStateBeforeModal;
    syncOverlays();
  }

  document.getElementById('garageBtn').addEventListener('click', openGarage);
  document.getElementById('overGarageBtn').addEventListener('click', openGarage);
  document.getElementById('missionsBtn').addEventListener('click', openMissions);
  document.getElementById('recordsBtn').addEventListener('click', openRecords);
  tabBadgesBtn.addEventListener('click', () => setRecordsTab('badges'));
  tabTopBtn.addEventListener('click', () => setRecordsTab('top'));
  document.getElementById('closeGarageBtn').addEventListener('click', closeModal);
  document.getElementById('closeMissionsBtn').addEventListener('click', closeModal);
  document.getElementById('closeRecordsBtn').addEventListener('click', closeModal);

  document.getElementById('shareBtn').addEventListener('click', async () => {
    const text = `I scored ${save.best.toLocaleString()} in Auto Rush! Horn OK Please — can you beat me?`;
    if (navigator.share) {
      try { await navigator.share({ title: 'Auto Rush', text }); return; } catch (_) {}
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast('Score copied to share!');
    } catch (_) {
      showToast(text);
    }
  });

  // Rewarded Ad: Revive
  reviveAdBtn.addEventListener('click', async () => {
    if (adBusy) return;
    adBusy = true;
    reviveAdBtn.disabled = true;
    reviveAdStatus.classList.remove('hidden');
    reviveAdStatus.textContent = 'Loading rewarded ad…';

    const res = await (window.AutoRushAds
      ? window.AutoRushAds.showRewarded((sec) => { reviveAdStatus.textContent = `Demo ad: reviving in ${sec}s…`; })
      : Promise.resolve({ rewarded: true }));

    adBusy = false;
    if (res && res.rewarded) {
      reviveUsed = true;
      player.crashSpin = 0;
      player.shieldTimer = 2.6;
      player.hornCooldown = 0;
      // Clear immediate surrounding vehicles so revive feels fair
      obstacles = obstacles.filter((ob) => Math.abs(ob.y - player.y) > 210);
      state = STATE.PLAYING;
      lastTime = performance.now();
      syncOverlays();
      playChai();
      addPopup(player.x, player.y - 50, 'REVIVED!', '#4ade80');
    } else {
      reviveAdBtn.disabled = false;
      reviveAdStatus.classList.add('hidden');
      showToast('Ad closed early — try again!');
    }
  });

  document.getElementById('skipReviveBtn').addEventListener('click', () => {
    if (adBusy) return;
    finalizeGameOver();
  });

  // Rewarded Ad: 2x Run Coins
  doubleCoinsBtn.addEventListener('click', async () => {
    if (adBusy || runCoinsDoubled || runCoins <= 0) return;
    adBusy = true;
    doubleCoinsBtn.disabled = true;
    doubleAdStatus.classList.remove('hidden');
    doubleAdStatus.textContent = 'Loading rewarded ad…';

    const res = await (window.AutoRushAds
      ? window.AutoRushAds.showRewarded((sec) => { doubleAdStatus.textContent = `Demo ad: doubling in ${sec}s…`; })
      : Promise.resolve({ rewarded: true }));

    adBusy = false;
    doubleAdStatus.classList.add('hidden');
    if (res && res.rewarded) {
      save.coins += runCoins;
      addMissionProgress('coins', runCoins);
      runCoins *= 2;
      runCoinsDoubled = true;
      persist();
      overCoins.textContent = `+${runCoins}`;
      doubleCoinsBtn.classList.add('hidden');
      playChai();
      updateUI();
      showToast('2x Coins collected!');
    } else {
      doubleCoinsBtn.disabled = false;
      showToast('Ad not completed');
    }
  });

  // ---------- Simulation ----------
  function update(dt) {
    elapsed += dt;
    if (shakeTime > 0) {
      shakeTime = Math.max(0, shakeTime - dt);
      if (shakeTime === 0) shakeMag = 0;
    }
    if (hitstopTimer > 0) { hitstopTimer -= dt; return; }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      const pp = popups[i];
      pp.y -= 42 * dt; pp.life -= dt;
      if (pp.life <= 0) popups.splice(i, 1);
    }
    for (let i = hornWaves.length - 1; i >= 0; i--) {
      const hw = hornWaves[i];
      if (hw.delay > 0) { hw.delay -= dt; continue; }
      hw.r += 360 * dt; hw.y -= 85 * dt; hw.alpha = Math.max(0, 1 - hw.r / hw.maxR);
      if (hw.r >= hw.maxR) hornWaves.splice(i, 1);
    }

    if (state === STATE.MENU) {
      const md = 140 * dt;
      scrollOffset = (scrollOffset + md) % 90;
      buntingY += md;
      if (buntingY > height + 150) buntingY = -300;
      updateScenery(md);
      player.x = laneX(1);
      player.bob = Math.sin(elapsed * 8) * 1.5;
      return;
    }

    if (state === STATE.REVIVE || state === STATE.OVER) {
      player.crashSpin += (0.45 - player.crashSpin) * Math.min(1, dt * 8);
      return;
    }

    if (state !== STATE.PLAYING || subModal) return;

    baseSpeed = Math.min(540, 285 + distance * 0.16);
    const turbo = player.shieldTimer > 0 ? 92 : 0;
    currentSpeed += ((baseSpeed + turbo) - currentSpeed) * Math.min(1, dt * 5);

    const moveDist = currentSpeed * dt;
    distance += moveDist * 0.085;
    const di = Math.floor(distance);
    if (di > lastDistInt) {
      const gained = di - lastDistInt;
      addMissionProgress('dist', gained);
      if (save.theme === 'diwali') {
        save.stats.diwaliDist += gained;
        checkAchievements();
      }
      lastDistInt = di;
      if (di >= nextMilestone) {
        const label = nextMilestone >= 1000 ? `${nextMilestone}m — ROAD KING!` : (nextMilestone >= 500 ? `${nextMilestone}m — PRO!` : `${nextMilestone}m!`);
        addPopup(player.x, player.y - 64, label, '#fde047');
        burst(player.x, player.y - 30, '#fde047', 16);
        burst(player.x, player.y - 30, '#fb923c', 12);
        playMilestone();
        nextMilestone += 250;
      }
    }

    scrollOffset = (scrollOffset + moveDist) % 90;
    buntingY += moveDist;
    if (buntingY > height + 180) buntingY = -340 - Math.random() * 240;

    addScore(dt * 8 * combo);

    if (player.hornCooldown > 0) player.hornCooldown = Math.max(0, player.hornCooldown - dt);
    if (player.shieldTimer > 0) {
      player.shieldTimer = Math.max(0, player.shieldTimer - dt);
      if (Math.random() < 0.5) {
        particles.push({
          x: player.x + (Math.random() - 0.5) * 30, y: player.y + 32,
          vx: (Math.random() - 0.5) * 28, vy: 85 + Math.random() * 50,
          life: 0.28, maxLife: 0.28, size: 3 + Math.random() * 3, color: '#fde68a'
        });
      }
    }
    if (comboTimer > 0) {
      comboTimer -= dt;
      if (comboTimer <= 0) combo = 1;
    }

    const tx = laneX(player.lane);
    const dx = tx - player.x;
    player.x += dx * (1 - Math.exp(-16 * dt));
    player.tilt += (Math.max(-0.22, Math.min(0.22, dx * 0.004)) - player.tilt) * Math.min(1, dt * 14);
    player.bob = Math.sin(elapsed * 24) * 0.9;

    if (Math.random() < 0.24) {
      particles.push({
        x: player.x - 11 + (Math.random() - 0.5) * 4, y: player.y + 36,
        vx: (Math.random() - 0.5) * 16, vy: 68 + Math.random() * 38,
        life: 0.34, maxLife: 0.34, size: 2.5 + Math.random() * 3,
        color: save.theme === 'day' ? 'rgba(220,210,192,0.75)' : 'rgba(180,175,165,0.45)'
      });
    }

    updateScenery(moveDist);

    spawnDistAccum += moveDist;
    if (spawnDistAccum >= nextSpawnDist) {
      spawnDistAccum = 0;
      spawnWave();
    }

    // Pickups
    for (let i = pickups.length - 1; i >= 0; i--) {
      const pk = pickups[i];
      pk.x = laneX(pk.lane);
      pk.y += moveDist;
      const pdx = pk.x - player.x;
      const pdy = pk.y - player.y;
      const hr = pk.r + 25;
      if (pdx * pdx + pdy * pdy < hr * hr) {
        if (pk.type === 'coin') {
          save.coins += 1;
          runCoins += 1;
          addMissionProgress('coins', 1);
          const pts = 15 * combo;
          addScore(pts);
          playCoin(combo);
          burst(pk.x, pk.y, '#fbbf24', 8);
          addPopup(pk.x, pk.y - 18, `+${pts}`, '#fde68a');
        } else {
          chaiCount++;
          save.stats.chai += 1;
          addMissionProgress('chai', 1);
          checkAchievements();
          addScore(35 * combo);
          player.shieldTimer = SHIELD_DURATION;
          player.hornCooldown = 0;
          bumpCombo();
          playChai();
          burst(pk.x, pk.y, '#f59e0b', 16);
          addPopup(pk.x, pk.y - 26, 'CHAI TURBO!', '#fbbf24');
        }
        pickups.splice(i, 1);
        continue;
      }
      if (pk.y > height + 60) pickups.splice(i, 1);
    }

    // Obstacles
    const pHW = player.w * 0.36;
    const pHH = player.h * 0.39;
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const ob = obstacles[i];
      if (ob.flashed > 0) ob.flashed -= dt;
      if (ob.blasted) {
        ob.x += ob.vx * dt;
        ob.y += (ob.vy + currentSpeed * 0.4) * dt;
        ob.rot += ob.rotSpeed * dt;
        if (ob.y > height + 110 || ob.x < -90 || ob.x > width + 90) obstacles.splice(i, 1);
        continue;
      }
      ob.x = laneX(ob.lane);
      ob.y += (currentSpeed - ob.relSpeed) * dt;
      if (Math.abs(player.x - ob.x) < pHW + ob.w * 0.38 && Math.abs(player.y - ob.y) < pHH + ob.h * 0.4) {
        if (player.shieldTimer > 0) {
          ob.blasted = true;
          const dir = ob.x < player.x ? -1 : 1;
          ob.vx = dir * 340; ob.vy = -170; ob.rotSpeed = dir * 9;
          burst(ob.x, ob.y, '#fbbf24', 14);
          playTone('square', 280, 90, 0.12, 0.055);
          shake(0.14, 5);
          addScore(30 * combo);
          addMissionProgress('blasts', 1);
          addPopup(ob.x, ob.y - 22, 'SMASH!', '#fbbf24');
        } else {
          handleCrash();
          return;
        }
      }
      if (!ob.nearMissed && !ob.blasted && ob.y > player.y + 20) {
        const ld = Math.abs(ob.x - player.x);
        if (ld > laneW * 0.55 && ld < laneW * 1.18) {
          ob.nearMissed = true;
          nearMisses++;
          addMissionProgress('misses', 1);
          bumpCombo();
          const isPolice = ob.type === 'police';
          if (isPolice) {
            save.stats.police += 1;
            checkAchievements();
          }
          const pts = (isPolice ? 35 : 20) * combo;
          addScore(pts);
          playTone('sine', 360, isPolice ? 760 : 620, 0.12, 0.045);
          addPopup(player.x, player.y - 44, isPolice ? `NO CHALLAN! +${pts}` : `NEAR MISS +${pts}`, isPolice ? '#60a5fa' : '#34d399');
        }
      }
      if (ob.y > height + 130) obstacles.splice(i, 1);
    }

    updateUI();
  }

  function updateScenery(md) {
    scenery.forEach((s) => {
      s.y += md;
      if (s.y > height + 90) {
        s.y = -60 - Math.random() * 26;
        s.size = 18 + Math.random() * 12;
        s.colorIdx = Math.floor(Math.random() * 4);
      }
    });
  }

  // ---------- Drawing ----------
  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }

  function drawRoad(pal) {
    ctx.fillStyle = pal.grassOuter;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = pal.grassStripe;
    for (let y = -90 + scrollOffset; y < height + 90; y += 90) {
      ctx.fillRect(0, y, roadLeft, 40);
      ctx.fillRect(roadRight, y, width - roadRight, 40);
    }

    const ww = Math.min(22, Math.max(10, roadLeft * 0.36));
    ctx.fillStyle = pal.sidewalk;
    ctx.fillRect(roadLeft - ww, 0, ww, height);
    ctx.fillRect(roadRight, 0, ww, height);

    ctx.fillStyle = pal.road;
    ctx.fillRect(roadLeft, 0, roadW, height);

    ctx.fillStyle = pal.roadGrain;
    for (let i = 0; i < 24; i++) {
      const tx = roadLeft + ((i * 97) % Math.max(10, roadW - 14)) + 4;
      const ty = (i * 61 + scrollOffset * 2) % height;
      ctx.fillRect(tx, ty, 3, 14);
    }

    const cw = 7, seg = 45;
    for (let y = -seg * 2 + scrollOffset; y < height + seg; y += seg) {
      const idx = Math.floor((y - scrollOffset) / seg);
      ctx.fillStyle = idx % 2 === 0 ? pal.curbA : pal.curbB;
      ctx.fillRect(roadLeft - cw, y, cw, seg);
      ctx.fillRect(roadRight, y, cw, seg);
    }

    ctx.fillStyle = pal.roadEdge;
    ctx.fillRect(roadLeft + 3, 0, 2, height);
    ctx.fillRect(roadRight - 5, 0, 2, height);

    ctx.fillStyle = pal.laneLine;
    for (let d = 1; d <= 2; d++) {
      const lx = roadLeft + laneW * d - 2;
      for (let y = -90 + scrollOffset; y < height + 90; y += 90) {
        rr(lx, y, 4, 46, 2);
        ctx.fill();
      }
    }

    // Subtle speed lines during Chai Turbo
    if (player.shieldTimer > 0 && state === STATE.PLAYING) {
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.25)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 10; i++) {
        const sx = roadLeft + ((i * 73) % roadW);
        const sy = (elapsed * 900 + i * 110) % height;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx, sy + 36);
        ctx.stroke();
      }
    }
  }

  function drawScenery(pal) {
    // Twinkling clay diyas along sidewalks in Diwali Night mode
    if (save.theme === 'diwali') {
      const step = 90;
      for (let y = -step + scrollOffset; y < height + step; y += step) {
        [-1, 1].forEach((side, idx) => {
          const dx = side === -1 ? roadLeft - 14 : roadRight + 14;
          const flick = 0.8 + Math.sin(elapsed * 12 + y * 0.08 + idx) * 0.2;
          ctx.fillStyle = `rgba(251, 191, 36, ${0.22 * flick})`;
          ctx.beginPath(); ctx.arc(dx, y, 16 * flick, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#9a3412';
          ctx.beginPath(); ctx.ellipse(dx, y + 1, 5.5, 3.5, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#fef08a';
          ctx.beginPath(); ctx.arc(dx, y - 1, 2.6 * flick, 0, Math.PI * 2); ctx.fill();
        });
      }
    }
    if (roadLeft < 24) return;
    scenery.forEach((s) => {
      const x = s.side === -1 ? Math.max(12, roadLeft - s.offset) : Math.min(width - 12, roadRight + s.offset);
      const y = s.y;
      if (s.type === 'tree') {
        ctx.fillStyle = pal.shadow;
        ctx.beginPath(); ctx.ellipse(x + 5, y + 6, s.size * 0.9, s.size * 0.72, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = pal.treeDark;
        ctx.beginPath(); ctx.arc(x, y, s.size * 0.85, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = pal.treeMid;
        ctx.beginPath(); ctx.arc(x - 3, y - 3, s.size * 0.65, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = pal.treeLight;
        ctx.beginPath(); ctx.arc(x - 5, y - 5, s.size * 0.36, 0, Math.PI * 2); ctx.fill();
      } else if (s.type === 'lamp') {
        const px = s.side === -1 ? roadLeft - 14 : roadRight + 14;
        ctx.fillStyle = pal.lampGlow;
        ctx.beginPath(); ctx.arc(px + (s.side === -1 ? 10 : -10), y, 32, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#78716c'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(px, y); ctx.lineTo(px + (s.side === -1 ? 12 : -12), y); ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.arc(px + (s.side === -1 ? 12 : -12), y, 3.2, 0, Math.PI * 2); ctx.fill();
      } else if (s.type === 'stall' && roadLeft > 58) {
        const sx = s.side === -1 ? roadLeft - 52 : roadRight + 24;
        ctx.fillStyle = pal.shadow;
        ctx.fillRect(sx + 4, y - 20, 28, 50);
        ctx.fillStyle = pal.bunting[s.colorIdx];
        rr(sx, y - 25, 28, 50, 4); ctx.fill();
        ctx.fillStyle = 'rgba(255,248,232,0.72)';
        for (let sy = y - 16; sy < y + 22; sy += 12) ctx.fillRect(sx, sy, 28, 4);
      }
    });
  }

  function drawBunting(pal) {
    if (buntingY < -40 || buntingY > height + 40) return;
    ctx.save();
    ctx.strokeStyle = save.theme === 'day' ? 'rgba(60,42,24,0.45)' : 'rgba(255,235,190,0.42)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(roadLeft - 14, buntingY);
    ctx.quadraticCurveTo(width / 2, buntingY + 22, roadRight + 14, buntingY);
    ctx.stroke();
    const n = 10;
    for (let i = 1; i < n; i++) {
      const t = i / n;
      const fx = (roadLeft - 14) + (roadRight - roadLeft + 28) * t;
      const fy = buntingY + 4 * t * (1 - t) * 22;
      if (save.theme === 'diwali') {
        const glow = 0.78 + Math.sin(elapsed * 9 + i * 1.1) * 0.22;
        ctx.fillStyle = i % 2 === 0 ? `rgba(254, 240, 138, ${0.35 * glow})` : `rgba(244, 63, 94, ${0.3 * glow})`;
        ctx.beginPath(); ctx.arc(fx, fy + 4, 10 * glow, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = pal.bunting[i % pal.bunting.length];
        ctx.beginPath(); ctx.arc(fx, fy + 4, 4.2, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = pal.bunting[i % pal.bunting.length];
        ctx.beginPath(); ctx.moveTo(fx - 7.5, fy); ctx.lineTo(fx + 7.5, fy); ctx.lineTo(fx, fy + 14); ctx.closePath(); ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawPlayer(pal) {
    const sk = getSkin();
    ctx.save();
    ctx.translate(player.x, player.y + player.bob);
    ctx.rotate(player.tilt + player.crashSpin);

    // Headlight beam
    const g = ctx.createLinearGradient(0, -30, 0, -160);
    g.addColorStop(0, pal.headlight);
    g.addColorStop(1, 'rgba(255,235,150,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-12, -26); ctx.lineTo(-40, -160); ctx.lineTo(40, -160); ctx.lineTo(12, -26); ctx.closePath(); ctx.fill();

    // Shield aura
    if (player.shieldTimer > 0) {
      const p = 1 + Math.sin(elapsed * 16) * 0.06;
      ctx.save();
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 3.2;
      ctx.globalAlpha = Math.min(1, player.shieldTimer) * 0.9;
      ctx.beginPath(); ctx.ellipse(0, 0, 34 * p, 46 * p, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(251,191,36,0.16)'; ctx.fill();
      ctx.restore();
    }

    // Shadow
    ctx.fillStyle = pal.shadow;
    rr(-21, -26, 46, 66, 15); ctx.fill();

    // Tires
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(-24, 13, 6, 16);
    ctx.fillRect(18, 13, 6, 16);
    ctx.fillRect(-3.5, -36, 7, 10);

    // Body
    ctx.fillStyle = sk.body;
    ctx.beginPath();
    ctx.moveTo(-15, -24); ctx.quadraticCurveTo(0, -37, 15, -24);
    ctx.lineTo(22, -4); ctx.lineTo(22, 29);
    ctx.quadraticCurveTo(22, 34, 15, 34);
    ctx.lineTo(-15, 34);
    ctx.quadraticCurveTo(-22, 34, -22, 29);
    ctx.lineTo(-22, -4); ctx.closePath(); ctx.fill();

    // Fender strip
    ctx.fillStyle = sk.fender;
    ctx.beginPath();
    ctx.moveTo(-11, -23); ctx.quadraticCurveTo(0, -33, 11, -23);
    ctx.lineTo(13, -14); ctx.lineTo(-13, -14); ctx.closePath(); ctx.fill();

    // Windshield
    ctx.fillStyle = '#0f172a';
    rr(-15, -18, 30, 11, 4); ctx.fill();
    ctx.fillStyle = 'rgba(186,230,253,0.5)';
    ctx.beginPath(); ctx.moveTo(-12, -17); ctx.lineTo(-2, -17); ctx.lineTo(-7, -8); ctx.lineTo(-13, -8); ctx.closePath(); ctx.fill();

    // Canopy
    ctx.fillStyle = sk.canopy;
    rr(-20, -10, 40, 40, 9); ctx.fill();
    ctx.fillStyle = sk.stripe;
    rr(-15, -5, 30, 30, 6); ctx.fill();
    ctx.strokeStyle = sk.rib; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-14, 4); ctx.lineTo(14, 4); ctx.moveTo(-14, 15); ctx.lineTo(14, 15); ctx.stroke();

    // Headlight & mirrors
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath(); ctx.ellipse(0, -29, 5, 3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(-25, -15, 4, 3); ctx.fillRect(21, -15, 4, 3);

    // Tail lights
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-17, 31, 8, 3); ctx.fillRect(9, 31, 8, 3);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(-6, 31.5, 12, 2.5);
    ctx.restore();
  }

  function drawObstacle(ob, pal) {
    ctx.save();
    ctx.translate(ob.x, ob.y);
    ctx.rotate(ob.rot);
    if (ob.type === 'barricade') {
      ctx.fillStyle = pal.shadow; rr(-23, -8, 50, 22, 4); ctx.fill();
      ctx.fillStyle = '#292524'; ctx.fillRect(-20, 8, 5, 7); ctx.fillRect(15, 8, 5, 7);
      ctx.fillStyle = '#f8fafc'; rr(-25, -11, 50, 20, 4); ctx.fill();
      ctx.fillStyle = '#ea580c';
      for (let sx = -20; sx < 22; sx += 15) {
        ctx.beginPath(); ctx.moveTo(sx, -11); ctx.lineTo(sx + 8, -11); ctx.lineTo(sx + 3, 9); ctx.lineTo(sx - 5, 9); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = Math.sin(elapsed * 10 + ob.lane) > 0 ? '#facc15' : '#92400e';
      ctx.beginPath(); ctx.arc(0, -11, 4, 0, Math.PI * 2); ctx.fill();
    } else if (ob.type === 'cow') {
      // Soft shadow
      ctx.fillStyle = pal.shadow;
      ctx.beginPath(); ctx.ellipse(2, 5, 22, 16, 0, 0, Math.PI * 2); ctx.fill();
      // Wagging tail
      const wag = Math.sin(elapsed * 8 + ob.lane) * 5;
      ctx.strokeStyle = '#d6d3d1'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-20, 0); ctx.quadraticCurveTo(-28, wag, -26, 10 + wag * 0.4); ctx.stroke();
      // Cream cow body
      ctx.fillStyle = '#fafaf9';
      rr(-20, -13, 38, 26, 12); ctx.fill();
      // Brown spots
      ctx.fillStyle = '#92400e';
      ctx.beginPath(); ctx.ellipse(-7, -2, 7, 5, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(4, 6, 6, 4.5, -0.2, 0, Math.PI * 2); ctx.fill();
      // Head + horns + brass bell collar
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(10, -11, 4, 22);
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(12, 12, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f5f5f4';
      ctx.beginPath(); ctx.ellipse(19, 0, 9, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fca5a5';
      ctx.beginPath(); ctx.ellipse(24, 0, 4, 5.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#78716c'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(16, -8); ctx.lineTo(13, -15); ctx.moveTo(16, 8); ctx.lineTo(13, 15); ctx.stroke();
      // Cute dark eyes
      ctx.fillStyle = '#1c1917';
      ctx.beginPath(); ctx.arc(20, -4, 1.5, 0, Math.PI * 2); ctx.arc(20, 4, 1.5, 0, Math.PI * 2); ctx.fill();
    } else if (ob.type === 'police') {
      // Shadow
      ctx.fillStyle = pal.shadow;
      ctx.beginPath(); ctx.ellipse(2, 6, 18, 12, 0, 0, Math.PI * 2); ctx.fill();
      // Traffic cone beside officer
      ctx.fillStyle = '#ea580c';
      ctx.beginPath(); ctx.moveTo(-18, 11); ctx.lineTo(-9, 11); ctx.lineTo(-13.5, -2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-16, 3, 5, 2.5);
      // Officer shoulders (crisp white Indian traffic police shirt & navy belt/shoulders)
      ctx.fillStyle = '#f8fafc';
      rr(-4, -9, 22, 18, 8); ctx.fill();
      ctx.fillStyle = '#1e3a8a';
      ctx.fillRect(-3, -6, 6, 12);
      // Waving glowing orange baton!
      const wave = Math.sin(elapsed * 12 + ob.lane) * 0.45;
      ctx.save();
      ctx.translate(16, -2);
      ctx.rotate(wave);
      ctx.fillStyle = '#fb923c';
      rr(-2, -16, 4.5, 16, 2); ctx.fill();
      ctx.fillStyle = 'rgba(251, 146, 60, 0.35)';
      ctx.beginPath(); ctx.arc(0, -14, 7, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // Navy peaked cap
      ctx.fillStyle = '#1e3a8a';
      ctx.beginPath(); ctx.arc(7, 0, 7.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.arc(7, -1, 5.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.ellipse(7, 6.5, 6, 2.6, 0, 0, Math.PI * 2); ctx.fill();
      // Blinking whistle/signal ring
      const pulse = 1 + Math.sin(elapsed * 10) * 0.18;
      ctx.strokeStyle = 'rgba(96, 165, 250, 0.55)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(7, 0, 14 * pulse, 0, Math.PI * 2); ctx.stroke();
    } else if (ob.type === 'scooter') {
      ctx.fillStyle = pal.shadow; ctx.beginPath(); ctx.ellipse(3, 3, 12, 22, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = ob.color; rr(-9, -22, 18, 44, 8); ctx.fill();
      ctx.fillStyle = '#1c1917'; ctx.fillRect(-14, -12, 28, 4);
      ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.ellipse(0, 1, 11, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(0, -1, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ef4444'; ctx.fillRect(-4, 19, 8, 3);
    } else if (ob.type === 'tempo') {
      ctx.fillStyle = pal.shadow; rr(-21, -35, 48, 76, 8); ctx.fill();
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(-25, -28, 4, 15); ctx.fillRect(21, -28, 4, 15);
      ctx.fillRect(-25, 14, 4, 15); ctx.fillRect(21, 14, 4, 15);
      ctx.fillStyle = '#e7dfd1'; rr(-22, -11, 44, 49, 6); ctx.fill();
      ctx.strokeStyle = 'rgba(120,100,72,0.3)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-20, 5); ctx.lineTo(20, 5); ctx.moveTo(-20, 22); ctx.lineTo(20, 22); ctx.stroke();
      ctx.fillStyle = ob.color; rr(-22, -38, 44, 29, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.2)'; rr(-16, -29, 32, 13, 3); ctx.fill();
      ctx.fillStyle = ob.flashed > 0 ? '#fde047' : '#ef4444';
      ctx.fillRect(-18, 34, 10, 4); ctx.fillRect(8, 34, 10, 4);
    } else {
      ctx.fillStyle = pal.shadow; rr(-23, -50, 52, 108, 9); ctx.fill();
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(-27, -38, 4, 18); ctx.fillRect(23, -38, 4, 18);
      ctx.fillRect(-27, 24, 4, 18); ctx.fillRect(23, 24, 4, 18);
      ctx.fillStyle = ob.color; rr(-25, -54, 50, 108, 8); ctx.fill();
      ctx.fillStyle = '#f5ead6'; rr(-21, -46, 42, 88, 6); ctx.fill();
      ctx.fillStyle = 'rgba(194,59,43,0.25)'; ctx.fillRect(-15, -24, 30, 3); ctx.fillRect(-15, 6, 30, 3);
      ctx.fillStyle = '#d6c8b2'; rr(-12, -14, 24, 15, 3); ctx.fill();
      ctx.fillStyle = '#facc15'; ctx.fillRect(-23, 47, 46, 3.5);
      ctx.fillStyle = ob.flashed > 0 ? '#fde047' : '#ff4d4d';
      ctx.fillRect(-21, 50, 11, 4); ctx.fillRect(10, 50, 11, 4);
    }
    ctx.restore();
  }

  function drawPickup(pk) {
    const bob = Math.sin(elapsed * 6 + pk.bobOffset) * 3;
    ctx.save();
    ctx.translate(pk.x, pk.y + bob);
    if (pk.type === 'coin') {
      ctx.fillStyle = 'rgba(251,191,36,0.24)';
      ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath(); ctx.arc(0, 0, 11.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(-1, -1, 8.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#92400e';
      ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('₹', 0, 0.5);
    } else {
      ctx.fillStyle = 'rgba(251,191,36,0.28)';
      ctx.beginPath(); ctx.arc(0, 0, 22 + Math.sin(elapsed * 10) * 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath(); ctx.moveTo(-9, -10); ctx.lineTo(9, -10); ctx.lineTo(7, 11); ctx.lineTo(-7, 11); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#b45309';
      ctx.beginPath(); ctx.moveTo(-7.5, -3); ctx.lineTo(7.5, -3); ctx.lineTo(6, 9.5); ctx.lineTo(-6, 9.5); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(254,243,199,0.88)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-3, -13); ctx.quadraticCurveTo(-5, -18, -2, -21);
      ctx.moveTo(3, -13); ctx.quadraticCurveTo(1, -18, 4, -21); ctx.stroke();
    }
    ctx.restore();
  }

  function draw() {
    const pal = getPalette();
    ctx.save();
    if (shakeTime > 0 && shakeMag > 0) {
      ctx.translate((Math.random() - 0.5) * shakeMag * 2, (Math.random() - 0.5) * shakeMag * 2);
    }
    drawRoad(pal);
    drawScenery(pal);
    pickups.forEach(drawPickup);
    obstacles.forEach((ob) => drawObstacle(ob, pal));
    hornWaves.forEach((hw) => {
      if (hw.delay > 0) return;
      ctx.save();
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3.5; ctx.globalAlpha = hw.alpha * 0.85;
      ctx.beginPath(); ctx.arc(hw.x, hw.y, hw.r, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();
      ctx.restore();
    });
    drawPlayer(pal);
    drawBunting(pal);
    particles.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });
    popups.forEach((pp) => {
      ctx.save();
      ctx.globalAlpha = Math.min(1, (pp.life / pp.maxLife) * 1.4);
      ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 3.5; ctx.strokeStyle = pal.popupFill; ctx.strokeText(pp.text, pp.x, pp.y);
      ctx.fillStyle = pp.color; ctx.fillText(pp.text, pp.x, pp.y);
      ctx.restore();
    });
    ctx.restore();
  }

  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    update(dt);
    draw();
    requestAnimationFrame(loop);
  }

  // Android hardware back button handling (via Capacitor App plugin if installed later)
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state === STATE.PLAYING) {
      state = STATE.PAUSED;
      syncOverlays();
    }
  });

  // Boot
  applyTheme();
  resize();
  initScenery();
  player.x = laneX(1);
  checkAchievements();
  updateUI();
  syncOverlays();
  if (window.AutoRushAds) {
    window.AutoRushAds.init().then(() => window.AutoRushAds.showBanner());
  }
  window.addEventListener('resize', () => {
    resize();
    if (state !== STATE.PLAYING) player.x = laneX(player.lane);
  });
  requestAnimationFrame(loop);
})();
