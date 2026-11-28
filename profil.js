/**
 * VIRAL CPNS SQUAD - Profil & Statistik RPG Engine
 * Ref: design.md & Rancangan_1_Statistik_Profil_Game.md
 */

// 1. Data 9 Anggota Squad Bawaan
const SQUAD_LIST = [
  { username: 'iqbal', displayName: 'Iqbal', role: 'Kandidat NIP', color: '#9B8BE8', bg: '#EFEBFD' },
  { username: 'aul', displayName: 'Aul', role: 'Kandidat NIP', color: '#FF7A45', bg: '#FFE8DF' },
  { username: 'nawwaf', displayName: 'Nawwaf', role: 'Kandidat NIP', color: '#36B37E', bg: '#E3FCEF' },
  { username: 'jayadi', displayName: 'Jayadi', role: 'Kandidat NIP', color: '#FFAB00', bg: '#FFF0B3' },
  { username: 'ariel', displayName: 'Ariel', role: 'Kandidat NIP', color: '#00B8D9', bg: '#E6FCFF' },
  { username: 'nail', displayName: 'Nail', role: 'Kandidat NIP', color: '#6554C0', bg: '#EAE6FF' },
  { username: 'ariq', displayName: 'Ariq', role: 'Kandidat NIP', color: '#FF5630', bg: '#FFEBE6' },
  { username: 'sul', displayName: 'Sul', role: 'Kandidat NIP', color: '#0065FF', bg: '#DEEBFF' },
  { username: 'rendy', displayName: 'Rendy', role: 'Kandidat NIP', color: '#57D9A3', bg: '#E3FCEF' },
  { username: 'fudhol', displayName: 'Fudhol', role: 'Kandidat NIP', color: '#00B8D9', bg: '#E6FCFF' },
];

// Helper ambil seluruh squad (default + custom dari admin)
function getAllSquadList() {
  let list = [...SQUAD_LIST];
  try {
    const custom = JSON.parse(localStorage.getItem('cpns_custom_squad') || '[]');
    if (Array.isArray(custom)) {
      custom.forEach(c => {
        if (!list.some(m => m.username === c.username)) {
          list.push(c);
        }
      });
    }
  } catch (e) {}
  return list;
}

let activeUser = null;
let userProfile = null;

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
  renderHeroProfile();
  renderQuickStats();
  renderRadarPolygonChart();
  renderMasteryBars();
  renderDiagnostics();
  renderBadges();
  renderRiwayatCards();
  await renderSquadLeaderboard();
});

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

