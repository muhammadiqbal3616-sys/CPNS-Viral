/**
 * VIRAL CPNS SQUAD - Administrator Logic & Data Controller
 * Panel Pengelolaan Akun, Bank Soal (Verified & Unverified), dan Pembersih Dummy Data
 */

// 1. Database Default 9 Anggota Squad
const DEFAULT_SQUAD_MEMBERS = [
  { username: 'aul', displayName: 'Aul', role: 'Kandidat NIP', color: '#FF7A45', bg: '#FFE8DF' },
  { username: 'iqbal', displayName: 'Iqbal', role: 'Kandidat NIP', color: '#9B8BE8', bg: '#EFEBFD' },
  { username: 'nawwaf', displayName: 'Nawwaf', role: 'Kandidat NIP', color: '#36B37E', bg: '#E3FCEF' },
  { username: 'jayadi', displayName: 'Jayadi', role: 'Kandidat NIP', color: '#FFAB00', bg: '#FFF0B3' },
  { username: 'ariel', displayName: 'Ariel', role: 'Kandidat NIP', color: '#00B8D9', bg: '#E6FCFF' },
  { username: 'nail', displayName: 'Nail', role: 'Kandidat NIP', color: '#6554C0', bg: '#EAE6FF' },
  { username: 'ariq', displayName: 'Ariq', role: 'Kandidat NIP', color: '#FF5630', bg: '#FFEBE6' },
  { username: 'sul', displayName: 'Sul', role: 'Kandidat NIP', color: '#0065FF', bg: '#DEEBFF' },
  { username: 'rendy', displayName: 'Rendy', role: 'Kandidat NIP', color: '#57D9A3', bg: '#E3FCEF' },
  { username: 'fudhol', displayName: 'Fudhol', role: 'Kandidat NIP', color: '#00B8D9', bg: '#E6FCFF' },
];

const DEFAULT_PASSWORD = 'lulus';

// Helper ambil kata sandi akun
function getUserPassword(username) {
  try {
    const creds = JSON.parse(localStorage.getItem('cpns_user_credentials') || '{}');
    if (creds && creds[username.toLowerCase()]) {
      return creds[username.toLowerCase()];
    }
  } catch (e) {}
  return DEFAULT_PASSWORD;
}

// Helper simpan kata sandi akun
function setUserPassword(username, newPassword) {
  try {
    let creds = JSON.parse(localStorage.getItem('cpns_user_credentials') || '{}');
    creds[username.toLowerCase()] = newPassword;
    localStorage.setItem('cpns_user_credentials', JSON.stringify(creds));
    return true;
  } catch (e) {
    console.error('Save password to localStorage failed:', e);
    return false;
  }
}

// 1.1 Database Grup Belajar (Study Groups - Opsional)
const DEFAULT_STUDY_GROUPS = [
  {
    id: 'group_viral_cpns',
    name: 'VIRAL CPNS SQUAD',
    code: 'SQUAD-2027',
    ownerUsername: 'iqbal',
    ownerName: 'Iqbal',
    description: 'Kelompok belajar intensif pejuang NIP 2027 (Tryout & Drill Soal Mandiri)',
    memberCount: 10,
    status: 'Aktif',
    createdAt: '2026-11-01'
  }
];

function getAllStudyGroups() {
  let list = [...DEFAULT_STUDY_GROUPS];
  try {
    const custom = JSON.parse(localStorage.getItem('cpns_custom_study_groups') || '[]');
    if (Array.isArray(custom)) {
      custom.forEach(g => {
        if (!list.some(item => item.id === g.id || item.code === g.code)) {
          list.push(g);
        }
      });
    }
    const store = JSON.parse(localStorage.getItem('cpns_study_groups_store') || '[]');
    if (Array.isArray(store)) {
      store.forEach(g => {
        if (!list.some(item => item.id === g.id || item.code === g.code)) {
          list.push({
            id: g.id,
            name: g.name,
            code: g.code,
            ownerUsername: g.owner_username || g.ownerUsername,
            ownerName: g.owner_name || g.ownerName || g.owner_username,
            description: g.description,
            memberCount: g.member_count || g.memberCount || 1,
            status: g.status || 'Aktif',
            createdAt: g.created_at || g.createdAt || 'Baru'
          });
        }
      });
    }
  } catch (e) {}
  return list;
}

// State Global Admin
let currentAdminUser = null;
let currentQuestionPage = 1;
const QUESTIONS_PER_PAGE = 15;
let filteredQuestionsList = [];

// ==========================================================================
// 2. AUTH GUARD & INITIALIZATION
// ==========================================================================

document.addEventListener('DOMContentLoaded', () => {
  checkAdminAuth();
  updateTopStatsOverview();
  renderUsersTable();
  renderQuestionsTable();
});

function checkAdminAuth() {
  const rawAuth = localStorage.getItem('cpns_auth_user');
  if (!rawAuth) {
    redirectToLogin();
    return;
  }

  try {
    const auth = JSON.parse(rawAuth);
    // Boleh login jika username 'admin' atau role 'Super Admin' / isAdmin true
    if (auth.username === 'admin' || auth.isAdmin === true) {
      currentAdminUser = auth;
      const nameEl = document.getElementById('adminDisplayName');
      if (nameEl) nameEl.innerText = auth.displayName || 'Administrator';
    } else {
      alert('Akses Terbatas: Halaman ini hanya dapat diakses oleh Akun Administrator (username: admin, password: lulus1).');
      redirectToLogin();
    }
  } catch (e) {
    redirectToLogin();
  }
}

function redirectToLogin() {
  window.location.href = 'login.html';
}

function handleAdminLogout() {
  if (confirm('Keluar dari Panel Administrator?')) {
    localStorage.removeItem('cpns_auth_user');
    window.location.href = 'login.html';
  }
}

// ==========================================================================
// 3. TAB NAVIGATION
// ==========================================================================

function switchAdminTab(tabKey) {
  // Update Buttons
  document.querySelectorAll('.admin-tab-btn').forEach(btn => btn.classList.remove('active'));
  // Update Panes
  document.querySelectorAll('.admin-tab-pane').forEach(pane => pane.classList.remove('active'));

  if (tabKey === 'users') {
    document.getElementById('tabBtnUsers').classList.add('active');
    document.getElementById('paneUsers').classList.add('active');
    renderUsersTable();
  } else if (tabKey === 'groups') {
    document.getElementById('tabBtnGroups').classList.add('active');
    document.getElementById('paneGroups').classList.add('active');
    renderGroupsTable();
  } else if (tabKey === 'questions') {
    document.getElementById('tabBtnQuestions').classList.add('active');
    document.getElementById('paneQuestions').classList.add('active');
    renderQuestionsTable();
  } else if (tabKey === 'add') {
    document.getElementById('tabBtnAdd').classList.add('active');
    document.getElementById('paneAdd').classList.add('active');
  } else if (tabKey === 'clean') {
    document.getElementById('tabBtnClean').classList.add('active');
    document.getElementById('paneClean').classList.add('active');
  }

  updateTopStatsOverview();
}

// ==========================================================================
// 4. STATS SUMMARY OVERVIEW
// ==========================================================================

