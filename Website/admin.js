/**
 * VIRAL CPNS SQUAD - Administrator Logic & Data Controller
 * Panel Pengelolaan Akun, Bank Soal (Verified & Unverified), dan Pembersih Dummy Data
 */

// 1. Database Akun Bawaan (Kosong Murni - Semua Akun Disimpan di Database Supabase)
const DEFAULT_SQUAD_MEMBERS = [];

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
// Database dinormalisasi murni: Tidak ada grup dummy bawaan.
// Grup belajar hanya dapat dibuat oleh akun pelajar yang terdaftar resmi sebagai Owner.
const DEFAULT_STUDY_GROUPS = [];

function getAllStudyGroups() {
  const allMembers = getAllSquadMembers();
  const validUsernames = new Map();
  allMembers.forEach(m => validUsernames.set(m.username.toLowerCase(), m.displayName));
  validUsernames.set('admin', 'Administrator CPNS');

  let list = [];
  try {
    const custom = JSON.parse(localStorage.getItem('cpns_custom_study_groups') || '[]');
    const store = JSON.parse(localStorage.getItem('cpns_study_groups_store') || '[]');
    const combined = [...custom, ...store];

    combined.forEach(g => {
      if (!g || !g.name) return;
      const owner = (g.owner_username || g.ownerUsername || '').toLowerCase();
      const gId = g.id || g.code;
      if (!gId) return;

      // Deduplikasi murni berdasarkan ID unik dan Kode Akses unik (bukan nama!)
      if (!list.some(item => (g.id && item.id === g.id) || (g.code && item.code === g.code))) {
        // Hitung jumlah anggota nyata
        let memberCount = 1;
        if (Array.isArray(g.members) && g.members.length > 0) {
          memberCount = g.members.length;
        } else if (g.memberCount || g.member_count) {
          memberCount = g.memberCount || g.member_count;
        } else {
          const actualMembers = allMembers.filter(m => {
            const uGroup = (m.studyGroup || m.study_group || '').toLowerCase();
            return (g.code && uGroup === g.code.toLowerCase()) || (g.id && uGroup === g.id.toLowerCase());
          });
          memberCount = Math.max(actualMembers.length, 1);
        }

        const groupObj = {
          id: g.id || `group_${Date.now()}`,
          name: g.name,
          code: g.code || `GRP${Math.floor(1000 + Math.random() * 9000)}`,
          ownerUsername: owner || 'pengguna',
          ownerName: validUsernames.get(owner) || g.ownerName || g.owner_name || owner || 'Kepala Sekolah',
          description: g.description || g.motto || 'Kelompok Belajar CPNS Mandiri',
          memberCount: memberCount,
          status: g.status || 'Aktif',
          createdAt: g.created_at || g.createdAt || 'Baru'
        };
        list.push(groupObj);
      }
    });

    // Simpan data tersinkronisasi ke kedua key penyimpanan
    localStorage.setItem('cpns_custom_study_groups', JSON.stringify(list));
    localStorage.setItem('cpns_study_groups_store', JSON.stringify(list));
  } catch (e) {}

  return list;
}

async function syncStudyGroupsFromDatabase() {
  if (typeof getSupabase !== 'function') return;
  const sb = getSupabase();
  if (!sb) return;

  try {
    const [groupsRes, membersRes, profilesRes] = await Promise.all([
      sb.from('study_groups').select('*').order('created_at', { ascending: false }),
      sb.from('group_members').select('group_id, username'),
      sb.from('profiles').select('username, display_name, study_group')
    ]);

    if (!groupsRes.error && Array.isArray(groupsRes.data)) {
      const profileMap = new Map();
      if (!profilesRes.error && Array.isArray(profilesRes.data)) {
        profilesRes.data.forEach(p => {
          if (p && p.username) profileMap.set(p.username.toLowerCase(), p);
        });
      }

      const memberSetByGroup = new Map();
      if (!membersRes.error && Array.isArray(membersRes.data)) {
        membersRes.data.forEach(m => {
          if (!m || !m.group_id || !m.username) return;
          if (!memberSetByGroup.has(m.group_id)) memberSetByGroup.set(m.group_id, new Set());
          memberSetByGroup.get(m.group_id).add(m.username.toLowerCase());
        });
      }

      const synced = groupsRes.data.map(cloudG => {
        const ownerU = String(cloudG.owner_username || '').toLowerCase();
        const ownerProf = profileMap.get(ownerU);
        const ownerName = (ownerProf && ownerProf.display_name) || cloudG.owner_name || ownerU;

        const mSet = memberSetByGroup.get(cloudG.id) || new Set();
        if (ownerU) mSet.add(ownerU);
        profileMap.forEach((p, u) => {
          if (p.study_group && cloudG.code && String(p.study_group).toUpperCase() === String(cloudG.code).toUpperCase()) {
            mSet.add(u);
          }
        });

        return {
          id: cloudG.id,
          code: cloudG.code,
          name: cloudG.name,
          ownerUsername: ownerU,
          ownerName: ownerName,
          description: cloudG.description || 'Kelompok Belajar CPNS Mandiri',
          memberCount: Math.max(mSet.size, cloudG.member_count || 1),
          status: cloudG.is_banned ? 'Banned' : (cloudG.status || 'Aktif'),
          createdAt: cloudG.created_at || 'Baru'
        };
      });

      // Gunakan data cloud sebagai sumber kebenaran utama (authoritative)
      localStorage.setItem('cpns_study_groups_store', JSON.stringify(synced));
      localStorage.setItem('cpns_custom_study_groups', JSON.stringify(synced));
      renderGroupsTable();
    }
  } catch (e) {
    console.warn('Sync study groups from DB error:', e);
  }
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
  renderGroupsTable();
  renderQuestionsTable();
  syncMembersFromDatabase();
  syncStudyGroupsFromDatabase();
  refreshActivityLogsFromCloud(false);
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
  } else if (tabKey === 'logs') {
    document.getElementById('tabBtnLogs').classList.add('active');
    document.getElementById('paneLogs').classList.add('active');
    renderActivityLogsTable();
    refreshActivityLogsFromCloud(false);
  } else if (tabKey === 'groups') {
    document.getElementById('tabBtnGroups').classList.add('active');
    document.getElementById('paneGroups').classList.add('active');
    renderGroupsTable();
    syncStudyGroupsFromDatabase();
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
  try {
    const custom = JSON.parse(localStorage.getItem('cpns_custom_squad') || '[]');
    if (Array.isArray(custom)) {
      return custom;
    }
  } catch (e) {}
  return [];
}

function isUserBanned(username) {
  if (!username) return false;
  const u = username.toLowerCase();
  try {
    const banned = JSON.parse(localStorage.getItem('cpns_banned_users') || '[]');
    if (Array.isArray(banned) && banned.includes(u)) return true;
  } catch (e) {}
  try {
    const p = JSON.parse(localStorage.getItem(`cpns_profile_${u}`) || '{}');
    if (p.role === 'Banned' || p.isBanned === true) return true;
  } catch (e) {}
  const allSquad = getAllSquadMembers();
  const found = allSquad.find(m => m.username.toLowerCase() === u);
  if (found && (found.role === 'Banned' || found.isBanned === true)) return true;
  return false;
}

