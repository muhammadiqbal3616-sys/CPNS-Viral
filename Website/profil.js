/**
 * VIRAL CPNS SQUAD - Profil & Statistik RPG Engine
 * Ref: design.md & Rancangan_1_Statistik_Profil_Game.md
 */

// 1. Database Akun Bawaan (Kosong Murni - Semua Akun Disimpan di Database Supabase)
const SQUAD_LIST = [];

// Helper ambil seluruh squad (Murni dari Database Cloud & Cache Lokal)
function getAllSquadList() {
  try {
    const custom = JSON.parse(localStorage.getItem('cpns_custom_squad') || '[]');
    if (Array.isArray(custom)) {
      return custom;
    }
  } catch (e) {}
  return [];
}

let activeUser = null;
let userProfile = null;
let currentStatsFilter = 'ALL';
let selectedAvatarId = null;

// Helper ambil seluruh riwayat sesi terpadu dari berbagai modul
function getFilteredSessions(filter = currentStatsFilter) {
  if (!activeUser) return [];
  const username = activeUser.username;
  let all = [];

  // 1. Try Out (Verified & Unverified)
  try {
    const toRaw = localStorage.getItem(`cpns_tryout_history_${username}`);
    const toList = toRaw ? JSON.parse(toRaw) : [];
    toList.forEach(item => {
      let isVer = true;
      if (typeof TRYOUT_PACKAGES !== 'undefined') {
        const pkg = TRYOUT_PACKAGES.find(p => p.id === item.packageId);
        if (pkg && pkg.isVerified === false) isVer = false;
      }
      if (item.packageId && item.packageId.includes('UNVERIFIED')) isVer = false;

      all.push({
        ...item,
        sourceType: isVer ? 'TO_VERIFIED' : 'TO_UNVERIFIED',
        isVerified: isVer
      });
    });
  } catch (e) {}

  // 2. Latihan Drill
  try {
    const latRaw = localStorage.getItem(`cpns_latihan_history_${username}`);
    const latList = latRaw ? JSON.parse(latRaw) : [];
    latList.forEach(item => {
      all.push({
        ...item,
        sourceType: 'LATIHAN_DRILL'
      });
    });
  } catch (e) {}

  // 3. Quiz Arena Multiplayer
  try {
    const qRaw = localStorage.getItem(`cpns_quiz_history_${username}`);
    const qList = qRaw ? JSON.parse(qRaw) : [];
    qList.forEach(item => {
      all.push({
        ...item,
        sourceType: 'QUIZ_ARENA'
      });
    });
  } catch (e) {}

  all.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));

  if (filter === 'TO_ALL') {
    return all.filter(s => s.sourceType === 'TO_VERIFIED' || s.sourceType === 'TO_UNVERIFIED');
  } else if (filter === 'TO_VERIFIED') {
    return all.filter(s => s.sourceType === 'TO_VERIFIED');
  } else if (filter === 'TO_UNVERIFIED') {
    return all.filter(s => s.sourceType === 'TO_UNVERIFIED');
  } else if (filter === 'LATIHAN') {
    return all.filter(s => s.sourceType === 'LATIHAN_DRILL');
  } else if (filter === 'QUIZ') {
    return all.filter(s => s.sourceType === 'QUIZ_ARENA');
  }
  return all;
}

// Update badge count pada pil filter sumber
function updateFilterPillBadges() {
  const all = getFilteredSessions('ALL');
  const countAll = all.length;
  const countToAll = all.filter(s => s.sourceType === 'TO_VERIFIED' || s.sourceType === 'TO_UNVERIFIED').length;
  const countToVer = all.filter(s => s.sourceType === 'TO_VERIFIED').length;
  const countToUnver = all.filter(s => s.sourceType === 'TO_UNVERIFIED').length;
  const countLat = all.filter(s => s.sourceType === 'LATIHAN_DRILL').length;
  const countQuiz = all.filter(s => s.sourceType === 'QUIZ_ARENA').length;

  const elAll = document.getElementById('count_ALL');
  const elToAll = document.getElementById('count_TO_ALL');
  const elToVer = document.getElementById('count_TO_VERIFIED');
  const elToUnver = document.getElementById('count_TO_UNVERIFIED');
  const elLat = document.getElementById('count_LATIHAN');
  const elQuiz = document.getElementById('count_QUIZ');

  if (elAll) elAll.innerText = countAll;
  if (elToAll) elToAll.innerText = countToAll;
  if (elToVer) elToVer.innerText = countToVer;
  if (elToUnver) elToUnver.innerText = countToUnver;
  if (elLat) elLat.innerText = countLat;
  if (elQuiz) elQuiz.innerText = countQuiz;
}

// Handler klik filter pil
function setStatsFilter(filterId) {
  currentStatsFilter = filterId;
  const pills = document.querySelectorAll('.filter-pill');
  pills.forEach(p => {
    if (p.id === `pill_${filterId}`) p.classList.add('active');
    else p.classList.remove('active');
  });

  renderQuickStats();
  renderRadarPolygonChart();
  renderMasteryBars();
  renderDiagnostics();
  renderRiwayatCards();
}
window.setStatsFilter = setStatsFilter;

// 2. Inisialisasi Saat Dokumen Dimuat
document.addEventListener('DOMContentLoaded', async () => {
  loadAuthUser();

  // Sinkronisasi data cloud Supabase terlebih dahulu (Cross-Device Load)
  if (typeof loadCloudDataForUser === 'function') {
    try {
      await loadCloudDataForUser(activeUser.username);
    } catch (e) {
      console.warn('Cloud sync error on profil load:', e);
    }
  }

  loadUserProfile();
  initAvatarCatalogGrid();
  updateFilterPillBadges();
  renderHeroProfile();
  renderQuickStats();
  renderRadarPolygonChart();
  renderMasteryBars();
  renderDiagnostics();
  renderBadges();
  renderRiwayatCards();

  // Inisialisasi Super Analytics Engine (Multi-Filter, EWMA Predictor, 8 KPI, 7+ Grafik)
  if (typeof window.SuperAnalytics !== 'undefined' && activeUser && activeUser.username) {
    try {
      const uname = activeUser.username;
      const tryouts = JSON.parse(localStorage.getItem(`cpns_tryout_history_${uname}`) || '[]');
      const latihan = JSON.parse(localStorage.getItem(`cpns_latihan_history_${uname}`) || '[]');
      const quiz = JSON.parse(localStorage.getItem(`cpns_quiz_history_${uname}`) || '[]');
      let dailyTasks = [];
      if (typeof getSupabase === 'function' && getSupabase()) {
        try {
          const { data: dRows } = await getSupabase()
            .from('daily_task_history')
            .select('*')
            .eq('username', uname.toLowerCase())
            .order('task_date', { ascending: false })
            .limit(60);
          if (Array.isArray(dRows)) dailyTasks = dRows;
        } catch (e) {}
      }
      await window.SuperAnalytics.init({
        username: uname,
        profile: userProfile,
        tryouts,
        latihan,
        quiz,
        dailyTasks
      });
    } catch (e) {
      console.warn('[SuperAnalytics Init Warning]:', e);
    }
  }
});

// Pop-Up Modal Riwayat & Pembahasan (Tombol di Panel Profil Paling Atas)
function openHistoryModal() {
  const modal = document.getElementById('modalHistory');
  if (!modal) return;
  renderRiwayatCards();
  modal.style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function closeHistoryModal() {
  const modal = document.getElementById('modalHistory');
  if (modal) modal.style.display = 'none';
  document.body.style.overflow = '';
}

function setHistoryModalFilter(filterId) {
  currentStatsFilter = filterId || 'ALL';
  document.querySelectorAll('#historyModalFilterTabs .sa-chip').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.hfilter === currentStatsFilter);
  });
  renderRiwayatCards();
}

window.openHistoryModal = openHistoryModal;
window.closeHistoryModal = closeHistoryModal;
window.setHistoryModalFilter = setHistoryModalFilter;

// 3. Load Auth
function loadAuthUser() {
  const rawAuth = localStorage.getItem('cpns_auth_user');
  if (rawAuth) {
    try {
      activeUser = JSON.parse(rawAuth);
    } catch (e) {}
  }

  // Fallback jika belum login (untuk preview atau demo)
  if (!activeUser) {
    activeUser = {
      username: 'iqbal',
      displayName: 'Iqbal',
      role: 'Kandidat NIP',
      avatarColor: '#9B8BE8',
      avatarBg: '#EFEBFD'
    };
  }
}

// Helper Migrasi Data Antar Akun (Memindahkan & Menghapus Key Lama agar Anti-Duplikat)
function migrateUserData(fromUser, toUser, customDisplayName) {
  const oldU = String(fromUser || '').trim().toLowerCase();
  const newU = String(toUser || '').trim().toLowerCase();
  if (!oldU || !newU || oldU === newU) return true;

  const keyPairs = [
    [`cpns_tryout_records_${oldU}`, `cpns_tryout_records_${newU}`],
    [`cpns_tryout_history_${oldU}`, `cpns_tryout_history_${newU}`],
    [`cpns_latihan_history_${oldU}`, `cpns_latihan_history_${newU}`],
    [`cpns_quiz_history_${oldU}`, `cpns_quiz_history_${newU}`],
    [`cpns_survival_record_${oldU}`, `cpns_survival_record_${newU}`],
    [`cpns_equipped_lb_title_${oldU}`, `cpns_equipped_lb_title_${newU}`],
    [`cpns_ta_record_180_${oldU}`, `cpns_ta_record_180_${newU}`],
    [`cpns_ta_record_300_${oldU}`, `cpns_ta_record_300_${newU}`],
    [`cpns_ta_record_600_${oldU}`, `cpns_ta_record_600_${newU}`]
  ];

  // 1. Profil (pindah & hapus key lama)
  const fromProfileKey = `cpns_profile_${oldU}`;
  const toProfileKey = `cpns_profile_${newU}`;
  const rawP = localStorage.getItem(fromProfileKey);
  if (rawP) {
    try {
      const p = JSON.parse(rawP);
      p.username = newU;
      if (customDisplayName) p.displayName = customDisplayName;
      localStorage.setItem(toProfileKey, JSON.stringify(p));
      localStorage.removeItem(fromProfileKey);
    } catch (e) {}
  }

  // 2. Pindah semua key standar & hapus key lama
  keyPairs.forEach(([fromK, toK]) => {
    const val = localStorage.getItem(fromK);
    if (val !== null) {
      localStorage.setItem(toK, val);
      localStorage.removeItem(fromK);
    }
  });

  // 3. Pindah semua key daily task (cpns_daily_task_${oldU}_*) & hapus key lama
  try {
    const dailyPrefix = `cpns_daily_task_${oldU}_`;
    const toMove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(dailyPrefix)) toMove.push(k);
    }
    toMove.forEach(oldK => {
      const suffix = oldK.slice(dailyPrefix.length);
      localStorage.setItem(`cpns_daily_task_${newU}_${suffix}`, localStorage.getItem(oldK));
      localStorage.removeItem(oldK);
    });
  } catch (e) {}

  return true;
}

