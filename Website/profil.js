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
  loadUserProfile();
  renderHeroProfile();
  renderQuickStats();
  renderRadarPolygonChart();
  renderMasteryBars();
  renderDiagnostics();
  renderBadges();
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

// 4. Load Data Profil & Statistik
function loadUserProfile() {
  const key = `cpns_profile_${activeUser.username}`;
  const raw = localStorage.getItem(key);

  if (raw) {
    try {
      userProfile = JSON.parse(raw);
    } catch (e) {}
  }

  // Jika belum ada profil di storage, inisialisasi default bersih dari 0
  if (!userProfile) {
    userProfile = {
      username: activeUser.username,
      displayName: activeUser.displayName,
      level: 1,
      currentExp: 0,
      nextLevelExp: 150,
      streakDays: 0,
      survivalBestStreak: 0,
      totalQuestionsSolved: 0,
      totalCorrect: 0,
      lastActiveDate: new Date().toISOString().split('T')[0]
    };
    localStorage.setItem(key, JSON.stringify(userProfile));
  }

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

  // Atribut 6 Dimensi (Jika 0 soal, polygon berada di titik origin awal)
  const attributes = [
    { label: 'Numerik (TIU)', val: acc },
    { label: 'Logika & Kuantor', val: acc },
    { label: 'Figural Spasial', val: acc },
    { label: 'Pilar Bangsa (TWK)', val: acc },
    { label: 'Karakter ASN (TKP)', val: acc },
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
    const ratio = (solved === 0) ? 0.05 : Math.max(0.1, attr.val / 100);
    const r = maxRadius * ratio;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    dataPoints.push(`${x},${y}`);

    // Titik lingkaran interaktif
    if (pointsGroup) {
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', x);
      circle.setAttribute('cy', y);
      circle.setAttribute('r', solved === 0 ? 3.5 : 5);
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

// 9. Render Mastery & Passing Grade Bars
function renderMasteryBars() {
  const solved = userProfile.totalQuestionsSolved || 0;
  const correct = userProfile.totalCorrect || 0;
  const acc = solved > 0 ? Math.round((correct / solved) * 100) : 0;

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
      scoreText: solved > 0 ? `${Math.round(acc * 1.75)} / 175 Poin (PG: 80)` : '0 / 175 Poin (PG: 80)',
      percent: solved > 0 ? Math.round((acc * 1.75 / 175) * 100) : 0,
      fillClass: 'fill-tiu',
      status: solved > 0 ? ((acc * 1.75) >= 80 ? 'Aman 🛡️' : 'Di Bawah PG ⚠️') : 'Belum Latihan ⏳',
      statusClass: solved > 0 ? ((acc * 1.75) >= 80 ? 'status-safe' : 'status-alert') : 'status-alert',
      target: 46 // 80 dari 175 adalah 46%
    },
    {
      pilar: '🛡️ TWK (Wawasan Kebangsaan)',
      scoreText: solved > 0 ? `${Math.round(acc * 1.5)} / 150 Poin (PG: 65)` : '0 / 150 Poin (PG: 65)',
      percent: solved > 0 ? Math.round((acc * 1.5 / 150) * 100) : 0,
      fillClass: 'fill-twk',
      status: solved > 0 ? ((acc * 1.5) >= 65 ? 'Aman 🛡️' : 'Di Bawah PG ⚠️') : 'Belum Latihan ⏳',
      statusClass: solved > 0 ? ((acc * 1.5) >= 65 ? 'status-safe' : 'status-alert') : 'status-alert',
      target: 43 // 65 dari 150 adalah 43%
    },
    {
      pilar: '❤️ TKP (Karakteristik Pribadi)',
      scoreText: solved > 0 ? `${Math.round(acc * 2.25)} / 225 Poin (PG: 166)` : '0 / 225 Poin (PG: 166)',
      percent: solved > 0 ? Math.round((acc * 2.25 / 225) * 100) : 0,
      fillClass: 'fill-tkp',
      status: solved > 0 ? ((acc * 2.25) >= 166 ? 'Dominan 👑' : 'Di Bawah PG ⚠️') : 'Belum Latihan ⏳',
      statusClass: solved > 0 ? ((acc * 2.25) >= 166 ? 'status-dominant' : 'status-alert') : 'status-alert',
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

// 13. Modal Ganti Profil Squad
function openSwitchProfileModal() {
  const modal = document.getElementById('switchProfileModal');
  const grid = document.getElementById('squadSwitchGrid');
  if (!modal || !grid) return;

  const squadList = getAllSquadList();
  grid.innerHTML = squadList.map(mem => {
    const isCurrent = (mem.username === activeUser.username);
    return `
      <button type="button" class="btn-squad-choice ${isCurrent ? 'active' : ''}" onclick="selectSquadProfile('${mem.username}')">
        <div class="squad-avatar-small" style="background: ${mem.color}; width: 40px; height: 40px; font-size: 1.1rem;">
          ${mem.displayName.charAt(0)}
        </div>
        <span style="font-size: 0.825rem; font-weight: 800;">${mem.displayName}</span>
        ${isCurrent ? '<span style="font-size: 0.65rem; color: var(--peach-500); font-weight: 700;">Aktif</span>' : ''}
      </button>
    `;
  }).join('');

  modal.style.display = 'flex';
}

function closeSwitchProfileModal() {
  const modal = document.getElementById('switchProfileModal');
  if (modal) modal.style.display = 'none';
}

function selectSquadProfile(username) {
  const target = getAllSquadList().find(m => m.username === username);
  if (!target) return;

  const authPayload = {
    username: target.username,
    displayName: target.displayName,
    role: target.role,
    avatarColor: target.color,
    avatarBg: target.bg,
    loginAt: new Date().toISOString()
  };

  localStorage.setItem('cpns_auth_user', JSON.stringify(authPayload));
  closeSwitchProfileModal();
  window.location.reload();
}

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