// Helper Migrasi Data Antar Akun (Aul ke Fudhol)
function migrateUserData(fromUser, toUser) {
  const fromProfileKey = `cpns_profile_${fromUser}`;
  const toProfileKey = `cpns_profile_${toUser}`;
  const fromRecordsKey = `cpns_tryout_records_${fromUser}`;
  const toRecordsKey = `cpns_tryout_records_${toUser}`;
  const fromHistoryKey = `cpns_tryout_history_${fromUser}`;
  const toHistoryKey = `cpns_tryout_history_${toUser}`;
  const fromSurvKey = `cpns_survival_record_${fromUser}`;
  const toSurvKey = `cpns_survival_record_${toUser}`;

  // 1. Profil
  const rawP = localStorage.getItem(fromProfileKey);
  if (rawP) {
    try {
      const p = JSON.parse(rawP);
      p.username = toUser;
      p.displayName = toUser.charAt(0).toUpperCase() + toUser.slice(1);
      localStorage.setItem(toProfileKey, JSON.stringify(p));
    } catch (e) {}
  }

  // 2. Records
  const rawR = localStorage.getItem(fromRecordsKey);
  if (rawR) localStorage.setItem(toRecordsKey, rawR);

  // 3. History
  const rawH = localStorage.getItem(fromHistoryKey);
  if (rawH) localStorage.setItem(toHistoryKey, rawH);

  // 4. Survival & Time Attack
  const rawS = localStorage.getItem(fromSurvKey);
  if (rawS) localStorage.setItem(toSurvKey, rawS);

  [180, 300, 600].forEach(d => {
    const k = `cpns_ta_record_${d}_${fromUser}`;
    const v = localStorage.getItem(k);
    if (v) localStorage.setItem(`cpns_ta_record_${d}_${toUser}`, v);
  });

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
      streakDays: 1,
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

// 5. Hitung Pangkat RPG Berdasarkan Level
function getRpgTier(level) {
  if (level <= 2) return { tier: 1, title: 'Tier 1: Pejuang Baru 🌱', color: '#7A6F6E' };
  if (level <= 4) return { tier: 2, title: 'Tier 2: Calon Terlatih ⚔️', color: '#2EC4B6' };
  if (level <= 7) return { tier: 3, title: 'Tier 3: Pejuang Passing Grade 🛡️', color: '#9B8BE8' };
  if (level <= 11) return { tier: 4, title: 'Tier 4: Elit Perangkingan BKN ⚡', color: '#FF7A45' };
  return { tier: 5, title: 'Tier 5: Calon ASN Siap NIP 👑', color: '#EAB308' };
}

// 6. Render Hero Profile Card
function renderHeroProfile() {
  const avatarCore = document.getElementById('heroAvatarCore');
  const nameLabel = document.getElementById('heroDisplayName');
  const roleLabel = document.getElementById('heroRoleTag');
  const levelBadge = document.getElementById('heroLevelBadge');
  const expLabel = document.getElementById('heroExpLabel');
  const expPercent = document.getElementById('heroExpPercent');
  const expFill = document.getElementById('heroExpFill');

  if (avatarCore) {
    avatarCore.innerText = activeUser.displayName ? activeUser.displayName.charAt(0).toUpperCase() : 'P';
    if (activeUser.avatarColor) avatarCore.style.background = activeUser.avatarColor;
  }

  if (nameLabel) nameLabel.innerText = activeUser.displayName || 'Pejuang CPNS';
  if (levelBadge) levelBadge.innerText = `Lv. ${userProfile.level}`;

  const tier = getRpgTier(userProfile.level);
  if (roleLabel) {
    roleLabel.innerText = tier.title;
  }

  const curr = userProfile.currentExp || 0;
  const max = userProfile.nextLevelExp || 100;
  const percent = Math.min(100, Math.round((curr / max) * 100));

  if (expLabel) expLabel.innerText = `${curr} / ${max} EXP`;
  if (expPercent) expPercent.innerText = `${percent}% Menuju Lv. ${userProfile.level + 1}`;
  if (expFill) expFill.style.width = `${percent}%`;
}

// 7. Render 4 Quick Stats
function renderQuickStats() {
  const streakEl = document.getElementById('statStreakVal');
  const questionsEl = document.getElementById('statQuestionsVal');
  const accuracyEl = document.getElementById('statAccuracyVal');
  const survivalEl = document.getElementById('statSurvivalVal');

  const solved = userProfile.totalQuestionsSolved || 0;
  const correct = userProfile.totalCorrect || 0;
  const acc = solved > 0 ? Math.round((correct / solved) * 100) : 0;

  if (streakEl) streakEl.innerText = `${userProfile.streakDays || 0} Hari`;
  if (questionsEl) questionsEl.innerText = `${solved} Butir`;
  if (accuracyEl) accuracyEl.innerText = `${acc}%`;
  if (survivalEl) survivalEl.innerText = `${userProfile.survivalBestStreak || 0} Soal`;
}

// 8. Render Poligon / Radar Chart (6 Dimensi Atribut RPG)
function renderRadarPolygonChart() {
  const svg = document.getElementById('radarSvg');
  if (!svg) return;

  const solved = userProfile.totalQuestionsSolved || 0;
  const correct = userProfile.totalCorrect || 0;
  const acc = solved > 0 ? Math.round((correct / solved) * 100) : 0;

  // Baca capaian Try Out nyata jika ada
  const to = userProfile.lastTryout;
  const twkVal = to ? Math.min(100, Math.round((to.twkScore / 150) * 100)) : acc;
  const tiuVal = to ? Math.min(100, Math.round((to.tiuScore / 175) * 100)) : acc;
  const tkpVal = to ? Math.min(100, Math.round((to.tkpScore / 225) * 100)) : acc;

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
    const ratio = (solved === 0 && !to) ? 0.05 : Math.max(0.1, attr.val / 100);
    const r = maxRadius * ratio;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    dataPoints.push(`${x},${y}`);

    // Titik lingkaran interaktif
    if (pointsGroup) {
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', x);
      circle.setAttribute('cy', y);
      circle.setAttribute('r', (solved === 0 && !to) ? 3.5 : 5);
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

// 9. Render Mastery & Passing Grade Bars (Membaca Try Out & Latihan Nyata)
function renderMasteryBars() {
  const solved = userProfile.totalQuestionsSolved || 0;
  const correct = userProfile.totalCorrect || 0;
  const acc = solved > 0 ? Math.round((correct / solved) * 100) : 0;
  const to = userProfile.lastTryout;

  // TIU
  const tiuScore = to ? to.tiuScore : (solved > 0 ? Math.round(acc * 1.75) : 0);
  const tiuPass = tiuScore >= 80;
  const tiuPercent = Math.min(100, Math.round((tiuScore / 175) * 100));

  // TWK
  const twkScore = to ? to.twkScore : (solved > 0 ? Math.round(acc * 1.5) : 0);
  const twkPass = twkScore >= 65;
  const twkPercent = Math.min(100, Math.round((twkScore / 150) * 100));

  // TKP
  const tkpScore = to ? to.tkpScore : (solved > 0 ? Math.round(acc * 2.25) : 0);
  const tkpPass = tkpScore >= 166;
  const tkpPercent = Math.min(100, Math.round((tkpScore / 225) * 100));

  const barsData = [
    {
      pilar: '📐 MATEMATIKA DASAR',
      scoreText: solved > 0 ? `Akurasi ${acc}%` : 'Akurasi 0%',
      percent: solved > 0 ? acc : 0,
      fillClass: 'fill-dasar',
      status: solved > 0 ? (acc >= 85 ? 'Dominan 👑' : 'Perlu Drill ⚡') : 'Belum Latihan ⏳',
      statusClass: solved > 0 ? (acc >= 85 ? 'status-dominant' : 'status-alert') : 'status-alert',
      target: 85
    },
    {
      pilar: '🧠 TIU (Tes Inteligensia)',
      scoreText: (solved > 0 || to) ? `${tiuScore} / 175 Poin (PG: 80)` : '0 / 175 Poin (PG: 80)',
      percent: (solved > 0 || to) ? tiuPercent : 0,
      fillClass: 'fill-tiu',
      status: (solved > 0 || to) ? (tiuPass ? 'Aman (Lulus PG) 🛡️' : 'Di Bawah PG ⚠️') : 'Belum Latihan ⏳',
      statusClass: (solved > 0 || to) ? (tiuPass ? 'status-safe' : 'status-alert') : 'status-alert',
      target: 46 // 80 dari 175 adalah 46%
    },
    {
      pilar: '🛡️ TWK (Wawasan Kebangsaan)',
      scoreText: (solved > 0 || to) ? `${twkScore} / 150 Poin (PG: 65)` : '0 / 150 Poin (PG: 65)',
      percent: (solved > 0 || to) ? twkPercent : 0,
      fillClass: 'fill-twk',
      status: (solved > 0 || to) ? (twkPass ? 'Aman (Lulus PG) 🛡️' : 'Di Bawah PG ⚠️') : 'Belum Latihan ⏳',
      statusClass: (solved > 0 || to) ? (twkPass ? 'status-safe' : 'status-alert') : 'status-alert',
      target: 43 // 65 dari 150 adalah 43%
    },
    {
      pilar: '❤️ TKP (Karakteristik Pribadi)',
      scoreText: (solved > 0 || to) ? `${tkpScore} / 225 Poin (PG: 166)` : '0 / 225 Poin (PG: 166)',
      percent: (solved > 0 || to) ? tkpPercent : 0,
      fillClass: 'fill-tkp',
      status: (solved > 0 || to) ? (tkpPass ? 'Dominan (Lulus PG) 👑' : 'Di Bawah PG ⚠️') : 'Belum Latihan ⏳',
      statusClass: (solved > 0 || to) ? (tkpPass ? 'status-dominant' : 'status-alert') : 'status-alert',
      target: 74 // 166 dari 225 adalah 74%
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

// 10. Render Riwayat Simulasi Try Out & Pembahasan (Termasuk Statistik Waktu Per Soal)
function renderRiwayatCards() {
  const container = document.getElementById('riwayatCardsContainer');
  const countBadge = document.getElementById('riwayatCountBadge');
  if (!container) return;

  const historyKey = `cpns_tryout_history_${activeUser.username}`;
  let historyList = [];
  try {
    const raw = localStorage.getItem(historyKey);
    if (raw) historyList = JSON.parse(raw);
  } catch (e) {}

  if (countBadge) {
    countBadge.innerText = `${historyList.length} Sesi Try Out`;
  }

  if (historyList.length === 0) {
    container.innerHTML = `
      <div class="riwayat-empty-state">
        <div class="riwayat-empty-icon">
          <i class="fa-solid fa-file-circle-question"></i>
        </div>
        <h4>Belum Ada Riwayat Try Out</h4>
        <p style="font-size: 0.85rem; color: #7A6F6E; max-width: 420px;">
          Anda belum menyelesaikan simulasi Try Out CAT BKN. Mulai try out sekarang untuk menguji batas ambang kelulusan dan melihat riwayat pembahasan lengkap di sini!
        </p>
        <a href="simulasi.html" class="btn-open-review" style="margin-top: 0.5rem;">
          <i class="fa-solid fa-play"></i> Mulai Try Out CAT
        </a>
      </div>
    `;
    return;
  }

  container.innerHTML = '';

  historyList.forEach(item => {
    const isPass = !!item.isPass;
    const formattedDate = item.date 
      ? new Date(item.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
      : 'Tanggal pengerjaan';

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

// 10. Render Diagnostik Taktis (Stronghold & Vulnerability)
function renderDiagnostics() {
  const strengths = [
    { name: 'Perkalian & Pembagian Bersusun', pilar: 'DASAR', acc: '96%' },
    { name: 'Deret Angka & Pola Bilangan', pilar: 'TIU', acc: '91%' },
    { name: 'Pilar Negara (Pancasila & UUD)', pilar: 'TWK', acc: '88%' }
  ];

  const weaknesses = [
    { name: 'Silogisme & Hukum Kuantor', pilar: 'TIU', acc: '48%', link: 'latihan.html' },
    { name: 'Pecahan Dasar Operasi Campuran', pilar: 'DASAR', acc: '54%', link: 'latihan.html' },
    { name: 'Bahasa Indonesia (Kalimat Efektif)', pilar: 'TWK', acc: '58%', link: 'latihan.html' }
  ];

  const strContainer = document.getElementById('strengthListContainer');
  const wknContainer = document.getElementById('weaknessListContainer');

  if (strContainer) {
    strContainer.innerHTML = strengths.map(s => `
      <div class="diag-item-card">
        <div class="diag-item-left">
          <span class="diag-topic-name">${s.name}</span>
          <span class="diag-topic-pilar">${s.pilar} • Akurasi Tinggi</span>
        </div>
        <div class="diag-item-right">
          <span class="diag-acc-badge acc-high">${s.acc}</span>
        </div>
      </div>
    `).join('');
  }

  if (wknContainer) {
    wknContainer.innerHTML = weaknesses.map(w => `
      <div class="diag-item-card">
        <div class="diag-item-left">
          <span class="diag-topic-name">${w.name}</span>
          <span class="diag-topic-pilar">${w.pilar} • Perlu Peningkatan</span>
        </div>
        <div class="diag-item-right">
          <span class="diag-acc-badge acc-low">${w.acc}</span>
          <a href="${w.link}" class="btn-drill-direct" title="Buka Latihan Soal Terarah">
            <span>Asah</span> <i class="fa-solid fa-arrow-right"></i>
          </a>
        </div>
      </div>
    `).join('');
  }
}

// 11. Render Trophy Room & Badges
function renderBadges() {
  const badges = [
    { icon: '🌟', title: 'Langkah Pertama', desc: 'Menyelesaikan 1 sesi latihan soal perdana', unlocked: true },
    { icon: '🔥', title: 'Kobaran Api', desc: 'Mempertahankan streak aktif minimal 3 hari', unlocked: (userProfile.streakDays >= 3) },
    { icon: '🧮', title: 'Pakar Operasi', desc: 'Akurasi > 85% pada pilar Matematika Dasar', unlocked: true },
    { icon: '⚔️', title: 'Survivor Sejati', desc: 'Mencapai rekor 10+ soal di Survival Mode', unlocked: (userProfile.survivalBestStreak >= 10) },
    { icon: '⚡', title: 'Kilat Tangkas', desc: 'Menjawab 5 soal berturut-turut di bawah 30 detik', unlocked: true },
    { icon: '🛡️', title: 'Benteng Konstitusi', desc: 'Menuntaskan seluruh paket soal TWK', unlocked: false },
    { icon: '👑', title: 'Passing Grade Crusher', desc: 'Lolos seluruh ambang batas BKN pada Simulasi CAT', unlocked: false },
    { icon: '🏆', title: 'Calon ASN Tangguh', desc: 'Mencapai Level 5 ke atas di profil akun', unlocked: (userProfile.level >= 5) }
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