// Sinkronisasi Riwayat Tryout & Profil (Menjaga data Try Out part 29 yang telah dikerjakan)
function syncTryoutHistoryAndProfile(username) {
  const recordsKey = `cpns_tryout_records_${username}`;
  const historyKey = `cpns_tryout_history_${username}`;
  const profileKey = `cpns_profile_${username}`;

  let userRecords = {};
  let historyList = [];
  let profile = null;

  try {
    userRecords = JSON.parse(localStorage.getItem(recordsKey) || '{}');
  } catch (e) {}

  try {
    historyList = JSON.parse(localStorage.getItem(historyKey) || '[]');
  } catch (e) {}

  try {
    profile = JSON.parse(localStorage.getItem(profileKey) || 'null');
  } catch (e) {}

  if (!profile) {
    profile = {
      username: username,
      displayName: activeUser.displayName || username,
      level: 1,
      currentExp: 0,
      nextLevelExp: 150,
      streakDays: 0,
      totalQuestionsSolved: 0,
      totalCorrect: 0
    };
  }

  // 1. Backfill dari userRecords jika belum masuk ke historyList (misal TO Part 29 yang sudah selesai)
  let historyUpdated = false;
  if (userRecords && typeof userRecords === 'object') {
    Object.keys(userRecords).forEach(pkgId => {
      const rec = userRecords[pkgId];
      if (rec && !historyList.some(h => h.packageId === pkgId)) {
        let title = rec.packageTitle || pkgId;
        let file = `data/${pkgId}.json`;
        if (typeof TRYOUT_PACKAGES !== 'undefined') {
          const pkg = TRYOUT_PACKAGES.find(p => p.id === pkgId);
          if (pkg) {
            title = pkg.title;
            file = pkg.file;
          }
        }

        const twkCorrect = Math.round((rec.twkScore || 0) / 5);
        const tiuCorrect = Math.round((rec.tiuScore || 0) / 5);
        const tkpPerfectFives = Math.round((rec.tkpScore || 0) / 5);

        historyList.push({
          id: 'hist_' + pkgId,
          packageId: pkgId,
          packageTitle: title,
          packageFile: file,
          date: rec.date || new Date().toISOString(),
          totalScore: rec.totalScore || 0,
          twkScore: rec.twkScore || 0,
          tiuScore: rec.tiuScore || 0,
          tkpScore: rec.tkpScore || 0,
          twkCorrect: twkCorrect,
          twkWrong: Math.max(0, 30 - twkCorrect),
          tiuCorrect: tiuCorrect,
          tiuWrong: Math.max(0, 35 - tiuCorrect),
          tkpPerfectFives: tkpPerfectFives,
          totalQuestions: 110,
          totalAnswered: 110,
          isPass: !!rec.isPass,
          durationSeconds: rec.durationSeconds || (60 * 75),
          userAnswers: {}
        });
        historyUpdated = true;
      }
    });
  }

  if (historyUpdated) {
    localStorage.setItem(historyKey, JSON.stringify(historyList));
  }

  // 2. Akumulasi total soal & benar dari riwayat Try Out ke profil
  let tryoutQuestionsCount = 0;
  let tryoutCorrectCount = 0;
  let latestTryout = null;

  if (historyList.length > 0) {
    historyList.forEach(h => {
      tryoutQuestionsCount += (h.totalAnswered || 110);
      tryoutCorrectCount += ((h.twkCorrect || 0) + (h.tiuCorrect || 0) + (h.tkpPerfectFives || 0));
    });
    latestTryout = historyList[0];
  }

  let profileUpdated = false;
  const currentSolved = profile.totalQuestionsSolved || 0;
  if (currentSolved < tryoutQuestionsCount) {
    profile.totalQuestionsSolved = tryoutQuestionsCount;
    profile.totalCorrect = Math.max(profile.totalCorrect || 0, tryoutCorrectCount);
    profileUpdated = true;
  }

  if (latestTryout) {
    profile.lastTryout = {
      packageId: latestTryout.packageId,
      packageTitle: latestTryout.packageTitle,
      totalScore: latestTryout.totalScore,
      twkScore: latestTryout.twkScore,
      tiuScore: latestTryout.tiuScore,
      tkpScore: latestTryout.tkpScore,
      isPass: latestTryout.isPass,
      date: latestTryout.date
    };
    profileUpdated = true;
  }

  // Tambahkan EXP dari Try Out (+200 EXP per TO) jika belum terhitung
  if ((profile.currentExp || 0) === 0 && historyList.length > 0) {
    profile.currentExp = historyList.length * 200;
    while (profile.currentExp >= (profile.nextLevelExp || 150)) {
      profile.level = (profile.level || 1) + 1;
      profile.nextLevelExp = profile.level * 150;
    }
    profileUpdated = true;
  }

  if (profileUpdated) {
    localStorage.setItem(profileKey, JSON.stringify(profile));
  }

  return { historyList, profile };
}

// 4. Load Data Profil & Statistik
function loadUserProfile() {
  const key = `cpns_profile_${activeUser.username}`;

  // Jika akun adalah fudhol, periksa apakah ada data dari aul yang perlu dimigrasi otomatis
  if (activeUser.username === 'fudhol') {
    const fudholRecords = localStorage.getItem(`cpns_tryout_records_fudhol`);
    const aulRecords = localStorage.getItem(`cpns_tryout_records_aul`);
    if (!fudholRecords && aulRecords) {
      migrateUserData('aul', 'fudhol');
    }
  }

  // Sinkronkan data riwayat & profil
  const synced = syncTryoutHistoryAndProfile(activeUser.username);
  userProfile = synced.profile;

  // Pastikan properti penting ada
  if (!userProfile.level) userProfile.level = 1;
  if (userProfile.currentExp === undefined) userProfile.currentExp = 0;
  if (!userProfile.nextLevelExp) userProfile.nextLevelExp = userProfile.level * 150;
  if (userProfile.streakDays === undefined) userProfile.streakDays = 0;
  if (userProfile.totalQuestionsSolved === undefined) userProfile.totalQuestionsSolved = 0;
  if (userProfile.totalCorrect === undefined) userProfile.totalCorrect = 0;
  if (userProfile.survivalBestStreak === undefined) {
    const survKey = `cpns_survival_record_${activeUser.username}`;
    userProfile.survivalBestStreak = parseInt(localStorage.getItem(survKey)) || 0;
  }
}

// 5. Tabel Leveling RPG Terkalibrasi (Level 1 s.d. Level 20 MAX = 6.000 EXP)
const PROFIL_LEVEL_TABLE = [
  { level: 1,  tier: 1, tierName: 'Tier 1: Pejuang Baru 🌱', title: '🌱 Pejuang Baru', expNeeded: 120, totalExp: 0 },
  { level: 2,  tier: 1, tierName: 'Tier 1: Pejuang Baru 🌱', title: '⚔️ Kadet Terlatih', expNeeded: 140, totalExp: 120 },
  { level: 3,  tier: 2, tierName: 'Tier 2: Calon Terlatih 🛡️', title: '🛡️ Penjaga Ambang Batas', expNeeded: 160, totalExp: 260 },
  { level: 4,  tier: 2, tierName: 'Tier 2: Calon Terlatih 🛡️', title: '📖 Penjelajah Modul', expNeeded: 180, totalExp: 420 },
  { level: 5,  tier: 2, tierName: 'Tier 2: Calon Terlatih 🛡️', title: '🔍 Analis Soal Muda', expNeeded: 200, totalExp: 600 },
  { level: 6,  tier: 3, tierName: 'Tier 3: Taktisi Teruji ⚡', title: '⚡ Taktisi TIU Cepat', expNeeded: 220, totalExp: 800 },
  { level: 7,  tier: 3, tierName: 'Tier 3: Taktisi Teruji ⚡', title: '🏛️ Pengawal Konstitusi', expNeeded: 240, totalExp: 1020 },
  { level: 8,  tier: 3, tierName: 'Tier 3: Taktisi Teruji ⚡', title: '🎯 Penembak Jitu Passing Grade', expNeeded: 260, totalExp: 1260 },
  { level: 9,  tier: 3, tierName: 'Tier 3: Taktisi Teruji ⚡', title: '💼 Calon Birokrat Unggul', expNeeded: 280, totalExp: 1520 },
  { level: 10, tier: 4, tierName: 'Tier 4: Spesialis Ujian 🎖️', title: '🎖️ Penguasa Tryout Akbar', expNeeded: 310, totalExp: 1800 },
  { level: 11, tier: 4, tierName: 'Tier 4: Spesialis Ujian 🎖️', title: '🔥 Veteran Drill Tanpa Henti', expNeeded: 340, totalExp: 2110 },
  { level: 12, tier: 4, tierName: 'Tier 4: Spesialis Ujian 🎖️', title: '🧠 Mental Baja CASN', expNeeded: 370, totalExp: 2450 },
  { level: 13, tier: 4, tierName: 'Tier 4: Spesialis Ujian 🎖️', title: '📊 Ahli Strategi TKP', expNeeded: 400, totalExp: 2820 },
  { level: 14, tier: 5, tierName: 'Tier 5: Elit Ambang Batas 🌟', title: '🌟 Elit Ruang Ujian', expNeeded: 430, totalExp: 3220 },
  { level: 15, tier: 5, tierName: 'Tier 5: Elit Ambang Batas 🌟', title: '💎 Kandidat Terpilih', expNeeded: 470, totalExp: 3650 },
  { level: 16, tier: 5, tierName: 'Tier 5: Elit Ambang Batas 🌟', title: '🦅 Pandu Pertahanan Negara', expNeeded: 510, totalExp: 4120 },
  { level: 17, tier: 6, tierName: 'Tier 6: Master Legenda 👑', title: '🏆 Jawara Simulasi CAT', expNeeded: 550, totalExp: 4630 },
  { level: 18, tier: 6, tierName: 'Tier 6: Master Legenda 👑', title: '💫 Pengukir Rekor Tertinggi', expNeeded: 590, totalExp: 5180 },
  { level: 19, tier: 6, tierName: 'Tier 6: Master Legenda 👑', title: '📜 Penggenggam SK Pengangkatan', expNeeded: 230, totalExp: 5770 },
  { level: 20, tier: 6, tierName: 'Tier 6: Master Legenda 👑', title: '👑 Legenda Abdi Negara (MAX)', expNeeded: 0, totalExp: 6000 }
];

function calculateProfilLevel(totalExp) {
  let exp = Math.max(0, parseInt(totalExp) || 0);
  let cur = PROFIL_LEVEL_TABLE[0];
  for (let i = PROFIL_LEVEL_TABLE.length - 1; i >= 0; i--) {
    if (exp >= PROFIL_LEVEL_TABLE[i].totalExp) {
      cur = PROFIL_LEVEL_TABLE[i];
      break;
    }
  }
  const isMax = cur.level >= 20;
  return {
    level: cur.level,
    inLevelExp: isMax ? 0 : (exp - cur.totalExp),
    nextLevelExp: isMax ? 0 : cur.expNeeded,
    totalExp: exp,
    tierName: cur.tierName,
    title: cur.title,
    isMax
  };
}

// 5.1 Hitung Pangkat RPG Berdasarkan Level
function getRpgTier(level) {
  if (level <= 2) return { tier: 1, title: 'Tier 1: Pejuang Baru 🌱', color: '#7A6F6E' };
  if (level <= 5) return { tier: 2, title: 'Tier 2: Calon Terlatih 🛡️', color: '#2EC4B6' };
  if (level <= 9) return { tier: 3, title: 'Tier 3: Taktisi Teruji ⚡', color: '#9B8BE8' };
  if (level <= 13) return { tier: 4, title: 'Tier 4: Spesialis Ujian 🎖️', color: '#FF7A45' };
  if (level <= 16) return { tier: 5, title: 'Tier 5: Elit Ambang Batas 🌟', color: '#10B981' };
  return { tier: 6, title: 'Tier 6: Master Legenda 👑', color: '#EAB308' };
}

// 6. Render Hero Profile Card
function renderHeroProfile() {
  const avatarCore = document.getElementById('heroAvatarCore');
  const avatarImg = document.getElementById('heroAvatarImg');
  const nameLabel = document.getElementById('heroDisplayName');
  const roleLabel = document.getElementById('heroRoleTag');
  const levelBadge = document.getElementById('heroLevelBadge');
  const expLabel = document.getElementById('heroExpLabel');
  const expPercent = document.getElementById('heroExpPercent');
  const expFill = document.getElementById('heroExpFill');
  const titleText = document.getElementById('heroTitleText');

  if (userProfile.avatarImg) {
    if (avatarImg) {
      avatarImg.src = userProfile.avatarImg;
      avatarImg.style.display = 'block';
    }
    if (avatarCore) avatarCore.style.display = 'none';
  } else {
    if (avatarImg) avatarImg.style.display = 'none';
    if (avatarCore) {
      avatarCore.style.display = 'flex';
      avatarCore.innerText = activeUser.displayName ? activeUser.displayName.charAt(0).toUpperCase() : 'P';
      if (activeUser.avatarColor) avatarCore.style.background = activeUser.avatarColor;
    }
  }

  if (titleText) {
    titleText.innerText = userProfile.equippedTitle || 'Kandidat NIP';
  }

  const totalExpVal = Math.max(0, Number(userProfile.currentExp) || 0);
  const lvlMeta = (typeof RpgXpEngine !== 'undefined' && typeof RpgXpEngine.calculateLevel === 'function')
    ? RpgXpEngine.calculateLevel(totalExpVal)
    : calculateProfilLevel(totalExpVal);
  userProfile.level = lvlMeta.level;
  userProfile.nextLevelExp = lvlMeta.nextLevelExp;

  if (nameLabel) nameLabel.innerText = activeUser.displayName || 'Pejuang CPNS';
  if (levelBadge) levelBadge.innerText = lvlMeta.isMax ? 'Lv. 20 MAX' : `Lv. ${lvlMeta.level}`;

  const tier = getRpgTier(lvlMeta.level);
  if (roleLabel) {
    roleLabel.innerText = lvlMeta.tierName || tier.title;
  }

  const percent = lvlMeta.isMax
    ? 100
    : Math.min(100, Math.round((lvlMeta.inLevelExp / Math.max(1, lvlMeta.nextLevelExp)) * 100));

  if (expLabel) {
    expLabel.innerText = lvlMeta.isMax
      ? `${totalExpVal.toLocaleString('id-ID')} / 6.000 EXP (MAX)`
      : `${lvlMeta.inLevelExp} / ${lvlMeta.nextLevelExp} EXP (Total ${totalExpVal.toLocaleString('id-ID')})`;
  }
  if (expPercent) {
    expPercent.innerText = lvlMeta.isMax
      ? '100% LEVEL MAKSIMAL 👑'
      : `${percent}% Menuju Lv. ${lvlMeta.level + 1}`;
  }
  if (expFill) expFill.style.width = `${percent}%`;
}

