/**
 * VIRAL CPNS SQUAD - Modul Lingkaran Teman & Kolega Belajar (teman.js)
 * Fitur:
 * - Tampilan username sendiri yang jelas & 1-klik salin ID
 * - Sistem pertemanan (Add, Accept, Reject, Remove)
 * - Status Online & Last Seen tracker (Heartbeat)
 * - Detail statistik belajar teman & Komparasi Head-to-Head
 * - Colek Semangat (Study Nudge) & Undangan Grup/Quiz Room
 * - Leaderboard khusus circle teman & Feed Milestone
 * - Sinkronisasi Hybrid (REST API Server + LocalStorage Fallback)
 */

// =============================================================================
// 1. KONSTANTA & KEY PENYIMPANAN
// =============================================================================
const KEY_CURRENT_USER = 'cpns_current_user';
const KEY_FRIENDS = 'cpns_friends_data';
const KEY_FRIEND_REQUESTS = 'cpns_friend_requests';
const KEY_SOCIAL_NOTIFS = 'cpns_social_notifications';
const KEY_PRESENCE = 'cpns_users_presence';

let currentUser = null;
let myFriends = [];
let friendRequests = { incoming: [], outgoing: [] };
let socialNotifications = [];
let allKnownUsers = [];
let currentFilterStatus = 'all';
let currentLeaderboardMetric = 'exp';
let heartbeatInterval = null;

// =============================================================================
// 2. INITIALIZATION
// =============================================================================
document.addEventListener('DOMContentLoaded', async () => {
  initCurrentUser();
  renderMyIdentityHeader();
  loadSocialData();
  await syncWithServer();
  renderAllSections();
  startHeartbeat();
  initTickerMilestones();
});

// =============================================================================
// =============================================================================
// 3. AUTENTIKASI & IDENTITAS PENGGUNA
// =============================================================================
function initCurrentUser() {
  currentUser = null;

  // 1. Cek sesi login utama platform (cpns_auth_user)
  try {
    const rawAuth = localStorage.getItem('cpns_auth_user');
    if (rawAuth) {
      currentUser = JSON.parse(rawAuth);
    }
  } catch (e) {}

  // 2. Fallback ke cpns_current_user jika auth belum ada
  if (!currentUser) {
    try {
      const raw = localStorage.getItem(KEY_CURRENT_USER);
      if (raw) {
        currentUser = JSON.parse(raw);
      }
    } catch (e) {}
  }

  // 3. Fallback default pejuang jika belum login sama sekali
  if (!currentUser || !currentUser.username) {
    currentUser = {
      username: 'pejuang_nip',
      name: 'Pejuang NIP 2026',
      displayName: 'Pejuang NIP 2026',
      level: 1,
      totalExp: 150,
      streakDays: 1,
      equippedTitle: '🌱 Pejuang Baru',
      avatarImg: '',
      avatarColor: '#FF7A45',
      avatarBg: '#FFF4EE',
      studyGroup: 'VIRAL SQUAD UTAMA'
    };
  }

  // 4. Sinkronkan dengan profil spesifik user (cpns_profile_<uname>) jika ada
  try {
    const uKey = (currentUser.username || '').toLowerCase();
    const rawProf = localStorage.getItem(`cpns_profile_${uKey}`);
    if (rawProf) {
      const prof = JSON.parse(rawProf);
      if (prof.level) currentUser.level = prof.level;
      if (prof.streakDays !== undefined && prof.streakDays !== null) currentUser.streakDays = prof.streakDays;
      if (prof.totalExp !== undefined) currentUser.totalExp = prof.totalExp;
      if (prof.equippedTitle) currentUser.equippedTitle = prof.equippedTitle;
      if (prof.avatarImg) currentUser.avatarImg = prof.avatarImg;
      if (prof.avatarColor) currentUser.avatarColor = prof.avatarColor;
      if (prof.displayName) currentUser.displayName = prof.displayName;
    }
  } catch (e) {}

  // Simpan kembali agar konsisten di seluruh modul
  try {
    localStorage.setItem(KEY_CURRENT_USER, JSON.stringify(currentUser));
  } catch (e) {}

  // Cek apakah admin
  const adminPill = document.getElementById('adminShortcutPill');
  if (adminPill) {
    const isAdmin = currentUser.isAdmin === true || ['iqbal', 'admin', 'administrator'].includes(String(currentUser.username).toLowerCase());
    adminPill.style.display = isAdmin ? 'inline-flex' : 'none';
  }
}

function renderMyIdentityHeader() {
  if (!currentUser) return;

  const uname = currentUser.username.toLowerCase();
  const dName = currentUser.displayName || currentUser.name || uname;
  const level = currentUser.level || 1;
  const title = currentUser.equippedTitle || '🌱 Pejuang Baru';
  const exp = currentUser.totalExp || currentUser.currentExp || 0;
  const streak = currentUser.streakDays !== undefined ? currentUser.streakDays : 1;

  // Topbar Standar (Streak, Level, Avatar Circle, Name, Logout)
  const streakCount = document.getElementById('streakCount');
  if (streakCount) streakCount.innerText = `${streak}`;

  const levelLabel = document.getElementById('levelLabel');
  if (levelLabel) levelLabel.innerText = `Lv. ${level} Pejuang`;

  const userNameLabel = document.getElementById('userNameLabel');
  if (userNameLabel) userNameLabel.innerText = dName;

  const userAvatarCircle = document.getElementById('userAvatarCircle');
  if (userAvatarCircle) {
    userAvatarCircle.innerText = dName.charAt(0).toUpperCase();
    if (currentUser.avatarColor) {
      userAvatarCircle.style.background = currentUser.avatarColor;
    }
  }

  const btnLogout = document.getElementById('btnLogout');
  if (btnLogout && !btnLogout.dataset.boundLogout) {
    btnLogout.dataset.boundLogout = 'true';
    btnLogout.addEventListener('click', (e) => {
      e.preventDefault();
      if (confirm('Keluar dari sesi belajar dan ganti akun?')) {
        localStorage.removeItem('cpns_auth_user');
        window.location.href = 'login.html';
      }
    });
  }

  // My Identity Card (Hero Section)
  const myUsernameEl = document.getElementById('myUsernameDisplay');
  if (myUsernameEl) myUsernameEl.innerText = uname;

  const myDisplayNameEl = document.getElementById('myDisplayName');
  if (myDisplayNameEl) myDisplayNameEl.innerText = dName;

  const myTitleBadgeEl = document.getElementById('myTitleBadge');
  if (myTitleBadgeEl) myTitleBadgeEl.innerText = title;

  const myLevelBadgeEl = document.getElementById('myLevelBadge');
  if (myLevelBadgeEl) myLevelBadgeEl.innerText = `Level ${level}`;

  // Avatar Banner di Hero
  const avatarBubble = document.getElementById('myAvatarBubble');
  if (avatarBubble) {
    if (currentUser.avatarImg) {
      avatarBubble.innerHTML = `<img src="${currentUser.avatarImg}" alt="${dName}">`;
    } else {
      avatarBubble.style.background = currentUser.avatarColor || 'linear-gradient(135deg, #FF7A45, #FFB347)';
      avatarBubble.innerHTML = `<span>${dName.charAt(0).toUpperCase()}</span>`;
    }
  }
}

/**
 * SALIN USERNAME KE CLIPBOARD (1-KLIK)
 */
function copyMyUsername() {
  if (!currentUser) return;
  const uname = currentUser.username;

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(uname).then(() => {
      showCopyTooltip();
    }).catch(() => {
      fallbackCopyText(uname);
    });
  } else {
    fallbackCopyText(uname);
  }
}

function fallbackCopyText(text) {
  const textArea = document.createElement('textarea');
  textArea.value = text;
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();
  try {
    document.execCommand('copy');
    showCopyTooltip();
  } catch (err) {
    showToast('Gagal menyalin otomatis. Username Anda: ' + text, 'warning');
  }
  document.body.removeChild(textArea);
}

function showCopyTooltip() {
  const tooltip = document.getElementById('copyTooltip');
  if (tooltip) {
    tooltip.classList.add('show');
    setTimeout(() => {
      tooltip.classList.remove('show');
    }, 2200);
  }
  showToast(`Username @${currentUser.username} berhasil disalin! Bagikan ke rekan Anda.`, 'success');
}