async function toggleUserBanStatus(username, displayName) {
  if (!username) return;
  const u = username.toLowerCase();
  if (u === 'admin') {
    alert('Akun Administrator adalah pengelola sistem dan tidak dapat di-banned.');
    return;
  }

  const currentlyBanned = isUserBanned(u);
  const confirmMsg = currentlyBanned
    ? `Aktifkan kembali (Unban) akun "${displayName}" (@${username})?\n\nPengguna akan dapat login kembali ke website latihan CPNS.`
    : `BEKUKAN (BANNED) akun pelajar "${displayName}" (@${username})?\n\nAkun yang di-banned akan diblokir akses login-nya ke sistem.`;

  if (!confirm(confirmMsg)) return;

  // 1. Update cpns_banned_users di localStorage
  try {
    let banned = JSON.parse(localStorage.getItem('cpns_banned_users') || '[]');
    if (!Array.isArray(banned)) banned = [];
    if (currentlyBanned) {
      banned = banned.filter(item => item.toLowerCase() !== u);
    } else {
      if (!banned.includes(u)) banned.push(u);
    }
    localStorage.setItem('cpns_banned_users', JSON.stringify(banned));
  } catch (e) {}

  // 2. Update cpns_custom_squad
  try {
    let customList = JSON.parse(localStorage.getItem('cpns_custom_squad') || '[]');
    customList = customList.map(m => {
      if (m.username.toLowerCase() === u) {
        return {
          ...m,
          role: currentlyBanned ? 'Pelajar' : 'Banned',
          isBanned: !currentlyBanned
        };
      }
      return m;
    });
    localStorage.setItem('cpns_custom_squad', JSON.stringify(customList));
  } catch (e) {}

  // 3. Update cpns_profile_${u}
  try {
    const pKey = `cpns_profile_${u}`;
    const pRaw = localStorage.getItem(pKey);
    if (pRaw) {
      const p = JSON.parse(pRaw);
      p.role = currentlyBanned ? 'Pelajar' : 'Banned';
      p.isBanned = !currentlyBanned;
      localStorage.setItem(pKey, JSON.stringify(p));
    }
  } catch (e) {}

  // 4. Update Supabase Cloud database
  if (typeof getSupabase === 'function') {
    const sb = getSupabase();
    if (sb) {
      try {
        await sb.from('profiles').update({
          role: currentlyBanned ? 'Pelajar' : 'Banned'
        }).eq('username', u);
      } catch (err) {
        console.warn('Sync ban to supabase error:', err);
      }
    }
  }

  const successMsg = currentlyBanned
    ? `✅ Akun @${username} (${displayName}) berhasil diaktifkan kembali (Unban)!`
    : `⛔ Akun @${username} (${displayName}) berhasil di-banned (dibekukan)! Akses login akun ini telah dinonaktifkan.`;
  if (typeof logUserActivity === 'function') {
    logUserActivity(currentlyBanned ? 'ADMIN_UNBAN_USER' : 'ADMIN_BAN_USER', `Admin ${currentlyBanned ? 'mengaktifkan kembali (Unban)' : 'membekukan (Ban)'} akun @${username} (${displayName})`, {
      category: 'ADMIN',
      username: u,
      displayName: displayName,
      metadata: { changedBy: 'admin', banned: !currentlyBanned }
    });
  }
  alert(successMsg);

  renderUsersTable();
  updateTopStatsOverview();
}

async function toggleUserAccountTier(username, displayName) {
  if (!username) return;
  const u = username.toLowerCase();
  if (u === 'admin') {
    alert('Akun Administrator selalu memiliki akses penuh.');
    return;
  }

  const currentTier = (typeof getStoredUserTier === 'function')
    ? getStoredUserTier(u)
    : 'spesial';
  const nextTier = (currentTier === 'spesial') ? 'biasa' : 'spesial';

  const confirmMsg = (nextTier === 'spesial')
    ? `Ubah role akun "${displayName}" (@${username}) menjadi ⭐ PELAJAR SPESIAL?\n\nAkun ini akan dapat mengakses soal Verified & Unverified pada Try Out dan Latihan Soal.`
    : `Ubah role akun "${displayName}" (@${username}) menjadi 🎓 PELAJAR BIASA?\n\nAkun ini TIDAK akan dapat mengakses soal Verified dan hanya melihat Try Out & Latihan standar tanpa keterangan Verified/Unverified.`;

  if (!confirm(confirmMsg)) return;

  // 1. Update lokal (cpns_user_tiers, cpns_profile_*, cpns_custom_squad, cpns_auth_user)
  if (typeof setStoredUserTier === 'function') {
    setStoredUserTier(u, nextTier);
  }

  // 2. Sinkronisasi ke Supabase Cloud
  if (typeof updateUserAccountTierInCloud === 'function') {
    try {
      await updateUserAccountTierInCloud(u, nextTier);
    } catch (e) {
      console.warn('Update cloud account tier skip:', e);
    }
  }

  const label = (nextTier === 'spesial') ? '⭐ Pelajar Spesial' : '🎓 Pelajar Biasa';
  if (typeof logUserActivity === 'function') {
    logUserActivity('ADMIN_CHANGE_TIER', `Admin mengubah role @${username} (${displayName}) menjadi ${label}`, {
      category: 'ADMIN',
      username: u,
      displayName: displayName,
      metadata: { changedBy: 'admin', newTier: nextTier }
    });
  }
  alert(`✅ Role akun "${displayName}" (@${username}) berhasil diubah menjadi ${label}!`);
  renderUsersTable();
  updateTopStatsOverview();
}

async function syncMembersFromDatabase() {
  if (typeof getSupabase !== 'function') return;
  const sb = getSupabase();
  if (!sb) return;
  try {
    const { data, error } = await sb
      .from('profiles')
      .select('*')
      .neq('username', 'admin')
      .order('created_at', { ascending: true });

    if (!error && Array.isArray(data)) {
      const mapped = data.map(d => {
        const resolvedTier = (typeof normalizeAccountTier === 'function')
          ? normalizeAccountTier(d.account_tier || (typeof getStoredUserTier === 'function' ? getStoredUserTier(d.username) : null), d.username, d.role)
          : (d.account_tier || 'spesial');
        if (d.account_tier && typeof setStoredUserTier === 'function') {
          setStoredUserTier(d.username, resolvedTier);
        }
        return {
          username: d.username,
          displayName: d.display_name || d.username,
          role: d.role === 'Banned' ? 'Banned' : 'Pelajar',
          accountTier: resolvedTier,
          account_tier: resolvedTier,
          isBanned: d.role === 'Banned' || isUserBanned(d.username),
          studyGroup: d.study_group || null,
          color: d.avatar_color || '#4F46E5',
          bg: d.avatar_bg || '#EEF2FF',
          createdAt: d.created_at
        };
      });
      localStorage.setItem('cpns_custom_squad', JSON.stringify(mapped));
      renderUsersTable();
      updateTopStatsOverview();
    }
  } catch (e) {
    console.warn('Sync members from database exception:', e);
  }
}

function resetUserTableFilters() {
  const fTier = document.getElementById('filterUserTier');
  const fGroup = document.getElementById('filterUserGroup');
  const fSort = document.getElementById('sortUsersBy');
  const fSearch = document.getElementById('filterUserSearch');
  if (fTier) fTier.value = 'ALL';
  if (fGroup) fGroup.value = 'ALL';
  if (fSort) fSort.value = 'DEFAULT';
  if (fSearch) fSearch.value = '';
  renderUsersTable();
}