// 7. Render 4 Quick Stats (Adaptif Berdasarkan Filter Sumber Data)
function renderQuickStats() {
  const streakEl = document.getElementById('statStreakVal');
  const questionsEl = document.getElementById('statQuestionsVal');
  const accuracyEl = document.getElementById('statAccuracyVal');
  const survivalEl = document.getElementById('statSurvivalVal');

  const sessions = getFilteredSessions(currentStatsFilter);

  if (currentStatsFilter === 'LATIHAN') {
    let latQuestions = 0, latCorrect = 0;
    sessions.forEach(s => {
      latQuestions += (s.totalQuestions || 0);
      latCorrect += (s.correctCount || 0);
    });
    const acc = latQuestions > 0 ? Math.round((latCorrect / latQuestions) * 100) : 0;
    if (streakEl) streakEl.innerText = `${userProfile.streakDays || 0} Hari`;
    if (questionsEl) questionsEl.innerText = `${latQuestions} Butir`;
    if (accuracyEl) accuracyEl.innerText = `${acc}%`;
    if (survivalEl) survivalEl.innerText = `${userProfile.survivalBestStreak || 0} Soal`;
  } else if (currentStatsFilter === 'QUIZ') {
    let quizQuestions = 0, wins = 0;
    sessions.forEach(s => {
      quizQuestions += (s.totalQuestions || 10);
      const won = !!(s.isWinner || s.rank === 1 || (s.meta && (s.meta.isWinner || s.meta.rank === 1)));
      if (won) wins++;
    });
    const winRate = sessions.length > 0 ? Math.round((wins / sessions.length) * 100) : 0;
    if (streakEl) streakEl.innerText = `${sessions.length} Duel`;
    if (questionsEl) questionsEl.innerText = `${quizQuestions} Soal`;
    if (accuracyEl) accuracyEl.innerText = `${winRate}% Juara 1`;
    if (survivalEl) survivalEl.innerText = `${wins} Kemenangan`;
  } else if (currentStatsFilter.startsWith('TO_')) {
    let toSolved = 0, toCorrect = 0, passed = 0;
    sessions.forEach(s => {
      toSolved += (s.totalAnswered || s.totalQuestions || 110);
      toCorrect += ((s.twkCorrect || 0) + (s.tiuCorrect || 0) + (s.tkpPerfectFives || 0));
      if (s.isPass) passed++;
    });
    const acc = toSolved > 0 ? Math.round((toCorrect / toSolved) * 100) : 0;
    const pgRate = sessions.length > 0 ? Math.round((passed / Math.max(1, sessions.length)) * 100) : 0;
    if (streakEl) streakEl.innerText = `${sessions.length} Sesi TO`;
    if (questionsEl) questionsEl.innerText = `${toSolved} Butir`;
    if (accuracyEl) accuracyEl.innerText = `${acc}% Akurasi`;
    if (survivalEl) survivalEl.innerText = `${pgRate}% Lulus PG`;
  } else {
    // 'ALL'
    const solved = userProfile.totalQuestionsSolved || 0;
    const correct = userProfile.totalCorrect || 0;
    const acc = solved > 0 ? Math.round((correct / solved) * 100) : 0;
    if (streakEl) streakEl.innerText = `${userProfile.streakDays || 0} Hari`;
    if (questionsEl) questionsEl.innerText = `${solved} Butir`;
    if (accuracyEl) accuracyEl.innerText = `${acc}%`;
    if (survivalEl) survivalEl.innerText = `${userProfile.survivalBestStreak || 0} Soal`;
  }
}

// 8. Render Poligon / Radar Chart (6 Dimensi Atribut RPG)
function renderRadarPolygonChart() {
  const svg = document.getElementById('radarSvg');
  if (!svg) return;

  const sessions = getFilteredSessions(currentStatsFilter);
  const solved = userProfile.totalQuestionsSolved || 0;
  const correct = userProfile.totalCorrect || 0;
  const acc = solved > 0 ? Math.round((correct / solved) * 100) : 0;

  // Baca capaian Try Out nyata jika ada di filtered sessions atau profile
  const latestTo = sessions.find(s => s.sourceType === 'TO_VERIFIED' || s.sourceType === 'TO_UNVERIFIED') || userProfile.lastTryout;
  const twkVal = latestTo ? Math.min(100, Math.round((latestTo.twkScore / 150) * 100)) : acc;
  const tiuVal = latestTo ? Math.min(100, Math.round((latestTo.tiuScore / 175) * 100)) : acc;
  const tkpVal = latestTo ? Math.min(100, Math.round((latestTo.tkpScore / 225) * 100)) : acc;

  // Atribut 6 Dimensi (Membaca aktivitas Latihan DAN Try Out secara akurat)
  const attributes = [
    { label: 'Numerik (TIU)', val: tiuVal || acc },
    { label: 'Logika & Kuantor', val: tiuVal || acc },
    { label: 'Figural Spasial', val: tiuVal || acc },
    { label: 'Pilar Bangsa (TWK)', val: twkVal || acc },
    { label: 'Karakter ASN (TKP)', val: tkpVal || acc },
    { label: 'Operasi Dasar', val: acc }
  ];

  const cx = 175;
  const cy = 175;
  const maxRadius = 115;
  const totalAxes = attributes.length;
  const angleStep = (Math.PI * 2) / totalAxes;

  // Buat Web Grid Rings (20%, 40%, 60%, 80%, 100%)
  const gridGroup = document.getElementById('radarGridGroup');
  if (gridGroup) {
    gridGroup.innerHTML = '';
    const levels = [0.2, 0.4, 0.6, 0.8, 1.0];

    levels.forEach(lvl => {
      let points = [];
      for (let i = 0; i < totalAxes; i++) {
        const angle = i * angleStep - Math.PI / 2;
        const r = maxRadius * lvl;
        const x = cx + r * Math.cos(angle);
        const y = cy + r * Math.sin(angle);
        points.push(`${x},${y}`);
      }
      const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
      poly.setAttribute('points', points.join(' '));
      poly.setAttribute('class', 'radar-grid-polygon');
      gridGroup.appendChild(poly);
    });

    // Buat Garis Sumbu Radial
    for (let i = 0; i < totalAxes; i++) {
      const angle = i * angleStep - Math.PI / 2;
      const x2 = cx + maxRadius * Math.cos(angle);
      const y2 = cy + maxRadius * Math.sin(angle);

      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', cx);
      line.setAttribute('y1', cy);
      line.setAttribute('x2', x2);
      line.setAttribute('y2', y2);
      line.setAttribute('class', 'radar-axis-line');
      gridGroup.appendChild(line);

      // Label Vertex
      const labelDist = maxRadius + 22;
      const lx = cx + labelDist * Math.cos(angle);
      const ly = cy + labelDist * Math.sin(angle);

      const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      text.setAttribute('x', lx);
      text.setAttribute('y', ly);
      text.setAttribute('class', 'radar-axis-label');
      text.textContent = attributes[i].label;
      gridGroup.appendChild(text);
    }
  }

  // Hitung Titik Data Pemain
  let dataPoints = [];
  const pointsGroup = document.getElementById('radarPointsGroup');
  if (pointsGroup) pointsGroup.innerHTML = '';

  attributes.forEach((attr, i) => {
    const angle = i * angleStep - Math.PI / 2;
    // Jika belum ada soal (0), tampilkan titik awal 5% sebagai titik awal level 1
    const ratio = (solved === 0 && !latestTo) ? 0.05 : Math.max(0.1, attr.val / 100);
    const r = maxRadius * ratio;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    dataPoints.push(`${x},${y}`);

    // Titik lingkaran interaktif
    if (pointsGroup) {
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', x);
      circle.setAttribute('cy', y);
      circle.setAttribute('r', (solved === 0 && !latestTo) ? 3.5 : 5);
      circle.setAttribute('class', 'radar-point');
      circle.setAttribute('title', `${attr.label}: ${attr.val}%`);
      pointsGroup.appendChild(circle);
    }
  });

  const dataPoly = document.getElementById('radarDataPolygon');
  if (dataPoly) {
    dataPoly.setAttribute('points', dataPoints.join(' '));
  }
}

// 9. Render Mastery & Passing Grade Bars (Agregasi Aktual Seluruh Try Out & Latihan)
function renderMasteryBars() {
  const sessions = getFilteredSessions(currentStatsFilter);
  const allToSessions = sessions.filter(s => s.sourceType === 'TO_VERIFIED' || s.sourceType === 'TO_UNVERIFIED');
  const solved = userProfile.totalQuestionsSolved || 0;
  const correct = userProfile.totalCorrect || 0;
  const acc = solved > 0 ? Math.round((correct / solved) * 100) : 0;

  // Hitung skor terbaik aktual dari seluruh sesi TO per pilar (agar TO fokus 1 pilar tidak menimpa pilar lain jadi 0!)
  const tiuScore = allToSessions.reduce((mx, s) => Math.max(mx, Number(s.tiuScore) || 0), userProfile.lastTryout ? (Number(userProfile.lastTryout.tiuScore) || 0) : 0);
  const twkScore = allToSessions.reduce((mx, s) => Math.max(mx, Number(s.twkScore) || 0), userProfile.lastTryout ? (Number(userProfile.lastTryout.twkScore) || 0) : 0);
  const tkpScore = allToSessions.reduce((mx, s) => Math.max(mx, Number(s.tkpScore) || 0), userProfile.lastTryout ? (Number(userProfile.lastTryout.tkpScore) || 0) : 0);
  const hasTo = allToSessions.length > 0 || !!userProfile.lastTryout;

  const tiuPass = tiuScore >= 80;
  const tiuPercent = Math.min(100, Math.round((tiuScore / 175) * 100));

  const twkPass = twkScore >= 65;
  const twkPercent = Math.min(100, Math.round((twkScore / 150) * 100));

  const tkpPass = tkpScore >= 166;
  const tkpPercent = Math.min(100, Math.round((tkpScore / 225) * 100));

  const barsData = [
    {
      pilar: '📐 AKURASI KESELURUHAN',
      scoreText: solved > 0 ? `Akurasi ${acc}% (${correct}/${solved} Soal)` : 'Akurasi 0%',
      percent: solved > 0 ? acc : 0,
      fillClass: 'fill-dasar',
      status: solved > 0 ? (acc >= 80 ? 'Dominan 👑' : acc >= 60 ? 'Stabil ✅' : 'Perlu Drill ⚡') : 'Belum Latihan ⏳',
      statusClass: solved > 0 ? (acc >= 60 ? 'status-dominant' : 'status-alert') : 'status-alert',
      target: 80
    },
    {
      pilar: '🧠 TIU (Rekor Terbaik TO)',
      scoreText: hasTo ? `${tiuScore} / 175 Poin (PG: 80)` : '0 / 175 Poin (PG: 80)',
      percent: hasTo ? tiuPercent : 0,
      fillClass: 'fill-tiu',
      status: hasTo ? (tiuPass ? 'Aman (Lulus PG) 🛡️' : 'Di Bawah PG ⚠️') : 'Belum Try Out ⏳',
      statusClass: hasTo ? (tiuPass ? 'status-safe' : 'status-alert') : 'status-alert',
      target: 46
    },
    {
      pilar: '🛡️ TWK (Rekor Terbaik TO)',
      scoreText: hasTo ? `${twkScore} / 150 Poin (PG: 65)` : '0 / 150 Poin (PG: 65)',
      percent: hasTo ? twkPercent : 0,
      fillClass: 'fill-twk',
      status: hasTo ? (twkPass ? 'Aman (Lulus PG) 🛡️' : 'Di Bawah PG ⚠️') : 'Belum Try Out ⏳',
      statusClass: hasTo ? (twkPass ? 'status-safe' : 'status-alert') : 'status-alert',
      target: 43
    },
    {
      pilar: '❤️ TKP (Rekor Terbaik TO)',
      scoreText: hasTo ? `${tkpScore} / 225 Poin (PG: 166)` : '0 / 225 Poin (PG: 166)',
      percent: hasTo ? tkpPercent : 0,
      fillClass: 'fill-tkp',
      status: hasTo ? (tkpPass ? 'Dominan (Lulus PG) 👑' : 'Di Bawah PG ⚠️') : 'Belum Try Out ⏳',
      statusClass: hasTo ? (tkpPass ? 'status-dominant' : 'status-alert') : 'status-alert',
      target: 74
    }
  ];

  const container = document.getElementById('barsListContainer');
  if (!container) return;
  container.innerHTML = '';

  barsData.forEach(item => {
    const div = document.createElement('div');
    div.className = 'bar-item';
    div.innerHTML = `
      <div class="bar-info-row">
        <span class="bar-label">${item.pilar}</span>
        <div class="bar-values">
          <span class="bar-score-val">${item.scoreText}</span>
          <span class="status-badge ${item.statusClass}">${item.status}</span>
        </div>
      </div>
      <div class="bar-track">
        <div class="passing-grade-marker" style="left: ${item.target}%;" title="Batas Passing Grade BKN (${item.target}%)"></div>
        <div class="bar-fill ${item.fillClass}" style="width: ${item.percent}%;"></div>
      </div>
    `;
    container.appendChild(div);
  });
}