// =============================================================================
// 4. SISTEM DATA SOSIAL & PRESENCE (ONLINE / LAST SEEN)
// =============================================================================
function loadSocialData() {
  const myUname = currentUser.username.toLowerCase();

  // 1. Teman
  try {
    const store = JSON.parse(localStorage.getItem(KEY_FRIENDS)) || {};
    myFriends = store[myUname] || [];
  } catch (e) {
    myFriends = [];
  }

  // 2. Permintaan Teman
  try {
    const reqStore = JSON.parse(localStorage.getItem(KEY_FRIEND_REQUESTS)) || {};
    friendRequests.incoming = reqStore[`incoming_${myUname}`] || [];
    friendRequests.outgoing = reqStore[`outgoing_${myUname}`] || [];
  } catch (e) {
    friendRequests = { incoming: [], outgoing: [] };
  }

  // 3. Notifikasi
  try {
    const notifStore = JSON.parse(localStorage.getItem(KEY_SOCIAL_NOTIFS)) || {};
    socialNotifications = notifStore[myUname] || [];
  } catch (e) {
    socialNotifications = [];
  }

  // 4. Default Seed Jika Kosong (Agar Pengguna Tidak Mengalami Halaman Kosong Total)
  if (myFriends.length === 0 && (!localStorage.getItem('cpns_social_seeded'))) {
    seedInitialDemoNetwork();
  }
}

function saveSocialData() {
  const myUname = currentUser.username.toLowerCase();

  // Simpan Teman
  try {
    const store = JSON.parse(localStorage.getItem(KEY_FRIENDS)) || {};
    store[myUname] = myFriends;
    localStorage.setItem(KEY_FRIENDS, JSON.stringify(store));
  } catch (e) {}

  // Simpan Permintaan
  try {
    const reqStore = JSON.parse(localStorage.getItem(KEY_FRIEND_REQUESTS)) || {};
    reqStore[`incoming_${myUname}`] = friendRequests.incoming;
    reqStore[`outgoing_${myUname}`] = friendRequests.outgoing;
    localStorage.setItem(KEY_FRIEND_REQUESTS, JSON.stringify(reqStore));
  } catch (e) {}

  // Simpan Notifikasi
  try {
    const notifStore = JSON.parse(localStorage.getItem(KEY_SOCIAL_NOTIFS)) || {};
    notifStore[myUname] = socialNotifications;
    localStorage.setItem(KEY_SOCIAL_NOTIFS, JSON.stringify(notifStore));
  } catch (e) {}
}

/**
 * Seed data simulasi awal jika akun belum memiliki teman
 */
function seedInitialDemoNetwork() {
  const myUname = currentUser.username.toLowerCase();
  
  // Daftarkan beberapa rekan pejuang contoh
  const demoFriends = [
    {
      username: 'rani_pejuang',
      name: 'Rani Maharani, S.Kom',
      level: 7,
      totalExp: 1140,
      streakDays: 6,
      equippedTitle: '🏛️ Pengawal Konstitusi',
      lastActiveAt: new Date(Date.now() - 2 * 60 * 1000).toISOString(), // 2 menit lalu (ONLINE)
      currentActivity: 'Sedang Mengerjakan Simulasi CAT',
      accuracy: { twk: 84, tiu: 88, tkp: 182 },
      studyGroup: 'VIRAL SQUAD UTAMA'
    },
    {
      username: 'budi_santoso',
      name: 'Budi Santoso',
      level: 9,
      totalExp: 1680,
      streakDays: 12,
      equippedTitle: '💼 Calon Birokrat Unggul',
      lastActiveAt: new Date(Date.now() - 18 * 60 * 1000).toISOString(), // 18 menit lalu (OFFLINE)
      currentActivity: 'Offline',
      accuracy: { twk: 92, tiu: 76, tkp: 175 },
      studyGroup: 'GARUDA CASN'
    },
    {
      username: 'andi_pratama',
      name: 'Andi Pratama, S.Si',
      level: 11,
      totalExp: 2250,
      streakDays: 14,
      equippedTitle: '🔥 Veteran Drill Tanpa Henti',
      lastActiveAt: new Date(Date.now() - 1 * 60 * 1000).toISOString(), // 1 menit lalu (ONLINE)
      currentActivity: 'Sedang Drill Soal TIU Cepat',
      accuracy: { twk: 78, tiu: 94, tkp: 188 },
      studyGroup: 'VIRAL SQUAD UTAMA'
    }
  ];

  myFriends = demoFriends;

  // Permintaan berteman masuk contoh
  friendRequests.incoming = [
    {
      id: 'req_101',
      senderUsername: 'siti_nurhaliza',
      senderName: 'Siti Nurhaliza',
      senderLevel: 5,
      senderTitle: '🔍 Analis Soal Muda',
      createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString()
    }
  ];

  // Notifikasi contoh
  socialNotifications = [
    {
      id: 'notif_1',
      type: 'NUDGE',
      sender: 'rani_pejuang',
      message: 'Rani menyemangatimu: "Tetap konsisten! Jangan lupa 9 soal harianmu hari ini! 🔥"',
      createdAt: new Date(Date.now() - 20 * 60 * 1000).toISOString()
    }
  ];

  localStorage.setItem('cpns_social_seeded', 'true');
  saveSocialData();
}

/**
 * Sinkronisasi dengan REST API server.js (jika server aktif)
 */
async function syncWithServer() {
  if (!currentUser) return;
  const username = currentUser.username;

  try {
    const res = await fetch(`/api/friends?username=${encodeURIComponent(username)}`);
    if (res.ok) {
      const data = await res.json();
      if (data.success) {
        if (Array.isArray(data.friends) && data.friends.length > 0) {
          myFriends = data.friends;
        }
        if (data.requests) {
          friendRequests.incoming = data.requests.incoming || [];
          friendRequests.outgoing = data.requests.outgoing || [];
        }
        if (data.notifications) {
          socialNotifications = data.notifications;
        }
        saveSocialData();
      }
    }
  } catch (e) {
    // Server offline, berjalan mulus dalam mode client/local storage
  }
}

/**
 * HEARTBEAT TRACKER (STATUS ONLINE & PRESENCE)
 */
function startHeartbeat() {
  sendHeartbeat();
  if (heartbeatInterval) clearInterval(heartbeatInterval);
  heartbeatInterval = setInterval(sendHeartbeat, 60000); // Tiap 1 menit
}

async function sendHeartbeat() {
  if (!currentUser) return;
  const now = new Date().toISOString();

  // Simpan presence lokal
  try {
    const presenceStore = JSON.parse(localStorage.getItem(KEY_PRESENCE)) || {};
    presenceStore[currentUser.username.toLowerCase()] = {
      lastActiveAt: now,
      currentActivity: 'Sedang di Lingkaran Teman',
      level: currentUser.level || 1,
      name: currentUser.name || currentUser.username
    };
    localStorage.setItem(KEY_PRESENCE, JSON.stringify(presenceStore));
  } catch (e) {}

  // Kirim ke server jika API tersedia
  try {
    await fetch('/api/heartbeat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: currentUser.username,
        activity: 'Sedang di Lingkaran Teman'
      })
    });
  } catch (e) {}
}

/**
 * Format Status Online & Last Seen
 */
function getPresenceInfo(lastActiveAt, currentActivity) {
  if (!lastActiveAt) {
    return { isOnline: false, text: 'Offline' };
  }

  const last = new Date(lastActiveAt).getTime();
  const diffSec = Math.floor((Date.now() - last) / 1000);

  if (diffSec < 180) { // Kurang dari 3 menit = ONLINE
    return {
      isOnline: true,
      text: currentActivity || 'Online (Aktif Belajar)'
    };
  }

  // Format Last Seen
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) {
    return { isOnline: false, text: `Aktif ${diffMin} menit lalu` };
  }

  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) {
    return { isOnline: false, text: `Aktif ${diffHours} jam lalu` };
  }

  const diffDays = Math.floor(diffHours / 24);
  return { isOnline: false, text: `Aktif ${diffDays} hari lalu` };
}

// =============================================================================
// 5. RENDER UTAMA
// =============================================================================
function renderAllSections() {
  updateQuickStatsCounters();
  renderFriendsGrid();
  renderRequestsLists();
  renderFriendLeaderboard();
  updateSocialNotificationBadge();
}

