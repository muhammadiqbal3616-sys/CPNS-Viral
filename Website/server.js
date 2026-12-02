/**
 * VIRAL CPNS SQUAD - Central Web & Database Server
 * - Menyajikan aplikasi web lokal & LAN (HP, Laptop, Tablet).
 * - Central Server Database: Menyimpan akumulasi EXP, Leveling RPG (Lv 1-20), Daily EXP Cap (400 EXP/hari),
 *   dan Task Harian (Streak Igniter 9 Soal) secara permanen di server & cloud database (Supabase).
 * - Mencegah kecurangan / manipulasi data lokal (cookies/localStorage) antar-perangkat.
 */

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const os = require('os');
const vm = require('vm');
let WebSocket;
try {
  WebSocket = require('ws');
} catch (e) {
  try {
    WebSocket = require(path.join(__dirname, 'node_modules', 'ws'));
  } catch (err) {
    console.warn('[WebSocket] Module ws belum terinstal:', err.message);
  }
}

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = __dirname;
const DB_PATH = path.join(PUBLIC_DIR, 'data', 'server_database.json');

// Supabase Configuration
const SUPABASE_CONFIG = {
  url: 'https://ilthrficrsoxcwvjmniy.supabase.co',
  anonKey: 'sb_publishable_2jjfEsJIzhOZ-uknP2cz8A_va687JSt'
};

// =============================================================================
// 1. KURVA LEVEL & PROGRESSION TITLES (Level 1 s.d. Level 20 MAX = 6.000 EXP)
// =============================================================================
const LEVEL_TABLE = [
  { level: 1,  tier: 1, tierName: '🌱 Pejuang Baru', title: '🌱 Pejuang Baru', expNeeded: 120, totalExp: 0 },
  { level: 2,  tier: 1, tierName: '🌱 Pejuang Baru', title: '⚔️ Kadet Terlatih', expNeeded: 140, totalExp: 120 },
  { level: 3,  tier: 2, tierName: '🛡️ Calon Terlatih', title: '🛡️ Penjaga Ambang Batas', expNeeded: 160, totalExp: 260 },
  { level: 4,  tier: 2, tierName: '🛡️ Calon Terlatih', title: '📖 Penjelajah Modul', expNeeded: 180, totalExp: 420 },
  { level: 5,  tier: 2, tierName: '🛡️ Calon Terlatih', title: '🔍 Analis Soal Muda', expNeeded: 200, totalExp: 600 },
  { level: 6,  tier: 3, tierName: '⚡ Taktisi Teruji', title: '⚡ Taktisi TIU Cepat', expNeeded: 220, totalExp: 800 },
  { level: 7,  tier: 3, tierName: '⚡ Taktisi Teruji', title: '🏛️ Pengawal Konstitusi', expNeeded: 240, totalExp: 1020 },
  { level: 8,  tier: 3, tierName: '⚡ Taktisi Teruji', title: '🎯 Penembak Jitu Passing Grade', expNeeded: 260, totalExp: 1260 },
  { level: 9,  tier: 3, tierName: '⚡ Taktisi Teruji', title: '💼 Calon Birokrat Unggul', expNeeded: 280, totalExp: 1520 },
  { level: 10, tier: 4, tierName: '🎖️ Spesialis Ujian', title: '🎖️ Penguasa Tryout Akbar', expNeeded: 310, totalExp: 1800 },
  { level: 11, tier: 4, tierName: '🎖️ Spesialis Ujian', title: '🔥 Veteran Drill Tanpa Henti', expNeeded: 340, totalExp: 2110 },
  { level: 12, tier: 4, tierName: '🎖️ Spesialis Ujian', title: '🧠 Mental Baja CASN', expNeeded: 370, totalExp: 2450 },
  { level: 13, tier: 4, tierName: '🎖️ Spesialis Ujian', title: '📊 Ahli Strategi TKP', expNeeded: 400, totalExp: 2820 },
  { level: 14, tier: 5, tierName: '🌟 Elit Ambang Batas', title: '🌟 Elit Ruang Ujian', expNeeded: 430, totalExp: 3220 },
  { level: 15, tier: 5, tierName: '🌟 Elit Ambang Batas', title: '💎 Kandidat Terpilih', expNeeded: 470, totalExp: 3650 },
  { level: 16, tier: 5, tierName: '🌟 Elit Ambang Batas', title: '🦅 Pandu Pertahanan Negara', expNeeded: 510, totalExp: 4120 },
  { level: 17, tier: 6, tierName: '👑 Master Legenda', title: '🏆 Jawara Simulasi CAT', expNeeded: 550, totalExp: 4630 },
  { level: 18, tier: 6, tierName: '👑 Master Legenda', title: '💫 Pengukir Rekor Tertinggi', expNeeded: 590, totalExp: 5180 },
  { level: 19, tier: 6, tierName: '👑 Master Legenda', title: '📜 Penggenggam SK Pengangkatan', expNeeded: 230, totalExp: 5770 },
  { level: 20, tier: 6, tierName: '👑 Master Legenda', title: '👑 Legenda Abdi Negara (MAX)', expNeeded: 0, totalExp: 6000 }
];

const DAILY_EXP_CAP = 400; // Batas EXP maksimal per hari
const DAILY_TASK_EXP = 200; // Reward pengerjaan 9 butir soal harian