// Helper hitung analisis waktu dari data questionTimes
function calculateTimeAnalyticsFromHistory(qTimes) {
  let totalSecs = 0;
  let twkSecs = 0, twkCount = 0;
  let tiuSecs = 0, tiuCount = 0;
  let tkpSecs = 0, tkpCount = 0;
  const breakdown = [];

  Object.keys(qTimes).forEach(idxStr => {
    const idx = parseInt(idxStr);
    const t = qTimes[idx] || 0;
    totalSecs += t;

    let kategori = 'TIU';
    if (idx < 30) {
      kategori = 'TWK';
      twkSecs += t;
      twkCount++;
    } else if (idx < 65) {
      kategori = 'TIU';
      tiuSecs += t;
      tiuCount++;
    } else {
      kategori = 'TKP';
      tkpSecs += t;
      tkpCount++;
    }

    if (t > 0) {
      breakdown.push({
        index: idx,
        number: idx + 1,
        kategori: kategori,
        seconds: t
      });
    }
  });

  const totalQuestions = Object.keys(qTimes).length || 110;
  const avgPace = Math.round(totalSecs / totalQuestions);
  const avgTwk = twkCount > 0 ? Math.round(twkSecs / twkCount) : 0;
  const avgTiu = tiuCount > 0 ? Math.round(tiuSecs / tiuCount) : 0;
  const avgTkp = tkpCount > 0 ? Math.round(tkpSecs / tkpCount) : 0;

  let slowestPillar = 'TIU';
  let slowestPillarAvg = avgTiu;
  if (avgTwk > slowestPillarAvg) {
    slowestPillar = 'TWK';
    slowestPillarAvg = avgTwk;
  }
  if (avgTkp > slowestPillarAvg) {
    slowestPillar = 'TKP';
    slowestPillarAvg = avgTkp;
  }

  const topSlowest = [...breakdown].sort((a, b) => b.seconds - a.seconds).slice(0, 3);

  return {
    totalSeconds: totalSecs,
    avgSecondsPerQuestion: avgPace,
    twk: { totalSeconds: twkSecs, avgSeconds: avgTwk, count: twkCount },
    tiu: { totalSeconds: tiuSecs, avgSeconds: avgTiu, count: tiuCount },
    tkp: { totalSeconds: tkpSecs, avgSeconds: avgTkp, count: tkpCount },
    slowestPillar: slowestPillar,
    slowestPillarAvg: slowestPillarAvg,
    topSlowestQuestions: topSlowest
  };
}