function updateQuickStatsCounters() {
  const total = myFriends.length;
  const onlineCount = myFriends.filter(f => getPresenceInfo(f.lastActiveAt).isOnline).length;
  const pendingCount = friendRequests.incoming.length;

  const totalEl = document.getElementById('myTotalFriendsCount');
  if (totalEl) totalEl.innerText = total;

  const onlineEl = document.getElementById('myOnlineFriendsCount');
  if (onlineEl) onlineEl.innerText = onlineCount;

  const pendingEl = document.getElementById('myPendingRequestsCount');
  if (pendingEl) pendingEl.innerText = pendingCount;

  // Primary Tab counters
  const tabFCount = document.getElementById('tabFriendsCount');
  if (tabFCount) tabFCount.innerText = total;

  // Sub-tab counters di dalam Lingkaran Teman
  const subLCount = document.getElementById('subListCount');
  if (subLCount) subLCount.innerText = total;

  const subRBadge = document.getElementById('subRequestsBadge');
  if (subRBadge) {
    if (pendingCount > 0) {
      subRBadge.innerText = pendingCount;
      subRBadge.style.display = 'inline-block';
    } else {
      subRBadge.style.display = 'none';
    }
  }

  // Filter chips count
  const cAll = document.getElementById('countFilterAll');
  if (cAll) cAll.innerText = total;
  const cOnline = document.getElementById('countFilterOnline');
  if (cOnline) cOnline.innerText = onlineCount;
  const cOffline = document.getElementById('countFilterOffline');
  if (cOffline) cOffline.innerText = total - onlineCount;
}

// =============================================================================
// 6. TAB 1: RENDER DAFTAR TEMAN
// =============================================================================
function renderFriendsGrid() {
  const container = document.getElementById('friendsGridContainer');
  const emptyState = document.getElementById('emptyFriendsState');
  if (!container) return;

  const searchKeyword = (document.getElementById('filterFriendsInput')?.value || '').toLowerCase().trim();

  // Filter teman berdasarkan status dan keyword
  let filtered = myFriends.filter(f => {
    const p = getPresenceInfo(f.lastActiveAt);
    if (currentFilterStatus === 'online' && !p.isOnline) return false;
    if (currentFilterStatus === 'offline' && p.isOnline) return false;

    if (searchKeyword) {
      const matchName = (f.name || '').toLowerCase().includes(searchKeyword);
      const matchUname = (f.username || '').toLowerCase().includes(searchKeyword);
      return matchName || matchUname;
    }
    return true;
  });

  if (myFriends.length === 0) {
    container.innerHTML = '';
    if (emptyState) emptyState.style.display = 'block';
    return;
  }

  if (emptyState) emptyState.style.display = 'none';

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 2.5rem; color: var(--text-muted);">
        <i class="fa-solid fa-user-slash" style="font-size: 2rem; margin-bottom: 0.5rem; opacity: 0.5;"></i>
        <p>Tidak ada teman yang cocok dengan filter "${searchKeyword || currentFilterStatus}".</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(f => {
    const presence = getPresenceInfo(f.lastActiveAt, f.currentActivity);
    const initial = (f.name || f.username || 'P').charAt(0).toUpperCase();
    const avatarHtml = f.avatarImg
      ? `<img src="${f.avatarImg}" alt="${f.name}">`
      : `<span>${initial}</span>`;

    const totalExp = (f.totalExp || 0).toLocaleString('id-ID');
    const streak = f.streakDays || 0;
    const level = f.level || 1;
    const title = f.equippedTitle || '🌱 Pejuang Baru';

    return `
      <div class="friend-card" data-username="${f.username}">
        <div class="friend-card-top">
          <div class="friend-avatar-wrap">
            <div class="friend-avatar">
              ${avatarHtml}
            </div>
            <div class="friend-status-dot ${presence.isOnline ? 'online' : ''}" title="${presence.text}"></div>
          </div>

          <div class="friend-info">
            <div class="friend-name-row">
              <h4 class="friend-name" title="${f.name || f.username}">${f.name || f.username}</h4>
            </div>
            <div class="friend-username">@${f.username}</div>
            <div class="friend-role-title" title="${title}">${title}</div>
            <div class="friend-presence-label ${presence.isOnline ? 'online' : ''}">
              <i class="fa-solid fa-${presence.isOnline ? 'circle-dot' : 'clock'}"></i>
              <span>${presence.text}</span>
            </div>
          </div>
        </div>

        <!-- Quick Stats Mini -->
        <div class="friend-stats-bar">
          <div class="friend-stat-col">
            <span class="f-val">Lv. ${level}</span>
            <span class="f-lbl">Level RPG</span>
          </div>
          <div class="friend-stat-col">
            <span class="f-val">${totalExp}</span>
            <span class="f-lbl">Total EXP</span>
          </div>
          <div class="friend-stat-col">
            <span class="f-val">${streak} Hari</span>
            <span class="f-lbl">Streak</span>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="friend-card-actions">
          <button class="btn-action-sm" onclick="openFriendStatsModal('${f.username}')" title="Lihat Statistik Belajar Teman">
            <i class="fa-solid fa-chart-line"></i> Statistik
          </button>
          <button class="btn-action-sm" onclick="openCompareModal('${f.username}')" title="Bandingkan Statistik Saya vs Teman">
            <i class="fa-solid fa-scale-balanced"></i> Bandingkan
          </button>
          <button class="btn-action-sm nudge" onclick="quickNudgeFriend('${f.username}')" title="Kirim Colekan Semangat Belajar">
            <i class="fa-solid fa-fire"></i> Colek
          </button>
          <button class="btn-action-sm invite-room" onclick="quickInviteRoom('${f.username}')" title="Ajak Latihan / Quiz Room Bersama">
            <i class="fa-solid fa-gamepad"></i> Ajak Kuis
          </button>
          <button class="btn-action-sm" onclick="inviteToStudyGroup('${f.username}')" title="Undang ke Grup Belajar">
            <i class="fa-solid fa-users-rectangle"></i> Grup
          </button>
          <button class="btn-action-sm btn-action-danger" onclick="confirmRemoveFriend('${f.username}')" title="Hapus dari Lingkaran Teman">
            <i class="fa-solid fa-user-minus"></i>
          </button>
        </div>
      </div>
    `;
  }).join('');
}

function handleFilterFriends() {
  renderFriendsGrid();
}

function setFriendStatusFilter(status) {
  currentFilterStatus = status;
  document.querySelectorAll('.chip-filter').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === status);
  });
  renderFriendsGrid();
}