function calculateLevelFromExp(totalExp) {
  let exp = Math.max(0, parseInt(totalExp) || 0);
  let cur = LEVEL_TABLE[0];
  for (let i = LEVEL_TABLE.length - 1; i >= 0; i--) {
    if (exp >= LEVEL_TABLE[i].totalExp) {
      cur = LEVEL_TABLE[i];
      break;
    }
  }

  const isMax = cur.level >= 20;
  const inLevel = isMax ? 0 : (exp - cur.totalExp);
  const needed = isMax ? 0 : cur.expNeeded;

  return {
    level: cur.level,
    inLevelExp: inLevel,
    nextLevelExp: needed,
    totalExp: exp,
    tierName: cur.tierName,
    unlockedTitle: cur.title,
    isMax
  };
}

// =============================================================================
// 2. SERVER DATABASE ENGINE (PERSISTEN & MUTLAK)
// =============================================================================
let db = {
  users: {},
  daily_records: {}, // [date]: { [username]: { expEarnedToday, answers: {}, completed: false, completedAt } }
  daily_questions: {}, // [date]: [ 9 soal ]
  friendships: {}, // [username]: [ friend usernames ]
  friend_requests: {}, // [username]: { incoming: [], outgoing: [] }
  social_notifications: {} // [username]: [ notifications ]
};

function initDatabase() {
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf8');
      db = JSON.parse(raw);
      if (!db.users) db.users = {};
      if (!db.daily_records) db.daily_records = {};
      if (!db.daily_questions) db.daily_questions = {};
      if (!db.friendships) db.friendships = {};
      if (!db.friend_requests) db.friend_requests = {};
      if (!db.social_notifications) db.social_notifications = {};
      console.log('📦 [Database] Database server dimuat dari:', DB_PATH);
    } else {
      saveDatabase();
      console.log('📦 [Database] Database server baru diinisialisasi.');
    }
  } catch (err) {
    console.error('❌ [Database] Gagal memuat database server:', err);
  }
}

function saveDatabase() {
  try {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
  } catch (err) {
    console.error('❌ [Database] Gagal menyimpan database server:', err);
  }
}

// =============================================================================
// 3. MASTER BANK SOAL & GENERATOR 9 SOAL HARIAN DETERMINISTIK
// =============================================================================
let masterDrillQuestions = [];
function loadMasterBank() {
  try {
    // Task Harian (Global) HANYA menggunakan bank soal non-verified agar soal verified tidak pernah bocor
    const unverifiedPath = path.join(PUBLIC_DIR, 'unverified_drill_bank.js');
    if (fs.existsSync(unverifiedPath)) {
      const code = fs.readFileSync(unverifiedPath, 'utf8');
      const loaded = vm.runInNewContext(code + '\n; ALL_UNVERIFIED_DRILL_QUESTIONS;');
      masterDrillQuestions = Array.isArray(loaded)
        ? loaded.filter(q => q && q.isVerified !== true).map(q => ({ ...q, isVerified: false }))
        : [];
      console.log(`📚 [Master Bank Global] ${masterDrillQuestions.length} butir soal non-verified siap untuk Task Harian.`);
    }
  } catch (e) {
    console.error('❌ [Master Bank Global] Gagal memuat unverified_drill_bank.js:', e);
  }
}