// 10. Render Riwayat Sesi Terpadu (Try Out, Soal Latihan & Quiz Arena)
function renderRiwayatCards() {
  const container = document.getElementById('riwayatCardsContainer');
  const countBadge = document.getElementById('riwayatCountBadge');
  if (!container) return;

  const historyList = getFilteredSessions(currentStatsFilter);
  const heroCountBadge = document.getElementById('heroHistoryCountBadge');
  if (heroCountBadge) {
    heroCountBadge.innerText = String(getFilteredSessions('ALL').length);
  }

  if (countBadge) {
    let filterLabel = 'Semua Sesi';
    if (currentStatsFilter === 'TO_ALL') filterLabel = 'Semua Try Out';
    else if (currentStatsFilter === 'TO_VERIFIED') filterLabel = 'TO Verified';
    else if (currentStatsFilter === 'TO_UNVERIFIED') filterLabel = 'TO Unverified';
    else if (currentStatsFilter === 'LATIHAN') filterLabel = 'Soal Latihan';
    else if (currentStatsFilter === 'QUIZ') filterLabel = 'Quiz Arena';
    countBadge.innerText = `${historyList.length} ${filterLabel}`;
  }

  if (historyList.length === 0) {
    container.innerHTML = `
      <div class="riwayat-empty-state">
        <div class="riwayat-empty-icon">
          <i class="fa-solid fa-file-circle-question"></i>
        </div>
        <h4>Belum Ada Riwayat untuk Kategori Ini</h4>
        <p style="font-size: 0.85rem; color: #7A6F6E; max-width: 420px;">
          Tidak ada sesi yang ditemukan pada filter "${currentStatsFilter}". Mulai latihan atau ganti filter ke "Semua" untuk melihat riwayat lengkap akunmu.
        </p>
        <a href="simulasi.html" class="btn-open-review" style="margin-top: 0.5rem;">
          <i class="fa-solid fa-play"></i> Mulai Latihan Sekarang
        </a>
      </div>
    `;
    return;
  }

  container.innerHTML = '';

  historyList.forEach(item => {
    const formattedDate = item.date 
      ? new Date(item.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
      : 'Tanggal pengerjaan';

    // 1. KARTU LATIHAN DRILL
    if (item.sourceType === 'LATIHAN_DRILL') {
      const card = document.createElement('div');
      card.className = 'riwayat-card';
      card.innerHTML = `
        <div class="riwayat-card-top">
          <div class="riwayat-title-group">
            <div class="riwayat-icon-badge pass" style="background: #DBEAFE; color: #1D4ED8;">
              <i class="fa-solid fa-bullseye"></i>
            </div>
            <div class="riwayat-meta">
              <span class="riwayat-source-tag latihan_drill"><i class="fa-solid fa-bullseye"></i> Soal Latihan Adaptif</span>
              <h4>${item.title || 'Latihan Mandiri'}</h4>
              <div class="riwayat-meta-sub">
                <span><i class="fa-regular fa-calendar"></i> ${formattedDate}</span>
                <span>•</span>
                <span><i class="fa-regular fa-clock"></i> ~${Math.round((item.durationSeconds || 60) / 60)} Menit</span>
                <span>•</span>
                <span><i class="fa-solid fa-list-check"></i> ${item.totalQuestions || 0} Soal Selesai</span>
              </div>
            </div>
          </div>
          <div>
            <span class="riwayat-status-pill pass" style="background: #EFF6FF; color: #1D4ED8; border-color: #BFDBFE;">
              <i class="fa-solid fa-check"></i> LATIHAN SELESAI
            </span>
          </div>
        </div>

        <div class="riwayat-score-grid">
          <div class="score-cell">
            <span class="score-cell-label">Akurasi</span>
            <span class="score-cell-val" style="color: #1D4ED8;">${item.accuracyPercent || 0}%</span>
            <span class="score-cell-sub">Ketepatan Jawaban</span>
          </div>
          <div class="score-cell">
            <span class="score-cell-label">Jawaban Benar</span>
            <span class="score-cell-val" style="color: #16A34A;">${item.correctCount || 0}</span>
            <span class="score-cell-sub">Poin Benar</span>
          </div>
          <div class="score-cell">
            <span class="score-cell-label">Jawaban Salah</span>
            <span class="score-cell-val" style="color: #DC2626;">${item.wrongCount || 0}</span>
            <span class="score-cell-sub">Perlu Evaluasi</span>
          </div>
          <div class="score-cell">
            <span class="score-cell-label">EXP Diperoleh</span>
            <span class="score-cell-val" style="color: #D97706;">+${item.earnedExp || 0}</span>
            <span class="score-cell-sub">Poin EXP RPG</span>
          </div>
        </div>
      `;
      container.appendChild(card);
      return;
    }

    // 2. KARTU QUIZ MULTIPLAYER ARENA
    if (item.sourceType === 'QUIZ_ARENA') {
      const isWinner = !!item.isWinner;
      const isPodium = !!item.isPodium;
      const card = document.createElement('div');
      card.className = 'riwayat-card';
      card.innerHTML = `
        <div class="riwayat-card-top">
          <div class="riwayat-title-group">
            <div class="riwayat-icon-badge" style="background: #FFEDD5; color: #EA580C;">
              <i class="fa-solid ${isWinner ? 'fa-crown' : 'fa-gamepad'}"></i>
            </div>
            <div class="riwayat-meta">
              <span class="riwayat-source-tag quiz_arena"><i class="fa-solid fa-gamepad"></i> Quiz Arena Multiplayer</span>
              <h4>${item.title || 'Duel Quiz Squad'}</h4>
              <div class="riwayat-meta-sub">
                <span><i class="fa-regular fa-calendar"></i> ${formattedDate}</span>
                <span>•</span>
                <span><i class="fa-solid fa-trophy"></i> Peringkat #${item.rank || 1}</span>
                <span>•</span>
                <span><i class="fa-solid fa-list-check"></i> ${item.totalQuestions || 10} Ronde</span>
              </div>
            </div>
          </div>
          <div>
            <span class="riwayat-status-pill ${isWinner ? 'pass' : 'fail'}" style="${isWinner ? 'background: #FEF3C7; color: #B45309; border-color: #FCD34D;' : ''}">
              ${isWinner ? '<i class="fa-solid fa-crown"></i> JUARA 1 PODIUM 🏆' : (isPodium ? '<i class="fa-solid fa-medal"></i> PODIUM 3 BESAR 🥈' : '<i class="fa-solid fa-shield"></i> PESERTA ARENA')}
            </span>
          </div>
        </div>

        <div class="riwayat-score-grid">
          <div class="score-cell">
            <span class="score-cell-label">Peringkat Akhir</span>
            <span class="score-cell-val" style="color: #EA580C;">#${item.rank || 1}</span>
            <span class="score-cell-sub">Dari Seluruh Peserta</span>
          </div>
          <div class="score-cell">
            <span class="score-cell-label">Total Poin</span>
            <span class="score-cell-val" style="color: #0F172A;">${(item.score || 0).toLocaleString()}</span>
            <span class="score-cell-sub">Poin Skor Quiz</span>
          </div>
          <div class="score-cell">
            <span class="score-cell-label">Total Ronde</span>
            <span class="score-cell-val">${item.totalQuestions || 10}</span>
            <span class="score-cell-sub">Butir Soal Arena</span>
          </div>
          <div class="score-cell">
            <span class="score-cell-label">EXP Diperoleh</span>
            <span class="score-cell-val" style="color: #D97706;">+${item.earnedExp || 0}</span>
            <span class="score-cell-sub">Poin EXP RPG</span>
          </div>
        </div>
      `;
      container.appendChild(card);
      return;
    }

    // 3. KARTU TRY OUT (VERIFIED & UNVERIFIED)
    const isPass = !!item.isPass;
    const isVerified = (item.sourceType === 'TO_VERIFIED');
    const durationMins = item.durationSeconds ? Math.round(item.durationSeconds / 60) : 75;

    // Hitung atau ambil statistik waktu pengerjaan
    const tAnalytics = item.timeAnalytics || ((item.questionTimes && Object.keys(item.questionTimes).length > 0) ? calculateTimeAnalyticsFromHistory(item.questionTimes) : null);
    
    let timeAnalyticsHtml = '';
    if (tAnalytics) {
      const slowestPillarLabel = tAnalytics.slowestPillar === 'TIU' ? '🧠 TIU' : (tAnalytics.slowestPillar === 'TWK' ? '🛡️ TWK' : '❤️ TKP');
      
      let topSlowestItems = '';
      if (tAnalytics.topSlowestQuestions && tAnalytics.topSlowestQuestions.length > 0) {
        topSlowestItems = tAnalytics.topSlowestQuestions.map(q => 
          `<span class="slowest-item-tag">No. ${q.number} (${q.kategori}): <b>${q.seconds}s</b></span>`
        ).join(' ');
      }

      timeAnalyticsHtml = `
        <div class="riwayat-time-analytics-box">
          <div class="time-analytics-title">
            <i class="fa-solid fa-stopwatch" style="color: #166534;"></i>
            <span>Analisis Waktu Pengerjaan Soal:</span>
          </div>

          <div class="time-metrics-grid">
            <div class="time-metric-card">
              <span class="tm-label">Rata-rata / Soal</span>
              <span class="tm-val">${tAnalytics.avgSecondsPerQuestion || 0}s</span>
            </div>
            <div class="time-metric-card highlight">
              <span class="tm-label">Bagian Terlama</span>
              <span class="tm-val">${slowestPillarLabel} (${tAnalytics.slowestPillarAvg || 0}s)</span>
            </div>
            <div class="time-metric-card">
              <span class="tm-label">Rata-rata TWK</span>
              <span class="tm-val">${tAnalytics.twk ? tAnalytics.twk.avgSeconds : 0}s</span>
            </div>
            <div class="time-metric-card">
              <span class="tm-label">Rata-rata TIU</span>
              <span class="tm-val">${tAnalytics.tiu ? tAnalytics.tiu.avgSeconds : 0}s</span>
            </div>
            <div class="time-metric-card">
              <span class="tm-label">Rata-rata TKP</span>
              <span class="tm-val">${tAnalytics.tkp ? tAnalytics.tkp.avgSeconds : 0}s</span>
            </div>
          </div>

          ${topSlowestItems ? `
            <div class="top-slowest-row">
              <span class="slowest-header-label"><i class="fa-solid fa-hourglass-half"></i> 3 Soal Terlama:</span>
              <div class="slowest-tags-list">${topSlowestItems}</div>
            </div>
          ` : ''}
        </div>
      `;
    }

    const card = document.createElement('div');
    card.className = 'riwayat-card';
    card.innerHTML = `
      <div class="riwayat-card-top">
        <div class="riwayat-title-group">
          <div class="riwayat-icon-badge ${isPass ? 'pass' : 'fail'}">
            <i class="fa-solid ${isPass ? 'fa-trophy' : 'fa-clipboard-check'}"></i>
          </div>
          <div class="riwayat-meta">
            <span class="riwayat-source-tag ${isVerified ? 'to_verified' : 'to_unverified'}">
              <i class="fa-solid ${isVerified ? 'fa-shield-halved' : 'fa-flask'}"></i> ${isVerified ? 'TO Verified (Resmi BKN)' : 'TO Unverified (AI Q-Gen)'}
            </span>
            <h4>${item.packageTitle || 'Simulasi Try Out SKD'}</h4>
            <div class="riwayat-meta-sub">
              <span><i class="fa-regular fa-calendar"></i> ${formattedDate}</span>
              <span>•</span>
              <span><i class="fa-regular fa-clock"></i> ${durationMins} Menit</span>
              <span>•</span>
              <span><i class="fa-solid fa-list-check"></i> ${item.totalQuestions || 110} Soal</span>
            </div>
          </div>
        </div>

        <div>
          <span class="riwayat-status-pill ${isPass ? 'pass' : 'fail'}">
            ${isPass ? '<i class="fa-solid fa-circle-check"></i> LULUS PASSING GRADE' : '<i class="fa-solid fa-circle-exclamation"></i> BELUM LULUS PG'}
          </span>
        </div>
      </div>

      <div class="riwayat-score-grid">
        <div class="score-cell">
          <span class="score-cell-label">Total Skor</span>
          <span class="score-cell-val" style="color: ${isPass ? '#0D9488' : '#DC2626'};">${item.totalScore || 0}</span>
          <span class="score-cell-sub">Maks: 550 Poin</span>
        </div>
        <div class="score-cell">
          <span class="score-cell-label">TWK</span>
          <span class="score-cell-val">${item.twkScore || 0}</span>
          <span class="score-cell-sub">PG: 65 ${(item.twkScore >= 65) ? '✅' : '⚠️'}</span>
        </div>
        <div class="score-cell">
          <span class="score-cell-label">TIU</span>
          <span class="score-cell-val">${item.tiuScore || 0}</span>
          <span class="score-cell-sub">PG: 80 ${(item.tiuScore >= 80) ? '✅' : '⚠️'}</span>
        </div>
        <div class="score-cell">
          <span class="score-cell-label">TKP</span>
          <span class="score-cell-val">${item.tkpScore || 0}</span>
          <span class="score-cell-sub">PG: 166 ${(item.tkpScore >= 166) ? '✅' : '⚠️'}</span>
        </div>
      </div>

      ${timeAnalyticsHtml}

      <div class="riwayat-actions-bar">
        <a href="simulasi.html?reviewHistoryId=${item.id}&packageId=${item.packageId || ''}" class="btn-open-review">
          <i class="fa-solid fa-book-open"></i>
          <span>Buka Pembahasan Lengkap</span>
        </a>

        <button type="button" class="btn-delete-history" onclick="handleDeleteHistoryItem('${item.id}')" title="Hapus riwayat ini dan sesuaikan statistik">
          <i class="fa-solid fa-trash"></i>
          <span>Hapus Riwayat</span>
        </button>
      </div>
    `;

    container.appendChild(card);
  });
}

// 11. Hapus Riwayat Spesifik & Sesuaikan Akumulasi Statistik (Lokal & Supabase Cloud)
async function handleDeleteHistoryItem(historyId) {
  const username = activeUser.username;
  const historyKey = `cpns_tryout_history_${username}`;
  let historyList = [];
  try {
    const raw = localStorage.getItem(historyKey);
    if (raw) historyList = JSON.parse(raw);
  } catch (e) {}

  const targetItem = historyList.find(h => h.id === historyId);
  if (!targetItem) return;

  const pkgTitle = targetItem.packageTitle || 'Try Out';
  if (!confirm(`Hapus riwayat sesi "${pkgTitle}" (${targetItem.totalScore} Poin)?\n\nData jumlah soal, skor, dan statistik yang terhitung dari sesi ini akan otomatis dikurangkan kembali agar tidak mempengaruhi profil.`)) {
    return;
  }

  // 1. Filter item dari riwayat lokal
  const updatedList = historyList.filter(h => h.id !== historyId);
  localStorage.setItem(historyKey, JSON.stringify(updatedList));

  // 2. Jika tidak ada lagi riwayat untuk paket tersebut, bersihkan dari cpns_tryout_records_${username}
  const recordsKey = `cpns_tryout_records_${username}`;
  try {
    let recs = JSON.parse(localStorage.getItem(recordsKey) || '{}');
    if (targetItem.packageId && !updatedList.some(h => h.packageId === targetItem.packageId)) {
      delete recs[targetItem.packageId];
      localStorage.setItem(recordsKey, JSON.stringify(recs));
    }
  } catch (e) {}

  // 3. Kurangkan dari profil pengguna
  const profileKey = `cpns_profile_${username}`;
  let profile = null;
  try {
    profile = JSON.parse(localStorage.getItem(profileKey) || 'null');
  } catch (e) {}

  if (profile) {
    const questionsToRemove = targetItem.totalAnswered || targetItem.totalQuestions || 110;
    profile.totalQuestionsSolved = Math.max(0, (profile.totalQuestionsSolved || 0) - questionsToRemove);

    const correctToRemove = (targetItem.twkCorrect || 0) + (targetItem.tiuCorrect || 0) + (targetItem.tkpPerfectFives || 0);
    profile.totalCorrect = Math.max(0, (profile.totalCorrect || 0) - correctToRemove);

    const expToRemove = targetItem.isPass ? 300 : 200;
    profile.currentExp = Math.max(0, (profile.currentExp || 0) - expToRemove);

    // Re-adjust RPG level jika exp turun
    while (profile.level > 1 && profile.currentExp < (profile.level - 1) * 150) {
      profile.level--;
    }
    profile.nextLevelExp = profile.level * 150;

    // Update lastTryout ke sisa riwayat terbaru jika ada
    if (updatedList.length > 0) {
      const latest = updatedList[0];
      profile.lastTryout = {
        packageId: latest.packageId,
        packageTitle: latest.packageTitle,
        totalScore: latest.totalScore,
        twkScore: latest.twkScore,
        tiuScore: latest.tiuScore,
        tkpScore: latest.tkpScore,
        isPass: latest.isPass,
        date: latest.date
      };
    } else {
      delete profile.lastTryout;
    }

    localStorage.setItem(profileKey, JSON.stringify(profile));
    userProfile = profile;
  }

  // 4. Hapus dari Supabase Cloud Database (Sinkronisasi Server)
  if (typeof deleteTryoutFromSupabase === 'function') {
    try {
      await deleteTryoutFromSupabase(historyId, username, targetItem.packageId);
    } catch (e) {
      console.warn('Delete cloud tryout skip:', e);
    }
  }

  // 5. Update profil di Supabase
  if (profile && typeof syncProfileToSupabase === 'function') {
    try {
      await syncProfileToSupabase(profile);
    } catch (e) {
      console.warn('Sync profile to cloud after delete skip:', e);
    }
  }

  alert(`Riwayat sesi "${pkgTitle}" berhasil dihapus dan statistik telah disesuaikan.`);

  // Refresh UI
  renderHeroProfile();
  renderQuickStats();
  renderRadarPolygonChart();
  renderMasteryBars();
  renderDiagnostics();
  renderRiwayatCards();
}

// 10. Render Diagnostik Taktis (100% DATA AKTUAL — TANPA ANGKA MOCK HARDCODED!)
function renderDiagnostics() {
  const allSessions = getFilteredSessions('ALL');
  const toSessions = allSessions.filter(s => s.sourceType === 'TO_VERIFIED' || s.sourceType === 'TO_UNVERIFIED');
  const latSessions = allSessions.filter(s => s.sourceType === 'LATIHAN_DRILL');
  const quizSessions = allSessions.filter(s => s.sourceType === 'QUIZ_ARENA');

  const metrics = [];
  if (toSessions.length > 0) {
    const avgTwk = Math.round(toSessions.reduce((a, s) => a + (Number(s.twkScore) || 0), 0) / toSessions.length);
    const avgTiu = Math.round(toSessions.reduce((a, s) => a + (Number(s.tiuScore) || 0), 0) / toSessions.length);
    const avgTkp = Math.round(toSessions.reduce((a, s) => a + (Number(s.tkpScore) || 0), 0) / toSessions.length);
    const pgPassCount = toSessions.filter(s => s.isPass).length;
    metrics.push({ name: `Rata-rata TWK (${avgTwk}/150)`, pilar: 'TWK • Try Out', pct: Math.min(100, Math.round((avgTwk / 150) * 100)), link: 'simulasi.html' });
    metrics.push({ name: `Rata-rata TIU (${avgTiu}/175)`, pilar: 'TIU • Try Out', pct: Math.min(100, Math.round((avgTiu / 175) * 100)), link: 'simulasi.html' });
    metrics.push({ name: `Rata-rata TKP (${avgTkp}/225)`, pilar: 'TKP • Try Out', pct: Math.min(100, Math.round((avgTkp / 225) * 100)), link: 'simulasi.html' });
    metrics.push({ name: `Kelulusan Passing Grade (${pgPassCount}/${toSessions.length} TO)`, pilar: 'PG BKN', pct: Math.round((pgPassCount / toSessions.length) * 100), link: 'simulasi.html' });
  }
  if (latSessions.length > 0) {
    const latQ = latSessions.reduce((a, s) => a + (Number(s.totalQuestions) || 0), 0);
    const latC = latSessions.reduce((a, s) => a + (Number(s.correctCount) || 0), 0);
    const latAcc = latQ > 0 ? Math.round((latC / latQ) * 100) : 0;
    metrics.push({ name: `Akurasi Latihan Drill (${latSessions.length} Sesi)`, pilar: 'LATIHAN', pct: latAcc, link: 'latihan.html' });
  }
  if (quizSessions.length > 0) {
    const wins = quizSessions.filter(s => s.isWinner || s.rank === 1 || (s.meta && (s.meta.isWinner || s.meta.rank === 1))).length;
    metrics.push({ name: `Win Rate Quiz Arena (${wins}/${quizSessions.length} Duel)`, pilar: 'QUIZ ARENA', pct: Math.round((wins / quizSessions.length) * 100), link: 'quiz.html' });
  }

  const sortedDesc = [...metrics].sort((a, b) => b.pct - a.pct);
  const sortedAsc = [...metrics].sort((a, b) => a.pct - b.pct);
  const strengths = sortedDesc.filter(m => m.pct >= 45).slice(0, 3);
  const weaknesses = sortedAsc.filter(m => m.pct < 70).slice(0, 3);

  const strContainer = document.getElementById('strengthListContainer');
  const wknContainer = document.getElementById('weaknessListContainer');

  if (strContainer) {
    if (strengths.length === 0) {
      strContainer.innerHTML = `<div class="diag-item-card"><div class="diag-item-left"><span class="diag-topic-name">Belum ada sektor dominan</span><span class="diag-topic-pilar">Selesaikan Try Out atau Latihan dengan akurasi ≥ 45% untuk memetakan kekuatanmu.</span></div></div>`;
    } else {
      strContainer.innerHTML = strengths.map(s => `
        <div class="diag-item-card">
          <div class="diag-item-left">
            <span class="diag-topic-name">${s.name}</span>
            <span class="diag-topic-pilar">${s.pilar} • Performa Terkuat Aktual</span>
          </div>
          <div class="diag-item-right">
            <span class="diag-acc-badge acc-high">${s.pct}%</span>
          </div>
        </div>
      `).join('');
    }
  }

  if (wknContainer) {
    if (weaknesses.length === 0) {
      wknContainer.innerHTML = `<div class="diag-item-card"><div class="diag-item-left"><span class="diag-topic-name">Belum ada kelemahan terdeteksi</span><span class="diag-topic-pilar">${metrics.length === 0 ? 'Mulai kerjakan TO / Latihan agar sistem menganalisis celah nilaimu.' : 'Seluruh indikator berada di zona aman (≥ 70%)!'}</span></div></div>`;
    } else {
      wknContainer.innerHTML = weaknesses.map(w => `
        <div class="diag-item-card">
          <div class="diag-item-left">
            <span class="diag-topic-name">${w.name}</span>
            <span class="diag-topic-pilar">${w.pilar} • Prioritas Peningkatan</span>
          </div>
          <div class="diag-item-right">
            <span class="diag-acc-badge acc-low">${w.pct}%</span>
            <a href="${w.link}" class="btn-drill-direct" title="Buka Latihan Soal Terarah">
              <span>Asah</span> <i class="fa-solid fa-arrow-right"></i>
            </a>
          </div>
        </div>
      `).join('');
    }
  }
}

// 11. Render Trophy Room & Badges (100% DINAMIS DARI DATA AKTUAL)
function renderBadges() {
  const allSessions = getFilteredSessions('ALL');
  const toSessions = allSessions.filter(s => s.sourceType === 'TO_VERIFIED' || s.sourceType === 'TO_UNVERIFIED');
  const latSessions = allSessions.filter(s => s.sourceType === 'LATIHAN_DRILL');
  const quizSessions = allSessions.filter(s => s.sourceType === 'QUIZ_ARENA');
  const solved = userProfile.totalQuestionsSolved || 0;
  const acc = solved > 0 ? Math.round(((userProfile.totalCorrect || 0) / solved) * 100) : 0;

  const hasPassedPG = toSessions.some(s => s.isPass);
  const hasTwk100 = toSessions.some(s => (Number(s.twkScore) || 0) >= 100);
  const hasFastTo = toSessions.some(s => s.timeAnalytics && s.timeAnalytics.avgSecondsPerQuestion > 0 && s.timeAnalytics.avgSecondsPerQuestion < 45);
  const hasQuizWin = quizSessions.some(s => s.isWinner || s.rank === 1 || (s.meta && (s.meta.isWinner || s.meta.rank === 1)));

  const badges = [
    { icon: '🌟', title: 'Langkah Pertama', desc: 'Menyelesaikan minimal 1 sesi latihan / try out', unlocked: (allSessions.length >= 1 || solved >= 1) },
    { icon: '🔥', title: 'Kobaran Api', desc: 'Mempertahankan streak aktif minimal 3 hari', unlocked: ((userProfile.streakDays || 0) >= 3) },
    { icon: '🧮', title: 'Akurasi Tajam', desc: 'Mencapai akurasi total ≥ 75% (minimal 20 soal)', unlocked: (solved >= 20 && acc >= 75) },
    { icon: '⚔️', title: 'Survivor Sejati', desc: 'Mencapai rekor 10+ soal di Survival Mode', unlocked: ((userProfile.survivalBestStreak || 0) >= 10) },
    { icon: '⚡', title: 'Kilat Tangkas', desc: 'Rata-rata kecepatan Try Out < 45 detik/soal', unlocked: hasFastTo || latSessions.some(s => String(s.mode).toUpperCase() === 'TIME_ATTACK') },
    { icon: '🛡️', title: 'Benteng Konstitusi', desc: 'Meraih skor TWK ≥ 100 pada Simulasi CAT', unlocked: hasTwk100 },
    { icon: '👑', title: 'Passing Grade Crusher', desc: 'Lolos seluruh ambang batas BKN pada Simulasi CAT', unlocked: hasPassedPG },
    { icon: '🏆', title: 'Calon ASN Tangguh', desc: 'Mencapai Level 5 ke atas atau Juara #1 Quiz Arena', unlocked: ((userProfile.level || 1) >= 5 || hasQuizWin) }
  ];

  const container = document.getElementById('badgesGridContainer');
  if (!container) return;

  container.innerHTML = badges.map(b => `
    <div class="badge-card ${b.unlocked ? 'unlocked' : 'locked'}">
      <div class="badge-icon-box">${b.icon}</div>
      <h4 class="badge-title">${b.title}</h4>
      <p class="badge-desc">${b.desc}</p>
      <span class="badge-status-tag ${b.unlocked ? 'tag-unlocked' : 'tag-locked'}">
        ${b.unlocked ? '✓ Terbuka' : '🔒 Terkunci'}
      </span>
    </div>
  `).join('');
}

// 12. Render Squad Leaderboard (9 Pejuang)
async function renderSquadLeaderboard() {
  const tbody = document.getElementById('leaderboardTbody');
  if (!tbody) return;

  // Coba ambil dari Supabase jika tersedia
  let squadProfiles = [];
  if (typeof fetchSquadLeaderboardFromSupabase === 'function') {
    try {
      const remote = await fetchSquadLeaderboardFromSupabase();
      if (remote && Array.isArray(remote) && remote.length > 0) {
        squadProfiles = remote;
      }
    } catch (e) {
      console.warn('Leaderboard Supabase fetch fallback to local:', e);
    }
  }

  // Fallback lokal jika remote kosong
  if (squadProfiles.length === 0) {
    squadProfiles = getAllSquadList().map((mem, idx) => {
      const key = `cpns_profile_${mem.username}`;
      const saved = localStorage.getItem(key);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {}
      }
      return {
        username: mem.username,
        displayName: mem.displayName,
        level: (mem.username === activeUser.username) ? (userProfile.level || 1) : Math.max(1, 4 - idx),
        currentExp: (mem.username === activeUser.username) ? (userProfile.currentExp || 0) : Math.max(50, 420 - idx * 45),
        streakDays: (mem.username === activeUser.username) ? (userProfile.streakDays !== undefined ? userProfile.streakDays : 0) : Math.max(1, 5 - (idx % 3)),
        survivalBestStreak: (mem.username === activeUser.username) ? (userProfile.survivalBestStreak || 0) : Math.max(0, 15 - idx)
      };
    });
  }

  // Sort descending by level then EXP
  squadProfiles.sort((a, b) => {
    if ((b.level || 1) !== (a.level || 1)) return (b.level || 1) - (a.level || 1);
    return (b.currentExp || 0) - (a.currentExp || 0);
  });

  tbody.innerHTML = squadProfiles.map((p, index) => {
    const isMe = (p.username === activeUser.username);
    const rank = index + 1;
    let rankBadgeClass = 'rank-normal';
    if (rank === 1) rankBadgeClass = 'rank-1';
    else if (rank === 2) rankBadgeClass = 'rank-2';
    else if (rank === 3) rankBadgeClass = 'rank-3';

    const memberInfo = SQUAD_LIST.find(m => m.username === p.username) || { color: '#FF7A45', displayName: p.displayName || p.username };

    return `
      <tr class="leaderboard-row ${isMe ? 'active-user' : ''}">
        <td>
          <span class="rank-badge ${rankBadgeClass}">${rank <= 3 ? (rank === 1 ? '🥇' : rank === 2 ? '🥈' : '🥉') : rank}</span>
        </td>
        <td>
          <div class="squad-user-cell">
            <div class="squad-avatar-small" style="background: ${memberInfo.color};">
              ${(p.displayName || p.username).charAt(0).toUpperCase()}
            </div>
            <div>
              <span class="squad-user-name">${p.displayName || p.username}</span>
              ${isMe ? '<span class="squad-user-badge"> (Kamu)</span>' : ''}
            </div>
          </div>
        </td>
        <td><b>Lv. ${p.level || 1}</b></td>
        <td><b>${p.currentExp || 0}</b> EXP</td>
        <td>🔥 ${p.streakDays || 1} Hari</td>
        <td>⚡ ${p.survivalBestStreak || 0} Soal</td>
      </tr>
    `;
  }).join('');
}