function renderUsersTable() {
  const tbody = document.getElementById('usersTableBody');
  if (!tbody) return;

  const members = getAllSquadMembers();
  tbody.innerHTML = '';

  const summaryEl = document.getElementById('usersFilterSummary');
  const resetBtn = document.getElementById('btnResetUserFilters');

  if (members.length === 0) {
    if (summaryEl) summaryEl.innerText = 'Total: 0 akun terdaftar.';
    if (resetBtn) resetBtn.style.display = 'none';
    tbody.innerHTML = `
      <tr>
        <td colspan="8" style="text-align: center; padding: 3.5rem 1rem; color: #64748B;">
          <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.6rem;">
            <div style="width: 64px; height: 64px; border-radius: 50%; background: #F1F5F9; display: flex; align-items: center; justify-content: center; color: #94A3B8; font-size: 1.8rem; margin-bottom: 0.25rem;">
              <i class="fa-solid fa-users-slash"></i>
            </div>
            <div style="font-weight: 800; font-size: 1.15rem; color: #1E293B;">Belum Ada Akun Pelajar Terdaftar</div>
            <p style="font-size: 0.88rem; color: #64748B; max-width: 480px; line-height: 1.5; margin: 0;">
              Semua akun bawaan telah dibersihkan agar data tersimpan murni dari database cloud. Klik tombol di bawah untuk membuat akun pelajar baru satu per satu.
            </p>
            <button type="button" class="btn-admin-primary" onclick="openAddUserModal()" style="margin-top: 0.75rem;">
              <i class="fa-solid fa-user-plus"></i> <span>Tambah Akun Pelajar Pertama</span>
            </button>
          </div>
        </td>
      </tr>
    `;
    return;
  }

  // Enrich data tiap anggota untuk kebutuhan filter & sorting
  const enriched = members.map((mem, originalIdx) => {
    const profileKey = `cpns_profile_${mem.username}`;
    let pData = null;
    try {
      const raw = localStorage.getItem(profileKey);
      if (raw) pData = JSON.parse(raw);
    } catch (e) {}

    const isBanned = isUserBanned(mem.username) || mem.role === 'Banned' || mem.isBanned === true;
    const accountTier = (typeof getStoredUserTier === 'function')
      ? getStoredUserTier(mem.username)
      : (mem.accountTier || mem.account_tier || 'spesial');
    const isSpecial = (accountTier === 'spesial');
    const level = pData ? (pData.level || 1) : 1;
    const exp = pData ? (pData.currentExp || 0) : 0;
    const solved = pData ? (pData.totalQuestionsSolved || 0) : 0;
    const correct = pData ? (pData.totalCorrect || 0) : 0;
    const acc = solved > 0 ? Math.round((correct / solved) * 100) : 0;
    const groupName = pData?.studyGroup || pData?.study_group || mem.studyGroup || null;
    const userPwd = getUserPassword(mem.username);
    const isCustomPwd = (userPwd !== 'lulus');

    return {
      mem,
      originalIdx,
      isBanned,
      accountTier,
      isSpecial,
      level,
      exp,
      solved,
      correct,
      acc,
      groupName,
      isCustomPwd
    };
  });

  // Hitung ringkasan global role
  const countSpesial = enriched.filter(u => !u.isBanned && u.isSpecial).length;
  const countBiasa = enriched.filter(u => !u.isBanned && !u.isSpecial).length;
  const countBanned = enriched.filter(u => u.isBanned).length;

  // Baca nilai filter & sorting
  const filterTier = (document.getElementById('filterUserTier')?.value || 'ALL').toUpperCase();
  const filterGroup = (document.getElementById('filterUserGroup')?.value || 'ALL').toUpperCase();
  const sortBy = (document.getElementById('sortUsersBy')?.value || 'DEFAULT').toUpperCase();
  const searchQuery = (document.getElementById('filterUserSearch')?.value || '').trim().toLowerCase();

  // 1. Terapkan Filter
  let filtered = enriched.filter(u => {
    if (filterTier === 'SPESIAL' && (u.isBanned || !u.isSpecial)) return false;
    if (filterTier === 'BIASA' && (u.isBanned || u.isSpecial)) return false;
    if (filterTier === 'BANNED' && !u.isBanned) return false;

    if (filterGroup === 'HAS_GROUP' && !u.groupName) return false;
    if (filterGroup === 'NO_GROUP' && u.groupName) return false;

    if (searchQuery) {
      const cleanQuery = searchQuery.replace(/^@+/, '');
      const hay = `${u.mem.displayName || ''} ${u.mem.username || ''} @${u.mem.username || ''} ${u.groupName || ''}`.toLowerCase();
      if (!hay.includes(searchQuery) && !hay.includes(cleanQuery)) return false;
    }
    return true;
  });

  // 2. Terapkan Sorting
  filtered.sort((a, b) => {
    switch (sortBy) {
      case 'NAME_ASC':
        return (a.mem.displayName || a.mem.username).localeCompare(b.mem.displayName || b.mem.username, 'id');
      case 'NAME_DESC':
        return (b.mem.displayName || b.mem.username).localeCompare(a.mem.displayName || a.mem.username, 'id');
      case 'TIER_SPESIAL': {
        const rankA = a.isBanned ? 2 : (a.isSpecial ? 0 : 1);
        const rankB = b.isBanned ? 2 : (b.isSpecial ? 0 : 1);
        return rankA - rankB || a.originalIdx - b.originalIdx;
      }
      case 'TIER_BIASA': {
        const rankA = a.isBanned ? 2 : (a.isSpecial ? 1 : 0);
        const rankB = b.isBanned ? 2 : (b.isSpecial ? 1 : 0);
        return rankA - rankB || a.originalIdx - b.originalIdx;
      }
      case 'LEVEL_DESC':
        return (b.level - a.level) || (b.exp - a.exp) || a.originalIdx - b.originalIdx;
      case 'LEVEL_ASC':
        return (a.level - b.level) || (a.exp - b.exp) || a.originalIdx - b.originalIdx;
      case 'SOLVED_DESC':
        return (b.solved - a.solved) || a.originalIdx - b.originalIdx;
      case 'ACC_DESC':
        return (b.acc - a.acc) || (b.solved - a.solved) || a.originalIdx - b.originalIdx;
      default:
        return a.originalIdx - b.originalIdx;
    }
  });

  // Update Summary Bar & Tombol Reset Filter
  const hasActiveFilter = (filterTier !== 'ALL' || filterGroup !== 'ALL' || sortBy !== 'DEFAULT' || searchQuery !== '');
  if (summaryEl) {
    summaryEl.innerHTML = `Menampilkan <strong>${filtered.length}</strong> dari <strong>${enriched.length}</strong> akun &nbsp;•&nbsp; 👑 Spesial: <strong>${countSpesial}</strong> &nbsp;|&nbsp; 🎓 Biasa: <strong>${countBiasa}</strong>${countBanned > 0 ? ` &nbsp;|&nbsp; ⛔ Banned: <strong>${countBanned}</strong>` : ''}`;
  }
  if (resetBtn) {
    resetBtn.style.display = hasActiveFilter ? 'inline-flex' : 'none';
  }

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" style="text-align: center; padding: 2.5rem 1rem; color: #64748B;">
          <i class="fa-solid fa-magnifying-glass" style="font-size: 1.6rem; color: #94A3B8; margin-bottom: 0.5rem; display: block;"></i>
          <div style="font-weight: 700; color: #334155;">Tidak ada akun yang cocok dengan filter saat ini.</div>
          <button type="button" class="btn-action-sm btn-sm-edit" onclick="resetUserTableFilters()" style="margin-top: 0.65rem;">
            <i class="fa-solid fa-filter-circle-xmark"></i> Tampilkan Semua Akun
          </button>
        </td>
      </tr>
    `;
    return;
  }

  filtered.forEach(item => {
    const { mem, isBanned, isSpecial, level, exp, solved, acc, groupName, isCustomPwd } = item;
    const devMap = getUserDeviceSummaryMap(adminActivityLogsCache);
    const userDevs = devMap.get(String(mem.username || '').toLowerCase());
    const deviceCount = userDevs ? userDevs.size : 0;
    const isMultiDevice = deviceCount >= 2;

    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>
        <div class="user-cell">
          <div class="user-avatar-tiny" style="background: ${isBanned ? '#94A3B8' : (mem.color || '#4F46E5')};">
            ${mem.displayName.charAt(0)}
          </div>
          <div class="user-names">
            <span class="user-disp-name" style="${isBanned ? 'text-decoration: line-through; color: #64748B;' : ''}">${mem.displayName}</span>
            <span class="user-username-tag">@${mem.username}</span>
          </div>
        </div>
      </td>
      <td><code>${mem.username}</code></td>
      <td>
        ${isBanned ? `
          <span class="badge-status" style="background:#FEE2E2; color:#991B1B; font-weight:700;"><i class="fa-solid fa-ban"></i> Banned</span>
        ` : (isSpecial ? `
          <span class="badge-status badge-tier-spesial" title="Dapat mengakses soal Verified & Unverified"><i class="fa-solid fa-crown"></i> Pelajar Spesial</span>
        ` : `
          <span class="badge-status badge-tier-biasa" title="Akses standar (tanpa soal Verified)"><i class="fa-solid fa-graduation-cap"></i> Pelajar Biasa</span>
        `)}
      </td>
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
        <div style="display: flex; gap: 0.35rem; flex-wrap: wrap;">
          <button type="button" class="btn-action-sm ${isMultiDevice ? 'btn-sm-log-warn' : 'btn-sm-log'}" onclick="openUserActivityLogModal('${mem.username}', '${mem.displayName}')" title="${isMultiDevice ? `PERINGATAN: Terdeteksi ${deviceCount} perangkat berbeda! Klik untuk cek log akun ini` : `Lihat riwayat log & perangkat akun ${mem.displayName}`}">
            <i class="fa-solid ${isMultiDevice ? 'fa-triangle-exclamation' : 'fa-clock-rotate-left'}"></i> ${isMultiDevice ? `Log (${deviceCount} Dev)` : 'Log'}
          </button>
          ${isSpecial ? `
            <button type="button" class="btn-action-sm btn-sm-tier-down" onclick="toggleUserAccountTier('${mem.username}', '${mem.displayName}')" title="Turunkan role menjadi Pelajar Biasa">
              <i class="fa-solid fa-arrow-down"></i> Jadi Biasa
            </button>
          ` : `
            <button type="button" class="btn-action-sm btn-sm-tier-up" onclick="toggleUserAccountTier('${mem.username}', '${mem.displayName}')" title="Naikkan role menjadi Pelajar Spesial (akses Verified)">
              <i class="fa-solid fa-crown"></i> Jadi Spesial
            </button>
          `}
          <button type="button" class="btn-action-sm btn-sm-pwd" onclick="openAdminPasswordModal('${mem.username}', '${mem.displayName}')" title="Ubah kata sandi akun ${mem.displayName} (${isCustomPwd ? 'Sandi Kustom' : 'Sandi Standar: lulus'})">
            <i class="fa-solid fa-key"></i> Sandi
          </button>
          ${isBanned ? `
            <button type="button" class="btn-action-sm btn-sm-unban" onclick="toggleUserBanStatus('${mem.username}', '${mem.displayName}')" title="Buka blokir / aktifkan kembali akun ini">
              <i class="fa-solid fa-unlock"></i> Unban
            </button>
          ` : `
            <button type="button" class="btn-action-sm btn-sm-ban" onclick="toggleUserBanStatus('${mem.username}', '${mem.displayName}')" title="Banned / Bekukan akun pelajar ini">
              <i class="fa-solid fa-ban"></i> Ban
            </button>
          `}
          <button type="button" class="btn-action-sm btn-sm-reset" onclick="resetSingleUserStats('${mem.username}', '${mem.displayName}')" title="Reset data akun ini ke 0">
            <i class="fa-solid fa-rotate-left"></i> Reset
          </button>
          <button type="button" class="btn-action-sm btn-sm-delete" onclick="deleteCustomUser('${mem.username}', '${mem.displayName}')" title="Hapus akun pelajar ini">
            <i class="fa-solid fa-trash-can"></i> Hapus
          </button>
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

  // Role otomatis untuk akun baru adalah Pelajar Biasa (admin dapat upgrade ke Pelajar Spesial secara manual)
  const role = 'Pelajar';
  const defaultAccountTier = 'biasa';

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
    accountTier: defaultAccountTier,
    account_tier: defaultAccountTier,
    studyGroup: null, // Opsional: default null (belum ada grup)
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

  if (typeof setStoredUserTier === 'function') {
    setStoredUserTier(username, defaultAccountTier);
  }

  // Inisialisasi profil bersih 0
  const profileKey = `cpns_profile_${username}`;
  const cleanProfile = {
    username: username,
    displayName: displayName,
    role: role,
    accountTier: defaultAccountTier,
    account_tier: defaultAccountTier,
    studyGroup: null, // Opsional: default null (belum ada grup)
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

  alert(`✅ Akun baru "${displayName}" (@${username}) berhasil dibuat!\n\n• Username: @${username} (Telah terverifikasi UNIK)\n• Role Level: Pelajar Biasa (Default akun baru)\n• Grup Belajar: Belum Ada (Opsional)\n• Password Default: ${DEFAULT_PASSWORD}\n• Status: Siap Login (Admin bisa ubah ke Pelajar Spesial kapan saja)`);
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

  if (typeof logUserActivity === 'function') {
    logUserActivity('ADMIN_CHANGE_PASSWORD', `Admin mengubah kata sandi akun @${username}`, {
      category: 'ADMIN',
      username: username.toLowerCase(),
      metadata: { changedBy: 'admin' }
    });
  }
  alert(`✅ Berhasil! Kata sandi untuk akun @${username} telah berhasil diperbarui menjadi "${newPassword}".\n\nPengguna dapat langsung menggunakannya saat login.`);
  closeAdminPasswordModal();
  renderUsersTable();
}

// ==========================================================================
// 5.2 MANAJEMEN DAFTAR GRUP BELAJAR (TAB BARU - OPSIONAL)
// ==========================================================================

function isGroupBanned(groupIdOrCode) {
  if (!groupIdOrCode) return false;
  const key = String(groupIdOrCode).toLowerCase();
  try {
    const banned = JSON.parse(localStorage.getItem('cpns_banned_groups') || '[]');
    if (Array.isArray(banned) && banned.some(b => String(b).toLowerCase() === key)) return true;
  } catch (e) {}
  return false;
}

async function toggleGroupBanStatus(groupIdOrCode, groupName) {
  if (!groupIdOrCode) return;
  const key = String(groupIdOrCode).toLowerCase();
  const currentlyBanned = isGroupBanned(groupIdOrCode);

  const confirmMsg = currentlyBanned
    ? `Aktifkan kembali (Buka Ban) kelompok belajar "${groupName}"?\n\nAnggota kelompok akan dapat kembali beraktivitas, berdiskusi, dan menantang boss bersama.`
    : `BEKUKAN (BANNED) kelompok belajar "${groupName}"?\n\nKelompok ini akan ditandai Banned dan seluruh fiturnya dibekukan di halaman Grup Belajar.`;

  if (!confirm(confirmMsg)) return;

  const newStatus = currentlyBanned ? 'Aktif' : 'Banned';

  // 1. Update cpns_banned_groups di localStorage
  try {
    let banned = JSON.parse(localStorage.getItem('cpns_banned_groups') || '[]');
    if (!Array.isArray(banned)) banned = [];
    if (currentlyBanned) {
      banned = banned.filter(item => String(item).toLowerCase() !== key);
    } else {
      if (!banned.includes(key)) banned.push(key);
    }
    localStorage.setItem('cpns_banned_groups', JSON.stringify(banned));
  } catch (e) {}

  // 2. Update default study groups memory
  DEFAULT_STUDY_GROUPS.forEach(g => {
    if ((g.id && String(g.id).toLowerCase() === key) || (g.code && String(g.code).toLowerCase() === key)) {
      g.status = newStatus;
    }
  });

  // 3. Update cpns_custom_study_groups
  try {
    let custom = JSON.parse(localStorage.getItem('cpns_custom_study_groups') || '[]');
    if (Array.isArray(custom)) {
      custom = custom.map(g => {
        if ((g.id && String(g.id).toLowerCase() === key) || (g.code && String(g.code).toLowerCase() === key)) {
          return { ...g, status: newStatus };
        }
        return g;
      });
      localStorage.setItem('cpns_custom_study_groups', JSON.stringify(custom));
    }
  } catch (e) {}

  // 4. Update cpns_study_groups_store (dipakai grup.js)
  try {
    let store = JSON.parse(localStorage.getItem('cpns_study_groups_store') || '[]');
    if (Array.isArray(store)) {
      store = store.map(g => {
        if ((g.id && String(g.id).toLowerCase() === key) || (g.code && String(g.code).toLowerCase() === key)) {
          return { ...g, status: newStatus };
        }
        return g;
      });
      localStorage.setItem('cpns_study_groups_store', JSON.stringify(store));
    }
  } catch (e) {}

  // 5. Update Supabase jika ada tabel study_groups
  if (typeof getSupabase === 'function') {
    const sb = getSupabase();
    if (sb) {
      try {
        await sb.from('study_groups').update({ status: newStatus }).or(`id.eq.${groupIdOrCode},code.eq.${groupIdOrCode}`);
      } catch (err) {}
    }
  }

  const successMsg = currentlyBanned
    ? `✅ Kelompok belajar "${groupName}" berhasil diaktifkan kembali (Buka Ban)!`
    : `⛔ Kelompok belajar "${groupName}" berhasil di-banned (dibekukan)!`;
  if (typeof logUserActivity === 'function') {
    logUserActivity(currentlyBanned ? 'ADMIN_UNBAN_GROUP' : 'ADMIN_BAN_GROUP', `Admin ${currentlyBanned ? 'mengaktifkan kembali (Unban)' : 'membekukan (Ban)'} grup belajar "${groupName}"`, {
      category: 'ADMIN',
      username: 'admin',
      displayName: 'Administrator CPNS',
      metadata: { groupId, groupCode, groupName, banned: !currentlyBanned }
    });
  }
  alert(successMsg);

  renderGroupsTable();
}

async function deleteStudyGroupByAdmin(groupId, groupName) {
  if (!confirm(`Hapus kelompok belajar "${groupName}" secara permanen? Seluruh data kelompok ini akan dihapus dari sistem.`)) return;

  try {
    let custom = JSON.parse(localStorage.getItem('cpns_custom_study_groups') || '[]');
    custom = custom.filter(g => g.id !== groupId && g.code !== groupId);
    localStorage.setItem('cpns_custom_study_groups', JSON.stringify(custom));

    let store = JSON.parse(localStorage.getItem('cpns_study_groups_store') || '[]');
    store = store.filter(g => g.id !== groupId && g.code !== groupId);
    localStorage.setItem('cpns_study_groups_store', JSON.stringify(store));

    if (typeof getSupabase === 'function') {
      const sb = getSupabase();
      if (sb) {
        await sb.from('study_groups').delete().or(`id.eq.${groupId},code.eq.${groupId}`);
      }
    }

    alert(`Kelompok belajar "${groupName}" berhasil dihapus.`);
    renderGroupsTable();
  } catch (e) {
    console.warn('Error deleting group:', e);
  }
}

function renderGroupsTable() {
  const tbody = document.getElementById('groupsTableBody');
  if (!tbody) return;

  const groups = getAllStudyGroups();
  tbody.innerHTML = '';

  if (groups.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" style="text-align: center; padding: 3.5rem 1rem; color: #64748B;">
          <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.6rem;">
            <div style="width: 64px; height: 64px; border-radius: 50%; background: #F1F5F9; display: flex; align-items: center; justify-content: center; color: #94A3B8; font-size: 1.8rem; margin-bottom: 0.25rem;">
              <i class="fa-solid fa-people-roof"></i>
            </div>
            <div style="font-weight: 800; font-size: 1.15rem; color: #1E293B;">Belum Ada Grup Belajar Terdaftar</div>
            <p style="font-size: 0.88rem; color: #64748B; max-width: 480px; line-height: 1.5; margin: 0;">
              Sesuai prinsip integritas relasional database, grup belajar hanya dapat dibuat langsung oleh akun pelajar yang terdaftar resmi sebagai Owner (Kepala Sekolah).
            </p>
          </div>
        </td>
      </tr>
    `;
    return;
  }

  groups.forEach(grp => {
    const isBanned = (grp.status === 'Banned' || isGroupBanned(grp.id) || isGroupBanned(grp.code));
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>
        <div style="font-weight: 700; color: #1E293B; font-size: 0.92rem; display: flex; align-items: center; gap: 0.45rem;">
          <i class="fa-solid fa-people-roof" style="color: ${isBanned ? '#94A3B8' : '#2563EB'};"></i>
          <span style="${isBanned ? 'text-decoration: line-through; color: #64748B;' : ''}">${grp.name}</span>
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
        ${isBanned ? `
          <span class="badge-status" style="color: #991B1B; background: #FEE2E2; font-weight: 700;">
            <i class="fa-solid fa-ban"></i> Banned
          </span>
        ` : `
          <span class="badge-status badge-squad-default" style="color: #10B981; background: #D1FAE5;">
            <i class="fa-solid fa-circle-check"></i> ${grp.status || 'Aktif'}
          </span>
        `}
      </td>
      <td style="font-size: 0.8rem; color: #64748B;">
        ${grp.createdAt || 'Baru'}
      </td>
      <td>
        <div style="display: flex; gap: 0.35rem; flex-wrap: wrap;">
          ${isBanned ? `
            <button type="button" class="btn-action-sm btn-sm-unban" onclick="toggleGroupBanStatus('${grp.id || grp.code}', '${grp.name.replace(/'/g, "\\'")}')" title="Buka blokir kelompok belajar ini">
              <i class="fa-solid fa-unlock"></i> Buka Ban
            </button>
          ` : `
            <button type="button" class="btn-action-sm btn-sm-ban" onclick="toggleGroupBanStatus('${grp.id || grp.code}', '${grp.name.replace(/'/g, "\\'")}')" title="Banned / Bekukan kelompok belajar ini">
              <i class="fa-solid fa-ban"></i> Ban Grup
            </button>
          `}
          <button type="button" class="btn-action-sm btn-sm-reset" style="color: #DC2626; border-color: rgba(220, 38, 38, 0.25);" onclick="deleteStudyGroupByAdmin('${grp.id || grp.code}', '${grp.name.replace(/'/g, "\\'")}')" title="Hapus grup belajar ini secara permanen">
            <i class="fa-solid fa-trash"></i> Hapus
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

async function deleteCustomUser(username, displayName) {
  if (username === 'admin') {
    alert('Akun Administrator adalah pengelola sistem dan tidak dapat dihapus.');
    return;
  }

  if (!confirm(`Hapus akun pelajar "${displayName}" (@${username})? Akun dan seluruh data belajarnya akan dihapus permanen dari lokal dan database cloud.`)) {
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
    localStorage.removeItem(`cpns_tryout_history_${username}`);
    localStorage.removeItem(`cpns_tryout_records_${username}`);
    localStorage.removeItem(`cpns_simulasi_state_${username}`);
    localStorage.removeItem(`cpns_simulasi_answers_${username}`);

    try {
      const creds = JSON.parse(localStorage.getItem('cpns_user_credentials') || '{}');
      delete creds[username.toLowerCase()];
      localStorage.setItem('cpns_user_credentials', JSON.stringify(creds));
    } catch (e) {}

    // CASCADE DELETE: Hapus grup belajar yang dimiliki oleh user ini jika ada
    try {
      let customGroups = JSON.parse(localStorage.getItem('cpns_custom_study_groups') || '[]');
      customGroups = customGroups.filter(g => (g.ownerUsername || g.owner_username || '').toLowerCase() !== username.toLowerCase());
      localStorage.setItem('cpns_custom_study_groups', JSON.stringify(customGroups));

      let storeGroups = JSON.parse(localStorage.getItem('cpns_study_groups_store') || '[]');
      storeGroups = storeGroups.filter(g => (g.ownerUsername || g.owner_username || '').toLowerCase() !== username.toLowerCase());
      localStorage.setItem('cpns_study_groups_store', JSON.stringify(storeGroups));
    } catch (e) {}

    // Hapus dari cloud Supabase jika terhubung (profiles & study_groups cascade)
    if (typeof getSupabase === 'function') {
      const sb = getSupabase();
      if (sb) {
        await sb.from('study_groups').delete().eq('owner_username', username.toLowerCase());
        await sb.from('group_members').delete().eq('username', username.toLowerCase());
        await sb.from('profiles').delete().eq('username', username.toLowerCase());
        await sb.from('tryout_results').delete().eq('username', username.toLowerCase());
      }
    }
  } catch (err) {
    console.warn('Error deleting user:', err);
  }

  alert(`Akun "${displayName}" (@${username}) telah berhasil dihapus.`);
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
  renderAdminMathPreview(tbody);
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
function renderAdminMathPreview(container) {
  if (!container) return;
  if (typeof renderUniversalMath === 'function') {
    renderUniversalMath(container);
    return;
  }
  if (typeof katex === 'undefined') return;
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

// ==========================================================================
// 11. LOG AKTIVITAS GLOBAL, DETEKSI MULTI-DEVICE & LOG PER AKUN
// ==========================================================================

let adminActivityLogsCache = [];
let currentModalLogUsername = null;
let currentModalLogDisplayName = null;

function formatLogTimestamp(isoStr) {
  if (!isoStr) return '-';
  try {
    const d = new Date(isoStr);
    const dd = String(d.getDate()).padStart(2, '0');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const mon = months[d.getMonth()];
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    const ss = String(d.getSeconds()).padStart(2, '0');
    return `${dd} ${mon} ${hh}:${mm}:${ss}`;
  } catch (e) {
    return String(isoStr);
  }
}

function escapeLogHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getDeviceIconHtml(deviceType) {
  const t = String(deviceType || '').toLowerCase();
  if (t === 'mobile') return '<i class="fa-solid fa-mobile-screen-button"></i>';
  if (t === 'tablet') return '<i class="fa-solid fa-tablet-screen-button"></i>';
  return '<i class="fa-solid fa-laptop"></i>';
}

function getCategoryBadgeHtml(category, eventType) {
  const cat = String(category || 'GENERAL').toUpperCase();
  const labels = {
    AUTH: '🔐 Auth',
    TRYOUT: '⏱️ Try Out',
    PROFIL: '👤 Profil',
    LATIHAN: '🎯 Latihan',
    QUIZ: '🎮 Quiz',
    DAILY: '🔥 Harian',
    GRUP: '🏫 Grup',
    ADMIN: '🛡️ Admin',
    GENERAL: '📌 Umum'
  };
  const label = labels[cat] || cat;
  return `
    <span class="log-cat-badge log-cat-${cat}">${label}</span>
    <div style="font-size: 0.68rem; color: #64748B; margin-top: 2px; font-family: 'JetBrains Mono', monospace;">${escapeLogHtml(eventType || '')}</div>
  `;
}

// Bangun peta perangkat unik per username untuk deteksi Multi-Device (>= 2 device_id)
function getUserDeviceSummaryMap(logs) {
  const map = new Map();
  if (!Array.isArray(logs)) return map;

  logs.forEach(log => {
    const u = String(log.username || '').trim().toLowerCase();
    const devId = String(log.device_id || '').trim();
    if (!u || !devId || devId === 'DEV-UNKNOWN') return;

    if (!map.has(u)) map.set(u, new Map());
    const userDevices = map.get(u);

    if (!userDevices.has(devId)) {
      userDevices.set(devId, {
        deviceId: devId,
        deviceLabel: log.device_label || `${log.device_os || 'OS'} • ${log.device_browser || 'Browser'}`,
        deviceType: log.device_type || 'Desktop',
        deviceOs: log.device_os || 'Unknown',
        deviceBrowser: log.device_browser || 'Browser',
        screenRes: log.screen_res || '-',
        count: 1,
        lastSeen: log.created_at,
        firstSeen: log.created_at
      });
    } else {
      const rec = userDevices.get(devId);
      rec.count += 1;
      if (log.created_at && (!rec.lastSeen || new Date(log.created_at) > new Date(rec.lastSeen))) {
        rec.lastSeen = log.created_at;
      }
      if (log.created_at && (!rec.firstSeen || new Date(log.created_at) < new Date(rec.firstSeen))) {
        rec.firstSeen = log.created_at;
      }
    }
  });

  return map;
}

async function refreshActivityLogsFromCloud(showFeedback = false) {
  const btn = document.getElementById('btnRefreshLogs');
  const origHtml = btn ? btn.innerHTML : '';
  if (btn && showFeedback) {
    btn.disabled = true;
    btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> <span>Memuat...</span>`;
  }

  try {
    let cloudLogs = null;
    if (typeof fetchActivityLogsFromSupabase === 'function') {
      cloudLogs = await fetchActivityLogsFromSupabase({ limit: 500 });
    }

    if (Array.isArray(cloudLogs)) {
      adminActivityLogsCache = cloudLogs;
    } else {
      // Fallback ke cache lokal jika offline
      try {
        adminActivityLogsCache = JSON.parse(localStorage.getItem('cpns_activity_logs_cache') || '[]');
      } catch (e) {
        adminActivityLogsCache = [];
      }
    }

    populateLogUserDropdown();
    renderMultiDeviceAlertBanner();
    renderActivityLogsTable();
    renderUsersTable();
  } catch (e) {
    console.warn('Refresh activity logs error:', e);
  } finally {
    if (btn && showFeedback) {
      btn.disabled = false;
      btn.innerHTML = origHtml || `<i class="fa-solid fa-arrows-rotate"></i> <span>Segarkan Log Cloud</span>`;
    }
  }
}

function populateLogUserDropdown() {
  const sel = document.getElementById('filterLogUser');
  if (!sel) return;
  const currentVal = sel.value || 'ALL';

  const userMap = new Map();
  getAllSquadMembers().forEach(m => {
    if (m && m.username) userMap.set(m.username.toLowerCase(), m.displayName || m.username);
  });
  adminActivityLogsCache.forEach(log => {
    if (log && log.username) {
      const u = log.username.toLowerCase();
      if (!userMap.has(u)) userMap.set(u, log.display_name || u);
    }
  });

  const sorted = Array.from(userMap.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  sel.innerHTML = `<option value="ALL">Semua Akun (${sorted.length})</option>` +
    sorted.map(([u, disp]) => `<option value="${escapeLogHtml(u)}">${escapeLogHtml(disp)} (@${escapeLogHtml(u)})</option>`).join('');

  if (Array.from(sel.options).some(o => o.value === currentVal)) {
    sel.value = currentVal;
  }
}

function renderMultiDeviceAlertBanner() {
  const box = document.getElementById('multiDeviceAlertBox');
  const tabBadge = document.getElementById('tabLogsAlertBadge');

  const devMap = getUserDeviceSummaryMap(adminActivityLogsCache);
  const multiUsers = [];

  devMap.forEach((devices, username) => {
    if (username === 'admin') return;
    if (devices.size >= 2) {
      const sampleLog = adminActivityLogsCache.find(l => String(l.username || '').toLowerCase() === username);
      multiUsers.push({
        username,
        displayName: (sampleLog && sampleLog.display_name) || username,
        deviceCount: devices.size
      });
    }
  });

  multiUsers.sort((a, b) => b.deviceCount - a.deviceCount);

  if (tabBadge) {
    if (multiUsers.length > 0) {
      tabBadge.style.display = 'inline-flex';
      tabBadge.innerText = `${multiUsers.length} Multi-Device`;
    } else {
      tabBadge.style.display = 'none';
    }
  }

  if (!box) return;

  if (multiUsers.length === 0) {
    box.className = 'multi-device-banner safe';
    box.innerHTML = `
      <div class="md-banner-header">
        <i class="fa-solid fa-shield-check"></i>
        <span>Monitoring Perangkat: Semua akun terpantau aman (maksimal 1 perangkat per akun dari ${adminActivityLogsCache.length} log terbaru).</span>
      </div>
    `;
  } else {
    box.className = 'multi-device-banner warning';
    box.innerHTML = `
      <div class="md-banner-header">
        <i class="fa-solid fa-triangle-exclamation"></i>
        <span>PERINGATAN MULTI-DEVICE: Terdeteksi ${multiUsers.length} akun aktif di lebih dari 1 perangkat! (Klik nama akun untuk melihat detail perangkat & log-nya)</span>
      </div>
      <div class="md-users-chips">
        ${multiUsers.map(u => `
          <button type="button" class="md-user-chip" onclick="openUserActivityLogModal('${escapeLogHtml(u.username)}', '${escapeLogHtml(u.displayName)}')">
            <i class="fa-solid fa-mobile-screen-button"></i>
            <span>${escapeLogHtml(u.displayName)} (@${escapeLogHtml(u.username)})</span>
            <strong>• ${u.deviceCount} Device</strong>
          </button>
        `).join('')}
      </div>
    `;
  }
}

function resetActivityLogFilters() {
  const fUser = document.getElementById('filterLogUser');
  const fCat = document.getElementById('filterLogCategory');
  const fDev = document.getElementById('filterLogDeviceAlert');
  const fSearch = document.getElementById('filterLogSearch');
  if (fUser) fUser.value = 'ALL';
  if (fCat) fCat.value = 'ALL';
  if (fDev) fDev.value = 'ALL';
  if (fSearch) fSearch.value = '';
  renderActivityLogsTable();
}

function renderActivityLogsTable() {
  const tbody = document.getElementById('activityLogsTableBody');
  if (!tbody) return;

  const summaryEl = document.getElementById('logsFilterSummary');
  const resetBtn = document.getElementById('btnResetLogFilters');

  const fUser = (document.getElementById('filterLogUser')?.value || 'ALL').toLowerCase();
  const fCat = (document.getElementById('filterLogCategory')?.value || 'ALL').toUpperCase();
  const fDev = (document.getElementById('filterLogDeviceAlert')?.value || 'ALL').toUpperCase();
  const q = (document.getElementById('filterLogSearch')?.value || '').trim().toLowerCase();

  const devMap = getUserDeviceSummaryMap(adminActivityLogsCache);

  const filtered = adminActivityLogsCache.filter(log => {
    const u = String(log.username || '').toLowerCase();
    const cat = String(log.category || 'GENERAL').toUpperCase();
    const userDevs = devMap.get(u);
    const isMulti = userDevs && userDevs.size >= 2;

    if (fUser !== 'all' && u !== fUser) return false;
    if (fCat !== 'ALL' && cat !== fCat) return false;
    if (fDev === 'MULTI_ONLY' && !isMulti) return false;

    if (q) {
      const hay = `${u} ${log.display_name || ''} ${log.event_type || ''} ${log.description || ''} ${log.device_label || ''} ${log.device_id || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const hasFilter = (fUser !== 'all' || fCat !== 'ALL' || fDev !== 'ALL' || q !== '');
  if (summaryEl) {
    summaryEl.innerHTML = `Menampilkan <strong>${filtered.length}</strong> dari <strong>${adminActivityLogsCache.length}</strong> catatan aktivitas terbaru.`;
  }
  if (resetBtn) {
    resetBtn.style.display = hasFilter ? 'inline-flex' : 'none';
  }

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align: center; padding: 2.5rem 1rem; color: #64748B;">
          <i class="fa-solid fa-clock-rotate-left" style="font-size: 1.8rem; color: #94A3B8; margin-bottom: 0.5rem; display: block;"></i>
          <div style="font-weight: 700; color: #334155;">Belum ada catatan log aktivitas yang cocok.</div>
          <div style="font-size: 0.8rem; margin-top: 0.25rem;">Log akan otomatis masuk setiap kali pengguna login, memulai Try Out, mengubah profil/password, atau beraktivitas di website.</div>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = filtered.slice(0, 200).map(log => {
    const u = String(log.username || '').toLowerCase();
    const disp = log.display_name || u;
    const userDevs = devMap.get(u);
    const devCount = userDevs ? userDevs.size : 1;
    const isMulti = (u !== 'admin' && devCount >= 2);

    return `
      <tr>
        <td style="white-space: nowrap; font-size: 0.78rem; color: #475569; font-family: 'JetBrains Mono', monospace;">
          ${formatLogTimestamp(log.created_at)}
        </td>
        <td>
          <div style="display: flex; flex-direction: column; gap: 2px;">
            <a href="javascript:void(0)" onclick="openUserActivityLogModal('${escapeLogHtml(u)}', '${escapeLogHtml(disp)}')" style="font-weight: 700; color: #1E293B; text-decoration: none;" title="Klik untuk lihat log khusus @${escapeLogHtml(u)}">
              ${escapeLogHtml(disp)}
            </a>
            <span style="font-size: 0.74rem; color: #64748B;">@${escapeLogHtml(u)} ${isMulti ? `<span style="color:#DC2626; font-weight:700;">• ⚠️ ${devCount} Dev</span>` : ''}</span>
          </div>
        </td>
        <td>${getCategoryBadgeHtml(log.category, log.event_type)}</td>
        <td style="font-size: 0.84rem; color: #1E293B; max-width: 340px;">
          ${escapeLogHtml(log.description)}
          ${log.page_url ? `<div style="font-size: 0.7rem; color: #94A3B8; margin-top: 2px;">Halaman: ${escapeLogHtml(log.page_url)}</div>` : ''}
        </td>
        <td style="font-size: 0.78rem;">
          <div style="font-weight: 700; color: #334155; display: flex; align-items: center; gap: 0.35rem;">
            ${getDeviceIconHtml(log.device_type)}
            <span>${escapeLogHtml(log.device_label || 'Perangkat Tidak Dikenal')}</span>
          </div>
          <div style="font-size: 0.7rem; color: #64748B; margin-top: 2px; font-family: 'JetBrains Mono', monospace;">
            ID: <strong>${escapeLogHtml(log.device_id || '-')}</strong>${log.screen_res ? ` • ${escapeLogHtml(log.screen_res)}` : ''}
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

// --- MODAL LOG PER AKUN ---
async function openUserActivityLogModal(username, displayName) {
  currentModalLogUsername = String(username || '').toLowerCase();
  currentModalLogDisplayName = displayName || currentModalLogUsername;

  const modal = document.getElementById('userLogsModal');
  if (!modal) return;

  const titleEl = document.getElementById('userLogsModalTitle');
  const subEl = document.getElementById('userLogsModalSub');
  const catSel = document.getElementById('modalUserLogCategory');
  const searchInp = document.getElementById('modalUserLogSearch');

  if (titleEl) {
    titleEl.innerHTML = `<i class="fa-solid fa-clock-rotate-left" style="color: #0EA5E9; margin-right: 0.35rem;"></i> Log Aktivitas: ${escapeLogHtml(currentModalLogDisplayName)} (@${escapeLogHtml(currentModalLogUsername)})`;
  }
  if (subEl) subEl.innerText = 'Memuat data perangkat & riwayat aktivitas dari database cloud...';
  if (catSel) catSel.value = 'ALL';
  if (searchInp) searchInp.value = '';

  modal.style.display = 'flex';
  await refreshSingleUserLogs();
}

function closeUserActivityLogModal() {
  const modal = document.getElementById('userLogsModal');
  if (modal) modal.style.display = 'none';
  currentModalLogUsername = null;
}

let currentModalUserLogs = [];

async function refreshSingleUserLogs() {
  if (!currentModalLogUsername) return;
  const tbody = document.getElementById('modalUserLogsTableBody');
  if (tbody) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; padding: 1.5rem; color: #64748B;"><i class="fa-solid fa-spinner fa-spin"></i> Mengambil log akun @${escapeLogHtml(currentModalLogUsername)}...</td></tr>`;
  }

  let rows = null;
  if (typeof fetchActivityLogsFromSupabase === 'function') {
    rows = await fetchActivityLogsFromSupabase({ username: currentModalLogUsername, limit: 250 });
  }
  if (Array.isArray(rows)) {
    currentModalUserLogs = rows;
  } else {
    currentModalUserLogs = adminActivityLogsCache.filter(l => String(l.username || '').toLowerCase() === currentModalLogUsername);
  }

  renderUserActivityLogModalBody();
}

function renderUserActivityLogModalBody() {
  const devSection = document.getElementById('userLogsDevicesSection');
  const subEl = document.getElementById('userLogsModalSub');
  const tbody = document.getElementById('modalUserLogsTableBody');
  if (!tbody) return;

  const devMap = getUserDeviceSummaryMap(currentModalUserLogs);
  const userDevsMap = devMap.get(currentModalLogUsername) || new Map();
  const devicesArr = Array.from(userDevsMap.values()).sort((a, b) => new Date(b.lastSeen) - new Date(a.lastSeen));
  const isMulti = devicesArr.length >= 2;

  if (subEl) {
    subEl.innerHTML = isMulti
      ? `<span style="color:#DC2626; font-weight:700;">⚠️ Terdeteksi ${devicesArr.length} perangkat berbeda</span> • Total ${currentModalUserLogs.length} catatan aktivitas`
      : `<span style="color:#059669; font-weight:700;">✅ ${devicesArr.length || 0} perangkat terdeteksi</span> • Total ${currentModalUserLogs.length} catatan aktivitas`;
  }

  if (devSection) {
    if (devicesArr.length === 0) {
      devSection.innerHTML = `
        <div class="multi-device-banner safe" style="margin-bottom: 0;">
          <div class="md-banner-header"><i class="fa-solid fa-circle-info"></i> Belum ada data perangkat tercatat untuk akun ini.</div>
        </div>
      `;
    } else {
      devSection.innerHTML = `
        <div class="multi-device-banner ${isMulti ? 'warning' : 'safe'}" style="margin-bottom: 0;">
          <div class="md-banner-header">
            <i class="fa-solid ${isMulti ? 'fa-triangle-exclamation' : 'fa-shield-check'}"></i>
            <span>${isMulti ? `PERINGATAN: Akun ini terdeteksi digunakan di ${devicesArr.length} perangkat berbeda!` : 'Status Perangkat Aman: Akun ini hanya terdeteksi di 1 perangkat.'}</span>
          </div>
          <div class="device-cards-grid">
            ${devicesArr.map((d, idx) => `
              <div class="device-info-card ${isMulti ? 'multi' : ''}">
                <div style="font-weight: 800; color: #1E293B; display: flex; align-items: center; gap: 0.4rem;">
                  ${getDeviceIconHtml(d.deviceType)}
                  <span>Perangkat #${idx + 1}: ${escapeLogHtml(d.deviceLabel)}</span>
                </div>
                <div style="color: #475569; margin-top: 0.3rem; font-family: 'JetBrains Mono', monospace; font-size: 0.72rem;">
                  ID: <strong>${escapeLogHtml(d.deviceId)}</strong> • Layar: ${escapeLogHtml(d.screenRes)}
                </div>
                <div style="color: #64748B; margin-top: 0.25rem; font-size: 0.72rem;">
                  Aktivitas: <strong>${d.count}x</strong> • Terakhir: ${formatLogTimestamp(d.lastSeen)}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }
  }

  const catFilter = (document.getElementById('modalUserLogCategory')?.value || 'ALL').toUpperCase();
  const searchQ = (document.getElementById('modalUserLogSearch')?.value || '').trim().toLowerCase();

  const filtered = currentModalUserLogs.filter(log => {
    const cat = String(log.category || 'GENERAL').toUpperCase();
    if (catFilter !== 'ALL' && cat !== catFilter) return false;
    if (searchQ) {
      const hay = `${log.event_type || ''} ${log.description || ''} ${log.device_label || ''} ${log.device_id || ''}`.toLowerCase();
      if (!hay.includes(searchQ)) return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; padding: 1.75rem; color: #64748B;">Tidak ada log aktivitas yang cocok untuk akun ini.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(log => `
    <tr>
      <td style="white-space: nowrap; font-size: 0.76rem; color: #475569; font-family: 'JetBrains Mono', monospace;">
        ${formatLogTimestamp(log.created_at)}
      </td>
      <td>${getCategoryBadgeHtml(log.category, log.event_type)}</td>
      <td style="font-size: 0.82rem; color: #1E293B;">
        ${escapeLogHtml(log.description)}
      </td>
      <td style="font-size: 0.75rem;">
        <div style="font-weight: 700; color: #334155;">${getDeviceIconHtml(log.device_type)} ${escapeLogHtml(log.device_label || '-')}</div>
        <div style="font-size: 0.68rem; color: #64748B; font-family: 'JetBrains Mono', monospace;">${escapeLogHtml(log.device_id || '-')}</div>
      </td>
    </tr>
  `).join('');
}