function hashString32(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function createSeededRng(seedStr) {
  let a = hashString32(seedStr);
  return function () {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function normalizeQuestionSignature(html) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/^\s*\(Paket\s*\d+[^)]*\)\s*/i, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function getDeterministicDailyQuestions(dateStr) {
  if (!masterDrillQuestions || masterDrillQuestions.length === 0) {
    loadMasterBank();
  }

  const twk = masterDrillQuestions.filter(q => q.kategori === 'TWK');
  const tiu = masterDrillQuestions.filter(q => q.kategori === 'TIU');
  const tkp = masterDrillQuestions.filter(q => q.kategori === 'TKP');

  const pickUnique = (list, count, catSalt) => {
    if (!list.length) return [];
    const rng = createSeededRng(`DAILY_TASK_V2|${dateStr}|${catSalt}`);
    const indices = list.map((_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = indices[i];
      indices[i] = indices[j];
      indices[j] = tmp;
    }
    const res = [];
    const usedSigs = new Set();
    for (let i = 0; i < indices.length && res.length < count; i++) {
      const item = list[indices[i]];
      const sig = normalizeQuestionSignature(item.pertanyaan);
      if (sig && !usedSigs.has(sig)) {
        usedSigs.add(sig);
        res.push(item);
      }
    }
    return res;
  };

  const selected9 = [
    ...pickUnique(twk, 3, 'TWK'),
    ...pickUnique(tiu, 3, 'TIU'),
    ...pickUnique(tkp, 3, 'TKP')
  ];

  db.daily_questions[dateStr] = selected9;
  saveDatabase();
  return selected9;
}

// =============================================================================
// 4. SUPABASE CLOUD SYNC (BACKGROUND WORKER)
// =============================================================================
function syncUserToSupabase(userObj) {
  if (!userObj || !userObj.username) return;

  const postData = JSON.stringify({
    username: userObj.username.toLowerCase(),
    display_name: userObj.displayName || userObj.username,
    level: userObj.level || 1,
    current_exp: userObj.currentExp || 0,
    next_level_exp: userObj.nextLevelExp || 120,
    streak_days: userObj.streakDays !== undefined ? userObj.streakDays : 0,
    last_active_date: userObj.lastActiveDate || new Date().toISOString().split('T')[0]
  });

  const req = https.request(`${SUPABASE_CONFIG.url}/rest/v1/profiles?username=eq.${encodeURIComponent(userObj.username.toLowerCase())}`, {
    method: 'PATCH',
    headers: {
      'apikey': SUPABASE_CONFIG.anonKey,
      'Authorization': `Bearer ${SUPABASE_CONFIG.anonKey}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=representation'
    }
  }, (res) => {
    let body = '';
    res.on('data', d => body += d);
    res.on('end', () => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        // Success
      } else {
        // Jika belum ada row, buat via POST
        const insertReq = https.request(`${SUPABASE_CONFIG.url}/rest/v1/profiles`, {
          method: 'POST',
          headers: {
            'apikey': SUPABASE_CONFIG.anonKey,
            'Authorization': `Bearer ${SUPABASE_CONFIG.anonKey}`,
            'Content-Type': 'application/json'
          }
        }, () => {});
        insertReq.write(postData);
        insertReq.end();
      }
    });
  });

  req.on('error', (err) => {
    console.warn('⚠️ [Supabase Background Sync Error]:', err.message);
  });
  req.write(postData);
  req.end();
}

// =============================================================================
// 5. HELPER DATABASE USER STATE
// =============================================================================
function getOrCreateUser(username) {
  const u = (username || 'guest').toLowerCase().trim();
  if (!db.users[u]) {
    db.users[u] = {
      username: u,
      displayName: u.charAt(0).toUpperCase() + u.slice(1),
      totalExp: 0,
      currentExp: 0,
      nextLevelExp: 120,
      level: 1,
      streakDays: 0,
      equippedTitle: '🌱 Pejuang Baru',
      avatarImg: '',
      avatarColor: '#4F46E5',
      avatarBg: '#EEF2FF',
      lastActiveDate: new Date().toISOString().split('T')[0],
      lastDailyCompletedDate: null
    };
    saveDatabase();
  }
  return db.users[u];
}

function getDailyRecord(dateStr, username) {
  const u = (username || 'guest').toLowerCase().trim();
  if (!db.daily_records[dateStr]) {
    db.daily_records[dateStr] = {};
  }
  if (!db.daily_records[dateStr][u]) {
    db.daily_records[dateStr][u] = {
      date: dateStr,
      username: u,
      expEarnedToday: 0,
      dailyCap: DAILY_EXP_CAP,
      taskCompleted: false,
      answers: {},
      completedAt: null
    };
    saveDatabase();
  }
  return db.daily_records[dateStr][u];
}

// =============================================================================
// 6. REST API ROUTER & CONTROLLER
// =============================================================================
function handleApiRequest(req, res) {
  const urlObj = new URL(req.url, `http://${req.headers.host}`);
  const pathname = urlObj.pathname;
  const method = req.method;

  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  const sendJson = (statusCode, data) => {
    res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(data));
  };

  // Helper read JSON body
  const readBody = (callback) => {
    let bodyStr = '';
    req.on('data', chunk => bodyStr += chunk);
    req.on('end', () => {
      try {
        const parsed = bodyStr ? JSON.parse(bodyStr) : {};
        callback(null, parsed);
      } catch (err) {
        callback(err, null);
      }
    });
  };

  const _now = new Date();
  const todayStr = `${_now.getFullYear()}-${String(_now.getMonth() + 1).padStart(2, '0')}-${String(_now.getDate()).padStart(2, '0')}`;

  // ---------------------------------------------------------------------------
  // 0. GET /api/network-info (Deteksi IP LAN untuk Invite Link Live Sharing)
  // ---------------------------------------------------------------------------
  if (pathname === '/api/network-info') {
    return sendJson(200, {
      localIp: getLocalIP(),
      port: PORT
    });
  }

  // ---------------------------------------------------------------------------
  // A. GET /api/daily-task?username=...(&date=YYYY-MM-DD)
  // ---------------------------------------------------------------------------
  if (pathname === '/api/daily-task' && method === 'GET') {
    const username = urlObj.searchParams.get('username') || 'guest';
    const reqDate = urlObj.searchParams.get('date');
    const targetDate = (reqDate && /^\d{4}-\d{2}-\d{2}$/.test(reqDate)) ? reqDate : todayStr;
    const user = getOrCreateUser(username);
    const dailyRec = getDailyRecord(targetDate, username);
    const questions = getDeterministicDailyQuestions(targetDate);

    // Kirim soal (tanpa membocorkan kunci sebelum selesai, atau lengkap untuk pembahasan)
    return sendJson(200, {
      date: targetDate,
      username: user.username,
      dailyCap: DAILY_EXP_CAP,
      expEarnedToday: dailyRec.expEarnedToday,
      remainingExpCap: Math.max(0, DAILY_EXP_CAP - dailyRec.expEarnedToday),
      taskCompleted: dailyRec.taskCompleted,
      savedAnswers: dailyRec.answers || {},
      streakDays: user.streakDays !== undefined ? user.streakDays : 0,
      questions: questions.map((q, idx) => ({
        index: idx,
        id: q.id,
        kategori: q.kategori,
        subKategoriNama: q.subKategoriNama || q.namaKategori,
        pertanyaan: q.pertanyaan,
        pilihan: q.pilihan,
        kunci: dailyRec.taskCompleted ? q.kunci : undefined,
        pembahasan: dailyRec.taskCompleted ? q.pembahasan : undefined
      }))
    });
  }

  // ---------------------------------------------------------------------------
  // B. POST /api/save-daily-answer
  // ---------------------------------------------------------------------------
  if (pathname === '/api/save-daily-answer' && method === 'POST') {
    readBody((err, body) => {
      if (err || !body || !body.username || body.questionIndex === undefined) {
        return sendJson(400, { error: 'Payload tidak lengkap' });
      }

      const dailyRec = getDailyRecord(todayStr, body.username);
      if (dailyRec.taskCompleted) {
        return sendJson(200, { success: true, message: 'Task sudah diselesaikan sebelumnya', answers: dailyRec.answers });
      }

      dailyRec.answers[body.questionIndex] = body.answerIndex;
      saveDatabase();

      return sendJson(200, {
        success: true,
        answers: dailyRec.answers,
        totalAnswered: Object.keys(dailyRec.answers).length
      });
    });
    return;
  }

  // ---------------------------------------------------------------------------
  // C. POST /api/submit-daily-task
  // ---------------------------------------------------------------------------
  if (pathname === '/api/submit-daily-task' && method === 'POST') {
    readBody((err, body) => {
      if (err || !body || !body.username) {
        return sendJson(400, { error: 'Username diperlukan' });
      }

      const user = getOrCreateUser(body.username);
      const dailyRec = getDailyRecord(todayStr, body.username);

      if (dailyRec.taskCompleted) {
        return sendJson(200, {
          success: true,
          alreadyCompleted: true,
          message: 'Task harian hari ini sudah diselesaikan!',
          streakDays: user.streakDays,
          user
        });
      }

      // Tandai selesai
      dailyRec.taskCompleted = true;
      dailyRec.completedAt = new Date().toISOString();

      // Hitung reward EXP
      const remainingCap = Math.max(0, DAILY_EXP_CAP - dailyRec.expEarnedToday);
      const awardedExp = Math.min(DAILY_TASK_EXP, remainingCap);

      dailyRec.expEarnedToday += awardedExp;
      user.totalExp = (user.totalExp || 0) + awardedExp;

      // Update streak jika hari ini belum tercatat
      if (user.lastDailyCompletedDate !== todayStr) {
        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
        if (user.lastDailyCompletedDate === yesterday) {
          user.streakDays = (user.streakDays || 1) + 1;
        } else if (!user.lastDailyCompletedDate) {
          user.streakDays = 1;
        } else {
          user.streakDays = 1; // reset streak jika bolong
        }
        user.lastDailyCompletedDate = todayStr;
      }

      user.lastActiveDate = todayStr;

      // Recalculate level
      const levelMeta = calculateLevelFromExp(user.totalExp);
      const oldLevel = user.level || 1;
      user.level = levelMeta.level;
      user.currentExp = levelMeta.inLevelExp;
      user.nextLevelExp = levelMeta.nextLevelExp;

      saveDatabase();
      syncUserToSupabase(user);

      // Kirim kunci & pembahasan lengkap untuk review
      const questions = getDeterministicDailyQuestions(todayStr);

      return sendJson(200, {
        success: true,
        awardedExp,
        totalExp: user.totalExp,
        level: user.level,
        inLevelExp: user.currentExp,
        nextLevelExp: user.nextLevelExp,
        streakDays: user.streakDays,
        leveledUp: user.level > oldLevel,
        newTitle: levelMeta.unlockedTitle,
        expEarnedToday: dailyRec.expEarnedToday,
        remainingExpCap: Math.max(0, DAILY_EXP_CAP - dailyRec.expEarnedToday),
        questionsWithReview: questions
      });
    });
    return;
  }

  // ---------------------------------------------------------------------------
  // D. POST /api/award-exp (Untuk Tryout, Latihan, Kuis dengan Validasi Daily Cap)
  // ---------------------------------------------------------------------------
  if (pathname === '/api/award-exp' && method === 'POST') {
    readBody((err, body) => {
      if (err || !body || !body.username || !body.activityType) {
        return sendJson(400, { error: 'Payload tidak valid' });
      }

      const user = getOrCreateUser(body.username);
      const dailyRec = getDailyRecord(todayStr, body.username);

      // Tentukan bobot EXP dasar
      let baseExp = 0;
      switch (body.activityType) {
        case 'TO_FULL':
          baseExp = 140; // Tryout Akbar 110 Soal
          break;
        case 'TO_PARTIAL':
          baseExp = 50;  // Tryout 1 Pilar
          break;
        case 'LATIHAN_MARATHON':
          baseExp = 40;  // Latihan 15-20 Soal
          break;
        case 'LATIHAN_STANDARD':
          baseExp = 25;  // Latihan 10 Soal
          break;
        case 'LATIHAN_SPRINT':
          baseExp = 15;  // Latihan 3 Menit
          break;
        case 'QUIZ':
          baseExp = 15;  // Kuis Arena
          break;
        case 'GROUP_CONTRIBUTION':
          baseExp = 10;  // Kontribusi Grup
          break;
        default:
          baseExp = parseInt(body.customAmount) || 0;
      }

      const remainingCap = Math.max(0, DAILY_EXP_CAP - dailyRec.expEarnedToday);
      const awardedExp = Math.min(baseExp, remainingCap);
      const capReached = (dailyRec.expEarnedToday + awardedExp) >= DAILY_EXP_CAP;

      dailyRec.expEarnedToday += awardedExp;
      user.totalExp = (user.totalExp || 0) + awardedExp;
      user.lastActiveDate = todayStr;

      const oldLevel = user.level || 1;
      const levelMeta = calculateLevelFromExp(user.totalExp);
      user.level = levelMeta.level;
      user.currentExp = levelMeta.inLevelExp;
      user.nextLevelExp = levelMeta.nextLevelExp;

      saveDatabase();
      syncUserToSupabase(user);

      return sendJson(200, {
        success: true,
        baseExp,
        awardedExp,
        expEarnedToday: dailyRec.expEarnedToday,
        dailyCap: DAILY_EXP_CAP,
        remainingExpCap: Math.max(0, DAILY_EXP_CAP - dailyRec.expEarnedToday),
        capReached,
        totalExp: user.totalExp,
        level: user.level,
        inLevelExp: user.currentExp,
        nextLevelExp: user.nextLevelExp,
        leveledUp: user.level > oldLevel,
        unlockedTitle: levelMeta.unlockedTitle,
        modeBelajarMurni: remainingCap === 0
      });
    });
    return;
  }

  // ---------------------------------------------------------------------------
  // E. GET /api/daily-status?username=...
  // ---------------------------------------------------------------------------
  if (pathname === '/api/daily-status' && method === 'GET') {
    const username = urlObj.searchParams.get('username') || 'guest';
    const user = getOrCreateUser(username);
    const dailyRec = getDailyRecord(todayStr, username);

    return sendJson(200, {
      date: todayStr,
      username: user.username,
      dailyCap: DAILY_EXP_CAP,
      expEarnedToday: dailyRec.expEarnedToday,
      remainingExpCap: Math.max(0, DAILY_EXP_CAP - dailyRec.expEarnedToday),
      taskCompleted: dailyRec.taskCompleted,
      streakDays: user.streakDays !== undefined ? user.streakDays : 0,
      totalExp: user.totalExp || 0,
      level: user.level || 1,
      currentExp: user.currentExp || 0,
      nextLevelExp: user.nextLevelExp || 120,
      equippedTitle: user.equippedTitle || '🌱 Pejuang Baru',
      serverTime: new Date().toISOString()
    });
  }

  // ---------------------------------------------------------------------------
  // F. GET /api/user-profile?username=... & POST /api/update-profile
  // ---------------------------------------------------------------------------
  if (pathname === '/api/user-profile' && method === 'GET') {
    const username = urlObj.searchParams.get('username') || 'guest';
    const user = getOrCreateUser(username);
    return sendJson(200, { success: true, user });
  }

  if (pathname === '/api/update-profile' && method === 'POST') {
    readBody((err, body) => {
      if (err || !body || !body.username) {
        return sendJson(400, { error: 'Username diperlukan' });
      }
      const user = getOrCreateUser(body.username);
      if (body.displayName) user.displayName = body.displayName;
      if (body.equippedTitle) user.equippedTitle = body.equippedTitle;
      if (body.avatarImg !== undefined) user.avatarImg = body.avatarImg;
      if (body.avatarColor) user.avatarColor = body.avatarColor;
      if (body.avatarBg) user.avatarBg = body.avatarBg;

      saveDatabase();
      syncUserToSupabase(user);

      return sendJson(200, { success: true, user });
    });
    return;
  }

  // ---------------------------------------------------------------------------
  // G. SOCIAL & FRIENDS ENGINE API
  // ---------------------------------------------------------------------------

  // 1. GET /api/friends?username=...
  if (pathname === '/api/friends' && method === 'GET') {
    const username = (urlObj.searchParams.get('username') || '').toLowerCase().trim();
    if (!username) return sendJson(400, { error: 'Username diperlukan' });

    if (!db.friendships) db.friendships = {};
    if (!db.friend_requests) db.friend_requests = {};
    if (!db.social_notifications) db.social_notifications = {};

    const friendUsernames = db.friendships[username] || [];
    const friendsList = friendUsernames.map(u => {
      const uObj = getOrCreateUser(u);
      return {
        username: uObj.username,
        name: uObj.displayName || uObj.username,
        level: uObj.level || 1,
        totalExp: uObj.totalExp || 0,
        streakDays: uObj.streakDays || 0,
        equippedTitle: uObj.equippedTitle || '🌱 Pejuang Baru',
        avatarImg: uObj.avatarImg || '',
        lastActiveAt: uObj.lastActiveAt || uObj.lastActiveDate || null,
        currentActivity: uObj.currentActivity || 'Offline'
      };
    });

    const requests = db.friend_requests[username] || { incoming: [], outgoing: [] };
    const notifications = db.social_notifications[username] || [];

    return sendJson(200, {
      success: true,
      friends: friendsList,
      requests,
      notifications
    });
  }

  // 2. GET /api/search-users?q=...&current=...
  if (pathname === '/api/search-users' && method === 'GET') {
    const q = (urlObj.searchParams.get('q') || '').toLowerCase().trim();
    const current = (urlObj.searchParams.get('current') || '').toLowerCase().trim();

    const matches = [];
    Object.keys(db.users || {}).forEach(u => {
      if (u === current) return;
      const uObj = db.users[u];
      const matchU = u.includes(q);
      const matchN = (uObj.displayName || '').toLowerCase().includes(q);
      if (matchU || matchN || !q) {
        matches.push({
          username: uObj.username,
          name: uObj.displayName || uObj.username,
          level: uObj.level || 1,
          totalExp: uObj.totalExp || 0,
          equippedTitle: uObj.equippedTitle || '🌱 Pejuang Baru',
          avatarImg: uObj.avatarImg || ''
        });
      }
    });

    return sendJson(200, { success: true, users: matches });
  }

  // 3. POST /api/friends/request
  if (pathname === '/api/friends/request' && method === 'POST') {
    readBody((err, body) => {
      if (err || !body || !body.requester || !body.target) {
        return sendJson(400, { error: 'Requester dan target diperlukan' });
      }
      const reqU = body.requester.toLowerCase().trim();
      const tarU = body.target.toLowerCase().trim();

      if (reqU === tarU) return sendJson(400, { error: 'Tidak dapat menambahkan diri sendiri' });

      if (!db.friend_requests) db.friend_requests = {};
      if (!db.friend_requests[reqU]) db.friend_requests[reqU] = { incoming: [], outgoing: [] };
      if (!db.friend_requests[tarU]) db.friend_requests[tarU] = { incoming: [], outgoing: [] };

      // Cek apakah sudah ada request
      const existingOut = db.friend_requests[reqU].outgoing.some(r => r.targetUsername === tarU);
      if (!existingOut) {
        const reqItem = {
          id: 'req_' + Date.now(),
          targetUsername: tarU,
          targetName: body.targetName || tarU,
          createdAt: new Date().toISOString()
        };
        db.friend_requests[reqU].outgoing.push(reqItem);

        const incItem = {
          id: reqItem.id,
          senderUsername: reqU,
          senderName: body.requesterName || reqU,
          senderLevel: body.requesterLevel || 1,
          senderTitle: body.requesterTitle || '🌱 Pejuang Baru',
          createdAt: reqItem.createdAt
        };
        db.friend_requests[tarU].incoming.push(incItem);
        saveDatabase();
      }

      return sendJson(200, { success: true });
    });
    return;
  }

  // 4. POST /api/friends/respond
  if (pathname === '/api/friends/respond' && method === 'POST') {
    readBody((err, body) => {
      if (err || !body || !body.username || !body.senderUsername || !body.action) {
        return sendJson(400, { error: 'Data tidak lengkap' });
      }
      const myU = body.username.toLowerCase().trim();
      const senU = body.senderUsername.toLowerCase().trim();
      const action = body.action;

      if (!db.friend_requests) db.friend_requests = {};
      if (!db.friend_requests[myU]) db.friend_requests[myU] = { incoming: [], outgoing: [] };
      if (!db.friend_requests[senU]) db.friend_requests[senU] = { incoming: [], outgoing: [] };
      if (!db.friendships) db.friendships = {};
      if (!db.friendships[myU]) db.friendships[myU] = [];
      if (!db.friendships[senU]) db.friendships[senU] = [];

      // Hapus dari incoming myU dan outgoing senU
      db.friend_requests[myU].incoming = db.friend_requests[myU].incoming.filter(r => r.senderUsername !== senU);
      db.friend_requests[senU].outgoing = db.friend_requests[senU].outgoing.filter(r => r.targetUsername !== myU);

      if (action === 'accept') {
        if (!db.friendships[myU].includes(senU)) db.friendships[myU].push(senU);
        if (!db.friendships[senU].includes(myU)) db.friendships[senU].push(myU);
      }

      saveDatabase();
      return sendJson(200, { success: true });
    });
    return;
  }

  // 5. POST /api/friends/remove
  if (pathname === '/api/friends/remove' && method === 'POST') {
    readBody((err, body) => {
      if (err || !body || !body.username || !body.targetUsername) {
        return sendJson(400, { error: 'Data tidak lengkap' });
      }
      const myU = body.username.toLowerCase().trim();
      const tarU = body.targetUsername.toLowerCase().trim();

      if (db.friendships && db.friendships[myU]) {
        db.friendships[myU] = db.friendships[myU].filter(u => u !== tarU);
      }
      if (db.friendships && db.friendships[tarU]) {
        db.friendships[tarU] = db.friendships[tarU].filter(u => u !== myU);
      }

      saveDatabase();
      return sendJson(200, { success: true });
    });
    return;
  }

  // 6. POST /api/heartbeat (Online & Presence Status)
  if (pathname === '/api/heartbeat' && method === 'POST') {
    readBody((err, body) => {
      if (!err && body && body.username) {
        const u = getOrCreateUser(body.username);
        u.lastActiveAt = new Date().toISOString();
        if (body.activity) u.currentActivity = body.activity;
        saveDatabase();
      }
      return sendJson(200, { success: true });
    });
    return;
  }

  // 7. POST /api/social/nudge
  if (pathname === '/api/social/nudge' && method === 'POST') {
    readBody((err, body) => {
      if (!err && body && body.target) {
        const tarU = body.target.toLowerCase().trim();
        if (!db.social_notifications) db.social_notifications = {};
        if (!db.social_notifications[tarU]) db.social_notifications[tarU] = [];

        db.social_notifications[tarU].unshift({
          id: 'nudge_' + Date.now(),
          type: 'NUDGE',
          sender: body.sender,
          message: body.message || `@${body.sender} menyemangatimu untuk belajar hari ini! 🔥`,
          createdAt: new Date().toISOString()
        });
        saveDatabase();
      }
      return sendJson(200, { success: true });
    });
    return;
  }

  // 8. POST /api/social/invite-group
  if (pathname === '/api/social/invite-group' && method === 'POST') {
    readBody((err, body) => {
      if (!err && body && body.target) {
        const tarU = body.target.toLowerCase().trim();
        if (!db.social_notifications) db.social_notifications = {};
        if (!db.social_notifications[tarU]) db.social_notifications[tarU] = [];

        db.social_notifications[tarU].unshift({
          id: 'grp_inv_' + Date.now(),
          type: 'GROUP_INVITE',
          sender: body.sender,
          message: `@${body.sender} mengundangmu bergabung ke Grup Belajar [${body.groupName || 'Komunitas CPNS'}] 👥`,
          groupName: body.groupName,
          createdAt: new Date().toISOString()
        });
        saveDatabase();
      }
      return sendJson(200, { success: true });
    });
    return;
  }

  // 9. POST /api/social/invite-room
  if (pathname === '/api/social/invite-room' && method === 'POST') {
    readBody((err, body) => {
      if (!err && body && body.target) {
        const tarU = body.target.toLowerCase().trim();
        if (!db.social_notifications) db.social_notifications = {};
        if (!db.social_notifications[tarU]) db.social_notifications[tarU] = [];

        db.social_notifications[tarU].unshift({
          id: 'room_inv_' + Date.now(),
          type: 'ROOM_INVITE',
          sender: body.sender,
          message: `@${body.sender} mengajakmu masuk ke Quiz Arena / Live Canvas (Room: ${body.roomId || 'Umum'}) 🎮`,
          roomId: body.roomId,
          createdAt: new Date().toISOString()
        });
        saveDatabase();
      }
      return sendJson(200, { success: true });
    });
    return;
  }

  // 404 for unknown API
  return sendJson(404, { error: 'Endpoint API tidak ditemukan' });
}

// =============================================================================
// 7. STATIC FILE SERVER & HTTP ENGINE
// =============================================================================
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf'
};

function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const net of interfaces[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return 'localhost';
}

const server = http.createServer((req, res) => {
  // Tangani Request API
  if (req.url.startsWith('/api/')) {
    return handleApiRequest(req, res);
  }

  let reqPath = decodeURI(req.url.split('?')[0]);
  if (reqPath === '/') reqPath = '/index.html';

  const filePath = path.normalize(path.join(PUBLIC_DIR, reqPath));

  // Security check to prevent directory traversal
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    return res.end('403 Forbidden');
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      return res.end('404 Not Found');
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Access-Control-Allow-Origin': '*'
    });

    if (req.method === 'HEAD') {
      return res.end();
    }

    const stream = fs.createReadStream(filePath);
    stream.pipe(res);
  });
});