// 13. Logout / Ganti Akun Pengguna
function handleLogout() {
  if (confirm('Keluar dari sesi ini dan login ke akun yang diinginkan?')) {
    localStorage.removeItem('cpns_auth_user');
    window.location.href = 'login.html';
  }
}
window.handleLogout = handleLogout;

// 15. Reset Semua Data Statistik Menjadi 0 Semula
function resetAllStatsToZero() {
  const name = activeUser ? activeUser.displayName : 'kamu';
  if (!confirm(`Apakah ${name} yakin ingin me-reset SEMUA data statistik akun ini menjadi 0 (Level 1, 0 EXP, 0 Butir Soal, 0 Streak)?`)) {
    return;
  }

  const username = activeUser ? activeUser.username : 'iqbal';
  const profileKey = `cpns_profile_${username}`;
  const survKey = `cpns_survival_record_${username}`;
  const ta3Key = `cpns_ta_record_180_${username}`;
  const ta5Key = `cpns_ta_record_300_${username}`;
  const ta10Key = `cpns_ta_record_600_${username}`;

  // Bersihkan record survival & time attack
  localStorage.removeItem(survKey);
  localStorage.removeItem(ta3Key);
  localStorage.removeItem(ta5Key);
  localStorage.removeItem(ta10Key);

  // Set profil bersih awal 0
  userProfile = {
    username: username,
    displayName: activeUser ? activeUser.displayName : 'Iqbal',
    level: 1,
    currentExp: 0,
    nextLevelExp: 150,
    streakDays: 0,
    survivalBestStreak: 0,
    totalQuestionsSolved: 0,
    totalCorrect: 0,
    lastActiveDate: new Date().toISOString().split('T')[0]
  };

  localStorage.setItem(profileKey, JSON.stringify(userProfile));

  alert('Semua data statistik berhasil di-reset kembali ke 0 semula!');
  window.location.reload();
}