// =============================================================================
// 7. TAB 2: PENCARIAN PENGGUNA & TAMBAH TEMAN
// =============================================================================
async function executeUserSearch() {
  const input = document.getElementById('globalUserSearchInput');
  const query = (input?.value || '').toLowerCase().trim().replace(/^@/, '');
  const resultsContainer = document.getElementById('searchResultsGrid');
  const noteEl = document.getElementById('searchResultsCountNote');
  const headingEl = document.getElementById('searchResultsHeading');

  if (!resultsContainer) return;

  if (!query) {
    showToast('Masukkan username atau nama untuk mencari!', 'warning');
    return;
  }

  resultsContainer.innerHTML = `
    <div style="grid-column: 1 / -1; text-align: center; padding: 2rem;">
      <i class="fa-solid fa-circle-notch fa-spin" style="font-size: 1.5rem; color: var(--peach-500);"></i>
      <p style="margin-top: 0.5rem; color: var(--text-muted);">Mencari profil @${query}...</p>
    </div>
  `;

  let matches = [];

  // 1. Cek dari REST API server
  try {
    const res = await fetch(`/api/search-users?q=${encodeURIComponent(query)}&current=${encodeURIComponent(currentUser.username)}`);
    if (res.ok) {
      const data = await res.json();
      if (data.success && Array.isArray(data.users)) {
        matches = data.users;
      }
    }
  } catch (e) {}

  // 2. Fallback pencarian lokal (Custom squad + presence store)
  if (matches.length === 0) {
    const localUsers = getLocalKnownUsers();
    matches = localUsers.filter(u => {
      if (u.username.toLowerCase() === currentUser.username.toLowerCase()) return false;
      const matchU = u.username.toLowerCase().includes(query);
      const matchN = (u.name || u.displayName || '').toLowerCase().includes(query);
      return matchU || matchN;
    });
  }

  headingEl.innerText = `Hasil Pencarian untuk "@${query}"`;
  noteEl.innerText = `Ditemukan ${matches.length} pengguna`;

  if (matches.length === 0) {
    resultsContainer.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; background: #FFFFFF; border-radius: var(--radius-lg);">
        <i class="fa-solid fa-user-xmark" style="font-size: 2.2rem; color: var(--text-light); margin-bottom: 0.75rem;"></i>
        <h4>Pengguna Tidak Ditemukan</h4>
        <p style="color: var(--text-muted); font-size: 0.88rem;">Pastikan username yang diketik sudah tepat atau minta rekan Anda membagikan username mereka dengan tombol "Salin ID".</p>
      </div>
    `;
    return;
  }

  resultsContainer.innerHTML = matches.map(u => {
    const initial = (u.name || u.displayName || u.username).charAt(0).toUpperCase();
    const uname = u.username.toLowerCase();
    const dName = u.name || u.displayName || uname;
    const title = u.equippedTitle || '🌱 Pejuang Baru';
    const level = u.level || 1;

    // Cek status pertemanan
    const isFriend = myFriends.some(f => f.username.toLowerCase() === uname);
    const isOutgoing = friendRequests.outgoing.some(r => r.targetUsername.toLowerCase() === uname);
    const isIncoming = friendRequests.incoming.some(r => r.senderUsername.toLowerCase() === uname);

    let actionBtnHtml = '';
    if (isFriend) {
      actionBtnHtml = `<div class="btn-friend-status"><i class="fa-solid fa-check"></i> Sudah Berteman</div>`;
    } else if (isOutgoing) {
      actionBtnHtml = `<div class="btn-friend-status"><i class="fa-solid fa-clock"></i> Permintaan Terkirim</div>`;
    } else if (isIncoming) {
      actionBtnHtml = `
        <button class="btn-add-friend" style="background: #10B981; color: white; border: none;" onclick="respondFriendRequest('${uname}', 'accept')">
          <i class="fa-solid fa-user-check"></i> Terima Permintaan
        </button>
      `;
    } else {
      actionBtnHtml = `
        <button class="btn-add-friend" onclick="sendFriendRequest('${uname}', '${dName}')">
          <i class="fa-solid fa-user-plus"></i> Tambah Teman
        </button>
      `;
    }

    return `
      <div class="search-user-card">
        <div class="search-user-header">
          <div class="search-user-avatar">
            ${u.avatarImg ? `<img src="${u.avatarImg}">` : `<span>${initial}</span>`}
          </div>
          <div class="search-user-details">
            <h5>${dName}</h5>
            <span class="uname">@${uname}</span>
            <span class="title-tag">Lv. ${level} • ${title}</span>
          </div>
        </div>
        ${actionBtnHtml}
      </div>
    `;
  }).join('');
}

function getLocalKnownUsers() {
  let list = [];
  try {
    const custom = JSON.parse(localStorage.getItem('cpns_custom_squad') || '[]');
    if (Array.isArray(custom)) list.push(...custom);
  } catch (e) {}

  try {
    const presence = JSON.parse(localStorage.getItem(KEY_PRESENCE) || '{}');
    Object.keys(presence).forEach(u => {
      if (!list.some(x => x.username.toLowerCase() === u.toLowerCase())) {
        list.push({
          username: u,
          name: presence[u].name || u,
          level: presence[u].level || 1
        });
      }
    });
  } catch (e) {}

  // Tambah akun demo pencarian
  const seeds = [
    { username: 'rani_pejuang', name: 'Rani Maharani, S.Kom', level: 7, equippedTitle: '🏛️ Pengawal Konstitusi' },
    { username: 'budi_santoso', name: 'Budi Santoso', level: 9, equippedTitle: '💼 Calon Birokrat Unggul' },
    { username: 'andi_pratama', name: 'Andi Pratama, S.Si', level: 11, equippedTitle: '🔥 Veteran Drill Tanpa Henti' },
    { username: 'siti_nurhaliza', name: 'Siti Nurhaliza', level: 5, equippedTitle: '🔍 Analis Soal Muda' },
    { username: 'dimas_anggara', name: 'Dimas Anggara', level: 4, equippedTitle: '📖 Penjelajah Modul' },
    { username: 'fajar_hidayat', name: 'Fajar Hidayat', level: 8, equippedTitle: '🎯 Penembak Jitu Passing Grade' }
  ];

  seeds.forEach(s => {
    if (!list.some(x => x.username.toLowerCase() === s.username.toLowerCase())) {
      list.push(s);
    }
  });

  return list;
}

/**
 * KIRIM PERMINTAAN PERTEMANAN
 */
async function sendFriendRequest(targetUsername, targetName) {
  if (!currentUser) return;
  const myUname = currentUser.username.toLowerCase();
  targetUsername = targetUsername.toLowerCase();

  if (targetUsername === myUname) {
    showToast('Anda tidak dapat menambahkan diri sendiri sebagai teman.', 'warning');
    return;
  }

  // Tambahkan ke outgoing requests
  const newReq = {
    id: 'req_' + Date.now(),
    targetUsername,
    targetName: targetName || targetUsername,
    createdAt: new Date().toISOString()
  };

  friendRequests.outgoing.push(newReq);
  saveSocialData();

  // Kirim ke server jika ada
  try {
    await fetch('/api/friends/request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requester: myUname,
        requesterName: currentUser.name || myUname,
        requesterLevel: currentUser.level || 1,
        requesterTitle: currentUser.equippedTitle || '🌱 Pejuang Baru',
        target: targetUsername
      })
    });
  } catch (e) {}

  showToast(`Permintaan berteman terkirim ke @${targetUsername}!`, 'success');
  renderAllSections();
  executeUserSearch(); // Refresh hasil pencarian
}

// =============================================================================
// 8. TAB 3: KELOLA PERMINTAAN PERTEMANAN (INCOMING & OUTGOING)
// =============================================================================
function renderRequestsLists() {
  const inContainer = document.getElementById('incomingRequestsList');
  const outContainer = document.getElementById('outgoingRequestsList');
  const inBadge = document.getElementById('incomingRequestsCountBadge');
  const outBadge = document.getElementById('outgoingRequestsCountBadge');

  if (inBadge) inBadge.innerText = friendRequests.incoming.length;
  if (outBadge) outBadge.innerText = friendRequests.outgoing.length;

  // Render Incoming
  if (inContainer) {
    if (friendRequests.incoming.length === 0) {
      inContainer.innerHTML = `
        <div style="text-align: center; padding: 2rem; color: var(--text-light); font-size: 0.88rem;">
          <i class="fa-solid fa-inbox" style="font-size: 1.5rem; margin-bottom: 0.35rem; display: block; opacity: 0.6;"></i>
          Tidak ada permintaan pertemanan masuk saat ini.
        </div>
      `;
    } else {
      inContainer.innerHTML = friendRequests.incoming.map(r => {
        const initial = (r.senderName || r.senderUsername || 'P').charAt(0).toUpperCase();
        return `
          <div class="request-item">
            <div class="request-user-info">
              <div class="req-avatar"><span>${initial}</span></div>
              <div class="req-details">
                <h6>${r.senderName || r.senderUsername}</h6>
                <span class="req-uname">@${r.senderUsername} • Lv. ${r.senderLevel || 1}</span>
              </div>
            </div>
            <div class="req-actions">
              <button class="btn-accept-req" onclick="respondFriendRequest('${r.senderUsername}', 'accept')">
                <i class="fa-solid fa-check"></i> Terima
              </button>
              <button class="btn-reject-req" onclick="respondFriendRequest('${r.senderUsername}', 'reject')">
                <i class="fa-solid fa-xmark"></i> Tolak
              </button>
            </div>
          </div>
        `;
      }).join('');
    }
  }

  // Render Outgoing
  if (outContainer) {
    if (friendRequests.outgoing.length === 0) {
      outContainer.innerHTML = `
        <div style="text-align: center; padding: 2rem; color: var(--text-light); font-size: 0.88rem;">
          <i class="fa-solid fa-paper-plane" style="font-size: 1.5rem; margin-bottom: 0.35rem; display: block; opacity: 0.6;"></i>
          Tidak ada permintaan terkirim yang menunggu.
        </div>
      `;
    } else {
      outContainer.innerHTML = friendRequests.outgoing.map(r => {
        const initial = (r.targetName || r.targetUsername || 'P').charAt(0).toUpperCase();
        return `
          <div class="request-item">
            <div class="request-user-info">
              <div class="req-avatar"><span>${initial}</span></div>
              <div class="req-details">
                <h6>${r.targetName || r.targetUsername}</h6>
                <span class="req-uname">@${r.targetUsername}</span>
              </div>
            </div>
            <div class="req-actions">
              <button class="btn-reject-req" onclick="cancelOutgoingRequest('${r.targetUsername}')" title="Batalkan Permintaan">
                <i class="fa-solid fa-xmark"></i> Batal
              </button>
            </div>
          </div>
        `;
      }).join('');
    }
  }
}

async function respondFriendRequest(senderUsername, action) {
  const reqIdx = friendRequests.incoming.findIndex(r => r.senderUsername.toLowerCase() === senderUsername.toLowerCase());
  const reqData = reqIdx !== -1 ? friendRequests.incoming[reqIdx] : null;

  if (reqIdx !== -1) {
    friendRequests.incoming.splice(reqIdx, 1);
  }

  if (action === 'accept') {
    // Tambahkan ke myFriends jika belum ada
    if (!myFriends.some(f => f.username.toLowerCase() === senderUsername.toLowerCase())) {
      myFriends.push({
        username: senderUsername,
        name: reqData ? (reqData.senderName || senderUsername) : senderUsername,
        level: reqData ? (reqData.senderLevel || 1) : 1,
        totalExp: 200,
        streakDays: 1,
        equippedTitle: reqData ? (reqData.senderTitle || '🌱 Pejuang Baru') : '🌱 Pejuang Baru',
        lastActiveAt: new Date().toISOString(),
        currentActivity: 'Online (Baru Berteman)'
      });
    }
    showToast(`Anda sekarang berteman dengan @${senderUsername}! 🎉`, 'success');
  } else {
    showToast(`Permintaan dari @${senderUsername} ditolak.`, 'info');
  }

  saveSocialData();
  renderAllSections();

  // Sinkronkan ke server
  try {
    await fetch('/api/friends/respond', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: currentUser.username,
        senderUsername,
        action
      })
    });
  } catch (e) {}
}

function cancelOutgoingRequest(targetUsername) {
  friendRequests.outgoing = friendRequests.outgoing.filter(r => r.targetUsername.toLowerCase() !== targetUsername.toLowerCase());
  saveSocialData();
  renderAllSections();
  showToast(`Permintaan ke @${targetUsername} dibatalkan.`, 'info');
}

function confirmRemoveFriend(username) {
  if (confirm(`Apakah Anda yakin ingin menghapus @${username} dari lingkaran teman?`)) {
    myFriends = myFriends.filter(f => f.username.toLowerCase() !== username.toLowerCase());
    saveSocialData();
    renderAllSections();
    showToast(`@${username} telah dihapus dari daftar teman.`, 'info');

    // Sync server
    try {
      fetch('/api/friends/remove', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: currentUser.username, targetUsername: username })
      });
    } catch (e) {}
  }
}

// =============================================================================
// 9. TAB 4: FRIEND LEADERBOARD
// =============================================================================
function renderFriendLeaderboard() {
  const tbody = document.getElementById('friendLeaderboardTbody');
  if (!tbody) return;

  // Gabungkan user sendiri dan seluruh teman
  const leaderboardList = [
    {
      username: currentUser.username,
      name: currentUser.name || currentUser.username,
      level: currentUser.level || 1,
      equippedTitle: currentUser.equippedTitle || '🌱 Pejuang Baru',
      totalExp: currentUser.totalExp || currentUser.currentExp || 0,
      streakDays: currentUser.streakDays || 0,
      isMe: true
    },
    ...myFriends.map(f => ({
      username: f.username,
      name: f.name || f.username,
      level: f.level || 1,
      equippedTitle: f.equippedTitle || '🌱 Pejuang Baru',
      totalExp: f.totalExp || 0,
      streakDays: f.streakDays || 0,
      isMe: false
    }))
  ];

  // Urutkan berdasarkan metric
  if (currentLeaderboardMetric === 'streak') {
    leaderboardList.sort((a, b) => (b.streakDays || 0) - (a.streakDays || 0));
  } else {
    leaderboardList.sort((a, b) => (b.totalExp || 0) - (a.totalExp || 0));
  }

  tbody.innerHTML = leaderboardList.map((item, idx) => {
    const rank = idx + 1;
    let medalHtml = `<span class="rank-number">${rank}</span>`;
    if (rank === 1) medalHtml = `<div class="rank-badge-medal rank-1" title="Juara 1">🥇</div>`;
    else if (rank === 2) medalHtml = `<div class="rank-badge-medal rank-2" title="Juara 2">🥈</div>`;
    else if (rank === 3) medalHtml = `<div class="rank-badge-medal rank-3" title="Juara 3">🥉</div>`;

    return `
      <tr class="${item.isMe ? 'my-rank-row' : ''}">
        <td>${medalHtml}</td>
        <td>
          <div style="display: flex; flex-direction: column;">
            <span style="font-weight: 800; color: var(--text-main);">${item.name} ${item.isMe ? '<span style="color: var(--peach-500); font-size: 0.75rem;">(Saya)</span>' : ''}</span>
            <span style="font-family: monospace; font-size: 0.75rem; color: var(--peach-500);">@${item.username}</span>
          </div>
        </td>
        <td>
          <span style="font-size: 0.8rem; font-weight: 700; color: var(--text-muted);">Lv. ${item.level} • ${item.equippedTitle}</span>
        </td>
        <td>
          <span style="font-weight: 800; color: #D97706;"><i class="fa-solid fa-fire"></i> ${item.streakDays} Hari</span>
        </td>
        <td style="text-align: right; font-weight: 800; color: var(--text-main);">
          ${(item.totalExp || 0).toLocaleString('id-ID')} EXP
        </td>
        <td style="text-align: center;">
          ${!item.isMe ? `
            <button class="btn-action-sm" onclick="openCompareModal('${item.username}')" title="Bandingkan Statistik">
              <i class="fa-solid fa-scale-balanced"></i> Adu
            </button>
          ` : '<span style="font-size: 0.75rem; color: var(--text-light);">Profil Anda</span>'}
        </td>
      </tr>
    `;
  }).join('');
}

function switchLeaderboardMetric(metric) {
  currentLeaderboardMetric = metric;
  document.querySelectorAll('.btn-toggle-lb').forEach(b => {
    b.classList.toggle('active', b.dataset.metric === metric);
  });
  renderFriendLeaderboard();
}

// =============================================================================
// 10. MODAL: STATISTIK BELAJAR TEMAN
// =============================================================================
function openFriendStatsModal(username) {
  const friend = myFriends.find(f => f.username.toLowerCase() === username.toLowerCase());
  if (!friend) return;

  const modal = document.getElementById('friendStatsModal');
  const body = document.getElementById('friendStatsModalBody');
  if (!modal || !body) return;

  const initial = (friend.name || friend.username).charAt(0).toUpperCase();
  const presence = getPresenceInfo(friend.lastActiveAt, friend.currentActivity);

  // Ambil atau kalkulasi estimasi akurasi
  const twk = friend.accuracy ? friend.accuracy.twk : (75 + Math.floor(Math.random() * 15));
  const tiu = friend.accuracy ? friend.accuracy.tiu : (70 + Math.floor(Math.random() * 25));
  const tkp = friend.accuracy ? friend.accuracy.tkp : (165 + Math.floor(Math.random() * 25));

  body.innerHTML = `
    <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1.5rem;">
      <div class="avatar-bubble" style="width: 64px; height: 64px; font-size: 1.8rem; border-radius: 20px;">
        ${friend.avatarImg ? `<img src="${friend.avatarImg}">` : `<span>${initial}</span>`}
      </div>
      <div>
        <h3 style="font-size: 1.25rem; font-weight: 800; margin: 0; color: var(--text-main);">${friend.name || friend.username}</h3>
        <span style="font-family: monospace; font-size: 0.82rem; font-weight: 700; color: var(--peach-500);">@${friend.username}</span>
        <div style="font-size: 0.75rem; color: ${presence.isOnline ? '#10B981' : 'var(--text-light)'}; font-weight: 700; margin-top: 0.2rem;">
          <i class="fa-solid fa-circle" style="font-size: 0.6rem;"></i> ${presence.text}
        </div>
      </div>
    </div>

    <div style="background: var(--bg-porcelain); border-radius: var(--radius-lg); padding: 1.25rem; margin-bottom: 1.5rem;">
      <div style="font-size: 0.78rem; font-weight: 800; color: var(--peach-500); text-transform: uppercase; margin-bottom: 0.5rem;">Karakter RPG & Rekor</div>
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.75rem; text-align: center;">
        <div style="background: white; padding: 0.75rem; border-radius: 12px; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
          <div style="font-size: 1.1rem; font-weight: 800; color: var(--text-main);">Lv. ${friend.level || 1}</div>
          <div style="font-size: 0.68rem; color: var(--text-light); font-weight: 700;">LEVEL RPG</div>
        </div>
        <div style="background: white; padding: 0.75rem; border-radius: 12px; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
          <div style="font-size: 1.1rem; font-weight: 800; color: var(--text-main);">${(friend.totalExp || 0).toLocaleString('id-ID')}</div>
          <div style="font-size: 0.68rem; color: var(--text-light); font-weight: 700;">TOTAL EXP</div>
        </div>
        <div style="background: white; padding: 0.75rem; border-radius: 12px; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
          <div style="font-size: 1.1rem; font-weight: 800; color: #D97706;"><i class="fa-solid fa-fire"></i> ${friend.streakDays || 0}d</div>
          <div style="font-size: 0.68rem; color: var(--text-light); font-weight: 700;">STREAK AKTIF</div>
        </div>
      </div>
    </div>

    <!-- Estimasi Akurasi 3 Pilar SKD -->
    <div style="display: flex; flex-direction: column; gap: 0.85rem; margin-bottom: 1.5rem;">
      <div style="font-size: 0.82rem; font-weight: 800; color: var(--text-main);"><i class="fa-solid fa-bullseye text-peach"></i> Perkiraan Akurasi 3 Pilar SKD</div>
      
      <div>
        <div style="display: flex; justify-content: space-between; font-size: 0.78rem; font-weight: 700; margin-bottom: 0.25rem;">
          <span>TWK (Wawasan Kebangsaan)</span>
          <span style="color: var(--peach-500);">${twk}%</span>
        </div>
        <div style="height: 8px; background: rgba(45,36,36,0.08); border-radius: 999px; overflow: hidden;">
          <div style="width: ${twk}%; height: 100%; background: var(--peach-500);"></div>
        </div>
      </div>

      <div>
        <div style="display: flex; justify-content: space-between; font-size: 0.78rem; font-weight: 700; margin-bottom: 0.25rem;">
          <span>TIU (Penalaran Numerik & Logika)</span>
          <span style="color: var(--lavender-500);">${tiu}%</span>
        </div>
        <div style="height: 8px; background: rgba(45,36,36,0.08); border-radius: 999px; overflow: hidden;">
          <div style="width: ${tiu}%; height: 100%; background: var(--lavender-500);"></div>
        </div>
      </div>

      <div>
        <div style="display: flex; justify-content: space-between; font-size: 0.78rem; font-weight: 700; margin-bottom: 0.25rem;">
          <span>TKP (Karakteristik Pribadi)</span>
          <span style="color: #10B981;">Skor ~${tkp} (Aman PG)</span>
        </div>
        <div style="height: 8px; background: rgba(45,36,36,0.08); border-radius: 999px; overflow: hidden;">
          <div style="width: ${Math.min(100, Math.round((tkp / 225) * 100))}%; height: 100%; background: #10B981;"></div>
        </div>
      </div>
    </div>

    <!-- Tombol Aksi Cepat di Modal -->
    <div style="display: flex; gap: 0.5rem; justify-content: flex-end;">
      <button class="btn-action-sm nudge" onclick="closeFriendStatsModal(); quickNudgeFriend('${friend.username}')">
        <i class="fa-solid fa-fire"></i> Kirim Semangat
      </button>
      <button class="btn-action-sm" onclick="closeFriendStatsModal(); openCompareModal('${friend.username}')">
        <i class="fa-solid fa-scale-balanced"></i> Bandingkan Statistik
      </button>
    </div>
  `;

  modal.classList.add('active');
}

function closeFriendStatsModal() {
  document.getElementById('friendStatsModal')?.classList.remove('active');
}

// =============================================================================
// 11. MODAL: HEAD-TO-HEAD COMPARISON (SAYA VS TEMAN)
// =============================================================================
function openCompareModal(username) {
  const friend = myFriends.find(f => f.username.toLowerCase() === username.toLowerCase());
  if (!friend) return;

  const modal = document.getElementById('compareModal');
  const body = document.getElementById('compareModalBody');
  if (!modal || !body) return;

  const myExp = currentUser.totalExp || currentUser.currentExp || 0;
  const theirExp = friend.totalExp || 0;
  const myLevel = currentUser.level || 1;
  const theirLevel = friend.level || 1;
  const myStreak = currentUser.streakDays || 0;
  const theirStreak = friend.streakDays || 0;

  // Akurasi
  const myTwk = 82; // Estimasi default
  const theirTwk = friend.accuracy?.twk || 80;
  const myTiu = 85;
  const theirTiu = friend.accuracy?.tiu || 78;

  body.innerHTML = `
    <div class="compare-container">
      <div class="compare-profiles-row">
        <!-- Saya -->
        <div class="compare-profile-side">
          <div class="avatar-bubble" style="width: 54px; height: 54px; font-size: 1.4rem;">
            <span>${(currentUser.name || currentUser.username).charAt(0).toUpperCase()}</span>
          </div>
          <span style="font-weight: 800; font-size: 0.95rem; color: var(--peach-500);">Saya (Anda)</span>
          <span style="font-size: 0.72rem; color: var(--text-light); font-family: monospace;">@${currentUser.username}</span>
          <span style="font-size: 0.75rem; font-weight: 700; color: var(--text-main);">Lv. ${myLevel}</span>
        </div>

        <!-- VS Badge -->
        <div class="compare-vs-badge">VS</div>

        <!-- Teman -->
        <div class="compare-profile-side">
          <div class="avatar-bubble" style="width: 54px; height: 54px; font-size: 1.4rem; background: linear-gradient(135deg, #ADA0EE, #9B8BE8);">
            <span>${(friend.name || friend.username).charAt(0).toUpperCase()}</span>
          </div>
          <span style="font-weight: 800; font-size: 0.95rem; color: var(--lavender-500);">${friend.name || friend.username}</span>
          <span style="font-size: 0.72rem; color: var(--text-light); font-family: monospace;">@${friend.username}</span>
          <span style="font-size: 0.75rem; font-weight: 700; color: var(--text-main);">Lv. ${theirLevel}</span>
        </div>
      </div>

      <!-- Komparasi Metrik Bar -->
      <div class="metric-bar-group">
        <!-- 1. Total EXP -->
        <div class="metric-row">
          <div class="metric-label-row">
            <span style="color: var(--peach-500);">${myExp.toLocaleString('id-ID')} EXP</span>
            <span>Total EXP</span>
            <span style="color: var(--lavender-500);">${theirExp.toLocaleString('id-ID')} EXP</span>
          </div>
          <div class="dual-progress-bar">
            <div class="bar-mine" style="width: ${(myExp / (myExp + theirExp || 1)) * 100}%;"></div>
            <div class="bar-theirs" style="width: ${(theirExp / (myExp + theirExp || 1)) * 100}%;"></div>
          </div>
        </div>

        <!-- 2. Streak Harian -->
        <div class="metric-row">
          <div class="metric-label-row">
            <span style="color: var(--peach-500);">${myStreak} Hari</span>
            <span>Konsistensi Streak</span>
            <span style="color: var(--lavender-500);">${theirStreak} Hari</span>
          </div>
          <div class="dual-progress-bar">
            <div class="bar-mine" style="width: ${(myStreak / (myStreak + theirStreak || 1)) * 100}%;"></div>
            <div class="bar-theirs" style="width: ${(theirStreak / (myStreak + theirStreak || 1)) * 100}%;"></div>
          </div>
        </div>

        <!-- 3. Akurasi TWK -->
        <div class="metric-row">
          <div class="metric-label-row">
            <span style="color: var(--peach-500);">${myTwk}%</span>
            <span>Akurasi TWK</span>
            <span style="color: var(--lavender-500);">${theirTwk}%</span>
          </div>
          <div class="dual-progress-bar">
            <div class="bar-mine" style="width: ${(myTwk / (myTwk + theirTwk || 1)) * 100}%;"></div>
            <div class="bar-theirs" style="width: ${(theirTwk / (myTwk + theirTwk || 1)) * 100}%;"></div>
          </div>
        </div>

        <!-- 4. Akurasi TIU -->
        <div class="metric-row">
          <div class="metric-label-row">
            <span style="color: var(--peach-500);">${myTiu}%</span>
            <span>Akurasi TIU</span>
            <span style="color: var(--lavender-500);">${theirTiu}%</span>
          </div>
          <div class="dual-progress-bar">
            <div class="bar-mine" style="width: ${(myTiu / (myTiu + theirTiu || 1)) * 100}%;"></div>
            <div class="bar-theirs" style="width: ${(theirTiu / (myTiu + theirTiu || 1)) * 100}%;"></div>
          </div>
        </div>
      </div>

      <!-- Kesimpulan Evaluasi Bersama -->
      <div style="background: rgba(255, 122, 69, 0.08); border-left: 4px solid var(--peach-500); padding: 0.85rem 1rem; border-radius: 8px; font-size: 0.82rem; color: var(--text-main); line-height: 1.4;">
        <i class="fa-solid fa-lightbulb" style="color: var(--peach-500);"></i> <b>Catatan Rekomendasi Sparing:</b>
        ${myTiu > theirTiu ? `Anda unggul di TIU (${myTiu}% vs ${theirTiu}%). Ajak @${friend.username} latihan TIU bersama di Quiz Arena!` : `@${friend.username} unggul di TIU (${theirTiu}% vs ${myTiu}%). Saling berbagi rumus trik cepat akan sangat bermanfaat!`}
      </div>
    </div>
  `;

  modal.classList.add('active');
}

function closeCompareModal() {
  document.getElementById('compareModal')?.classList.remove('active');
}

// =============================================================================
// 12. INTERAKSI: COLEK SEMANGAT & UNDANGAN
// =============================================================================
function quickNudgeFriend(username) {
  const friend = myFriends.find(f => f.username.toLowerCase() === username.toLowerCase());
  if (!friend) return;

  const nudgeMessages = [
    'Ayo kerjakan 9 butir soal harianmu hari ini! Jangan sampai streak padam! 🔥',
    'Semangat drill soal CASN! Target NIP 2026 semakin dekat! 📚',
    'Rehat sejenak minum kopi ☕, lalu kita lanjut tryout akbar!',
    'Hebat konsistensimu! Ayo terus melaju menuju peringkat puncak! 🌟'
  ];
  const msg = nudgeMessages[Math.floor(Math.random() * nudgeMessages.length)];

  // Catat ke server/notifikasi
  try {
    fetch('/api/social/nudge', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sender: currentUser.username,
        target: username,
        message: msg
      })
    });
  } catch (e) {}

  showToast(`Semangat berhasil dikirimkan ke @${username}! 🔥`, 'success');
}

function quickInviteRoom(username) {
  const roomId = 'ROOM_' + Math.floor(1000 + Math.random() * 9000);
  
  if (confirm(`Ajak @${username} untuk mengikuti sesi Quiz Arena / Live Canvas Cakaran (Room: ${roomId})?`)) {
    // Kirim notifikasi invite room
    try {
      fetch('/api/social/invite-room', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender: currentUser.username,
          target: username,
          roomId
        })
      });
    } catch (e) {}

    showToast(`Undangan Quiz Room [${roomId}] dikirim ke @${username}! Mengalihkan ke Quiz Arena...`, 'success');
    setTimeout(() => {
      window.location.href = `quiz.html?room=${roomId}&host=true`;
    }, 1200);
  }
}

function inviteToStudyGroup(username) {
  const myGroup = currentUser.studyGroup || currentUser.study_group || 'VIRAL SQUAD UTAMA';
  if (confirm(`Undang @${username} bergabung ke Grup Belajar [${myGroup}]?`)) {
    try {
      fetch('/api/social/invite-group', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender: currentUser.username,
          target: username,
          groupName: myGroup
        })
      });
    } catch (e) {}

    showToast(`Undangan bergabung ke grup [${myGroup}] telah dikirimkan ke @${username}! 👥`, 'success');
  }
}

// =============================================================================
// 13. INBOX NOTIFIKASI SOSIAL
// =============================================================================
function openNotificationModal() {
  const modal = document.getElementById('socialInboxModal');
  const body = document.getElementById('socialInboxModalBody');
  if (!modal || !body) return;

  if (socialNotifications.length === 0) {
    body.innerHTML = `
      <div style="text-align: center; padding: 2.5rem; color: var(--text-light);">
        <i class="fa-regular fa-bell-slash" style="font-size: 2rem; margin-bottom: 0.5rem; display: block; opacity: 0.5;"></i>
        <p>Belum ada pemberitahuan atau colekan semangat baru.</p>
      </div>
    `;
  } else {
    body.innerHTML = `
      <div class="inbox-list">
        ${socialNotifications.map(n => {
          const isNudge = n.type === 'NUDGE';
          return `
            <div class="inbox-item">
              <div class="inbox-icon-bubble ${isNudge ? 'nudge' : 'invite'}">
                <i class="fa-solid fa-${isNudge ? 'fire' : 'envelope-open-text'}"></i>
              </div>
              <div class="inbox-item-content">
                <div class="inbox-item-title">${n.message}</div>
                <div class="inbox-item-time">${new Date(n.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
      <div style="margin-top: 1.25rem; text-align: right;">
        <button class="btn-action-sm" onclick="clearSocialNotifications()">Bersihkan Semua</button>
      </div>
    `;
  }

  modal.classList.add('active');
  updateSocialNotificationBadge();
}

function closeSocialInboxModal() {
  document.getElementById('socialInboxModal')?.classList.remove('active');
}

function clearSocialNotifications() {
  socialNotifications = [];
  saveSocialData();
  closeSocialInboxModal();
  updateSocialNotificationBadge();
  showToast('Kotak pemberitahuan dibersihkan.', 'info');
}

function updateSocialNotificationBadge() {
  const badge = document.getElementById('socialInboxBadge');
  const dockBadge = document.getElementById('dockFriendBadge');
  const count = socialNotifications.length + friendRequests.incoming.length;

  if (badge) {
    if (count > 0) {
      badge.innerText = count;
      badge.style.display = 'inline-block';
    } else {
      badge.style.display = 'none';
    }
  }

  if (dockBadge) {
    dockBadge.style.display = count > 0 ? 'block' : 'none';
  }
}

// =============================================================================
// =============================================================================
// 14. FEED PRESTASI & ACTIVITY LOG (TIMELINE FEED ENGINE)
// =============================================================================
let currentFeedCategory = 'all';

const DEFAULT_FEED_LOGS = [
  {
    id: 'feed_1',
    username: 'rani_pejuang',
    name: 'Rani Maharani, S.Kom',
    roleTitle: '🏛️ Pengawal Konstitusi',
    category: 'tryout',
    categoryLabel: 'Kelulusan Tryout',
    timeAgo: '15 menit lalu',
    headline: 'Berhasil menembus Ambang Batas (Passing Grade) Tryout Paket 01 SKD BKN!',
    details: [
      { label: 'TWK', value: '95' },
      { label: 'TIU', value: '145' },
      { label: 'TKP', value: '185' },
      { label: 'Total Skor', value: '425 (LULUS PG)', highlight: true }
    ],
    reactions: { congrats: 14, fire: 9 }
  },
  {
    id: 'feed_2',
    username: 'andi_pratama',
    name: 'Andi Pratama, S.Si',
    roleTitle: '🔥 Veteran Drill',
    category: 'level',
    categoryLabel: 'Kenaikan Pangkat RPG',
    timeAgo: '1 jam lalu',
    headline: 'Mencapai Level 11 dan membuka gelar kehormatan baru: "🔥 Veteran Drill Tanpa Henti"!',
    details: [
      { label: 'Level Baru', value: 'Level 11', highlight: true },
      { label: 'Akumulasi EXP', value: '2.250 EXP' },
      { label: 'Tier', value: '🎖️ Spesialis Ujian' }
    ],
    reactions: { congrats: 22, fire: 15 }
  },
  {
    id: 'feed_3',
    username: 'budi_santoso',
    name: 'Budi Santoso',
    roleTitle: '💼 Calon Birokrat Unggul',
    category: 'streak',
    categoryLabel: 'Rekor Streak Harian',
    timeAgo: '3 jam lalu',
    headline: 'Mempertahankan konsistensi belajar 12 Hari berturut-turut tanpa jeda!',
    details: [
      { label: 'Streak Aktif', value: '12 Hari 🔥', highlight: true },
      { label: 'Task Selesai', value: '9 Soal Harian' },
      { label: 'Bonus EXP', value: '+200 EXP' }
    ],
    reactions: { congrats: 8, fire: 19 }
  },
  {
    id: 'feed_4',
    username: 'siti_nurhaliza',
    name: 'Siti Nurhaliza',
    roleTitle: '🔍 Analis Soal Muda',
    category: 'streak',
    categoryLabel: 'Streak Igniter Sempurna',
    timeAgo: '5 jam lalu',
    headline: 'Menuntaskan misi 9 Butir Soal Harian hari ini dengan akurasi sempurna 100%!',
    details: [
      { label: 'Benar', value: '9 / 9 Soal' },
      { label: 'Akurasi', value: '100% Sempurna', highlight: true },
      { label: 'Waktu Pengerjaan', value: '4m 32s' }
    ],
    reactions: { congrats: 17, fire: 11 }
  },
  {
    id: 'feed_5',
    username: 'fajar_hidayat',
    name: 'Fajar Hidayat',
    roleTitle: '🎯 Penembak Jitu',
    category: 'tryout',
    categoryLabel: 'Kelulusan Tryout',
    timeAgo: 'Kemarin',
    headline: 'Meraih skor fantastis pada Tryout Mandiri Paket 02 dan menduduki Top 3 Klasemen!',
    details: [
      { label: 'TWK', value: '105' },
      { label: 'TIU', value: '150' },
      { label: 'TKP', value: '185' },
      { label: 'Total Skor', value: '440 (LULUS PG)', highlight: true }
    ],
    reactions: { congrats: 31, fire: 24 }
  }
];

function initTickerMilestones() {
  // Aliaskan ke render timeline log
  renderFriendFeedLog('all');
}

function getStoredFeedReactions() {
  try {
    return JSON.parse(localStorage.getItem('cpns_feed_reactions') || '{}');
  } catch (e) {
    return {};
  }
}

function filterFriendFeed(category) {
  currentFeedCategory = category;
  document.querySelectorAll('[data-feed-filter]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.feedFilter === category);
  });
  renderFriendFeedLog(category);
}

function renderFriendFeedLog(category = currentFeedCategory) {
  const container = document.getElementById('feedTimelineContainer');
  if (!container) return;

  const userReactions = getStoredFeedReactions();

  let filtered = DEFAULT_FEED_LOGS;
  if (category !== 'all') {
    filtered = DEFAULT_FEED_LOGS.filter(item => item.category === category);
  }

  const badgeCountEl = document.getElementById('tabFeedBadgeCount');
  if (badgeCountEl) {
    badgeCountEl.innerText = `${DEFAULT_FEED_LOGS.length}`;
  }

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 3rem; background: #FFFFFF; border-radius: var(--radius-xl); color: var(--text-muted);">
        <i class="fa-solid fa-bolt-slash" style="font-size: 2rem; margin-bottom: 0.5rem; opacity: 0.5;"></i>
        <p>Belum ada catatan log aktivitas untuk kategori ini.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(feed => {
    const initial = feed.name.charAt(0).toUpperCase();
    const tagClass = feed.category === 'tryout' ? 'tag-tryout' : (feed.category === 'level' ? 'tag-level' : 'tag-streak');
    const myReacts = userReactions[feed.id] || {};

    const congratsCount = (feed.reactions.congrats || 0) + (myReacts.congrats ? 1 : 0);
    const fireCount = (feed.reactions.fire || 0) + (myReacts.fire ? 1 : 0);

    return `
      <div class="feed-card" id="${feed.id}">
        <!-- Top Profil Rekan -->
        <div class="feed-card-header">
          <div class="feed-user-meta">
            <div class="feed-avatar">
              <span>${initial}</span>
            </div>
            <div class="feed-user-info">
              <h5>${feed.name}</h5>
              <div class="feed-user-sub">
                <span class="feed-username">@${feed.username}</span>
                <span class="feed-role-badge">${feed.roleTitle}</span>
              </div>
            </div>
          </div>
          <div class="feed-time-badge">
            <i class="fa-regular fa-clock"></i>
            <span>${feed.timeAgo}</span>
          </div>
        </div>

        <!-- Box Isi Pencapaian / Milestone -->
        <div class="feed-achievement-box">
          <span class="feed-category-tag ${tagClass}">
            <i class="fa-solid fa-${feed.category === 'tryout' ? 'trophy' : (feed.category === 'level' ? 'star' : 'fire')}"></i>
            ${feed.categoryLabel}
          </span>
          <p class="feed-headline">${feed.headline}</p>

          <div class="feed-stats-pills">
            ${feed.details.map(d => `
              <span class="feed-pill ${d.highlight ? 'highlight' : ''}">
                ${d.label}: <b>${d.value}</b>
              </span>
            `).join('')}
          </div>
        </div>

        <!-- Action / Reaksi Sosial -->
        <div class="feed-actions-bar">
          <div class="feed-react-group">
            <button class="btn-feed-react ${myReacts.congrats ? 'active' : ''}" onclick="reactToFeed('${feed.id}', 'congrats', '${feed.username}')" title="Kirim Tepuk Tangan">
              <span>👏</span>
              <span>Selamat</span>
              <span class="react-val">${congratsCount}</span>
            </button>
            <button class="btn-feed-react ${myReacts.fire ? 'active' : ''}" onclick="reactToFeed('${feed.id}', 'fire', '${feed.username}')" title="Kirim Api Semangat">
              <span>🔥</span>
              <span>Menyala</span>
              <span class="react-val">${fireCount}</span>
            </button>
          </div>

          <div>
            <button class="btn-action-sm" onclick="quickInviteRoom('${feed.username}')" title="Ajak Latihan Bareng di Quiz Arena">
              <i class="fa-solid fa-gamepad"></i> Ajak Kuis
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function reactToFeed(feedId, reactType, targetUsername) {
  const store = getStoredFeedReactions();
  if (!store[feedId]) store[feedId] = {};

  const wasActive = Boolean(store[feedId][reactType]);
  if (wasActive) {
    delete store[feedId][reactType];
  } else {
    store[feedId][reactType] = true;
    showToast(`Anda memberikan apresiasi ${reactType === 'congrats' ? '👏 selamat' : '🔥 semangat'} kepada @${targetUsername}!`, 'success');
    
    // Kirim notifikasi ke backend
    try {
      fetch('/api/social/nudge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sender: currentUser.username,
          target: targetUsername,
          message: `${currentUser.displayName || currentUser.username} memberi reaksi ${reactType === 'congrats' ? '👏 Selamat' : '🔥 Menyala'} atas pencapaianmu!`
        })
      });
    } catch (e) {}
  }

  localStorage.setItem('cpns_feed_reactions', JSON.stringify(store));
  renderFriendFeedLog();
}

// =============================================================================
// 15. TAB NAVIGATION SWITCHER (LEVEL 1 & LEVEL 2) & TOAST SYSTEM
// =============================================================================
let currentFriendsSubTab = 'list';

/**
 * LEVEL 1 PRIMARY TABS (3 MENU UTAMA):
 * - 'friends'     : Lingkaran Teman
 * - 'feed'        : Feed Prestasi Teman
 * - 'leaderboard' : Klasemen Teman
 */
function switchFriendTab(tabId) {
  // Update Buttons Level 1
  document.querySelectorAll('.social-tab-btn').forEach(btn => {
    btn.classList.remove('active');
  });

  // Update Panes Level 1
  document.querySelectorAll('.tab-pane').forEach(pane => {
    pane.classList.remove('active');
  });

  if (tabId === 'friends') {
    document.getElementById('tabBtnFriends')?.classList.add('active');
    document.getElementById('paneFriends')?.classList.add('active');
    switchFriendsSubTab(currentFriendsSubTab);
  } else if (tabId === 'feed') {
    document.getElementById('tabBtnFeed')?.classList.add('active');
    document.getElementById('paneFeed')?.classList.add('active');
    renderFriendFeedLog();
  } else if (tabId === 'leaderboard') {
    document.getElementById('tabBtnLeaderboard')?.classList.add('active');
    document.getElementById('paneLeaderboard')?.classList.add('active');
    renderFriendLeaderboard();
  } else if (tabId === 'search' || tabId === 'add') {
    // Forwarding shortcut
    switchFriendTab('friends');
    switchFriendsSubTab('add');
  } else if (tabId === 'requests') {
    // Forwarding shortcut
    switchFriendTab('friends');
    switchFriendsSubTab('requests');
  }
}

/**
 * LEVEL 2 SUB-TABS (DI DALAM LINGKARAN TEMAN):
 * - 'list'     : List Teman
 * - 'add'      : Tambahkan Teman
 * - 'requests' : Permintaan Teman
 */
function switchFriendsSubTab(subId) {
  currentFriendsSubTab = subId;

  // Update Sub-Buttons
  document.querySelectorAll('.subtab-btn').forEach(btn => {
    btn.classList.remove('active');
  });

  // Update Sub-Panes
  document.querySelectorAll('.friends-subpane').forEach(pane => {
    pane.classList.remove('active');
  });

  if (subId === 'list') {
    document.getElementById('subTabBtnList')?.classList.add('active');
    document.getElementById('subPaneList')?.classList.add('active');
    renderFriendsGrid();
  } else if (subId === 'add') {
    document.getElementById('subTabBtnAdd')?.classList.add('active');
    document.getElementById('subPaneAdd')?.classList.add('active');
    executeUserSearch();
  } else if (subId === 'requests') {
    document.getElementById('subTabBtnRequests')?.classList.add('active');
    document.getElementById('subPaneRequests')?.classList.add('active');
    renderRequestsLists();
  }
}

function showToast(message, type = 'info') {
  const container = document.getElementById('socialToastContainer');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `social-toast ${type}`;

  let icon = 'info-circle';
  if (type === 'success') icon = 'check-circle';
  if (type === 'warning') icon = 'triangle-exclamation';

  toast.innerHTML = `<i class="fa-solid fa-${icon}"></i> <span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}