function updateTopStatsOverview() {
  const allUsers = getAllSquadMembers();
  const allQuestions = getAllQuestionsMasterPool();

  const verifiedCount = allQuestions.filter(q => q.isVerified !== false).length;
  const unverifiedCount = allQuestions.filter(q => q.isVerified === false).length;

  const statUsers = document.getElementById('statTotalUsers');
  const statVer = document.getElementById('statVerifiedQuestions');
  const statUnver = document.getElementById('statUnverifiedQuestions');
  const statTotal = document.getElementById('statTotalQuestions');

  if (statUsers) statUsers.innerText = `${allUsers.length} Akun`;
  if (statVer) statVer.innerText = verifiedCount.toLocaleString('id-ID');
  if (statUnver) statUnver.innerText = unverifiedCount.toLocaleString('id-ID');
  if (statTotal) statTotal.innerText = allQuestions.length.toLocaleString('id-ID');
}

// ==========================================================================
// 5. MANAJEMEN AKUN & RESET DATA (TAB 1)
// ==========================================================================

function getAllSquadMembers() {
  let list = [...DEFAULT_SQUAD_MEMBERS];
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

function renderUsersTable() {
  const tbody = document.getElementById('usersTableBody');
  if (!tbody) return;

  const members = getAllSquadMembers();
  tbody.innerHTML = '';

  members.forEach(mem => {
    const profileKey = `cpns_profile_${mem.username}`;
    let pData = null;
    try {
      const raw = localStorage.getItem(profileKey);
      if (raw) pData = JSON.parse(raw);
    } catch (e) {}

    const isCustom = !DEFAULT_SQUAD_MEMBERS.some(d => d.username === mem.username);
    const level = pData ? (pData.level || 1) : 1;
    const exp = pData ? (pData.currentExp || 0) : 0;
    const solved = pData ? (pData.totalQuestionsSolved || 0) : 0;
    const correct = pData ? (pData.totalCorrect || 0) : 0;
    const acc = solved > 0 ? Math.round((correct / solved) * 100) : 0;

    const groupName = pData?.studyGroup || pData?.study_group || mem.studyGroup || (mem.username === 'fudhol' || DEFAULT_SQUAD_MEMBERS.some(d => d.username === mem.username) ? 'VIRAL CPNS SQUAD' : null);
    const userPwd = getUserPassword(mem.username);
    const isCustomPwd = (userPwd !== 'lulus');

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>
        <div class="user-cell">
          <div class="user-avatar-tiny" style="background: ${mem.color || '#9B8BE8'};">
            ${mem.displayName.charAt(0)}
          </div>
          <div class="user-names">
            <span class="user-disp-name">${mem.displayName}</span>
            <span class="user-username-tag">@${mem.username}</span>
          </div>
        </div>
      </td>
      <td><code>${mem.username}</code></td>
      <td>${mem.role || 'Kandidat NIP'}</td>
      <td>
        ${groupName ? `
          <span class="badge-group" title="Grup Belajar: ${groupName}">
            <i class="fa-solid fa-people-group"></i> ${groupName}
          </span>
        ` : `
          <span class="badge-group-none" title="Belum memilih grup belajar (opsional)">
            <i class="fa-solid fa-minus"></i> Belum Ada
          </span>
        `}
      </td>
      <td>
        <strong>Lv. ${level}</strong>
        <div style="font-size: 0.72rem; color: #64748B;">${exp} EXP</div>
      </td>
      <td><strong>${solved}</strong> Butir</td>
      <td>
        <span style="font-weight: 700; color: ${acc >= 70 ? '#10B981' : (acc > 0 ? '#D97706' : '#64748B')};">
          ${acc}%
        </span>
      </td>
      <td>
        <span class="badge-status ${isCustom ? 'badge-squad-custom' : 'badge-squad-default'}">
          <i class="fa-solid ${isCustom ? 'fa-user-tag' : 'fa-users'}"></i> ${isCustom ? 'Akun Kustom' : 'Default Squad'}
        </span>
        <div style="margin-top: 0.25rem;">
          <span style="font-size: 0.7rem; color: ${isCustomPwd ? '#4F46E5' : '#64748B'}; font-weight: 600;">
            <i class="fa-solid ${isCustomPwd ? 'fa-key' : 'fa-lock'}"></i> ${isCustomPwd ? 'Sandi Kustom' : 'Sandi Bawaan'}
          </span>
        </div>
      </td>
      <td>
        <div style="display: flex; gap: 0.35rem; flex-wrap: wrap;">
          <button type="button" class="btn-action-sm btn-sm-pwd" onclick="openAdminPasswordModal('${mem.username}', '${mem.displayName}')" title="Ubah kata sandi akun ${mem.displayName}">
            <i class="fa-solid fa-key"></i> Sandi
          </button>
          <button type="button" class="btn-action-sm btn-sm-reset" onclick="resetSingleUserStats('${mem.username}', '${mem.displayName}')" title="Reset data akun ini ke 0">
            <i class="fa-solid fa-rotate-left"></i> Reset
          </button>
          ${isCustom ? `
            <button type="button" class="btn-action-sm btn-sm-delete" onclick="deleteCustomUser('${mem.username}', '${mem.displayName}')" title="Hapus akun kustom ini">
              <i class="fa-solid fa-trash-can"></i> Hapus
            </button>
          ` : ''}
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

async function resetSingleUserStats(username, displayName) {
  if (username === 'admin') {
    alert('Akun Administrator adalah pengelola sistem dan tidak dapat direset dengan tombol ini.');
    return;
  }
  if (!confirm(`Reset semua data statistik akun "${displayName}" (@${username}) menjadi 0? (Level 1, 0 EXP, 0 Soal, 0 Streak, dan riwayat Tryout dibersihkan)?`)) {
    return;
  }

  const profileKey = `cpns_profile_${username}`;
  const survKey = `cpns_survival_record_${username}`;
  const ta3Key = `cpns_ta_record_180_${username}`;
  const ta5Key = `cpns_ta_record_300_${username}`;
  const ta10Key = `cpns_ta_record_600_${username}`;
  const tryoutHistKey = `cpns_tryout_history_${username}`;
  const tryoutRecKey = `cpns_tryout_records_${username}`;
  const simStateKey = `cpns_simulasi_state_${username}`;
  const simAnsKey = `cpns_simulasi_answers_${username}`;

  localStorage.removeItem(survKey);
  localStorage.removeItem(ta3Key);
  localStorage.removeItem(ta5Key);
  localStorage.removeItem(ta10Key);
  localStorage.removeItem(tryoutHistKey);
  localStorage.removeItem(tryoutRecKey);
  localStorage.removeItem(simStateKey);
  localStorage.removeItem(simAnsKey);

  let existingProfile = {};
  try {
    existingProfile = JSON.parse(localStorage.getItem(profileKey) || '{}');
  } catch (e) {}

  const cleanProfile = {
    username: username,
    displayName: displayName,
    role: existingProfile.role || 'Member Squad',
    studyGroup: existingProfile.studyGroup || null,
    level: 1,
    currentExp: 0,
    nextLevelExp: 150,
    streakDays: 0,
    survivalBestStreak: 0,
    totalQuestionsSolved: 0,
    totalCorrect: 0,
    password: existingProfile.password || 'lulus',
    lastActiveDate: new Date().toISOString().split('T')[0]
  };

  localStorage.setItem(profileKey, JSON.stringify(cleanProfile));

  // Sinkronisasi reset ke Supabase jika tersedia
  if (typeof syncProfileToSupabase === 'function') {
    try {
      await syncProfileToSupabase(cleanProfile);
    } catch (e) {
      console.warn('Sync reset profile to cloud skip:', e);
    }
  }

  if (typeof deleteAllTryoutsForUserFromSupabase === 'function') {
    try {
      await deleteAllTryoutsForUserFromSupabase(username);
    } catch (e) {
      console.warn('Delete cloud tryouts skip:', e);
    }
  }

  alert(`Statistik dan riwayat belajar akun "${displayName}" (@${username}) berhasil di-reset menjadi 0 semula.`);
  renderUsersTable();
  updateTopStatsOverview();
}

async function confirmResetAllUsers() {
  if (!confirm('PERINGATAN: Apakah Anda yakin ingin me-reset SEMUA data dummy & riwayat tryout seluruh anggota squad menjadi 0 bersih serentak? (Akun ADMIN AKAN TETAP AMAN / TIDAK DIRESET)')) {
    return;
  }

  const members = getAllSquadMembers();
  let resetCount = 0;
  for (const mem of members) {
    if (mem.username === 'admin') continue; // JANGAN RESET ADMIN!

    const u = mem.username;
    localStorage.removeItem(`cpns_survival_record_${u}`);
    localStorage.removeItem(`cpns_ta_record_180_${u}`);
    localStorage.removeItem(`cpns_ta_record_300_${u}`);
    localStorage.removeItem(`cpns_ta_record_600_${u}`);
    localStorage.removeItem(`cpns_tryout_history_${u}`);
    localStorage.removeItem(`cpns_tryout_records_${u}`);
    localStorage.removeItem(`cpns_simulasi_state_${u}`);
    localStorage.removeItem(`cpns_simulasi_answers_${u}`);

    const profileKey = `cpns_profile_${u}`;
    let existingProfile = {};
    try {
      existingProfile = JSON.parse(localStorage.getItem(profileKey) || '{}');
    } catch (e) {}

    const cleanProfile = {
      username: u,
      displayName: mem.displayName,
      role: mem.role || existingProfile.role || 'Member Squad',
      studyGroup: mem.studyGroup || existingProfile.studyGroup || null,
      level: 1,
      currentExp: 0,
      nextLevelExp: 150,
      streakDays: 0,
      survivalBestStreak: 0,
      totalQuestionsSolved: 0,
      totalCorrect: 0,
      password: existingProfile.password || 'lulus',
      lastActiveDate: new Date().toISOString().split('T')[0]
    };
    localStorage.setItem(profileKey, JSON.stringify(cleanProfile));

    if (typeof syncProfileToSupabase === 'function') {
      try {
        await syncProfileToSupabase(cleanProfile);
      } catch (e) {}
    }

    if (typeof deleteAllTryoutsForUserFromSupabase === 'function') {
      try {
        await deleteAllTryoutsForUserFromSupabase(u);
      } catch (e) {}
    }

    resetCount++;
  }

  alert(`✅ Sukses! Data statistik & riwayat Try Out dari ${resetCount} anggota telah dibersihkan menjadi 0 bersih.\n\nAkun Administrator tetap terjaga utuh.`);
  renderUsersTable();
  updateTopStatsOverview();
}

// Migrasi Progres Data dari Akun Aul ke Akun Fudhol
async function executeMigrateAulToFudhol() {
  if (!confirm('Pindahkan seluruh data progres Try Out, riwayat pengerjaan, dan statistik akun "Aul" ke akun "Fudhol"?\n\nData lama Aul akan disalin sempurna ke Fudhol.')) {
    return;
  }

  // 1. Profil
  let fudholProfileObj = null;
  const aulProfile = localStorage.getItem('cpns_profile_aul');
  if (aulProfile) {
    try {
      const p = JSON.parse(aulProfile);
      p.username = 'fudhol';
      p.displayName = 'Fudhol';
      fudholProfileObj = p;
      localStorage.setItem('cpns_profile_fudhol', JSON.stringify(p));
    } catch (e) {}
  }

  // 2. Records Tryout
  const aulRecords = localStorage.getItem('cpns_tryout_records_aul');
  if (aulRecords) {
    localStorage.setItem('cpns_tryout_records_fudhol', aulRecords);
  }

  // 3. History Tryout
  let historyList = [];
  const aulHistory = localStorage.getItem('cpns_tryout_history_aul');
  if (aulHistory) {
    try {
      historyList = JSON.parse(aulHistory);
      localStorage.setItem('cpns_tryout_history_fudhol', aulHistory);
    } catch (e) {}
  }

  // 4. Survival & Time Attack
  const aulSurv = localStorage.getItem('cpns_survival_record_aul');
  if (aulSurv) {
    localStorage.setItem('cpns_survival_record_fudhol', aulSurv);
  }

  [180, 300, 600].forEach(d => {
    const k = `cpns_ta_record_${d}_aul`;
    const v = localStorage.getItem(k);
    if (v) localStorage.setItem(`cpns_ta_record_${d}_fudhol`, v);
  });

  // 5. Sinkronisasi Data Migrasi ke Supabase Cloud
  if (typeof syncProfileToSupabase === 'function' && fudholProfileObj) {
    try {
      await syncProfileToSupabase(fudholProfileObj);
    } catch (e) {}
  }

  if (typeof recordTryoutToSupabase === 'function' && Array.isArray(historyList) && historyList.length > 0) {
    for (const h of historyList) {
      try {
        await recordTryoutToSupabase({ ...h, username: 'fudhol' });
      } catch (e) {}
    }
  }

  alert('✅ Migrasi data berhasil! Seluruh capaian Try Out dan statistik dari Aul telah dipindahkan ke akun Fudhol (tersimpan di lokal & disinkronkan ke Supabase Cloud).');
  renderUsersTable();
  updateTopStatsOverview();
}

// Modal Tambah Akun Baru (Hanya Butuh Username)
function openAddUserModal() {
  const usernameInput = document.getElementById('modalUsername');
  if (usernameInput) {
    usernameInput.value = '';
    setTimeout(() => usernameInput.focus(), 80);
  }
  document.getElementById('userModal').style.display = 'flex';
}

function closeUserModal() {
  document.getElementById('userModal').style.display = 'none';
}

async function handleSaveUser(e) {
  e.preventDefault();

  const rawUsername = document.getElementById('modalUsername').value.trim();
  const username = rawUsername.toLowerCase().replace(/[^a-z0-9_.-]/g, '');

  if (!username || username.length < 3) {
    alert('Username harus minimal 3 karakter (hanya boleh huruf kecil, angka, garis bawah, titik, dan strip).');
    return;
  }

  // 1. Validasi Username Terlarang / Reserved System Names
  const RESERVED_USERNAMES = ['admin', 'administrator', 'root', 'superuser', 'system', 'null', 'undefined', 'mod', 'moderator'];
  if (RESERVED_USERNAMES.includes(username)) {
    alert(`Username "${username}" merupakan kata kunci sistem dan tidak boleh digunakan sebagai ID akun.`);
    return;
  }

  // 2. Validasi Keunikan Username di Penyimpanan Lokal
  const allMembers = getAllSquadMembers();
  if (allMembers.some(m => m.username.toLowerCase() === username)) {
    alert(`⚠️ Username "${username}" sudah digunakan oleh akun lain!\n\nSetiap akun wajib memiliki username yang unik agar tidak terjadi bentrokan profil & riwayat belajar.`);
    return;
  }

  // 3. Validasi Keunikan Username di Database Cloud Supabase
  if (typeof isUsernameTakenInCloud === 'function') {
    try {
      const isTaken = await isUsernameTakenInCloud(username);
      if (isTaken) {
        alert(`⚠️ Username "${username}" sudah terdaftar di database cloud Supabase!\n\nSilakan pilih username lain yang unik.`);
        return;
      }
    } catch (err) {
      console.warn('Check cloud username skip:', err);
    }
  }

  // Display Name otomatis dari username: misal "budi" -> "Budi", "andi_muh" -> "Andi Muh"
  const displayName = username
    .split(/[-_.]/)
    .filter(Boolean)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ') || (username.charAt(0).toUpperCase() + username.slice(1));

  // Role otomatis sama dengan semua akun yang ada (Kandidat NIP)
  const role = 'Kandidat NIP';

  // Palet warna avatar otomatis untuk identitas profil
  const AVATAR_PALETTE = [
    { color: '#FF7A45', bg: '#FFE8DF' },
    { color: '#9B8BE8', bg: '#EFEBFD' },
    { color: '#36B37E', bg: '#E3FCEF' },
    { color: '#FFAB00', bg: '#FFF0B3' },
    { color: '#00B8D9', bg: '#E6FCFF' },
    { color: '#6554C0', bg: '#EAE6FF' },
    { color: '#FF5630', bg: '#FFEBE6' },
    { color: '#0065FF', bg: '#DEEBFF' },
    { color: '#57D9A3', bg: '#E3FCEF' },
    { color: '#EC4899', bg: '#FCE7F3' },
    { color: '#8B5CF6', bg: '#EDE9FE' },
    { color: '#06B6D4', bg: '#CFFAFE' }
  ];
  const chosenPalette = AVATAR_PALETTE[Math.floor(Math.random() * AVATAR_PALETTE.length)];

  const newMember = {
    username: username,
    displayName: displayName,
    role: role,
    studyGroup: 'VIRAL CPNS SQUAD', // Opsional: default grup awal
    color: chosenPalette.color,
    bg: chosenPalette.bg,
    createdAt: new Date().toISOString()
  };

  let customList = [];
  try {
    customList = JSON.parse(localStorage.getItem('cpns_custom_squad') || '[]');
  } catch (err) {}

  customList.push(newMember);
  localStorage.setItem('cpns_custom_squad', JSON.stringify(customList));

  // Inisialisasi profil bersih 0
  const profileKey = `cpns_profile_${username}`;
  const cleanProfile = {
    username: username,
    displayName: displayName,
    role: role,
    studyGroup: 'VIRAL CPNS SQUAD',
    level: 1,
    currentExp: 0,
    nextLevelExp: 150,
    streakDays: 0,
    survivalBestStreak: 0,
    totalQuestionsSolved: 0,
    totalCorrect: 0,
    password: DEFAULT_PASSWORD,
    lastActiveDate: new Date().toISOString().split('T')[0]
  };
  localStorage.setItem(profileKey, JSON.stringify(cleanProfile));

  // Simpan juga ke Supabase Cloud
  if (typeof syncProfileToSupabase === 'function') {
    try {
      await syncProfileToSupabase(cleanProfile);
    } catch (e) {}
  }

  alert(`✅ Akun baru "${displayName}" (@${username}) berhasil dibuat!\n\n• Username: @${username} (Telah terverifikasi UNIK)\n• Peran: ${role}\n• Grup Belajar: VIRAL CPNS SQUAD (Opsional)\n• Password Default: ${DEFAULT_PASSWORD}\n• Status: Siap Login`);
  closeUserModal();
  renderUsersTable();
  updateTopStatsOverview();
}

// ==========================================================================
// 5.1 MODAL GANTI PASSWORD PENGGUNA (ADMIN OVERRIDE)
// ==========================================================================

function openAdminPasswordModal(username, displayName) {
  const modal = document.getElementById('adminPasswordModal');
  if (!modal) return;

  const targetInput = document.getElementById('adminTargetUsername');
  const targetName = document.getElementById('adminTargetDisplayName');
  const targetTag = document.getElementById('adminTargetUsernameTag');
  const targetAvatar = document.getElementById('adminTargetAvatar');
  const targetStatus = document.getElementById('adminTargetPwdStatus');
  const newPwdInput = document.getElementById('adminNewPasswordInput');
  const confirmPwdInput = document.getElementById('adminConfirmPasswordInput');

  if (targetInput) targetInput.value = username;
  if (targetName) targetName.innerText = displayName;
  if (targetTag) targetTag.innerText = `@${username}`;

  // Cari member untuk warna avatar
  const allMembers = getAllSquadMembers();
  const mem = allMembers.find(m => m.username === username);
  if (targetAvatar) {
    targetAvatar.style.background = mem?.color || '#4F46E5';
    targetAvatar.innerText = displayName.charAt(0).toUpperCase();
  }

  // Cek status password saat ini
  const currentPwd = getUserPassword(username);
  if (targetStatus) {
    if (currentPwd === 'lulus') {
      targetStatus.innerHTML = '<span style="color: #64748B;"><i class="fa-solid fa-lock"></i> Standar (lulus)</span>';
      targetStatus.style.background = '#F1F5F9';
    } else {
      targetStatus.innerHTML = '<span style="color: #4F46E5;"><i class="fa-solid fa-key"></i> Kustom (Diubah)</span>';
      targetStatus.style.background = '#EEF2FF';
    }
  }

  if (newPwdInput) {
    newPwdInput.value = '';
    newPwdInput.type = 'password';
  }
  if (confirmPwdInput) {
    confirmPwdInput.value = '';
    confirmPwdInput.type = 'password';
  }

  modal.style.display = 'flex';
  setTimeout(() => {
    if (newPwdInput) newPwdInput.focus();
  }, 100);
}

function closeAdminPasswordModal() {
  const modal = document.getElementById('adminPasswordModal');
  if (modal) modal.style.display = 'none';
}

function toggleAdminPasswordEye(inputId, btnEl) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const isPwd = input.type === 'password';
  input.type = isPwd ? 'text' : 'password';
  const icon = btnEl.querySelector('i');
  if (icon) {
    icon.className = isPwd ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye';
  }
}

function quickSetDefaultPassword() {
  const newPwdInput = document.getElementById('adminNewPasswordInput');
  const confirmPwdInput = document.getElementById('adminConfirmPasswordInput');
  if (newPwdInput) newPwdInput.value = 'lulus';
  if (confirmPwdInput) confirmPwdInput.value = 'lulus';
}

async function handleAdminSavePassword(e) {
  e.preventDefault();

  const username = document.getElementById('adminTargetUsername').value;
  const newPassword = document.getElementById('adminNewPasswordInput').value.trim();
  const confirmPassword = document.getElementById('adminConfirmPasswordInput').value.trim();

  if (!username) {
    alert('Terjadi kesalahan: Target akun tidak ditemukan.');
    return;
  }

  if (!newPassword || newPassword.length < 4) {
    alert('Kata sandi baru minimal harus 4 karakter!');
    return;
  }

  if (newPassword !== confirmPassword) {
    alert('Konfirmasi kata sandi tidak cocok dengan kata sandi baru. Silakan periksa kembali!');
    return;
  }

  // 1. Simpan ke local credentials
  setUserPassword(username, newPassword);

  // 2. Simpan juga ke profile cache
  const profileKey = `cpns_profile_${username}`;
  try {
    const raw = localStorage.getItem(profileKey);
    if (raw) {
      const p = JSON.parse(raw);
      p.password = newPassword;
      localStorage.setItem(profileKey, JSON.stringify(p));
    }
  } catch (err) {}

  // 3. Sinkronisasikan ke Supabase Cloud Database jika terhubung
  if (typeof updateUserPasswordInCloud === 'function') {
    try {
      await updateUserPasswordInCloud(username, newPassword);
    } catch (err) {
      console.warn('Update cloud password skip:', err);
    }
  }

  alert(`✅ Berhasil! Kata sandi untuk akun @${username} telah berhasil diperbarui menjadi "${newPassword}".\n\nPengguna dapat langsung menggunakannya saat login.`);
  closeAdminPasswordModal();
  renderUsersTable();
}

// ==========================================================================
// 5.2 MANAJEMEN DAFTAR GRUP BELAJAR (TAB BARU - OPSIONAL)
// ==========================================================================

function renderGroupsTable() {
  const tbody = document.getElementById('groupsTableBody');
  if (!tbody) return;

  const groups = getAllStudyGroups();
  tbody.innerHTML = '';

  if (groups.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align: center; padding: 2rem; color: #64748B;">
          Belum ada grup belajar terdaftar.
        </td>
      </tr>
    `;
    return;
  }

  groups.forEach(grp => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>
        <div style="font-weight: 700; color: #1E293B; font-size: 0.92rem; display: flex; align-items: center; gap: 0.45rem;">
          <i class="fa-solid fa-people-roof" style="color: #2563EB;"></i>
          ${grp.name}
        </div>
      </td>
      <td>
        <code style="background: #F1F5F9; color: #0F172A; padding: 2px 8px; border-radius: 4px; font-weight: 700;">
          ${grp.code}
        </code>
      </td>
      <td>
        <div style="display: flex; align-items: center; gap: 0.4rem;">
          <span class="badge-owner"><i class="fa-solid fa-crown"></i> ${grp.ownerName}</span>
          <span style="font-size: 0.78rem; color: #64748B;">(@${grp.ownerUsername})</span>
        </div>
      </td>
      <td>
        <strong>${grp.memberCount || 1}</strong> Anggota
      </td>
      <td>
        <span style="font-size: 0.82rem; color: #475569;">${grp.description || 'Kelompok Belajar CPNS Mandiri'}</span>
      </td>
      <td>
        <span class="badge-status badge-squad-default" style="color: #10B981; background: #D1FAE5;">
          <i class="fa-solid fa-circle-check"></i> ${grp.status || 'Aktif'}
        </span>
      </td>
      <td style="font-size: 0.8rem; color: #64748B;">
        ${grp.createdAt || 'November 2026'}
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function deleteCustomUser(username, displayName) {
  if (!confirm(`Hapus akun kustom "${displayName}" (@${username})? Akun dan datanya akan dihapus permanen.`)) {
    return;
  }

  try {
    let customList = JSON.parse(localStorage.getItem('cpns_custom_squad') || '[]');
    customList = customList.filter(m => m.username !== username);
    localStorage.setItem('cpns_custom_squad', JSON.stringify(customList));

    localStorage.removeItem(`cpns_profile_${username}`);
    localStorage.removeItem(`cpns_survival_record_${username}`);
    localStorage.removeItem(`cpns_ta_record_180_${username}`);
    localStorage.removeItem(`cpns_ta_record_300_${username}`);
    localStorage.removeItem(`cpns_ta_record_600_${username}`);
  } catch (err) {}

  alert(`Akun "${displayName}" telah dihapus.`);
  renderUsersTable();
  updateTopStatsOverview();
}

// ==========================================================================
// 6. BANK SOAL (VERIFIED & UNVERIFIED) (TAB 2)
// ==========================================================================

function getAllQuestionsMasterPool() {
  let list = [];
  if (typeof ALL_DRILL_QUESTIONS !== 'undefined' && Array.isArray(ALL_DRILL_QUESTIONS)) {
    list = [...ALL_DRILL_QUESTIONS];
  }

  // Tambahkan butir soal DASAR jika belum tergabung
  if (typeof DASAR_QUESTIONS !== 'undefined' && typeof DASAR_QUESTIONS === 'object') {
    Object.keys(DASAR_QUESTIONS).forEach(k => {
      const arr = DASAR_QUESTIONS[k];
      if (Array.isArray(arr)) {
        arr.forEach(q => {
          if (!list.some(existing => existing.id === q.id)) {
            list.push(q);
          }
        });
      }
    });
  }

  // Tambahkan custom questions dari Admin / Generator
  try {
    const custom = JSON.parse(localStorage.getItem('cpns_custom_questions') || '[]');
    if (Array.isArray(custom)) {
      custom.forEach(q => {
        if (!list.some(existing => existing.id === q.id)) {
          list.push(q);
        }
      });
    }
  } catch (e) {}

  // Filter butir yang dihapus
  try {
    const deleted = JSON.parse(localStorage.getItem('cpns_deleted_question_ids') || '[]');
    if (Array.isArray(deleted) && deleted.length > 0) {
      const delSet = new Set(deleted);
      list = list.filter(q => !delSet.has(q.id));
    }
  } catch (e) {}

  // Tandai approval manual
  try {
    const approved = new Set(JSON.parse(localStorage.getItem('cpns_approved_question_ids') || '[]'));
    list.forEach(q => {
      if (approved.has(q.id)) {
        q.isVerified = true;
      }
    });
  } catch (e) {}

  return list;
}

function renderQuestionsTable() {
  const statusFilter = document.getElementById('filterQuestionStatus').value;
  const pilarFilter = document.getElementById('filterQuestionPilar').value;
  const searchQuery = (document.getElementById('filterQuestionSearch').value || '').trim().toLowerCase();

  const all = getAllQuestionsMasterPool();

  filteredQuestionsList = all.filter(q => {
    // 1. Status Filter
    const isQVerified = (q.isVerified !== false); // default to true if undefined
    if (statusFilter === 'VERIFIED' && !isQVerified) return false;
    if (statusFilter === 'UNVERIFIED' && isQVerified) return false;

    // 2. Pilar Filter
    if (pilarFilter !== 'ALL' && q.kategori !== pilarFilter) return false;

    // 3. Search Query
    if (searchQuery) {
      const text = `${q.pertanyaan} ${q.pembahasan || ''} ${q.subKategoriNama || ''} ${q.kategori}`.toLowerCase();
      if (!text.includes(searchQuery)) return false;
    }

    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filteredQuestionsList.length / QUESTIONS_PER_PAGE));
  if (currentQuestionPage > totalPages) currentQuestionPage = totalPages;

  // Update Summary label
  const summaryEl = document.getElementById('questionsStatusSummary');
  if (summaryEl) {
    summaryEl.innerHTML = `Menampilkan <b>${filteredQuestionsList.length}</b> butir soal sesuai filter (Total ${all.length} di Bank Soal).`;
  }

  // Update Pagination Controls
  const pageInfo = document.getElementById('questionPageInfo');
  const btnPrev = document.getElementById('btnPrevPage');
  const btnNext = document.getElementById('btnNextPage');

  if (pageInfo) pageInfo.innerText = `Halaman ${currentQuestionPage} dari ${totalPages}`;
  if (btnPrev) btnPrev.disabled = (currentQuestionPage <= 1);
  if (btnNext) btnNext.disabled = (currentQuestionPage >= totalPages);

  // Slice Current Page
  const startIdx = (currentQuestionPage - 1) * QUESTIONS_PER_PAGE;
  const pageSlice = filteredQuestionsList.slice(startIdx, startIdx + QUESTIONS_PER_PAGE);

  const tbody = document.getElementById('questionsTableBody');
  if (!tbody) return;
  tbody.innerHTML = '';

  if (pageSlice.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; padding: 2.5rem; color: #94A3B8;">Tidak ada butir soal yang sesuai filter pencarian.</td></tr>`;
    return;
  }

  pageSlice.forEach((q, idx) => {
    const isVerified = (q.isVerified !== false);
    const stripPrompt = q.pertanyaan ? q.pertanyaan.replace(/<[^>]*>?/gm, ' ') : '';
    const cleanSub = q.subKategoriNama || q.subKategori || '-';
    const letterKey = ['A', 'B', 'C', 'D', 'E'][q.kunci - 1] || q.kunci;

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><code>#${q.id || (startIdx + idx + 1)}</code></td>
      <td>
        <strong>${q.kategori}</strong>
        <div style="font-size: 0.72rem; color: #64748B;">${cleanSub}</div>
      </td>
      <td>
        ${isVerified 
          ? '<span class="badge-status badge-verified"><i class="fa-solid fa-circle-check"></i> Verified</span>' 
          : '<span class="badge-status badge-unverified"><i class="fa-solid fa-hourglass-half"></i> Unverified</span>'}
      </td>
      <td>
        <div class="q-snippet-box" title="${stripPrompt}">
          ${q.pertanyaan}
        </div>
      </td>
      <td><span style="font-weight: 800; font-size: 0.95rem; color: #2563EB;">Opsi ${letterKey}</span></td>
      <td>
        <div style="display: flex; gap: 0.35rem; flex-wrap: wrap;">
          ${!isVerified ? `
            <button type="button" class="btn-action-sm btn-sm-approve" onclick="approveQuestion(${q.id})" title="Setujui sebagai soal Verified resmi">
              <i class="fa-solid fa-check"></i> Approve
            </button>
          ` : ''}
          <button type="button" class="btn-action-sm btn-sm-edit" onclick="openEditQuestionModal(${q.id})" title="Lihat detail & edit soal">
            <i class="fa-solid fa-pen"></i>
          </button>
          <button type="button" class="btn-action-sm btn-sm-delete" onclick="deleteQuestion(${q.id})" title="Hapus butir soal dari bank">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });

  // Render KaTeX pada tabel pratinjau soal jika ada
  renderMathInElement(tbody);
}

function prevQuestionPage() {
  if (currentQuestionPage > 1) {
    currentQuestionPage--;
    renderQuestionsTable();
  }
}

function nextQuestionPage() {
  const totalPages = Math.ceil(filteredQuestionsList.length / QUESTIONS_PER_PAGE);
  if (currentQuestionPage < totalPages) {
    currentQuestionPage++;
    renderQuestionsTable();
  }
}

function approveQuestion(questionId) {
  let approved = [];
  try {
    approved = JSON.parse(localStorage.getItem('cpns_approved_question_ids') || '[]');
  } catch (e) {}

  if (!approved.includes(questionId)) {
    approved.push(questionId);
    localStorage.setItem('cpns_approved_question_ids', JSON.stringify(approved));
  }

  // Jika ada di custom questions, update isVerified: true
  try {
    let custom = JSON.parse(localStorage.getItem('cpns_custom_questions') || '[]');
    const target = custom.find(q => q.id === questionId);
    if (target) {
      target.isVerified = true;
      localStorage.setItem('cpns_custom_questions', JSON.stringify(custom));
    }
  } catch (e) {}

  alert(`Soal #${questionId} berhasil di-approve menjadi VERIFIED resmi!`);
  renderQuestionsTable();
  updateTopStatsOverview();
}

function deleteQuestion(questionId) {
  if (!confirm(`Yakin ingin menghapus butir soal #${questionId} dari Bank Soal?`)) {
    return;
  }

  // Masukkan ke deleted list
  let deleted = [];
  try {
    deleted = JSON.parse(localStorage.getItem('cpns_deleted_question_ids') || '[]');
  } catch (e) {}

  if (!deleted.includes(questionId)) {
    deleted.push(questionId);
    localStorage.setItem('cpns_deleted_question_ids', JSON.stringify(deleted));
  }

  // Hapus juga dari custom jika ada
  try {
    let custom = JSON.parse(localStorage.getItem('cpns_custom_questions') || '[]');
    custom = custom.filter(q => q.id !== questionId);
    localStorage.setItem('cpns_custom_questions', JSON.stringify(custom));
  } catch (e) {}

  alert(`Soal #${questionId} berhasil dihapus.`);
  renderQuestionsTable();
  updateTopStatsOverview();
}

// ==========================================================================
// 7. TAMBAH & IMPORT SOAL BARU (TAB 3)
// ==========================================================================

function onAddPilarChange() {
  const pilar = document.getElementById('addPilar').value;
  const subInput = document.getElementById('addSubKategoriNama');
  if (pilar === 'DASAR') {
    subInput.placeholder = 'Operasi Pecahan Dasar, Perkalian Bersusun, dll';
  } else if (pilar === 'TIU') {
    subInput.placeholder = 'Operasi Pecahan Murni, Silogisme, dll';
  } else if (pilar === 'TWK') {
    subInput.placeholder = 'Pilar Negara, Integritas, dll';
  } else if (pilar === 'TKP') {
    subInput.placeholder = 'Pelayanan Publik, Profesionalisme, dll';
  }
}

function handleManualAddQuestion(e) {
  e.preventDefault();

  const pilar = document.getElementById('addPilar').value;
  const isVerified = (document.getElementById('addStatus').value === 'true');
  const subName = document.getElementById('addSubKategoriNama').value.trim();
  const pertanyaan = document.getElementById('addPertanyaan').value.trim();
  const optA = document.getElementById('addOpt1').value.trim();
  const optB = document.getElementById('addOpt2').value.trim();
  const optC = document.getElementById('addOpt3').value.trim();
  const optD = document.getElementById('addOpt4').value.trim();
  const optE = document.getElementById('addOpt5').value.trim();
  const kunci = parseInt(document.getElementById('addKunci').value) || 1;
  const pembahasan = document.getElementById('addPembahasan').value.trim();

  const newQuestion = {
    id: Date.now(),
    kategori: pilar,
    namaKategori: pilar === 'DASAR' ? 'Matematika Dasar' : (pilar === 'TIU' ? 'Tes Inteligensia Umum' : (pilar === 'TWK' ? 'Tes Wawasan Kebangsaan' : 'Tes Karakteristik Pribadi')),
    subKategori: subName.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
    subKategoriNama: subName,
    pertanyaan: pertanyaan.startsWith('<p>') ? pertanyaan : `<p>${pertanyaan}</p>`,
    pilihan: [optA, optB, optC, optD, optE].map(opt => opt.startsWith('<p>') ? opt : `<p>${opt}</p>`),
    kunci: kunci,
    pembahasan: pembahasan ? (pembahasan.startsWith('<p>') ? pembahasan : `<p>${pembahasan}</p>`) : '<p>Tidak ada pembahasan tambahan.</p>',
    isVerified: isVerified,
    createdAt: new Date().toISOString()
  };

  saveCustomQuestion(newQuestion);

  alert(`Butir soal baru berhasil disimpan ke Bank Soal (${isVerified ? 'VERIFIED ✅' : 'UNVERIFIED ⏳'})!`);
  document.getElementById('formAddQuestion').reset();
  switchAdminTab('questions');
}

function saveCustomQuestion(questionObj) {
  let custom = [];
  try {
    custom = JSON.parse(localStorage.getItem('cpns_custom_questions') || '[]');
  } catch (e) {}

  custom.unshift(questionObj);
  localStorage.setItem('cpns_custom_questions', JSON.stringify(custom));
}

// Bulk Import JSON
function handleBulkImport() {
  const rawText = document.getElementById('importJsonArea').value.trim();
  if (!rawText) {
    alert('Silakan tempelkan data JSON Array butir soal terlebih dahulu.');
    return;
  }

  let parsed = null;
  try {
    parsed = JSON.parse(rawText);
  } catch (err) {
    alert('Format JSON tidak valid! Pastikan JSON berformat array [...] yang valid. Error: ' + err.message);
    return;
  }

  if (!Array.isArray(parsed) || parsed.length === 0) {
    alert('JSON harus berupa Array yang berisi setidaknya 1 butir soal!');
    return;
  }

  // Validasi format butir soal
  let validItems = [];
  parsed.forEach((item, idx) => {
    if (!item.pertanyaan || !item.pilihan || !item.kunci) {
      console.warn(`Item indeks ${idx} dilewati karena format tidak lengkap:`, item);
      return;
    }

    const itemObj = {
      id: item.id || (Date.now() + idx),
      kategori: item.kategori || 'TIU',
      namaKategori: item.namaKategori || item.kategori || 'TIU',
      subKategori: item.subKategori || 'umum',
      subKategoriNama: item.subKategoriNama || 'Sub-Materi',
      pertanyaan: item.pertanyaan,
      pilihan: Array.isArray(item.pilihan) ? item.pilihan : ['A', 'B', 'C', 'D', 'E'],
      kunci: parseInt(item.kunci) || 1,
      pembahasan: item.pembahasan || '<p>Pembahasan belum tersedia.</p>',
      isVerified: (item.isVerified === true), // default unverified (false) agar bisa ditinjau admin
      importedAt: new Date().toISOString()
    };
    validItems.push(itemObj);
  });

  if (validItems.length === 0) {
    alert('Tidak ada butir soal yang memenuhi syarat struktur pertanyaan, pilihan, dan kunci.');
    return;
  }

  let custom = [];
  try {
    custom = JSON.parse(localStorage.getItem('cpns_custom_questions') || '[]');
  } catch (e) {}

  custom = [...validItems, ...custom];
  localStorage.setItem('cpns_custom_questions', JSON.stringify(custom));

  alert(`Berhasil mengimpor ${validItems.length} butir soal ke Bank Soal! Soal berlabel Unverified ⏳ dan siap ditinjau di Tab Bank Soal.`);
  document.getElementById('importJsonArea').value = '';
  switchAdminTab('questions');
}

function insertExampleJson() {
  const example = [
    {
      "kategori": "DASAR",
      "subKategori": "operasi_pecahan",
      "subKategoriNama": "Operasi Pecahan Dasar",
      "pertanyaan": "<p>Berapakah hasil dari <span class=\"math-tex\">\\frac{3}{4} + \\frac{2}{5}</span>?</p>",
      "pilihan": [
        "<p><span class=\"math-tex\">\\frac{23}{20}</span></p>",
        "<p><span class=\"math-tex\">\\frac{5}{9}</span></p>",
        "<p><span class=\"math-tex\">\\frac{1}{2}</span></p>",
        "<p><span class=\"math-tex\">\\frac{11}{20}</span></p>",
        "<p><span class=\"math-tex\">\\frac{7}{10}</span></p>"
      ],
      "kunci": 1,
      "pembahasan": "<p>Samakan penyebut ke KPK(4, 5) = 20:<br /><span class=\"math-tex\">\\frac{15}{20} + \\frac{8}{20} = \\frac{23}{20}</span>.</p>",
      "isVerified": false
    },
    {
      "kategori": "TIU",
      "subKategori": "silogisme_kuantor",
      "subKategoriNama": "Silogisme & Penalaran Logis",
      "pertanyaan": "<p>Semua ASN memiliki integritas tinggi. Beberapa orang yang berintegritas tinggi adalah teladan masyarakat. Kesimpulan yang tepat adalah ...</p>",
      "pilihan": [
        "<p>Semua teladan masyarakat pasti seorang ASN</p>",
        "<p>Beberapa ASN adalah teladan masyarakat</p>",
        "<p>Tidak ada ASN yang menjadi teladan masyarakat</p>",
        "<p>Semua orang berintegritas tinggi pasti seorang ASN</p>",
        "<p>Hanya teladan masyarakat yang menjadi ASN</p>"
      ],
      "kunci": 2,
      "pembahasan": "<p>Berdasarkan silogisme kuantor eksistensial, persilangan himpunan ASN dan teladan masyarakat menghasilkan sebagian ASN adalah teladan masyarakat.</p>",
      "isVerified": false
    }
  ];

  document.getElementById('importJsonArea').value = JSON.stringify(example, null, 2);
}

// ==========================================================================
// 8. MODAL EDIT BUTIR SOAL
// ==========================================================================

function openEditQuestionModal(questionId) {
  const all = getAllQuestionsMasterPool();
  const q = all.find(item => item.id === questionId);
  if (!q) {
    alert('Soal tidak ditemukan.');
    return;
  }

  document.getElementById('editQuestionId').value = q.id;
  document.getElementById('editPilar').value = q.kategori;
  document.getElementById('editStatus').value = (q.isVerified !== false) ? 'true' : 'false';
  document.getElementById('editSubKategoriNama').value = q.subKategoriNama || q.subKategori || '';
  document.getElementById('editPertanyaan').value = q.pertanyaan || '';

  const opts = q.pilihan || [];
  document.getElementById('editOpt1').value = opts[0] || '';
  document.getElementById('editOpt2').value = opts[1] || '';
  document.getElementById('editOpt3').value = opts[2] || '';
  document.getElementById('editOpt4').value = opts[3] || '';
  document.getElementById('editOpt5').value = opts[4] || '';

  document.getElementById('editKunci').value = q.kunci || 1;
  document.getElementById('editPembahasan').value = q.pembahasan || '';

  document.getElementById('questionModalTitle').innerText = `Edit Butir Soal #${q.id}`;
  document.getElementById('questionModal').style.display = 'flex';
}

function closeQuestionModal() {
  document.getElementById('questionModal').style.display = 'none';
}

function handleSaveEditedQuestion(e) {
  e.preventDefault();

  const id = parseInt(document.getElementById('editQuestionId').value);
  const pilar = document.getElementById('editPilar').value;
  const isVerified = (document.getElementById('editStatus').value === 'true');
  const subName = document.getElementById('editSubKategoriNama').value.trim();
  const pertanyaan = document.getElementById('editPertanyaan').value.trim();
  const optA = document.getElementById('editOpt1').value.trim();
  const optB = document.getElementById('editOpt2').value.trim();
  const optC = document.getElementById('editOpt3').value.trim();
  const optD = document.getElementById('editOpt4').value.trim();
  const optE = document.getElementById('editOpt5').value.trim();
  const kunci = parseInt(document.getElementById('editKunci').value) || 1;
  const pembahasan = document.getElementById('editPembahasan').value.trim();

  let custom = [];
  try {
    custom = JSON.parse(localStorage.getItem('cpns_custom_questions') || '[]');
  } catch (err) {}

  const existingIdx = custom.findIndex(q => q.id === id);

  const updatedObj = {
    id: id,
    kategori: pilar,
    namaKategori: pilar === 'DASAR' ? 'Matematika Dasar' : (pilar === 'TIU' ? 'Tes Inteligensia Umum' : (pilar === 'TWK' ? 'Tes Wawasan Kebangsaan' : 'Tes Karakteristik Pribadi')),
    subKategori: subName.toLowerCase().replace(/[^a-z0-9]+/g, '_'),
    subKategoriNama: subName,
    pertanyaan: pertanyaan,
    pilihan: [optA, optB, optC, optD, optE],
    kunci: kunci,
    pembahasan: pembahasan,
    isVerified: isVerified,
    updatedAt: new Date().toISOString()
  };

  if (existingIdx !== -1) {
    custom[existingIdx] = updatedObj;
  } else {
    // Jika soal bawaan diedit, simpan salinannya ke custom_questions
    custom.unshift(updatedObj);
  }

  localStorage.setItem('cpns_custom_questions', JSON.stringify(custom));

  alert(`Perubahan soal #${id} berhasil disimpan!`);
  closeQuestionModal();
  renderQuestionsTable();
  updateTopStatsOverview();
}

// ==========================================================================
// 9. PEMBERSIH DATA DUMMY & MAINTENANCE (TAB 4)
// ==========================================================================

function confirmDeleteAllUnverified() {
  if (!confirm('Hapus SEMUA butir soal yang berstatus Unverified ⏳? Soal verified resmi tidak akan terpengaruh.')) {
    return;
  }

  try {
    let custom = JSON.parse(localStorage.getItem('cpns_custom_questions') || '[]');
    const beforeCount = custom.length;
    custom = custom.filter(q => q.isVerified === true);
    localStorage.setItem('cpns_custom_questions', JSON.stringify(custom));
    const removedCount = beforeCount - custom.length;
    alert(`Berhasil menghapus ${removedCount} butir draft soal unverified.`);
  } catch (e) {}

  renderQuestionsTable();
  updateTopStatsOverview();
}

function exportBackupData() {
  const allUsers = getAllSquadMembers();
  let userProfiles = {};
  allUsers.forEach(u => {
    const raw = localStorage.getItem(`cpns_profile_${u.username}`);
    if (raw) {
      try { userProfiles[u.username] = JSON.parse(raw); } catch (e) {}
    }
  });

  const customSquad = JSON.parse(localStorage.getItem('cpns_custom_squad') || '[]');
  const customQuestions = JSON.parse(localStorage.getItem('cpns_custom_questions') || '[]');
  const deletedIds = JSON.parse(localStorage.getItem('cpns_deleted_question_ids') || '[]');
  const approvedIds = JSON.parse(localStorage.getItem('cpns_approved_question_ids') || '[]');

  const backupPayload = {
    exportDate: new Date().toISOString(),
    version: '2.0.0',
    app: 'VIRAL CPNS SQUAD',
    userProfiles: userProfiles,
    customSquad: customSquad,
    customQuestions: customQuestions,
    deletedIds: deletedIds,
    approvedIds: approvedIds
  };

  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupPayload, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", `cpns_viral_backup_${new Date().toISOString().split('T')[0]}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

function confirmFactoryReset() {
  if (!confirm('PERINGATAN TERTINGGI: Apakah Anda yakin ingin menghapus SELURUH memori browser (Factory Reset)? Semua akun custom, bank soal baru, dan progres akan dihapus.')) {
    return;
  }

  localStorage.clear();
  alert('Seluruh memori aplikasi telah di-reset ke setelan awal pabrik.');
  window.location.href = 'login.html';
}

// Helper render rumus KaTeX pada tabel pratinjau soal
function renderMathInElement(container) {
  if (typeof katex === 'undefined' || !container) return;
  const mathSpans = container.querySelectorAll('.math-tex');
  mathSpans.forEach(span => {
    let raw = (span.textContent || span.innerText || '').trim();
    if (!raw) return;
    try {
      span.innerHTML = katex.renderToString(raw.replace(/\\frac/g, '\\dfrac'), {
        throwOnError: false,
        displayMode: false
      });
    } catch (e) {}
  });
}

// ==========================================================================
// 8. SUPABASE CLOUD MANAGEMENT HELPERS
// ==========================================================================

async function syncAllSquadToCloud() {
  const btn = document.getElementById('btnSyncAllCloud');
  const originalText = btn ? btn.innerHTML : '';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Menyinkronkan ke Cloud...`;
  }

  try {
    const members = getAllSquadMembers();
    let syncedProfiles = 0;
    for (const mem of members) {
      if (typeof syncAllLocalToCloud === 'function') {
        await syncAllLocalToCloud(mem.username);
        syncedProfiles++;
      }
    }
    alert(`🎉 SUKSES! Seluruh data profil dan riwayat Try Out dari ${syncedProfiles} anggota squad telah berhasil diunggah ke Supabase Cloud!`);
  } catch (err) {
    console.error('Sync cloud error:', err);
    alert('⚠️ Sinkronisasi sebagian gagal: ' + err.message);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = originalText || `<i class="fa-solid fa-cloud-arrow-up"></i> Unggah Semua Data Lokal ke Supabase Cloud`;
    }
  }
}

function copySupabaseSQLScript() {
  const sql = `-- ==========================================================================
-- VIRAL CPNS SQUAD - IZIN AKSES DAN SCHEMA SUPABASE (BEBAS 401 PERMISSION DENIED)
-- Jalankan di: Supabase Dashboard -> SQL Editor -> Klik RUN
-- ==========================================================================

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO anon, authenticated;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated;

-- Nonaktifkan Row Level Security agar squad dapat membaca & menulis data dengan lancar
ALTER TABLE IF EXISTS profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS tryout_results DISABLE ROW LEVEL SECURITY;
`;

  navigator.clipboard.writeText(sql).then(() => {
    alert('📋 Script SQL Supabase berhasil disalin ke clipboard!\n\nLangkah berikutnya:\n1. Buka tab Supabase di browser Anda\n2. Klik menu "SQL Editor" di bilah kiri\n3. Tempel (Ctrl+V) query ini\n4. Klik tombol "RUN"');
  }).catch(() => {
    prompt('Salin query SQL berikut secara manual:', sql);
  });
}

async function testSupabaseConnectionStatus() {
  const btn = document.getElementById('btnTestCloudConn');
  const originalHtml = btn ? btn.innerHTML : '';
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Menguji Sambungan...`;
  }

  try {
    if (typeof testSupabaseConnection !== 'function') {
      alert('⚠️ Modul Supabase SDK belum termuat di halaman ini.');
      return;
    }
    const result = await testSupabaseConnection();
    if (result.ok) {
      alert('🎉 STATUS: TERHUBUNG & LENGKAP!\n\n✅ Sambungan ke Supabase Cloud Berhasil.\n✅ Tabel "profiles" dapat dibaca & ditulis tanpa hambatan.\n✅ Kode error 42501 (Permission Denied) sudah BERSIH.\n\nSemua perubahan profil dan hasil simulasi Try Out anggota squad kini langsung tersimpan terpusat di cloud!');
    } else {
      if (result.code === '42501' || (result.error && result.error.includes('permission denied'))) {
        alert(`⚠️ PERINGATAN IZIN AKSES CLOUD (Error 42501):\n\nKoneksi berhasil terhubung, tetapi Supabase menolak hak akses (permission denied for table profiles).\n\nSolusi Cepat:\n1. Klik tombol "Salin SQL Izin Akses Supabase"\n2. Buka Supabase Dashboard -> SQL Editor\n3. Tempel (Ctrl+V) script tadi lalu klik "RUN"\n4. Uji kembali tombol ini.`);
      } else {
        alert(`⚠️ Gagal mengakses database Supabase:\n\n${result.error}`);
      }
    }
  } catch (err) {
    alert('⚠️ Terjadi kesalahan saat memeriksa koneksi: ' + err.message);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = originalHtml || `<i class="fa-solid fa-satellite-dish"></i> <span>Uji Koneksi & Izin Cloud Supabase</span>`;
    }
  }
}