window.resetAllStatsToZero = resetAllStatsToZero;
window.resetAllCPNSData = resetAllStatsToZero;


/* ==========================================================================
   NEW MODULES: PENGATURAN AKUN, AVATAR PICKER (20), & SEMATKAN GELAR
   ========================================================================== */

// Helper ambil kata sandi akun (kustom atau bawaan 'lulus')
function getUserPassword(username) {
  try {
    const creds = JSON.parse(localStorage.getItem('cpns_user_credentials') || '{}');
    if (creds && creds[username.toLowerCase()]) {
      return creds[username.toLowerCase()];
    }
  } catch (e) {}
  return 'lulus';
}

// --------------------------------------------------------------------------
// 1. PENGATURAN AKUN (GANTI USERNAME & PASSWORD + AUTO MIGRASI)
// --------------------------------------------------------------------------
function openSettingsModal() {
  const modal = document.getElementById('modalSettings');
  const alertEl = document.getElementById('settingsAlert');
  if (alertEl) alertEl.style.display = 'none';

  const disp = document.getElementById('inputDisplayName');
  const user = document.getElementById('inputUsername');
  const oldPwd = document.getElementById('inputOldPassword');
  const newPwd = document.getElementById('inputNewPassword');
  const confPwd = document.getElementById('inputConfirmPassword');

  if (disp) disp.value = activeUser.displayName || '';
  if (user) user.value = activeUser.username || '';
  if (oldPwd) oldPwd.value = '';
  if (newPwd) newPwd.value = '';
  if (confPwd) confPwd.value = '';

  if (modal) modal.style.display = 'flex';
}
window.openSettingsModal = openSettingsModal;

function closeSettingsModal() {
  const modal = document.getElementById('modalSettings');
  if (modal) modal.style.display = 'none';
}
window.closeSettingsModal = closeSettingsModal;

function togglePasswordVisibility(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const isPwd = (input.type === 'password');
  input.type = isPwd ? 'text' : 'password';
  const icon = btn.querySelector('i');
  if (icon) {
    icon.className = isPwd ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye';
  }
}
window.togglePasswordVisibility = togglePasswordVisibility;

async function handleSaveAccountSettings(event) {
  event.preventDefault();
  const alertEl = document.getElementById('settingsAlert');
  const submitBtn = event.target ? event.target.querySelector('button[type="submit"]') : null;
  const newDisplayName = document.getElementById('inputDisplayName').value.trim();
  const newUsername = document.getElementById('inputUsername').value.trim().toLowerCase();
  const oldPassword = document.getElementById('inputOldPassword').value.trim();
  const newPassword = document.getElementById('inputNewPassword').value.trim();
  const confirmPassword = document.getElementById('inputConfirmPassword').value.trim();

  const currentUsername = String(activeUser.username || '').trim().toLowerCase();

  function showError(msg) {
    if (alertEl) {
      alertEl.className = 'settings-alert error';
      alertEl.innerText = msg;
      alertEl.style.display = 'block';
    } else {
      alert(msg);
    }
  }

  if (!newDisplayName) {
    showError('Nama tampilan tidak boleh kosong.');
    return;
  }

  // Validasi konfirmasi password lama jika username berubah atau password baru diisi
  const isChangingUsername = (newUsername !== currentUsername);
  const isChangingPassword = (newPassword.length > 0);

  if (isChangingUsername) {
    // 1. Validasi format & kata kunci sistem terlarang
    const reserved = ['admin', 'administrator', 'root', 'superuser', 'superadmin', 'system', 'sysadmin', 'moderator', 'mod', 'staff', 'support', 'guest'];
    if (newUsername.length < 3 || newUsername.length > 24) {
      showError('Username baru harus terdiri dari 3 hingga 24 karakter.');
      return;
    }
    if (!/^[a-z0-9._-]+$/.test(newUsername)) {
      showError('Username hanya boleh mengandung huruf kecil, angka, titik (.), garis bawah (_), atau strip (-).');
      return;
    }
    if (reserved.includes(newUsername)) {
      showError(`Username "${newUsername}" adalah kata kunci sistem yang dilarang digunakan.`);
      return;
    }
    if (currentUsername === 'admin') {
      showError('Username akun Administrator utama tidak boleh diubah.');
      return;
    }
  }

  if (isChangingUsername || isChangingPassword) {
    if (!oldPassword) {
      showError('Masukkan kata sandi saat ini untuk konfirmasi perubahan akun.');
      return;
    }
    const actualPassword = getUserPassword(currentUsername);
    if (oldPassword !== actualPassword) {
      showError('Kata sandi saat ini tidak sesuai.');
      return;
    }
  }

  // Validasi password baru
  if (isChangingPassword) {
    if (newPassword.length < 4) {
      showError('Kata sandi baru minimal 4 karakter.');
      return;
    }
    if (newPassword !== confirmPassword) {
      showError('Konfirmasi kata sandi baru tidak cocok.');
      return;
    }
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.dataset.origText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Menyimpan & Sinkronisasi...';
  }

  try {
    // 2. Jika username berubah -> RENAME ATOMIC di Supabase Cloud (cek keunikan + pindah relasi + cegah duplikasi!)
    if (isChangingUsername) {
      // Cek keunikan di cache lokal terlebih dahulu
      try {
        const custom = JSON.parse(localStorage.getItem('cpns_custom_squad') || '[]');
        const clashLocal = custom.find(m => m && String(m.username || '').toLowerCase() === newUsername && String(m.username || '').toLowerCase() !== currentUsername);
        if (clashLocal) {
          showError(`Username "@${newUsername}" sudah dipakai pengguna lain.`);
          return;
        }
      } catch (e) {}

      if (typeof renameUsernameInSupabase === 'function') {
        const cloudRes = await renameUsernameInSupabase(currentUsername, newUsername, {
          displayName: newDisplayName,
          password: isChangingPassword ? newPassword : null
        });
        if (!cloudRes || !cloudRes.ok) {
          showError((cloudRes && cloudRes.error) ? cloudRes.error : 'Gagal mengubah username di database cloud. Username mungkin sudah digunakan.');
          return;
        }
      }
    } else {
      // Jika tidak ubah username, tetap sinkronkan displayName & password ke Supabase Cloud
      if (typeof getSupabase === 'function') {
        const sb = getSupabase();
        if (sb) {
          const patch = { display_name: newDisplayName };
          if (isChangingPassword) patch.password = newPassword;
          await sb.from('profiles').update(patch).eq('username', currentUsername);
        }
      }
    }

    // 3. Simpan & pindahkan password di lokal (hapus key username lama!)
    let creds = {};
    try {
      creds = JSON.parse(localStorage.getItem('cpns_user_credentials') || '{}');
    } catch (e) {}
    const effectivePwd = isChangingPassword ? newPassword : (creds[currentUsername] || oldPassword || null);
    if (isChangingUsername) {
      if (effectivePwd) creds[newUsername] = effectivePwd;
      delete creds[currentUsername];
      localStorage.setItem('cpns_user_credentials', JSON.stringify(creds));
    } else if (isChangingPassword) {
      creds[currentUsername] = newPassword;
      localStorage.setItem('cpns_user_credentials', JSON.stringify(creds));
    }

    // Catat log perubahan profil / username / password
    if (typeof logUserActivity === 'function') {
      const changes = [];
      if (newDisplayName !== (activeUser.displayName || '')) changes.push(`nama → "${newDisplayName}"`);
      if (isChangingUsername) changes.push(`username @${currentUsername} → @${newUsername}`);
      if (isChangingPassword) changes.push('kata sandi diperbarui');
      const evType = isChangingPassword ? 'PASSWORD_CHANGE' : 'PROFILE_UPDATE';
      logUserActivity(evType, `Memperbarui pengaturan akun (${changes.join(', ') || 'profil disimpan'})`, {
        category: 'PROFIL',
        username: isChangingUsername ? newUsername : currentUsername,
        displayName: newDisplayName,
        metadata: { oldUsername: currentUsername, newUsername: isChangingUsername ? newUsername : currentUsername, passwordChanged: !!isChangingPassword }
      });
    }

    // 4. Migrasi data lokal jika username berubah (pindah + hapus key lama)
    if (isChangingUsername) {
      migrateUserData(currentUsername, newUsername, newDisplayName);

      // Update list custom squad tanpa menyisakan duplikat
      try {
        let custom = JSON.parse(localStorage.getItem('cpns_custom_squad') || '[]');
        custom = custom.filter(m => m && String(m.username || '').toLowerCase() !== newUsername);
        const existing = custom.find(m => m && String(m.username || '').toLowerCase() === currentUsername);
        if (existing) {
          existing.username = newUsername;
          existing.displayName = newDisplayName;
        } else {
          custom.push({
            username: newUsername,
            displayName: newDisplayName,
            role: activeUser.role || 'Pelajar',
            color: activeUser.avatarColor || '#9B8BE8',
            bg: activeUser.avatarBg || '#EFEBFD'
          });
        }
        localStorage.setItem('cpns_custom_squad', JSON.stringify(custom));
      } catch (e) {}

      activeUser.username = newUsername;
    }

    // 5. Update Display Name & Profil aktif
    activeUser.displayName = newDisplayName;
    localStorage.setItem('cpns_auth_user', JSON.stringify(activeUser));

    if (userProfile) {
      userProfile.displayName = newDisplayName;
      userProfile.username = newUsername;
      localStorage.setItem(`cpns_profile_${newUsername}`, JSON.stringify(userProfile));
    }

    if (alertEl) {
      alertEl.className = 'settings-alert success';
      alertEl.innerText = isChangingUsername
        ? `✅ Username berhasil diubah dari @${currentUsername} menjadi @${newUsername} (tanpa duplikasi)! Memuat ulang...`
        : '✅ Pengaturan akun berhasil disimpan! Memuat ulang...';
      alertEl.style.display = 'block';
    }

    setTimeout(() => {
      window.location.reload();
    }, 700);
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      if (submitBtn.dataset.origText) submitBtn.innerHTML = submitBtn.dataset.origText;
    }
  }
}
window.handleSaveAccountSettings = handleSaveAccountSettings;

// --------------------------------------------------------------------------
// 2. AVATAR PICKER (20 KOLEKSI HEWAN KARAKTER)
// --------------------------------------------------------------------------
function initAvatarCatalogGrid() {
  const grid = document.getElementById('avatarGridList');
  if (!grid || typeof AVATAR_CATALOG === 'undefined') return;

  grid.innerHTML = AVATAR_CATALOG.map(av => {
    const isSelected = (userProfile && (userProfile.avatarId === av.id || userProfile.avatarImg === av.file));
    return `
      <div class="avatar-choice-card ${isSelected ? 'selected' : ''}" id="card_${av.id}" onclick="selectAvatarCard('${av.id}')">
        ${isSelected ? '<span class="avatar-selected-badge"><i class="fa-solid fa-check"></i></span>' : ''}
        <div class="avatar-thumb-box" style="border-color: ${av.color};">
          <img src="${av.file}" alt="${av.name}" class="avatar-thumb-img" onerror="this.onerror=null; this.src='assets/avatars/avatar_01_pig_soldier.jpg';">
        </div>
        <div class="avatar-card-name">${av.name}</div>
        <div class="avatar-card-title">${av.title}</div>
      </div>
    `;
  }).join('');
}

function openAvatarModal() {
  const modal = document.getElementById('modalAvatarPicker');
  if (modal) {
    modal.style.display = 'flex';
    initAvatarCatalogGrid();
    if (userProfile && userProfile.avatarId) {
      selectAvatarCard(userProfile.avatarId);
    }
  }
}
window.openAvatarModal = openAvatarModal;

function closeAvatarModal() {
  const modal = document.getElementById('modalAvatarPicker');
  if (modal) modal.style.display = 'none';
}
window.closeAvatarModal = closeAvatarModal;