// Booting Server
initDatabase();
loadMasterBank();

// ============================================================================
// Real-time Live Sharing WebSocket Engine
// ============================================================================
const rooms = new Map();

function sendWsJson(ws, obj) {
  if (ws && ws.readyState === 1) { // 1 = OPEN
    try {
      ws.send(JSON.stringify(obj));
    } catch (e) {
      console.error('WS send error:', e);
    }
  }
}

function broadcastToRoom(roomId, obj, excludeWs = null) {
  const room = rooms.get(roomId);
  if (!room) return;

  const msg = JSON.stringify(obj);

  // Kirim ke host jika bukan excluded
  if (room.hostWs && room.hostWs !== excludeWs && room.hostWs.readyState === 1) {
    try { room.hostWs.send(msg); } catch (e) {}
  }

  // Kirim ke semua spectators
  for (const client of room.spectators) {
    if (client !== excludeWs && client.readyState === 1) {
      try { client.send(msg); } catch (e) {}
    }
  }
}

function cleanupClient(ws) {
  if (!ws.roomId) return;
  const room = rooms.get(ws.roomId);
  if (!room) return;

  if (ws.isHost) {
    console.log(`[LiveSharing] Host menutup room ${ws.roomId}`);
    broadcastToRoom(ws.roomId, {
      type: 'ROOM_CLOSED',
      message: 'Host telah mengakhiri sesi live sharing canvas.'
    }, ws);
    rooms.delete(ws.roomId);
  } else {
    room.spectators.delete(ws);
    console.log(`[LiveSharing] Spectator keluar dari ${ws.roomId} (Sisa: ${room.spectators.size})`);
    broadcastToRoom(ws.roomId, {
      type: 'SPECTATOR_COUNT',
      count: room.spectators.size
    });
  }

  ws.roomId = null;
  ws.isHost = false;
}