function selectAvatarCard(avatarId) {
  if (typeof AVATAR_CATALOG === 'undefined') return;
  const av = AVATAR_CATALOG.find(a => a.id === avatarId);
  if (!av) return;

  selectedAvatarId = avatarId;

  document.querySelectorAll('.avatar-choice-card').forEach(c => c.classList.remove('selected'));
  const card = document.getElementById(`card_${avatarId}`);
  if (card) card.classList.add('selected');

  const btnConfirm = document.getElementById('btnConfirmAvatar');
  if (btnConfirm) btnConfirm.disabled = false;

  const info = document.getElementById('avatarSelectedInfo');
  if (info) {
    info.innerHTML = `<strong>${av.icon} ${av.name}</strong> • <span style="color:#0D9488; font-weight:700;">${av.title}</span><br><span style="font-size:0.75rem; color:#64748B;">${av.desc}</span>`;
  }
}
window.selectAvatarCard = selectAvatarCard;

function handleConfirmAvatarSelection() {
  if (!selectedAvatarId || typeof AVATAR_CATALOG === 'undefined') return;
  const av = AVATAR_CATALOG.find(a => a.id === selectedAvatarId);
  if (!av) return;

  userProfile.avatarId = av.id;
  userProfile.avatarImg = av.file;

  const profileKey = `cpns_profile_${activeUser.username}`;
  localStorage.setItem(profileKey, JSON.stringify(userProfile));

  if (typeof logUserActivity === 'function') {
    logUserActivity('AVATAR_CHANGE', `Mengganti avatar profil menjadi "${av.name}"`, {
      category: 'PROFIL',
      metadata: { avatarId: av.id, avatarName: av.name }
    });
  }

  renderHeroProfile();
  closeAvatarModal();
  alert(`✅ Avatar "${av.name}" (${av.title}) berhasil dipasang di profil akunmu!`);
}
window.handleConfirmAvatarSelection = handleConfirmAvatarSelection;

// --------------------------------------------------------------------------
// 3. KOLEKSI & SEMATKAN GELAR (EQUIPPABLE TITLES)
// Termasuk 20 Gelar Naik Level + Gelar Keahlian Mandiri (Bebas Batasan Daily Cap)
// --------------------------------------------------------------------------
const ALL_GAME_TITLES = [
  // --- A. 20 GELAR NAIK LEVEL (LEVEL PROGRESSION TITLES) ---
  { id: 'lv_1', title: '🌱 Pejuang Baru', icon: '🌱', req: 'Mencapai Level 1 (Gelar Pejuang Awal).', isUnlocked: (p) => (p && (p.level || 1) >= 1) },
  { id: 'lv_2', title: '⚔️ Kadet Terlatih', icon: '⚔️', req: 'Mencapai Level 2.', isUnlocked: (p) => (p && (p.level || 1) >= 2) },
  { id: 'lv_3', title: '🛡️ Penjaga Ambang Batas', icon: '🛡️', req: 'Mencapai Level 3.', isUnlocked: (p) => (p && (p.level || 1) >= 3) },
  { id: 'lv_4', title: '📖 Penjelajah Modul', icon: '📖', req: 'Mencapai Level 4.', isUnlocked: (p) => (p && (p.level || 1) >= 4) },
  { id: 'lv_5', title: '🔍 Analis Soal Muda', icon: '🔍', req: 'Mencapai Level 5.', isUnlocked: (p) => (p && (p.level || 1) >= 5) },
  { id: 'lv_6', title: '⚡ Taktisi TIU Cepat', icon: '⚡', req: 'Mencapai Level 6.', isUnlocked: (p) => (p && (p.level || 1) >= 6) },
  { id: 'lv_7', title: '🏛️ Pengawal Konstitusi', icon: '🏛️', req: 'Mencapai Level 7.', isUnlocked: (p) => (p && (p.level || 1) >= 7) },
  { id: 'lv_8', title: '🎯 Penembak Jitu Passing Grade', icon: '🎯', req: 'Mencapai Level 8.', isUnlocked: (p) => (p && (p.level || 1) >= 8) },
  { id: 'lv_9', title: '💼 Calon Birokrat Unggul', icon: '💼', req: 'Mencapai Level 9.', isUnlocked: (p) => (p && (p.level || 1) >= 9) },
  { id: 'lv_10', title: '🎖️ Penguasa Tryout Akbar', icon: '🎖️', req: 'Mencapai Level 10.', isUnlocked: (p) => (p && (p.level || 1) >= 10) },
  { id: 'lv_11', title: '🔥 Veteran Drill Tanpa Henti', icon: '🔥', req: 'Mencapai Level 11.', isUnlocked: (p) => (p && (p.level || 1) >= 11) },
  { id: 'lv_12', title: '🧠 Mental Baja CASN', icon: '🧠', req: 'Mencapai Level 12.', isUnlocked: (p) => (p && (p.level || 1) >= 12) },
  { id: 'lv_13', title: '📊 Ahli Strategi TKP', icon: '📊', req: 'Mencapai Level 13.', isUnlocked: (p) => (p && (p.level || 1) >= 13) },
  { id: 'lv_14', title: '🌟 Elit Ruang Ujian', icon: '🌟', req: 'Mencapai Level 14.', isUnlocked: (p) => (p && (p.level || 1) >= 14) },
  { id: 'lv_15', title: '💎 Kandidat Terpilih', icon: '💎', req: 'Mencapai Level 15.', isUnlocked: (p) => (p && (p.level || 1) >= 15) },
  { id: 'lv_16', title: '🦅 Pandu Pertahanan Negara', icon: '🦅', req: 'Mencapai Level 16.', isUnlocked: (p) => (p && (p.level || 1) >= 16) },
  { id: 'lv_17', title: '🏆 Jawara Simulasi CAT', icon: '🏆', req: 'Mencapai Level 17.', isUnlocked: (p) => (p && (p.level || 1) >= 17) },
  { id: 'lv_18', title: '💫 Pengukir Rekor Tertinggi', icon: '💫', req: 'Mencapai Level 18.', isUnlocked: (p) => (p && (p.level || 1) >= 18) },
  { id: 'lv_19', title: '📜 Penggenggam SK Pengangkatan', icon: '📜', req: 'Mencapai Level 19.', isUnlocked: (p) => (p && (p.level || 1) >= 19) },
  { id: 'lv_20', title: '👑 Legenda Abdi Negara (MAX)', icon: '👑', req: 'Mencapai Level 20 (MAX Pangkat Tertinggi).', isUnlocked: (p) => (p && (p.level || 1) >= 20) },

  // --- B. GELAR PENCAPAIAN KEAHLIAN / SKILL (MANDIRI & BEBAS BATASAN DAILY CAP) ---
  { id: 'tiu_master', title: '🧠 TIU Master', icon: '🧠', req: 'Akurasi TIU minimal 85% atau skor TIU ≥ 120.', isUnlocked: (p, s) => {
    if (p && p.lastTryout && p.lastTryout.tiuScore >= 120) return true;
    return s.some(item => (item.tiuScore >= 120));
  }},
  { id: 'twk_shield', title: '🛡️ Benteng Konstitusi', icon: '🛡️', req: 'Skor TWK minimal 100 poin pada simulasi tryout.', isUnlocked: (p, s) => {
    if (p && p.lastTryout && p.lastTryout.twkScore >= 100) return true;
    return s.some(item => (item.twkScore >= 100));
  }},
  { id: 'tkp_prime', title: '👑 Duta Pelayanan Prima', icon: '👑', req: 'Skor TKP minimal 180 poin pada simulasi tryout.', isUnlocked: (p, s) => {
    if (p && p.lastTryout && p.lastTryout.tkpScore >= 180) return true;
    return s.some(item => (item.tkpScore >= 180));
  }},
  { id: 'speed_demon', title: '⚡ Speed Demon', icon: '⚡', req: 'Menyelesaikan tryout dengan rata-rata < 45 detik/soal.', isUnlocked: (p, s) => {
    return s.some(item => item.timeAnalytics && item.timeAnalytics.avgSecondsPerQuestion < 45);
  }},
  { id: 'anti_lengah', title: '🔥 Pejuang Anti Lengah', icon: '🔥', req: 'Mencapai rekor streak belajar minimal 3 hari berturut-turut.', isUnlocked: (p) => (p && p.streakDays >= 3) },
  { id: 'sniper_hots', title: '🎯 Sniper Soal HOTS', icon: '🎯', req: 'Mencapai rekor survival minimal 10 soal tanpa salah.', isUnlocked: (p) => (p && p.survivalBestStreak >= 10) },
  { id: 'gladiator_quiz', title: '⚔️ Gladiator Arena', icon: '⚔️', req: 'Pernah naik podium juara 1, 2, atau 3 di Quiz Arena.', isUnlocked: (p, s) => s.some(item => item.sourceType === 'QUIZ_ARENA' && item.isPodium) },
  { id: 'veteran_tryout', title: '📜 Veteran Try Out', icon: '📜', req: 'Menyelesaikan minimal 1 sesi Simulasi CAT SKD.', isUnlocked: (p, s) => s.filter(item => item.sourceType === 'TO_VERIFIED' || item.sourceType === 'TO_UNVERIFIED').length >= 1 }
];

function openTitleModal() {
  const modal = document.getElementById('modalTitlePicker');
  if (!modal) return;
  modal.style.display = 'flex';
  renderTitleCards();
}
window.openTitleModal = openTitleModal;

function closeTitleModal() {
  const modal = document.getElementById('modalTitlePicker');
  if (modal) modal.style.display = 'none';
}
window.closeTitleModal = closeTitleModal;

function renderTitleCards() {
  const container = document.getElementById('titleCardsContainer');
  if (!container) return;

  const allSessions = getFilteredSessions('ALL');
  const equipped = userProfile.equippedTitle || '🌱 Pejuang Baru';

  container.innerHTML = ALL_GAME_TITLES.map(t => {
    const unlocked = t.isUnlocked(userProfile, allSessions);
    const isEquipped = (equipped === t.title);

    let btnHtml = '';
    if (!unlocked) {
      btnHtml = `<button class="btn-equip-title locked" disabled><i class="fa-solid fa-lock"></i> Terkunci</button>`;
    } else if (isEquipped) {
      btnHtml = `<button class="btn-equip-title unequip" onclick="unequipTitle()"><i class="fa-solid fa-check"></i> Terpasang (Lepas)</button>`;
    } else {
      btnHtml = `<button class="btn-equip-title equip" onclick="equipTitle('${t.title}')"><i class="fa-solid fa-crown"></i> Sematkan</button>`;
    }

    return `
      <div class="title-card-item ${isEquipped ? 'is-equipped' : ''} ${!unlocked ? 'is-locked' : ''}">
        <div class="title-card-info">
          <div class="title-card-icon">${t.icon}</div>
          <div class="title-card-text">
            <h4>${t.title} ${isEquipped ? '<span style="font-size:0.75rem; color:#D97706; font-weight:800;">(Aktif)</span>' : ''}</h4>
            <p>${t.req}</p>
          </div>
        </div>
        <div>${btnHtml}</div>
      </div>
    `;
  }).join('');
}

async function equipTitle(title) {
  userProfile.equippedTitle = title;
  const profileKey = `cpns_profile_${activeUser.username}`;
  localStorage.setItem(profileKey, JSON.stringify(userProfile));

  if (typeof logUserActivity === 'function') {
    logUserActivity('TITLE_CHANGE', `Menyematkan gelar profil "${title}"`, {
      category: 'PROFIL',
      metadata: { title }
    });
  }

  // Simpan ke Central Server Database & Supabase
  try {
    await fetch('/api/update-profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: activeUser.username,
        equippedTitle: title
      })
    });
  } catch (e) {}

  renderHeroProfile();
  renderTitleCards();
  alert(`🎖️ Gelar "${title}" berhasil disematkan ke profil akunmu!`);
}
window.equipTitle = equipTitle;

async function unequipTitle() {
  userProfile.equippedTitle = '🌱 Pejuang Baru';
  const profileKey = `cpns_profile_${activeUser.username}`;
  localStorage.setItem(profileKey, JSON.stringify(userProfile));

  if (typeof logUserActivity === 'function') {
    logUserActivity('TITLE_CHANGE', 'Melepas gelar profil', {
      category: 'PROFIL'
    });
  }

  try {
    await fetch('/api/update-profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: activeUser.username,
        equippedTitle: '🌱 Pejuang Baru'
      })
    });
  } catch (e) {}

  renderHeroProfile();
  renderTitleCards();
  alert('Gelar telah dikembalikan ke bawaan ("🌱 Pejuang Baru").');
}
window.unequipTitle = unequipTitle;