if (WebSocket) {
  const wss = new WebSocket.Server({ server });

  wss.on('connection', (ws) => {
    ws.roomId = null;
    ws.isHost = false;
    ws.userName = 'Peserta';

    ws.on('message', (data) => {
      try {
        const msg = JSON.parse(data.toString());

        if (msg.type === 'CREATE_ROOM') {
          const roomId = (msg.roomId || `CPNS-${Math.floor(1000 + Math.random() * 9000)}`).toUpperCase();
          
          // Bersihkan room lama jika host membuat room baru
          if (ws.roomId && rooms.has(ws.roomId) && rooms.get(ws.roomId).hostWs === ws) {
            broadcastToRoom(ws.roomId, { type: 'ROOM_CLOSED', message: 'Host telah menutup room ini.' });
            rooms.delete(ws.roomId);
          }

          ws.roomId = roomId;
          ws.isHost = true;
          ws.userName = msg.hostName || 'Host Cakaran';

          rooms.set(roomId, {
            roomId,
            hostWs: ws,
            hostName: ws.userName,
            activePageData: msg.activePageData || '',
            paperStyle: msg.paperStyle || 'grid',
            pageIndex: msg.pageIndex || 0,
            totalPages: msg.totalPages || 1,
            spectators: new Set(),
            createdAt: Date.now()
          });

          console.log(`[LiveSharing] Room dibuat: ${roomId} oleh ${ws.userName}`);
          sendWsJson(ws, {
            type: 'ROOM_CREATED',
            roomId,
            hostName: ws.userName
          });
        }

        else if (msg.type === 'JOIN_ROOM') {
          const targetRoomId = (msg.roomId || '').trim().toUpperCase();
          const room = rooms.get(targetRoomId);

          if (!room) {
            sendWsJson(ws, {
              type: 'ERROR',
              message: `Room "${targetRoomId}" tidak ditemukan atau siaran sudah berakhir.`
            });
            return;
          }

          ws.roomId = targetRoomId;
          ws.isHost = false;
          ws.userName = msg.userName || 'Penonton';

          room.spectators.add(ws);
          console.log(`[LiveSharing] ${ws.userName} bergabung ke room ${targetRoomId} (Total: ${room.spectators.size})`);

          // Balas ke spectator dengan data canvas & halaman host terkini
          sendWsJson(ws, {
            type: 'ROOM_JOINED',
            roomId: targetRoomId,
            hostName: room.hostName,
            activePageData: room.activePageData,
            paperStyle: room.paperStyle,
            pageIndex: room.pageIndex,
            totalPages: room.totalPages,
            spectatorCount: room.spectators.size
          });

          // Beritahu Host & penonton lain tentang perubahan jumlah penonton
          broadcastToRoom(targetRoomId, {
            type: 'SPECTATOR_COUNT',
            count: room.spectators.size
          });
        }

        else if (msg.type === 'HOST_CANVAS_UPDATE') {
          if (!ws.isHost || !ws.roomId) return;
          const room = rooms.get(ws.roomId);
          if (!room) return;

          room.activePageData = msg.activePageData;
          if (msg.paperStyle) room.paperStyle = msg.paperStyle;
          if (typeof msg.pageIndex === 'number') room.pageIndex = msg.pageIndex;
          if (typeof msg.totalPages === 'number') room.totalPages = msg.totalPages;

          // Siarkan update canvas ke semua spectator
          for (const client of room.spectators) {
            sendWsJson(client, {
              type: 'CANVAS_UPDATE',
              activePageData: msg.activePageData,
              paperStyle: room.paperStyle,
              pageIndex: room.pageIndex,
              totalPages: room.totalPages
            });
          }
        }

        else if (msg.type === 'HOST_CLEAR_CANVAS') {
          if (!ws.isHost || !ws.roomId) return;
          const room = rooms.get(ws.roomId);
          if (!room) return;

          room.activePageData = '';
          for (const client of room.spectators) {
            sendWsJson(client, { type: 'CANVAS_CLEARED' });
          }
        }

        else if (msg.type === 'LEAVE_ROOM') {
          cleanupClient(ws);
        }

      } catch (err) {
        console.error('[LiveSharing] Error handling WS message:', err);
      }
    });

    ws.on('close', () => {
      cleanupClient(ws);
    });
  });
} else {
  console.warn('[WebSocket] Layanan WebSocket dinonaktifkan (module ws tidak tersedia).');
}

server.listen(PORT, '0.0.0.0', () => {
  const localIP = getLocalIP();
  console.log('========================================================');
  console.log('🚀 VIRAL CPNS SQUAD - Central Server & Database Aktif!');
  console.log(`💻 Akses Lokal (Laptop): http://localhost:${PORT}`);
  console.log(`📱 Akses Squad (HP/LAN):  http://${localIP}:${PORT}`);
  console.log(`⚡ REST API Server:       http://${localIP}:${PORT}/api/daily-status`);
  console.log(`📡 WebSocket Real-time Live Canvas Ready!`);
  console.log('========================================================');
});
