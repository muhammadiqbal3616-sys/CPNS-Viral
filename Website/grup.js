/**
 * grup.js - Logika Manajemen Grup Belajar, Absensi Harian, Saku Power-Up,
 * Boss Harian (Titan SKD) dengan 3-Round Battle, Streak Bonus, Weekend Enraged,
 * Overkill Mode, Leaderboard Antar Grup, Papan Pengumuman, Diskusi Komunitas,
 * Prestasi (Achievements), Sematan Gelar Grup (Equipped Titles),
 * Ganti Nama Grup, Tata Kelola Otoritas (Kepsek vs Wakepsek), & Transfer Kepemilikan.
 */

// ==========================================
// 1. KONFIGURASI ROLE SEKOLAH & POWER-UP
// ==========================================
const SCHOOL_ROLES = {
  kepsek: {
    id: "kepsek",
    label: "Kepala Sekolah",
    icon: "👑",
    badgeClass: "badge-kepsek",
    desc: "Pemilik grup (Owner). Memiliki otoritas tertinggi: ganti nama grup, sematkan gelar grup, kelola role wakil & anggota, kick, dan transfer kepemilikan.",
    hasAuthority: true,
    isOwner: true
  },
  wakepsek: {
    id: "wakepsek",
    label: "Wakil Kepala Sekolah",
    icon: "⭐",
    badgeClass: "badge-wakepsek",
    desc: "Pendamping pemilik. Membantu moderasi grup: dapat mengedit pengumuman, membina murid biasa, dan menertibkan anggota tanpa bisa mengusik Kepala Sekolah.",
    hasAuthority: true,
    isOwner: false
  },
  ketua_kelas: {
    id: "ketua_kelas",
    label: "Ketua Kelas",
    icon: "🎖️",
    badgeClass: "badge-ketua",
    desc: "Komandan regu belajar. Memimpin semangat absensi dan menggerakkan raid boss harian.",
    hasAuthority: false,
    isOwner: false
  },
  tentor: {
    id: "tentor",
    label: "Tentor Ahli",
    icon: "🧑‍🏫",
    badgeClass: "badge-tentor",
    desc: "Pakar materi SKD. Bertugas menjawab pertanyaan rumit dan membedah trik soal.",
    hasAuthority: false,
    isOwner: false
  },
  bendahara: {
    id: "bendahara",
    label: "Bendahara Kas",
    icon: "💰",
    badgeClass: "badge-bendahara",
    desc: "Pengawal motivasi. Mengingatkan anggota yang belum absen dan mencatat kontribusi EXP.",
    hasAuthority: false,
    isOwner: false
  },
  sekretaris: {
    id: "sekretaris",
    label: "Sekretaris Rajin",
    icon: "📝",
    badgeClass: "badge-sekretaris",
    desc: "Pencatat notula dan rangkuman pembahasan materi di feed grup.",
    hasAuthority: false,
    isOwner: false
  },
  tukang_foto: {
    id: "tukang_foto",
    label: "Tukang Dokumentasi",
    icon: "📸",
    badgeClass: "badge-tukang-foto",
    desc: "Tukang tangkap layar (screenshot) rekor skor tryout dan momen seru raid boss.",
    hasAuthority: false,
    isOwner: false
  },
  seksi_keamanan: {
    id: "seksi_keamanan",
    label: "Seksi Ketertiban",
    icon: "🛡️",
    badgeClass: "badge-keamanan",
    desc: "Penjaga kedamaian grup. Memastikan diskusi tetap fokus, kondusif, dan bebas spam.",
    hasAuthority: false,
    isOwner: false
  },
  kutu_buku: {
    id: "kutu_buku",
    label: "Kutu Buku Ambis",
    icon: "📖",
    badgeClass: "badge-kutu-buku",
    desc: "Top drill learner. Tak pernah absen melibas ribuan bank soal TIU/TWK/TKP.",
    hasAuthority: false,
    isOwner: false
  },
  maskot: {
    id: "maskot",
    label: "Maskot Penyemangat",
    icon: "🦄",
    badgeClass: "badge-maskot",
    desc: "Pemberi dorongan moral dengan meme, pantun, dan kata-kata motivasi harian.",
    hasAuthority: false,
    isOwner: false
  },
  siswa: {
    id: "siswa",
    label: "Siswa Berjuang",
    icon: "🎓",
    badgeClass: "badge-siswa",
    desc: "Pejuang NIP CPNS yang tekun, pantang menyerah, dan siap lulus tahun ini.",
    hasAuthority: false,
    isOwner: false
  }
};

function getRoleMeta(roleKey) {
  return SCHOOL_ROLES[roleKey] || SCHOOL_ROLES.siswa;
}

// ==========================================
// 2. MASTER ACHIEVEMENTS & TITLE GRUP
// ==========================================
const GROUP_ACHIEVEMENTS = [
  {
    id: "ach_members_5",
    name: "Langkah Pertama",
    desc: "Kumpulkan minimal 5 pejuang aktif di dalam kelompok belajar.",
    icon: "👥",
    target: 5,
    unit: "Anggota",
    rewardTitle: "🛡️ Benteng Pejuang",
    check: (g) => (g.members ? g.members.length : 0)
  },
  {
    id: "ach_streak_7",
    name: "Kobaran Ambis",
    desc: "Pertahankan streak belajar kelompok selama 7 hari berturut-turut.",
    icon: "🔥",
    target: 7,
    unit: "Hari",
    rewardTitle: "🔥 Skuad Pantang Rehat",
    check: (g) => (g.streakDays || 0)
  },
  {
    id: "ach_streak_14",
    name: "Disiplin Baja Subuh",
    desc: "Pertahankan streak belajar kelompok selama 14 hari berturut-turut.",
    icon: "⚡",
    target: 14,
    unit: "Hari",
    rewardTitle: "⚡ Pemburu NIP Kilat",
    check: (g) => (g.streakDays || 0)
  },
  {
    id: "ach_damage_30k",
    name: "Hujan Meteor Titan",
    desc: "Hasilkan akumulasi total 30.000 damage ke Boss Harian.",
    icon: "💥",
    target: 30000,
    unit: "DMG",
    rewardTitle: "💣 Meriam Penghancur Soal",
    check: (g) => (g.members || []).reduce((acc, m) => acc + (m.damageContributed || 0), 0)
  },
  {
    id: "ach_level_5",
    name: "Sekolah Unggulan Elit",
    desc: "Tingkatkan kelompok belajar hingga mencapai Guild Level 5.",
    icon: "🏰",
    target: 5,
    unit: "Level",
    rewardTitle: "👑 Akademi Para Juara",
    check: (g) => (g.level || 1)
  },
  {
    id: "ach_avg_score",
    name: "Pasukan Nilai Tinggi",
    desc: "Capai rata-rata skor tryout CAT anggota minimal 450 poin.",
    icon: "🎯",
    target: 450,
    unit: "Skor",
    rewardTitle: "🌟 Laskar Garuda Emas",
    check: (g) => {
      const m = g.members || [];
      if (m.length === 0) return 0;
      return Math.round(m.reduce((acc, x) => acc + (x.avgScore || 0), 0) / m.length);
    }
  },
  {
    id: "ach_members_30",
    name: "Batalyon Lengkap Penuh",
    desc: "Penuhi kuota kelas hingga batas maksimal 30 pejuang aktif.",
    icon: "🏛️",
    target: 30,
    unit: "Anggota",
    rewardTitle: "🏛️ Batalyon Penuh NIP",
    check: (g) => (g.members ? g.members.length : 0)
  }
];

// Master Definisi Power-Up
const POWER_UPS = {
  crit: {
    id: "crit",
    name: "Serangan Kritikal",
    icon: "💥",
    desc: "Meningkatkan damage jawaban benar sebesar 200% (2x DMG)."
  },
  shield: {
    id: "shield",
    name: "Kesempatan Kedua",
    icon: "🛡️",
    desc: "Jika jawaban pertama salah, kamu diberikan 1x kesempatan memilih kembali!"
  },
  fifty: {
    id: "fifty",
    name: "50:50 Hack",
    icon: "🔍",
    desc: "Mengeliminasi 2 opsi jawaban yang salah secara otomatis."
  },
  tkp_boost: {
    id: "tkp_boost",
    name: "Aura Pelayanan",
    icon: "💖",
    desc: "Menjamin skor maksimal 5 (+150 DMG) khusus saat menghadapi soal TKP!"
  },
  chain: {
    id: "chain",
    name: "Petir Berantai",
    icon: "⚡",
    desc: "Menghasilkan tambahan +50 splash damage saat jawabanmu tepat."
  },
  exp_potion: {
    id: "exp_potion",
    name: "Ramuan EXP",
    icon: "🧪",
    desc: "Menyumbang bonus instan +100 EXP untuk percepatan level grup."
  }
};

// ==========================================
// 3. STATE APLIKASI
// ==========================================
let currentUser = null;
let currentGroup = null;
let currentFeedFilter = "all";
let currentLeaderboardMetric = "exp";
let battleSession = null;

// LocalStorage Keys (Tersinkronisasi penuh dengan sesi login resmi cpns_auth_user)
const KEY_CURRENT_USER = "cpns_auth_user";
const KEY_STUDY_GROUPS = "cpns_study_groups_store";
const KEY_GROUP_POSTS = "cpns_group_posts_store";
const KEY_USER_POWERUPS = "cpns_user_powerups_store";
const KEY_DAILY_ABSEN = "cpns_daily_absen_store";
const KEY_BOSS_BATTLE = "cpns_boss_battle_store";

// ==========================================
// 4. INISIALISASI APLIKASI
// ==========================================
document.addEventListener("DOMContentLoaded", async () => {
  // Pastikan seluruh modal tertutup secara default saat halaman dimuat
  document.querySelectorAll(".modal-overlay").forEach(m => {
    m.classList.remove("active");
    m.style.display = "none";
  });

  initCurrentUser();
  if (!currentUser || !currentUser.username) return;

  initSeedGroups();
  renderApp();
  await syncGroupsWithCloud();
  setupEventListeners();
  checkUrlParamsForSharedPosts();
});

function initCurrentUser() {
  try {
    // Selalu baca sesi login resmi dari cpns_auth_user (sama dengan seluruh halaman lain)
    const raw = localStorage.getItem("cpns_auth_user");
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.username) {
        currentUser = {
          ...parsed,
          username: String(parsed.username).trim().toLowerCase(),
          displayName: parsed.displayName || parsed.name || parsed.username,
          name: parsed.displayName || parsed.name || parsed.username
        };

        // Lengkapi studyGroup & groupRole dari profil lokal jika ada
        try {
          const pRaw = localStorage.getItem(`cpns_profile_${currentUser.username}`);
          if (pRaw) {
            const pObj = JSON.parse(pRaw);
            if (!currentUser.studyGroup && (pObj.studyGroup || pObj.study_group)) {
              currentUser.studyGroup = pObj.studyGroup || pObj.study_group;
              currentUser.studyGroupCode = currentUser.studyGroup;
            }
            if (!currentUser.groupRole && (pObj.groupRole || pObj.group_role)) {
              currentUser.groupRole = pObj.groupRole || pObj.group_role;
            }
          }
        } catch (e) {}

        // Hapus sisa key lama yang salah agar tidak membingungkan
        try { localStorage.removeItem("cpns_current_user"); } catch (e) {}
        return;
      }
    }
  } catch (e) {
    currentUser = null;
  }

  // Jika belum login, arahkan ke halaman login — JANGAN buat akun tamu/dummy pejuang_nip!
  window.location.replace("login.html");
}

function initSeedGroups() {
  // Database dinormalisasi murni: Tidak ada seed grup atau postingan dummy.
  // Seluruh grup belajar hanya dapat terbentuk dari akun pengguna yang terdaftar secara sah.
  let groups = getStoredGroups();
  if (Array.isArray(groups) && groups.length > 0) {
    const DUMMY_IDS = ['grp_garuda', 'grp_bintang', 'grp_integritas', 'group_viral_cpns'];
    const clean = groups.filter(g => !DUMMY_IDS.includes(g.id));
    if (clean.length !== groups.length) {
      saveStoredGroups(clean);
    }
  }

  // Bersihkan postingan dummy
  let posts = getStoredPosts();
  if (Array.isArray(posts) && posts.length > 0) {
    const cleanPosts = posts.filter(p => p.id !== 'post_1' && p.id !== 'post_2');
    if (cleanPosts.length !== posts.length) {
      saveStoredPosts(cleanPosts);
    }
  }
}

// Storage Helpers
function showModal(idOrEl) {
  const el = typeof idOrEl === "string" ? document.getElementById(idOrEl) : idOrEl;
  if (!el) return;
  el.classList.remove("hidden");
  el.classList.add("active");
  el.style.display = "flex";
}

function hideModal(idOrEl) {
  const el = typeof idOrEl === "string" ? document.getElementById(idOrEl) : idOrEl;
  if (!el) return;
  el.classList.add("hidden");
  el.classList.remove("active");
  el.style.display = "none";
}

function isGroupBanned(identifier) {
  if (!identifier) return false;
  const key = String(identifier).toLowerCase();
  try {
    const banned = JSON.parse(localStorage.getItem('cpns_banned_groups') || '[]');
    if (Array.isArray(banned) && banned.some(b => String(b).toLowerCase() === key)) return true;
  } catch (e) {}
  return false;
}

function getStoredGroups() {
  try {
    const rawStore = localStorage.getItem(KEY_STUDY_GROUPS);
    const rawCustom = localStorage.getItem("cpns_custom_study_groups");
    const store = rawStore ? JSON.parse(rawStore) : [];
    const custom = rawCustom ? JSON.parse(rawCustom) : [];

    const merged = [];
    [...store, ...custom].forEach(g => {
      if (!g || !g.id) return;
      if (!merged.some(item => item.id === g.id || (item.code && g.code && item.code === g.code))) {
        merged.push(g);
      }
    });
    return merged;
  } catch (e) {
    return [];
  }
}

function saveStoredGroups(groups) {
  try {
    localStorage.setItem(KEY_STUDY_GROUPS, JSON.stringify(groups));
    localStorage.setItem("cpns_custom_study_groups", JSON.stringify(groups));
  } catch (e) {}
}

async function syncGroupsWithCloud() {
  if (typeof getSupabase !== 'function') return;
  const sb = getSupabase();
  if (!sb) return;

  try {
    // 1. Tarik data relasional dari 3 tabel: study_groups, group_members, dan profiles
    const [groupsRes, membersRes, profilesRes] = await Promise.all([
      sb.from('study_groups').select('*').order('created_at', { ascending: false }),
      sb.from('group_members').select('*'),
      sb.from('profiles').select('username, display_name, study_group, group_role, level, current_exp')
    ]);

    if (groupsRes.error || !Array.isArray(groupsRes.data)) {
      console.warn('Sync study_groups error:', groupsRes.error);
      return;
    }

    const profileMap = new Map();
    if (!profilesRes.error && Array.isArray(profilesRes.data)) {
      profilesRes.data.forEach(p => {
        if (p && p.username) {
          profileMap.set(p.username.toLowerCase(), p);
        }
      });
    }

    const membersByGroup = new Map();
    if (!membersRes.error && Array.isArray(membersRes.data)) {
      membersRes.data.forEach(m => {
        if (!m || !m.group_id || !m.username) return;
        const u = m.username.toLowerCase();
        const prof = profileMap.get(u);
        if (!membersByGroup.has(m.group_id)) membersByGroup.set(m.group_id, []);
        membersByGroup.get(m.group_id).push({
          username: u,
          name: (prof && prof.display_name) || m.display_name || u,
          role: m.role === 'owner' ? 'kepsek' : (m.role || 'siswa'),
          joinedAt: m.joined_at || new Date().toISOString(),
          damageContributed: m.contribution_exp || 0,
          avgScore: 0
        });
      });
    }

    const syncedGroups = groupsRes.data.map(cloudG => {
      const ownerU = String(cloudG.owner_username || '').toLowerCase();
      const ownerProf = profileMap.get(ownerU);
      const ownerDisplayName = (ownerProf && ownerProf.display_name) || cloudG.owner_name || ownerU;

      // Gabungkan anggota dari tabel group_members + profiles yang memiliki study_group sama + owner
      const groupMembersList = [...(membersByGroup.get(cloudG.id) || [])];

      // Tambahkan anggota dari tabel profiles yang terhubung via study_group = cloudG.code
      profileMap.forEach((prof, u) => {
        const sg = String(prof.study_group || '').toUpperCase();
        if (sg && cloudG.code && sg === String(cloudG.code).toUpperCase()) {
          if (!groupMembersList.some(m => m.username.toLowerCase() === u)) {
            groupMembersList.push({
              username: u,
              name: prof.display_name || u,
              role: u === ownerU ? 'kepsek' : (prof.group_role || 'siswa'),
              joinedAt: cloudG.created_at || new Date().toISOString(),
              damageContributed: 0,
              avgScore: 0
            });
          }
        }
      });

      // Pastikan owner selalu ada di daftar members
      if (ownerU && !groupMembersList.some(m => m.username.toLowerCase() === ownerU)) {
        groupMembersList.unshift({
          username: ownerU,
          name: ownerDisplayName,
          role: 'kepsek',
          joinedAt: cloudG.created_at || new Date().toISOString(),
          damageContributed: 0,
          avgScore: 0
        });
      }

      return {
        id: cloudG.id,
        code: cloudG.code,
        name: cloudG.name,
        motto: cloudG.description || 'Bersama tembus NIP!',
        equippedTitle: null,
        ownerUsername: ownerU,
        ownerName: ownerDisplayName,
        level: cloudG.level || 1,
        exp: cloudG.current_exp || 0,
        expTarget: 2000 + ((cloudG.level || 1) - 1) * 1000,
        streakDays: cloudG.streak_days || 1,
        maxMembers: cloudG.max_members || 30,
        announcement: cloudG.announcement || "Selamat datang di markas belajar! Mari saling dukung dan drill soal setiap hari.",
        status: cloudG.is_banned ? 'Banned' : (cloudG.status || 'Aktif'),
        createdAt: cloudG.created_at,
        members: groupMembersList
      };
    });

    // Sinkronkan juga keanggotaan user aktif dari tabel profiles / group_members cloud
    if (currentUser && currentUser.username) {
      const meLower = currentUser.username.toLowerCase();
      const myProfile = profileMap.get(meLower);
      const myGroup = syncedGroups.find(g =>
        (myProfile && myProfile.study_group && g.code && g.code.toUpperCase() === String(myProfile.study_group).toUpperCase()) ||
        (g.members && g.members.some(m => m.username.toLowerCase() === meLower))
      );
      if (myGroup) {
        currentUser.studyGroupId = myGroup.id;
        currentUser.studyGroupCode = myGroup.code;
        currentUser.studyGroup = myGroup.code;
        const myMemberRec = myGroup.members.find(m => m.username.toLowerCase() === meLower);
        currentUser.groupRole = myMemberRec ? myMemberRec.role : (myGroup.ownerUsername === meLower ? 'kepsek' : 'siswa');
        localStorage.setItem(KEY_CURRENT_USER, JSON.stringify(currentUser));
      }
    }

    saveStoredGroups(syncedGroups);
    renderApp();

    // Sinkronkan juga Shared HP Bos Grup hari ini dari tabel group_boss_attacks (identik untuk semua anggota 1 grup!)
    if (currentGroup && currentGroup.id) {
      await syncSharedBossStateFromCloud(currentGroup);
    }
  } catch (err) {
    console.warn('Sync groups with cloud notice:', err);
  }
}

function getStoredPosts() {
  try {
    return JSON.parse(localStorage.getItem(KEY_GROUP_POSTS)) || [];
  } catch (e) {
    return [];
  }
}

function saveStoredPosts(posts) {
  localStorage.setItem(KEY_GROUP_POSTS, JSON.stringify(posts));
}

function getUserPowerups(username) {
  try {
    const store = JSON.parse(localStorage.getItem(KEY_USER_POWERUPS)) || {};
    return store[username] || [];
  } catch (e) {
    return [];
  }
}

function saveUserPowerups(username, powerups) {
  try {
    const store = JSON.parse(localStorage.getItem(KEY_USER_POWERUPS)) || {};
    store[username] = powerups;
    localStorage.setItem(KEY_USER_POWERUPS, JSON.stringify(store));
    if (typeof syncUserPowerupsAndAbsenToSupabase === 'function') {
      syncUserPowerupsAndAbsenToSupabase(username, powerups, undefined);
    }
  } catch (e) {
    console.error("Gagal simpan powerups:", e);
  }
}

function getTodayDateString() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function isWeekendToday() {
  const day = new Date().getDay(); // 0 = Minggu, 5 = Jumat, 6 = Sabtu
  return day === 0 || day === 5 || day === 6;
}

// ==========================================
// 5. RENDER UTAMA
// ==========================================
function renderApp() {
  const groups = getStoredGroups();
  let userGroup = null;

  if (currentUser && currentUser.username) {
    const uName = currentUser.username.toLowerCase();
    const gVal = String(currentUser.studyGroup || currentUser.study_group || '').trim().toLowerCase();
    const gId = String(currentUser.studyGroupId || '').trim().toLowerCase();
    const gCode = String(currentUser.studyGroupCode || '').trim().toLowerCase();

    // 1. Cek berdasarkan anggota nyata di grup atau pemilik grup
    userGroup = groups.find(g => {
      const hasMember = Array.isArray(g.members) && g.members.some(m => m.username && m.username.toLowerCase() === uName);
      const isOwner = g.ownerUsername && g.ownerUsername.toLowerCase() === uName;
      if (hasMember || isOwner) {
        if (gId && g.id && g.id.toLowerCase() === gId) return true;
        if (gCode && g.code && g.code.toLowerCase() === gCode) return true;
        if (gVal && ((g.id && g.id.toLowerCase() === gVal) || (g.code && g.code.toLowerCase() === gVal))) return true;
        return true;
      }
      return false;
    });

    // 2. Fallback cek kode / id / nama jika belum terindeks di array members
    if (!userGroup && gVal) {
      userGroup = groups.find(g => 
        (g.id && g.id.toLowerCase() === gVal) ||
        (g.code && g.code.toLowerCase() === gVal) ||
        (g.name && g.name.toLowerCase() === gVal)
      );
    }
  }

  // Handle kedua varian selector (viewNoGroup & noGroupSection) agar kompatibel dengan template
  const viewNoGroup = document.getElementById("viewNoGroup") || document.getElementById("noGroupSection");
  const viewGroupHub = document.getElementById("viewGroupHub") || document.getElementById("groupHubSection");

  // Jika akun ini BELUM memiliki grup belajar (baik akun baru maupun akun lama)
  if (!userGroup) {
    currentGroup = null;
    if (viewNoGroup) {
      viewNoGroup.style.display = "block";
      viewNoGroup.classList.remove("hidden");
    }
    if (viewGroupHub) {
      viewGroupHub.style.display = "none";
      viewGroupHub.classList.add("hidden");
    }
    renderExploreGroups();
  } else {
    currentGroup = userGroup;
    if (viewNoGroup) {
      viewNoGroup.style.display = "none";
      viewNoGroup.classList.add("hidden");
    }
    if (viewGroupHub) {
      viewGroupHub.style.display = "block";
      viewGroupHub.classList.remove("hidden");
    }
    renderGroupHub(userGroup);
  }
}

// ==========================================
// 6. RENDER ONBOARDING (GRUP BELAJAR PRIVAT — HANYA VIA KODE UNDANGAN)
// ==========================================
function renderExploreGroups() {
  // Grup belajar bersifat privat; daftar rekomendasi publik ditiadakan agar kode akses tidak bocor.
  const listEl = document.getElementById("publicGroupsList") || document.getElementById("exploreGroupsList");
  if (listEl) listEl.innerHTML = "";
}

// ==========================================
// 7. RENDER GROUP HUB (MARKAS KELAS)
// ==========================================
function renderGroupHub(g) {
  // 0. Banned Alert Banner
  const isBanned = (g.status === 'Banned' || isGroupBanned(g.id) || isGroupBanned(g.code) || isGroupBanned(g.name));
  const bannedBanner = document.getElementById("groupBannedAlertBanner");
  if (bannedBanner) {
    bannedBanner.style.display = isBanned ? "block" : "none";
  }

  // 1. Banner Info
  const titleEl = document.getElementById("groupTitleDisplay") || document.getElementById("groupNameHeader");
  const descEl = document.getElementById("groupDescDisplay") || document.getElementById("groupMottoHeader");
  const codeEl = document.getElementById("groupCodeDisplay");
  const lvlBadge = document.getElementById("badgeGroupLevel") || document.getElementById("groupLevelBadge");
  const streakBadge = document.getElementById("badgeGroupStreak") || document.getElementById("groupStreakBadge");
  const slotsBadge = document.getElementById("badgeGroupSlots") || document.getElementById("groupMemberCount");

  if (titleEl) titleEl.textContent = g.name;
  if (descEl) descEl.textContent = g.motto || "Semangat belajar dan sukses NIP bersama!";
  if (codeEl) codeEl.textContent = g.code;
  if (lvlBadge) lvlBadge.innerHTML = `<i class="fa-solid fa-shield-halved"></i> Level ${g.level || 1}`;
  if (streakBadge) streakBadge.innerHTML = `<i class="fa-solid fa-fire"></i> ${g.streakDays || 0} Hari Streak`;
  if (slotsBadge) slotsBadge.innerHTML = `<i class="fa-solid fa-users"></i> ${g.members ? g.members.length : 0}/${g.maxMembers || 30} Anggota`;

  // Update badge jumlah anggota di Tab Anggota Kelas & Avatar Box Diskusi
  const tabMemberCountBadge = document.getElementById("tabMemberCountBadge");
  if (tabMemberCountBadge) {
    tabMemberCountBadge.textContent = `${g.members ? g.members.length : 0}/${g.maxMembers || 30}`;
  }
  const postBoxAvatar = document.getElementById("postBoxAvatar");
  if (postBoxAvatar && currentUser) {
    postBoxAvatar.textContent = getInitials(currentUser.displayName || currentUser.name || currentUser.username);
  }

  // 2. Equipped Title Grup
  const titleBadge = document.getElementById("groupEquippedTitleBadge");
  const titleText = document.getElementById("groupEquippedTitleText");
  if (titleBadge && titleText) {
    if (g.equippedTitle) {
      titleBadge.style.display = "inline-flex";
      titleText.textContent = g.equippedTitle;
    } else {
      titleBadge.style.display = "none";
    }
  }

  // 3. User Role & Otoritas
  const userMember = g.members ? g.members.find(m => m.username.toLowerCase() === currentUser.username.toLowerCase()) : null;
  const userRoleKey = userMember ? userMember.role : "siswa";
  const userRoleMeta = getRoleMeta(userRoleKey);
  const isKepsek = userRoleMeta.isOwner || (g.ownerUsername && g.ownerUsername.toLowerCase() === currentUser.username.toLowerCase());
  const isWakepsek = userRoleKey === "wakepsek";
  const hasAuthority = isKepsek || isWakepsek;

  const roleEl = document.getElementById("userRoleBadgeInGroup") || document.getElementById("currentUserGroupRole");
  if (roleEl) {
    roleEl.innerHTML = `<span class="user-role-chip ${userRoleMeta.badgeClass}">${userRoleMeta.icon} ${userRoleMeta.label}</span>`;
  }

  // Tombol Edit Pengumuman (Kepsek & Wakepsek)
  const editNoticeBtn = document.getElementById("btnEditNotice") || document.getElementById("btnEditAnnouncement");
  if (editNoticeBtn) {
    editNoticeBtn.style.display = hasAuthority ? "inline-flex" : "none";
  }

  // Render Papan Pengumuman
  const noticeBody = document.getElementById("noticeBodyText") || document.getElementById("announcementContent");
  if (noticeBody) {
    noticeBody.innerHTML = g.announcement 
      ? `<p>${escapeHtml(g.announcement).replace(/\n/g, "<br>")}</p>` 
      : `<p>Belum ada pengumuman resmi dari Kepala Sekolah / Wakil Kepala Sekolah.</p>`;
  }

  // EXP Bar
  const expVal = document.getElementById("groupExpValue");
  const expFill = document.getElementById("groupExpFill");
  if (expVal && expFill) {
    const curExp = g.exp || 0;
    const tgtExp = g.expTarget || 5000;
    const pct = Math.min(100, Math.round((curExp / tgtExp) * 100));
    expVal.textContent = `${curExp.toLocaleString()} / ${tgtExp.toLocaleString()} EXP`;
    expFill.style.width = `${pct}%`;
  }

  // Render Sub-Modul
  renderDailyCheckinUI(g);
  renderDailyBossUI(g);
  renderBossLogsAndGroupStats(g);
  renderGroupMembers(g);
  renderGroupFeed(g);
  renderLeaderboard();
}

function renderBossLogsAndGroupStats(g) {
  if (!g) return;
  const members = Array.isArray(g.members) ? g.members : [];
  const boss = g.dailyBoss || {};
  const bossState = typeof getTodayBossState === "function" ? getTodayBossState(g.id) : { currentDamage: 0, contributions: {} };
  const contribEntries = Object.entries(bossState.contributions || {});

  // Helper lookup nama tampilan anggota
  const getMemberName = (uname) => {
    const found = members.find(m => (m.username || "").toLowerCase() === String(uname || "").toLowerCase());
    return (found && (found.displayName || found.name || found.username)) || uname || "Pejuang";
  };

  // 1. Update Log Serangan Anggota Terkini (#bossLogStream)
  const logStream = document.getElementById("bossLogStream");
  if (logStream) {
    let logs = [];
    if (contribEntries.length > 0) {
      logs = contribEntries
        .filter(([, c]) => (Number(c && c.damageDone) || 0) > 0 || (Number(c && c.questionsAnswered) || 0) > 0)
        .sort((a, b) => new Date((b[1] && b[1].completedAt) || 0) - new Date((a[1] && a[1].completedAt) || 0))
        .map(([uname, c]) => ({
          user: getMemberName(uname),
          damage: Number(c.damageDone) || 0,
          source: `Boss Harian (${Number(c.questionsAnswered) || 0} soal)`,
          time: c.completedAt ? formatDate(c.completedAt) : "Hari ini"
        }));
    } else if (Array.isArray(boss.logs) && boss.logs.length > 0) {
      logs = boss.logs;
    } else if (Array.isArray(boss.attackLogs) && boss.attackLogs.length > 0) {
      logs = boss.attackLogs;
    } else {
      logs = members
        .filter(m => (Number(m.damageContributed) || Number(m.totalDamage) || Number(m.bossDamage) || 0) > 0)
        .sort((a, b) => (Number(b.damageContributed || b.totalDamage || b.bossDamage) || 0) - (Number(a.damageContributed || a.totalDamage || a.bossDamage) || 0))
        .map(m => ({
          user: m.displayName || m.name || m.username || "Pejuang",
          damage: Number(m.damageContributed || m.totalDamage || m.bossDamage) || 0,
          source: "Boss Harian",
          time: "Hari ini"
        }));
    }

    if (logs.length === 0) {
      logStream.innerHTML = `<div class="log-item" style="color:var(--text-muted);">Belum ada serangan Boss hari ini. Klik <strong>Tantang Boss Harian</strong> untuk memulai!</div>`;
    } else {
      logStream.innerHTML = logs.slice(0, 8).map(l => `
        <div class="log-item">
          <span class="log-user">${escapeHtml(l.user || l.displayName || "Pejuang")}</span> memberikan <strong class="dmg-text">${Number(l.damage || 0).toLocaleString("id-ID")} DMG</strong> (${escapeHtml(l.source || "Boss Harian")})
          <span class="log-time">${escapeHtml(l.time || "Baru saja")}</span>
        </div>
      `).join("");
    }
  }

  // 2. Update Tab Statistik & Leaderboard Kelas (#statTotalBossDmg, #statTotalQuestionsSquad, #statAvgTryoutScore)
  const sumMemberDmg = members.reduce((acc, m) => acc + (Number(m.damageContributed || m.totalDamage || m.bossDamage) || 0), 0);
  const bossStateDmg = Number(bossState.currentDamage) || 0;
  const bossDealtToday = Math.max(0, (Number(boss.maxHp) || 0) - (Number(boss.currentHp) || 0));
  const totalDmg = Math.max(sumMemberDmg, bossStateDmg, bossDealtToday, Number(g.totalDamage) || 0);

  const bossStateQ = contribEntries.reduce((acc, [, c]) => acc + (Number(c && c.questionsAnswered) || 0), 0);
  const sumMemberQ = members.reduce((acc, m) => acc + (Number(m.questionsSolved || m.bossQuestions) || 0), 0);
  const totalQ = Math.max(bossStateQ, sumMemberQ, Number(boss.quotaUsed || boss.questionsAnsweredToday) || 0, Number(g.totalQuestions) || 0);

  const elDmg = document.getElementById("statTotalBossDmg");
  const elQ = document.getElementById("statTotalQuestionsSquad");
  const elAvg = document.getElementById("statAvgTryoutScore");
  if (elDmg) elDmg.textContent = `${totalDmg.toLocaleString("id-ID")} DMG`;
  if (elQ) elQ.textContent = `${totalQ.toLocaleString("id-ID")} Butir`;
  if (elAvg) {
    const avgVal = Number(g.avgTryoutScore) || 0;
    elAvg.textContent = avgVal > 0 ? avgVal.toFixed(1) : "-";
  }
}

// ==========================================
// 8. ABSENSI HARIAN & SAKU POWER-UP
// ==========================================
function renderDailyCheckinUI(g) {
  const today = getTodayDateString();
  const absenStore = JSON.parse(localStorage.getItem(KEY_DAILY_ABSEN)) || {};
  const userAbsenKey = `${currentUser.username}_${today}`;
  const hasCheckedIn = Boolean(absenStore[userAbsenKey]);

  const btnAbsen = document.getElementById("btnDoCheckin") || document.getElementById("btnDailyCheckin");
  const streakText = document.getElementById("userStreakDaysText") || document.getElementById("checkinStreakText");

  if (streakText) {
    streakText.textContent = `${g.streakDays || 0} Hari`;
  }

  if (btnAbsen) {
    if (hasCheckedIn) {
      btnAbsen.disabled = true;
      btnAbsen.innerHTML = `<i class="fa-solid fa-check"></i> Absen Hari Ini Selesai (+2 Power-Up)`;
      btnAbsen.classList.add("disabled");
    } else {
      btnAbsen.disabled = false;
      btnAbsen.innerHTML = `<i class="fa-solid fa-hand-fist"></i> Hadir & Ambil 2 Power-Up`;
      btnAbsen.classList.remove("disabled");
    }
  }

  renderPowerupsInventory();
}

function handleDailyCheckin() {
  const today = getTodayDateString();
  const absenStore = JSON.parse(localStorage.getItem(KEY_DAILY_ABSEN)) || {};
  const userAbsenKey = `${currentUser.username}_${today}`;

  if (absenStore[userAbsenKey]) {
    alert("Kamu sudah melakukan absen untuk hari ini!");
    return;
  }

  // 1. Simpan tanda absen
  absenStore[userAbsenKey] = {
    username: currentUser.username,
    date: today,
    timestamp: new Date().toISOString()
  };
  localStorage.setItem(KEY_DAILY_ABSEN, JSON.stringify(absenStore));

  // 2. Acak 2 kartu Power-Up
  const powerupKeys = Object.keys(POWER_UPS);
  const picked1 = powerupKeys[Math.floor(Math.random() * powerupKeys.length)];
  let picked2 = powerupKeys[Math.floor(Math.random() * powerupKeys.length)];
  if (picked1 === picked2) {
    const remaining = powerupKeys.filter(k => k !== picked1);
    picked2 = remaining[Math.floor(Math.random() * remaining.length)] || picked1;
  }

  const currentPowerups = getUserPowerups(currentUser.username);
  currentPowerups.push(picked1, picked2);
  saveUserPowerups(currentUser.username, currentPowerups);
  if (typeof syncUserPowerupsAndAbsenToSupabase === 'function') {
    syncUserPowerupsAndAbsenToSupabase(currentUser.username, currentPowerups, today);
  }

  // 3. Tambah EXP grup
  const groups = getStoredGroups();
  const gIdx = groups.findIndex(g => g.id === currentGroup.id);
  if (gIdx !== -1) {
    groups[gIdx].exp = (groups[gIdx].exp || 0) + 50;
    checkGroupLevelUp(groups[gIdx]);
    saveStoredGroups(groups);
    currentGroup = groups[gIdx];
    renderBossLogsAndGroupStats(currentGroup);
  }

  // Tampilkan Modal Visual Reward Seru (Bukan alert bawaan browser!)
  showPowerUpRewardModal(picked1, picked2);

  renderApp();
}

function showPowerUpRewardModal(p1Key, p2Key) {
  const modal = document.getElementById("modalClaimPowerupReward");
  const grid = document.getElementById("claimedPowerupCardsGrid");
  if (!modal || !grid) return;

  const p1 = POWER_UPS[p1Key] || { name: p1Key, icon: '⚡', type: 'Buff', desc: 'Kartu Kekuatan Squad' };
  const p2 = POWER_UPS[p2Key] || { name: p2Key, icon: '🛡️', type: 'Buff', desc: 'Kartu Pertahanan Squad' };

  const renderCard = (p) => `
    <div style="background: #FFF7ED; border: 1.8px solid #FDBA74; border-radius: 18px; padding: 1.15rem 1rem; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 0.5rem; box-shadow: 0 4px 14px rgba(234, 88, 12, 0.08); transition: transform 0.2s;">
      <div style="width: 52px; height: 52px; border-radius: 16px; background: white; border: 1.5px solid #FED7AA; display: flex; align-items: center; justify-content: center; font-size: 1.8rem; box-shadow: 0 4px 10px rgba(0,0,0,0.05);">
        ${p.icon}
      </div>
      <div>
        <div style="font-size: 0.95rem; font-weight: 800; color: #9A3412; margin-bottom: 0.2rem;">${escapeHtml(p.name)}</div>
        <span style="font-size: 0.68rem; font-weight: 800; text-transform: uppercase; background: #FFEDD5; color: #C2410C; padding: 0.15rem 0.55rem; border-radius: 9999px;">${escapeHtml(p.type)}</span>
      </div>
      <p style="font-size: 0.78rem; color: #7C2D12; line-height: 1.4; margin: 0;">${escapeHtml(p.desc)}</p>
    </div>
  `;

  grid.innerHTML = renderCard(p1) + renderCard(p2);
  modal.style.display = "flex";
  modal.classList.add("active");
}
window.showPowerUpRewardModal = showPowerUpRewardModal;

function closePowerupRewardModal() {
  const modal = document.getElementById("modalClaimPowerupReward");
  if (modal) {
    modal.style.display = "none";
    modal.classList.remove("active");
  }
}
window.closePowerupRewardModal = closePowerupRewardModal;

function renderPowerupsInventory() {
  const container = document.getElementById("powerupInventoryList") || document.getElementById("userPowerupInventory");
  if (!container) return;

  const myPowerups = getUserPowerups(currentUser.username);
  if (!myPowerups || myPowerups.length === 0) {
    container.innerHTML = `<span class="empty-powerup-text" style="font-size: 0.8rem; color: var(--text-muted);">Saku kosong. Lakukan absensi harian untuk mendapatkan 2 kartu power-up!</span>`;
    return;
  }

  const counts = {};
  myPowerups.forEach(p => {
    counts[p] = (counts[p] || 0) + 1;
  });

  container.innerHTML = Object.keys(counts).map(k => {
    const pMeta = POWER_UPS[k] || { icon: "✨", name: k, desc: "" };
    return `
      <div class="powerup-inventory-badge" title="${escapeHtml(pMeta.desc)}">
        <span class="powerup-icon">${pMeta.icon}</span>
        <span class="powerup-label">${escapeHtml(pMeta.name)}</span>
        <span class="powerup-count">x${counts[k]}</span>
      </div>
    `;
  }).join("");
}

// ==========================================
// 9. BOSS HARIAN (TITAN SKD) & RAID ENGINE
// ==========================================
function formatNumber(n) {
  const num = Number(n);
  if (isNaN(num)) return "0";
  return num.toLocaleString("id-ID");
}

function getBossDailyConfig(group) {
  // HP Bos = 30% dari total potensi serangan anggota grup (3 soal x 100 DMG x jumlah anggota x 30%)
  const memberCount = Math.max(group && Array.isArray(group.members) ? group.members.length : 1, 1);
  const totalQuestions = 3 * memberCount;
  const isWeekend = isWeekendToday();
  const hpRatio = 0.30; // 30% anggota grup
  const maxHP = Math.max(100, Math.round(totalQuestions * 100 * hpRatio));

  return {
    name: isWeekend ? "Titan Enraged SKD (Weekend Boss)" : "Titan Silogisme & Logika Analitis",
    icon: isWeekend ? "🔥" : "👹",
    memberCount,
    totalQuestions,
    isWeekend,
    hpRatio,
    maxHP
  };
}

// Tarik & agregasi seluruh serangan anggota grup hari ini dari Supabase (Shared Boss HP 100% identik antar akun!)
async function syncSharedBossStateFromCloud(group) {
  if (!group || !group.id) return null;
  if (typeof fetchTodayGroupBossAttacksFromSupabase !== 'function') return null;

  const today = getTodayDateString();
  const attacks = await fetchTodayGroupBossAttacksFromSupabase(group.id, today);
  if (!Array.isArray(attacks)) return null;

  const bossConfig = getBossDailyConfig(group);
  let totalDamage = 0;
  const contributions = {};
  let defeatedAt = null;

  attacks.forEach(row => {
    const dmg = Math.max(0, Number(row.damage) || 0);
    const qCount = Math.max(1, Number(row.total_questions) || 3);
    const u = String(row.username || '').toLowerCase();
    totalDamage += dmg;

    if (!defeatedAt && totalDamage >= bossConfig.maxHP) {
      defeatedAt = row.created_at || new Date().toISOString();
    }

    if (u) {
      if (!contributions[u]) {
        contributions[u] = {
          questionsAnswered: 0,
          damageDone: 0,
          completedAt: null
        };
      }
      contributions[u].questionsAnswered += qCount;
      contributions[u].damageDone += dmg;
      contributions[u].completedAt = row.created_at || contributions[u].completedAt;
    }
  });

  const sharedState = {
    date: today,
    groupId: group.id,
    currentDamage: totalDamage,
    overkillDamage: Math.max(0, totalDamage - bossConfig.maxHP),
    defeated: totalDamage >= bossConfig.maxHP,
    defeatedAt: defeatedAt,
    contributions: contributions
  };

  try {
    const store = JSON.parse(localStorage.getItem(KEY_BOSS_BATTLE)) || {};
    store[`${group.id}_${today}`] = sharedState;
    localStorage.setItem(KEY_BOSS_BATTLE, JSON.stringify(store));
  } catch (e) {}

  renderDailyBossUI(group);
  if (typeof renderBossLogsAndGroupStats === 'function') {
    renderBossLogsAndGroupStats(group);
  }
  return sharedState;
}

// Auto-refresh Shared HP Bos setiap 25 detik agar serangan teman langsung terlihat bersama
let _sharedBossPollTimer = null;
function startSharedBossLivePolling() {
  if (_sharedBossPollTimer) return;
  _sharedBossPollTimer = setInterval(() => {
    if (currentGroup && currentGroup.id && !document.hidden) {
      syncSharedBossStateFromCloud(currentGroup);
    }
  }, 25000);
}
startSharedBossLivePolling();

function getTodayBossState(groupId) {
  const today = getTodayDateString();
  const store = JSON.parse(localStorage.getItem(KEY_BOSS_BATTLE)) || {};
  const bossKey = `${groupId}_${today}`;

  if (!store[bossKey]) {
    store[bossKey] = {
      date: today,
      groupId: groupId,
      currentDamage: 0,
      overkillDamage: 0,
      defeated: false,
      defeatedAt: null,
      contributions: {}
    };
    localStorage.setItem(KEY_BOSS_BATTLE, JSON.stringify(store));
  }

  return store[bossKey];
}

function saveTodayBossState(groupId, bossState) {
  const today = getTodayDateString();
  const store = JSON.parse(localStorage.getItem(KEY_BOSS_BATTLE)) || {};
  const bossKey = `${groupId}_${today}`;
  store[bossKey] = bossState;
  localStorage.setItem(KEY_BOSS_BATTLE, JSON.stringify(store));
  if (typeof syncGroupBossStateToSupabase === 'function') {
    syncGroupBossStateToSupabase(groupId, { date: today, state: bossState });
  }
}

function renderDailyBossUI(g) {
  const bossConfig = getBossDailyConfig(g);
  const bossState = getTodayBossState(g.id);

  // Badge Weekend Enraged
  const weekendBadge = document.getElementById("weekendEnragedBadge") || document.getElementById("bossWeekendEnragedBadge");
  if (weekendBadge) {
    weekendBadge.style.display = bossConfig.isWeekend ? "inline-flex" : "none";
  }

  // Sisa HP
  const totalDamage = bossState.currentDamage || 0;
  const isDefeated = totalDamage >= bossConfig.maxHP;
  const remainingHP = Math.max(0, bossConfig.maxHP - totalDamage);
  const overkillAmount = isDefeated ? (totalDamage - bossConfig.maxHP) : 0;
  const hpPercent = Math.min(100, Math.round((remainingHP / bossConfig.maxHP) * 100));

  const hpFill = document.getElementById("bossHpFill") || document.getElementById("bossHpProgressFill");
  if (hpFill) {
    hpFill.style.width = `${hpPercent}%`;
  }

  const hpNumber = document.getElementById("bossHpNumber") || document.getElementById("bossHpTextDisplay");
  if (hpNumber) {
    if (isDefeated) {
      hpNumber.innerHTML = `<span style="color: #36B37E; font-weight: 800;">TERKALAHKAN! (+${overkillAmount.toLocaleString()} Overkill DMG)</span>`;
    } else {
      hpNumber.textContent = `${remainingHP.toLocaleString()} / ${bossConfig.maxHP.toLocaleString()} HP (${hpPercent}%)`;
    }
  }

  // Overkill Banner
  const defAlert = document.getElementById("bossDefeatedAlert") || document.getElementById("bossOverkillAlert");
  if (defAlert) {
    defAlert.style.display = isDefeated ? "flex" : "none";
  }

  // Quota Info
  const allContribs = Object.values(bossState.contributions || {});
  const totalQuestionsAnsweredClass = allContribs.reduce((sum, c) => sum + (c.questionsAnswered || 0), 0);
  const classQuotaDisplay = document.getElementById("bossQuotaTotalDisplay");
  if (classQuotaDisplay) {
    classQuotaDisplay.textContent = `${totalQuestionsAnsweredClass}/${bossConfig.totalQuestions} Soal Terjawab`;
  }

  const userContrib = bossState.contributions[currentUser.username];
  const userAttemptsLeft = userContrib ? Math.max(0, 3 - userContrib.questionsAnswered) : 3;

  const quotaDisplay = document.getElementById("userDailyQuotaDisplay") || document.getElementById("bossUserDailyQuotaText");
  if (quotaDisplay) {
    quotaDisplay.textContent = `${userAttemptsLeft}/3 Kesempatan`;
  }

  // Live countdown menuju reset 00:00 waktu lokal
  const timerEl = document.getElementById("bossTimerDisplay");
  if (timerEl) {
    const updateBossResetCountdown = () => {
      const now = new Date();
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
      const diffMs = Math.max(0, midnight - now);
      const hrs = Math.floor(diffMs / 3600000);
      const mins = Math.floor((diffMs % 3600000) / 60000);
      const secs = Math.floor((diffMs % 60000) / 1000);
      timerEl.textContent = `Reset dalam ${hrs}j ${mins}m ${secs}d`;
    };
    updateBossResetCountdown();
    if (!window._bossResetTimerInterval) {
      window._bossResetTimerInterval = setInterval(updateBossResetCountdown, 1000);
    }
  }

  const btnBattle = document.getElementById("btnOpenDailyBossBattle") || document.getElementById("btnStartDailyBossBattle") || document.getElementById("btnStartBattleAction");
  if (btnBattle) {
    if (userAttemptsLeft === 0) {
      btnBattle.disabled = true;
      btnBattle.innerHTML = `<i class="fa-solid fa-circle-check"></i> Jatah Kontribusi Hari Ini Sudah Digunakan (+${userContrib.damageDone} DMG)`;
      btnBattle.classList.add("disabled");
      btnBattle.style.background = "linear-gradient(135deg, #10B981 0%, #059669 100%)";
      btnBattle.style.color = "#FFFFFF";
      btnBattle.style.borderColor = "#10B981";
      btnBattle.style.boxShadow = "0 8px 20px rgba(16, 185, 129, 0.35)";
      btnBattle.style.opacity = "1";
    } else {
      btnBattle.disabled = false;
      btnBattle.classList.remove("disabled");
      btnBattle.style.background = "";
      btnBattle.style.color = "";
      btnBattle.style.borderColor = "";
      btnBattle.style.boxShadow = "";
      btnBattle.style.opacity = "";
      btnBattle.innerHTML = isDefeated
        ? `<i class="fa-solid fa-bolt"></i> Serang Overkill (${userAttemptsLeft} Soal Tersisa)`
        : `<i class="fa-solid fa-burst"></i> Tantang Boss Harian (${userAttemptsLeft} Soal)`;
    }
  }
}

// ==========================================
// 10. ARENA PERTEMPURAN 3 RONDE & POWER-UP
// ==========================================
function getQuestionCorrectLetter(q) {
  if (!q) return 'A';
  const letters = ['A', 'B', 'C', 'D', 'E'];
  if (typeof q.kunci === 'number') {
    return letters[q.kunci - 1] || 'A';
  }
  if (typeof q.kunci === 'string') {
    const s = q.kunci.trim().toUpperCase();
    if (letters.includes(s)) return s;
    const n = parseInt(s, 10);
    if (!isNaN(n) && n >= 1 && n <= 5) return letters[n - 1];
  }
  return 'A';
}

function getQuestionNormalizedOptions(q) {
  if (!q) return [];
  const letters = ['A', 'B', 'C', 'D', 'E'];
  if (Array.isArray(q.pilihan)) {
    return q.pilihan.map((item, idx) => ({
      key: letters[idx] || String.fromCharCode(65 + idx),
      html: item
    }));
  } else if (q.pilihan && typeof q.pilihan === 'object') {
    return Object.entries(q.pilihan).map(([k, v], idx) => {
      const upper = k.trim().toUpperCase();
      const validKey = letters.includes(upper) ? upper : (letters[idx] || upper);
      return {
        key: validKey,
        html: v
      };
    });
  }
  return [];
}

function openDailyBossBattle() {
  const g = currentGroup;
  if (!g) return;

  const bossState = getTodayBossState(g.id);
  const userContrib = bossState.contributions[currentUser.username];
  const userAttemptsLeft = userContrib ? Math.max(0, 3 - userContrib.questionsAnswered) : 3;

  if (userAttemptsLeft === 0) {
    if (typeof showInAppAlert === "function") {
      showInAppAlert({
        title: "Kuota Harian Selesai",
        message: "Kamu sudah menyelesaikan kuota 3 soal harianmu hari ini! Sampai jumpa di pertarungan besok subuh!",
        icon: "fa-solid fa-circle-check",
        type: "success"
      });
    } else {
      alert("Kamu sudah menyelesaikan kuota 3 soal harianmu hari ini! Sampai jumpa di pertarungan besok subuh!");
    }
    return;
  }

  // 1. Ambil 3 soal acak (1 TWK, 1 TIU, 1 TKP)
  const pool = getCombinedQuestionPool();
  const twkPool = pool.filter(q => (q.kategori || "").toUpperCase() === "TWK");
  const tiuPool = pool.filter(q => (q.kategori || "").toUpperCase() === "TIU");
  const tkpPool = pool.filter(q => (q.kategori || "").toUpperCase() === "TKP");

  const qTWK = getRandomItem(twkPool) || getFallbackQuestion("TWK");
  const qTIU = getRandomItem(tiuPool) || getFallbackQuestion("TIU");
  const qTKP = getRandomItem(tkpPool) || getFallbackQuestion("TKP");

  // Acak urutan ronde (TKP, TWK, atau TIU duluan)
  const battleQuestions = shuffleArray([qTWK, qTIU, qTKP]);

  // 2. Pasang Power-Up yang dimiliki user (maksimal 2 otomatis atau dipilih)
  const myPowerups = getUserPowerups(currentUser.username);
  const equippedPowerups = myPowerups.slice(0, 2);

  // Kurangi power-up yang dibawa dari saku
  if (equippedPowerups.length > 0) {
    let updatedPocket = [...myPowerups];
    equippedPowerups.forEach(p => {
      const idx = updatedPocket.indexOf(p);
      if (idx !== -1) updatedPocket.splice(idx, 1);
    });
    saveUserPowerups(currentUser.username, updatedPocket);
  }

  // Inisialisasi session
  battleSession = {
    roundIndex: 0,
    questions: battleQuestions,
    equippedPowerups: equippedPowerups,
    activePowerupState: {
      usedShield: false,
      usedFifty: false
    },
    results: [],
    currentStreak: 0,
    maxStreak: 0,
    totalDamageGenerated: 0
  };

  // Update Header Meta Boss di Modal
  const bossConfig = getBossDailyConfig(g);
  const currentDamage = bossState.currentDamage || 0;
  const remainingHP = Math.max(0, bossConfig.maxHP - currentDamage);
  const hpPct = Math.min(100, Math.max(0, Math.round((remainingHP / bossConfig.maxHP) * 100)));

  const titleEl = document.getElementById("battleBossTitle");
  if (titleEl) titleEl.textContent = bossConfig.name;

  const iconEl = document.getElementById("battleBossIcon");
  if (iconEl) iconEl.textContent = bossConfig.icon;

  const hpNumEl = document.getElementById("battleHpNumber");
  if (hpNumEl) hpNumEl.textContent = `${formatNumber(remainingHP)} / ${formatNumber(bossConfig.maxHP)} HP (${hpPct}%)`;

  const hpFillEl = document.getElementById("battleHpFill");
  if (hpFillEl) hpFillEl.style.width = `${hpPct}%`;

  showModal("modalDailyBossBattle");

  // Render ronde pertama
  renderBattleRoundQuestion();
}

function getCombinedQuestionPool() {
  // Soal Bos Grup bersifat global: HANYA menggunakan soal non-verified (soal verified tidak boleh muncul)
  let pool = [];
  if (typeof ALL_UNVERIFIED_DRILL_QUESTIONS !== "undefined" && Array.isArray(ALL_UNVERIFIED_DRILL_QUESTIONS)) {
    pool = ALL_UNVERIFIED_DRILL_QUESTIONS.filter(q => q && q.isVerified !== true);
  }
  return pool;
}

function getRandomItem(arr) {
  if (!arr || arr.length === 0) return null;
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getFallbackQuestion(kategori) {
  if (kategori === "TWK") {
    return {
      kategori: "TWK",
      soal: "Berdasarkan Pembukaan UUD 1945 alinea keempat, tujuan nasional bangsa Indonesia yang berkaitan dengan kecerdasan kehidupan bangsa mencerminkan komitmen terhadap...",
      pilihan: [
        "Peningkatan anggaran pertahanan militer",
        "Pendidikan yang merata, berkualitas, dan berkarakter luhur",
        "Pengutamaan tenaga kerja asing di sektor strategis",
        "Penyeragaman kurikulum tanpa memperhatikan kearifan lokal",
        "Pembatasan kebebasan berpendapat di ranah akademik"
      ],
      kunci: 2,
      pembahasan: "Mencerdaskan kehidupan bangsa adalah amanat Pembukaan UUD 1945 yang diwujudkan melalui sistem pendidikan nasional berkualitas dan bermartabat."
    };
  } else if (kategori === "TIU") {
    return {
      kategori: "TIU",
      soal: "Jika x = 25% dari 120 dan y = 30% dari 100, maka hubungan x dan y yang benar adalah...",
      pilihan: [
        "x > y",
        "x < y",
        "x = y",
        "2x = 3y",
        "Hubungan x dan y tidak dapat ditentukan"
      ],
      kunci: 3,
      pembahasan: "x = 0.25 * 120 = 30. y = 0.30 * 100 = 30. Jadi x = y."
    };
  } else {
    return {
      kategori: "TKP",
      soal: "Saat Anda sedang melayani antrean warga yang cukup padat di loket pelayanan terpadu, sistem komputer mendadak offline. Sikap Anda adalah...",
      pilihan: [
        "Meminta seluruh warga pulang dan kembali esok hari ketika sistem normal",
        "Menginformasikan kendala dengan santun, mencatat permohonan secara manual terlebih dahulu, dan segera berkoordinasi dengan tim IT",
        "Diam saja menunggu rekan kerja lain yang berinisiatif mengambil tindakan",
        "Menyalahkan pihak penyedia internet di depan umum agar warga memaklumi",
        "Menutup loket dan beristirahat sejenak di ruang staf"
      ],
      kunci: 2,
      skor_tkp: { A: 2, B: 5, C: 3, D: 1, E: 2 },
      pembahasan: "Dalam situasi krisis pelayanan, ASN wajib bersikap proaktif, ramah, dan mencari solusi alternatif (manual) demi kelancaran kebutuhan publik."
    };
  }
}

function renderBattleRoundQuestion() {
  if (!battleSession) return;
  const currentQ = battleSession.questions[battleSession.roundIndex];
  if (!currentQ) {
    finishDailyBattle();
    return;
  }

  const roundNum = battleSession.roundIndex + 1;
  const kategori = (currentQ.kategori || "SKD").toUpperCase();
  const correctKey = getQuestionCorrectLetter(currentQ);

  // Tampilkan ronde badge
  const roundBadge = document.getElementById("battleRoundBadge");
  if (roundBadge) {
    roundBadge.textContent = `Ronde ${roundNum}/3 • Soal ${kategori}`;
  }

  // Tampilkan active powerups
  const pList = document.getElementById("battleActivePowerupsList");
  if (pList) {
    if (battleSession.equippedPowerups.length === 0) {
      pList.innerHTML = `<span class="no-powerup-hint">Tidak ada kartu power-up yang dibawa.</span>`;
    } else {
      pList.innerHTML = battleSession.equippedPowerups.map(pid => {
        const pMeta = POWER_UPS[pid] || { name: pid, icon: "⚡", desc: "Buff Squad" };
        return `
          <div class="active-buff-chip" title="${escapeHtml(pMeta.desc || '')}">
            <span>${pMeta.icon}</span> <strong>${escapeHtml(pMeta.name)}</strong>
          </div>
        `;
      }).join("");
    }
  }

  // Header Soal & Combo
  const pilarTag = document.getElementById("battleQPilarTag");
  if (pilarTag) {
    const sub = currentQ.subKategoriNama || currentQ.subKategori || "Soal Harian";
    pilarTag.innerHTML = `<i class="fa-solid fa-layer-group"></i> ${kategori} • ${escapeHtml(sub)}`;
  }

  const comboTracker = document.getElementById("battleComboTracker");
  if (comboTracker) {
    comboTracker.innerHTML = `<i class="fa-solid fa-fire"></i> Combo: <strong>${battleSession.currentStreak}</strong> Streak`;
  }

  // Teks Soal
  const qText = document.getElementById("battleQText");
  if (qText) {
    qText.innerHTML = currentQ.pertanyaan || currentQ.soal || "Butir soal tidak tersedia.";
  }

  // Opsi Pilihan
  const optList = document.getElementById("battleOptionsList");
  if (optList) {
    optList.innerHTML = "";
    const options = getQuestionNormalizedOptions(currentQ);

    // Cek Power-Up 50:50 Hack
    let disabledKeys = new Set();
    if (battleSession.equippedPowerups.includes("fifty") && options.length >= 4) {
      const wrongKeys = options.map(o => o.key).filter(k => k !== correctKey);
      shuffleArray(wrongKeys);
      wrongKeys.slice(0, 2).forEach(k => disabledKeys.add(k));
    }

    options.forEach(opt => {
      const is5050Disabled = disabledKeys.has(opt.key);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `battle-option-btn ${is5050Disabled ? "disabled-5050" : ""}`;
      btn.id = `btn_battle_opt_${opt.key}`;
      if (is5050Disabled) {
        btn.disabled = true;
      } else {
        btn.onclick = () => handleSelectBattleOption(opt.key);
      }

      btn.innerHTML = `
        <div class="battle-option-badge">${opt.key}</div>
        <div class="battle-option-text">${opt.html}</div>
      `;

      optList.appendChild(btn);
    });
  }

  // KaTeX rendering menyeluruh (math-tex, $...$, $$...$$, \(...\), \[...\])
  const battleContainer = document.getElementById("battleQuestionContainer");
  if (typeof renderUniversalMath === "function" && battleContainer) {
    renderUniversalMath(battleContainer);
  } else if (typeof renderMathInElement === "function" && battleContainer) {
    try {
      renderMathInElement(battleContainer, {
        delimiters: [
          { left: "$$", right: "$$", display: true },
          { left: "$", right: "$", display: false },
          { left: "\\(", right: "\\)", display: false },
          { left: "\\[", right: "\\]", display: true }
        ],
        throwOnError: false
      });
    } catch (e) {
      console.warn("Math KaTeX render error in battle:", e);
    }
  }

  // Sembunyikan alert perisai
  const shieldAlert = document.getElementById("battleShieldAlert");
  if (shieldAlert) shieldAlert.style.display = "none";

  // Pastikan form summary tersembunyi
  const summaryBox = document.getElementById("battleSummaryContainer");
  const qContainer = document.getElementById("battleQuestionContainer");
  if (summaryBox) summaryBox.style.display = "none";
  if (qContainer) qContainer.style.display = "block";
}

function handleSelectBattleOption(selectedKey) {
  if (!battleSession) return;
  const currentQ = battleSession.questions[battleSession.roundIndex];
  if (!currentQ) return;
  const kategori = (currentQ.kategori || "SKD").toUpperCase();
  const correctKey = getQuestionCorrectLetter(currentQ);
  const letters = ["A", "B", "C", "D", "E"];

  let isCorrect = false;
  let baseDamage = 0;

  if (kategori === "TKP") {
    let pts = 3;
    if (battleSession.equippedPowerups.includes("tkp_boost")) {
      pts = 5; // Aura Pelayanan Maksimal
    } else if (currentQ.skor_tkp && typeof currentQ.skor_tkp === "object") {
      pts = currentQ.skor_tkp[selectedKey] || currentQ.skor_tkp[letters.indexOf(selectedKey) + 1] || 3;
    } else {
      const selIdx = letters.indexOf(selectedKey);
      const corIdx = letters.indexOf(correctKey);
      const diff = Math.abs(selIdx - corIdx);
      pts = Math.max(1, 5 - diff);
    }
    isCorrect = (pts >= 4);
    baseDamage = pts * 20; // 5 -> 100 DMG, 4 -> 80 DMG
  } else {
    isCorrect = (selectedKey.toUpperCase() === correctKey);
    baseDamage = isCorrect ? 100 : 0;
  }

  // Cek Kesempatan Kedua (Shield)
  if (!isCorrect && battleSession.equippedPowerups.includes("shield") && !battleSession.activePowerupState.usedShield) {
    battleSession.activePowerupState.usedShield = true;
    const btnClicked = document.getElementById(`btn_battle_opt_${selectedKey}`);
    if (btnClicked) {
      btnClicked.disabled = true;
      btnClicked.classList.add("wrong");
      btnClicked.style.opacity = "0.45";
    }
    const shieldAlert = document.getElementById("battleShieldAlert");
    if (shieldAlert) {
      shieldAlert.style.display = "flex";
      shieldAlert.innerHTML = `
        <i class="fa-solid fa-shield-halved" style="font-size: 1.25rem;"></i>
        <span><strong>KESEMPATAN KEDUA AKTIF!</strong> Pilihan (${selectedKey}) belum tepat, perisaimu menahan damage. Silakan pilih 1 opsi lainnya!</span>
      `;
    }
    return;
  }

  // Kunci semua tombol opsi agar tidak terjadi multiple click
  document.querySelectorAll(".battle-option-btn").forEach(b => b.disabled = true);

  let finalDamage = baseDamage;
  let bonusCrit = 0;
  let bonusCombo = 0;

  if (isCorrect) {
    battleSession.currentStreak += 1;
    if (battleSession.currentStreak > battleSession.maxStreak) {
      battleSession.maxStreak = battleSession.currentStreak;
    }

    if (battleSession.equippedPowerups.includes("crit")) {
      bonusCrit = baseDamage;
      finalDamage += bonusCrit;
    }

    if (battleSession.equippedPowerups.includes("chain")) {
      finalDamage += 50;
    }

    if (battleSession.currentStreak === 2) {
      bonusCombo = 50;
      finalDamage += bonusCombo;
    } else if (battleSession.currentStreak === 3) {
      bonusCombo = 150; // Perfect Combo Strike!
      finalDamage += bonusCombo;
    }
  } else {
    battleSession.currentStreak = 0;
  }

  battleSession.totalDamageGenerated += finalDamage;
  battleSession.results.push({
    round: battleSession.roundIndex + 1,
    kategori,
    selectedKey,
    correctKey,
    isCorrect,
    finalDamage
  });

  // Highlight pilihan
  const selBtn = document.getElementById(`btn_battle_opt_${selectedKey}`);
  if (selBtn) {
    selBtn.classList.add(isCorrect ? "correct" : "wrong");
  }

  // Tunjukkan juga opsi yang benar jika salah (khusus TWK/TIU)
  if (!isCorrect && kategori !== "TKP") {
    const corBtn = document.getElementById(`btn_battle_opt_${correctKey}`);
    if (corBtn) {
      corBtn.classList.add("correct");
    }
  }

  // Update realtime bar HP boss di header modal
  const g = currentGroup;
  if (g) {
    const bossConfig = getBossDailyConfig(g);
    const bossState = getTodayBossState(g.id);
    const currTotalDmg = (bossState.currentDamage || 0) + battleSession.totalDamageGenerated;
    const remainingHP = Math.max(0, bossConfig.maxHP - currTotalDmg);
    const hpPct = Math.min(100, Math.max(0, Math.round((remainingHP / bossConfig.maxHP) * 100)));

    const hpNumEl = document.getElementById("battleHpNumber");
    if (hpNumEl) hpNumEl.textContent = `${formatNumber(remainingHP)} / ${formatNumber(bossConfig.maxHP)} HP (${hpPct}%)`;
    const hpFillEl = document.getElementById("battleHpFill");
    if (hpFillEl) hpFillEl.style.width = `${hpPct}%`;
  }

  setTimeout(() => {
    battleSession.roundIndex += 1;
    if (battleSession.roundIndex < 3) {
      renderBattleRoundQuestion();
    } else {
      finishDailyBattle();
    }
  }, 1100);
}

function finishDailyBattle() {
  const g = currentGroup;
  const totalDmg = battleSession.totalDamageGenerated;
  const correctCount = battleSession.results.filter(r => r.isCorrect).length;

  // 1. Simpan Kontribusi Boss Harian
  const bossState = getTodayBossState(g.id);
  const bossConfig = getBossDailyConfig(g);

  bossState.currentDamage = (bossState.currentDamage || 0) + totalDmg;
  if (!bossState.defeated && bossState.currentDamage >= bossConfig.maxHP) {
    bossState.defeated = true;
    bossState.defeatedAt = new Date().toISOString();
  }

  if (!bossState.contributions[currentUser.username]) {
    bossState.contributions[currentUser.username] = {
      questionsAnswered: 0,
      damageDone: 0,
      completedAt: null
    };
  }
  bossState.contributions[currentUser.username].questionsAnswered += 3;
  bossState.contributions[currentUser.username].damageDone += totalDmg;
  bossState.contributions[currentUser.username].completedAt = new Date().toISOString();

  saveTodayBossState(g.id, bossState);

  // 1b. Catat transaksi serangan ke tabel group_boss_attacks Supabase (Shared HP bersama & anti race-condition!)
  if (typeof recordGroupBossAttackToSupabase === 'function') {
    const todayStr = getTodayDateString();
    recordGroupBossAttackToSupabase({
      groupId: g.id,
      battleDate: todayStr,
      username: currentUser.username,
      displayName: currentUser.displayName || currentUser.name || currentUser.username,
      damage: totalDmg,
      correctCount: correctCount,
      totalQuestions: 3,
      isOverkill: bossState.currentDamage > bossConfig.maxHP
    }).then(() => {
      syncSharedBossStateFromCloud(g);
    });
  }

  if (typeof logUserActivity === 'function') {
    logUserActivity('GROUP_BOSS_BATTLE', `Menyerang Bos Grup "${g.name}" • Damage: ${totalDmg} DMG (${correctCount}/3 benar)`, {
      category: 'GRUP',
      metadata: { groupId: g.id, groupName: g.name, damage: totalDmg, correctCount }
    });
  }

  // 2. EXP Reward
  let expReward = Math.round(totalDmg * 0.5) + (correctCount === 3 ? 100 : 25);
  if (battleSession.equippedPowerups.includes("exp_potion")) {
    expReward += 100;
  }

  const groups = getStoredGroups();
  const gIdx = groups.findIndex(x => x.id === g.id);
  if (gIdx !== -1) {
    groups[gIdx].exp = (groups[gIdx].exp || 0) + expReward;
    const mIdx = groups[gIdx].members.findIndex(m => m.username.toLowerCase() === currentUser.username.toLowerCase());
    if (mIdx !== -1) {
      groups[gIdx].members[mIdx].damageContributed = (groups[gIdx].members[mIdx].damageContributed || 0) + totalDmg;
    }
    checkGroupLevelUp(groups[gIdx]);
    saveStoredGroups(groups);
    currentGroup = groups[gIdx];
    renderBossLogsAndGroupStats(currentGroup);
  }

  // Tampilkan Layar Summary
  const qContainer = document.getElementById("battleQuestionContainer");
  const summaryBox = document.getElementById("battleSummaryContainer");
  if (qContainer) qContainer.style.display = "none";
  if (summaryBox) {
    summaryBox.style.display = "block";
    document.getElementById("summaryCorrectCount").textContent = `${correctCount} / 3 Soal`;
    document.getElementById("summaryBaseDmg").textContent = `+${correctCount * 100} DMG`;
    document.getElementById("summaryTotalDmg").textContent = `${totalDmg} DMG`;
  }

  // Berikan EXP personal via Unified RPG XP Engine (Full-Screen Level Up Overlay + Daily Cap 400)
  if (typeof RpgXpEngine !== "undefined" && currentUser && currentUser.username) {
    const personalBossExp = Math.max(20, Math.min(80, Math.round(expReward * 0.4)));
    RpgXpEngine.awardExp({
      username: currentUser.username,
      requestedExp: personalBossExp,
      source: "BOSS_GRUP",
      showOverlay: true
    });
  }
}

// ==========================================
// 11. MANAJEMEN PRESTASI (ACHIEVEMENTS) & TITLE GRUP
// ==========================================
function openAchievementsModal() {
  const g = currentGroup;
  if (!g) return;

  const container = document.getElementById("groupAchievementsList");
  if (!container) return;

  const isKepsek = (g.ownerUsername && g.ownerUsername.toLowerCase() === currentUser.username.toLowerCase());

  container.innerHTML = GROUP_ACHIEVEMENTS.map(ach => {
    const curVal = ach.check(g);
    const isUnlocked = curVal >= ach.target;
    const pct = Math.min(100, Math.round((curVal / ach.target) * 100));
    const isEquipped = g.equippedTitle === ach.rewardTitle;

    return `
      <div class="achievement-card ${isUnlocked ? 'unlocked' : 'locked'}">
        <div class="achievement-icon-box">${ach.icon}</div>
        <div class="achievement-info">
          <div class="achievement-title-row">
            <span class="achievement-name">${escapeHtml(ach.name)}</span>
            <span class="achievement-status-badge ${isUnlocked ? 'unlocked' : 'locked'}">
              ${isUnlocked ? '✓ Terbuka' : 'Terkunci'}
            </span>
          </div>
          <div class="achievement-desc">${escapeHtml(ach.desc)}</div>
          <div class="achievement-progress-wrap">
            <div class="achievement-progress-bar">
              <div class="achievement-progress-fill" style="width: ${pct}%;"></div>
            </div>
            <span class="achievement-progress-text">${curVal.toLocaleString()} / ${ach.target.toLocaleString()} ${ach.unit}</span>
          </div>
          <div class="achievement-reward-row">
            <div class="achievement-reward-title">
              <i class="fa-solid fa-crown"></i> Gelar: <strong>${escapeHtml(ach.rewardTitle)}</strong>
            </div>
            ${isUnlocked ? `
              ${isKepsek ? `
                <button type="button" class="btn-equip-title-action ${isEquipped ? 'active-equipped' : ''}" onclick="equipGroupTitle('${escapeHtml(ach.rewardTitle)}')">
                  ${isEquipped ? '✓ Disematkan' : 'Sematkan Gelar'}
                </button>
              ` : `
                <span style="font-size: 0.72rem; color: #873800; font-weight: 700;">${isEquipped ? '✓ Gelar Aktif' : 'Terbuka'}</span>
              `}
            ` : `
              <span style="font-size: 0.72rem; color: #8C827A;">Belum Terbuka</span>
            `}
          </div>
        </div>
      </div>
    `;
  }).join("");

  showModal("modalGroupAchievements");
}

function equipGroupTitle(titleToEquip) {
  const g = currentGroup;
  if (!g) return;

  const isKepsek = (g.ownerUsername && g.ownerUsername.toLowerCase() === currentUser.username.toLowerCase());
  if (!isKepsek) {
    alert("Hanya Kepala Sekolah yang memiliki wewenang untuk menyematkan gelar grup!");
    return;
  }

  const groups = getStoredGroups();
  const gIdx = groups.findIndex(x => x.id === g.id);
  if (gIdx !== -1) {
    groups[gIdx].equippedTitle = titleToEquip;
    saveStoredGroups(groups);
    currentGroup = groups[gIdx];
    renderBossLogsAndGroupStats(currentGroup);
  }

  alert(`Gelar "${titleToEquip}" berhasil disematkan di profil dan klasemen grup!`);
  openAchievementsModal();
  renderApp();
}

// ==========================================
// 12. PENGATURAN GRUP, GANTI NAMA, & TRANSFER OTORITAS
// ==========================================
function openGroupSettingsModal() {
  const g = currentGroup;
  if (!g) return;

  const userMember = g.members.find(m => m.username.toLowerCase() === currentUser.username.toLowerCase());
  const roleKey = userMember ? userMember.role : "siswa";
  const isKepsek = roleKey === "kepsek" || (g.ownerUsername && g.ownerUsername.toLowerCase() === currentUser.username.toLowerCase());

  // Bagian Pengaturan Khusus Kepala Sekolah
  const ownerSection = document.getElementById("ownerOnlySettingsSection");
  if (ownerSection) {
    ownerSection.style.display = isKepsek ? "block" : "none";
  }

  if (isKepsek) {
    const inputName = document.getElementById("inputEditGroupName");
    const inputMotto = document.getElementById("inputEditGroupMotto");
    const selectTitle = document.getElementById("selectEquippedTitle");

    if (inputName) inputName.value = g.name;
    if (inputMotto) inputMotto.value = g.motto || "";

    // Isi opsi title yang sudah terbuka
    if (selectTitle) {
      const unlockedTitles = GROUP_ACHIEVEMENTS.filter(a => a.check(g) >= a.target).map(a => a.rewardTitle);
      selectTitle.innerHTML = `
        <option value="">-- Tanpa Gelar Sematan --</option>
        ${unlockedTitles.map(t => `<option value="${t}" ${g.equippedTitle === t ? 'selected' : ''}>${t}</option>`).join("")}
      `;
    }
  }

  showModal("modalGroupSettings");
}

function handleUpdateGroupInfo(newName, newMotto, newTitle) {
  const g = currentGroup;
  if (!g) return;

  const isKepsek = (g.ownerUsername && g.ownerUsername.toLowerCase() === currentUser.username.toLowerCase());
  if (!isKepsek) {
    alert("Hanya Kepala Sekolah yang memiliki hak untuk mengubah identitas kelompok belajar!");
    return;
  }

  const cleanName = newName.trim();
  if (!cleanName) {
    alert("Nama grup tidak boleh kosong!");
    return;
  }

  const groups = getStoredGroups();
  const gIdx = groups.findIndex(x => x.id === g.id);
  if (gIdx !== -1) {
    groups[gIdx].name = cleanName;
    groups[gIdx].motto = newMotto ? newMotto.trim() : "";
    groups[gIdx].equippedTitle = newTitle || null;

    saveStoredGroups(groups);
    currentGroup = groups[gIdx];

    // Simpan referensi grup di profil
    currentUser.studyGroup = groups[gIdx].code;
    currentUser.studyGroupId = groups[gIdx].id;
    currentUser.studyGroupCode = groups[gIdx].code;
    localStorage.setItem(KEY_CURRENT_USER, JSON.stringify(currentUser));

    if (typeof getSupabase === 'function') {
      const sb = getSupabase();
      if (sb) {
        sb.from('study_groups').update({
          name: cleanName,
          description: groups[gIdx].motto
        }).eq('id', g.id).then(() => {}).catch(e => console.warn(e));
      }
    }
  }

  hideModal("modalGroupSettings");

  alert("Identitas kelompok belajar berhasil diperbarui!");
  renderApp();
}

function openTransferOwnerModal() {
  const g = currentGroup;
  if (!g) return;

  const isKepsek = (g.ownerUsername && g.ownerUsername.toLowerCase() === currentUser.username.toLowerCase());
  if (!isKepsek) {
    alert("Hanya Kepala Sekolah yang dapat melakukan transfer kepemilikan!");
    return;
  }

  const selectEl = document.getElementById("selectNewOwner");
  if (!selectEl) return;

  // Pilih anggota selain Kepala Sekolah saat ini
  const eligible = (g.members || []).filter(m => m.username.toLowerCase() !== currentUser.username.toLowerCase());
  if (eligible.length === 0) {
    alert("Tidak ada anggota lain di grup ini untuk menerima transfer jabatan!");
    return;
  }

  selectEl.innerHTML = `
    <option value="">-- Pilih Calon Kepala Sekolah --</option>
    ${eligible.map(m => {
      const rMeta = getRoleMeta(m.role);
      return `<option value="${m.username}">${m.name} (@${m.username}) - ${rMeta.label}</option>`;
    }).join("")}
  `;

  showModal("modalTransferOwnership");
}

async function handleTransferOwnership(newOwnerUsername) {
  if (!newOwnerUsername) {
    alert("Pilih salah satu anggota terlebih dahulu!");
    return;
  }

  const g = currentGroup;
  if (!g) return;

  const groups = getStoredGroups();
  const gIdx = groups.findIndex(x => x.id === g.id);
  if (gIdx === -1) return;

  const currentMembers = groups[gIdx].members || [];
  const targetIdx = currentMembers.findIndex(m => m.username.toLowerCase() === newOwnerUsername.toLowerCase());
  const selfIdx = currentMembers.findIndex(m => m.username.toLowerCase() === currentUser.username.toLowerCase());

  if (targetIdx === -1) return;

  const newOwnerName = currentMembers[targetIdx].name || newOwnerUsername;

  if (!confirm(`Apakah Anda yakin ingin menyerahkan otoritas Kepala Sekolah kepada ${newOwnerName} (@${newOwnerUsername})?\n\nAnda akan otomatis menjadi Wakil Kepala Sekolah.`)) {
    return;
  }

  // 1. Ubah role target menjadi Kepsek
  currentMembers[targetIdx].role = "kepsek";
  groups[gIdx].ownerUsername = newOwnerUsername;
  groups[gIdx].ownerName = newOwnerName;

  // 2. Ubah mantan kepsek menjadi Wakepsek
  if (selfIdx !== -1) {
    currentMembers[selfIdx].role = "wakepsek";
  }

  saveStoredGroups(groups);
  currentGroup = groups[gIdx];

  // 3. Sinkronisasi ke Supabase Cloud agar permanen saat refresh
  if (typeof getSupabase === "function") {
    const sb = getSupabase();
    if (sb) {
      try {
        await sb.from("study_groups").update({
          owner_username: newOwnerUsername,
          owner_name: newOwnerName
        }).eq("id", g.id);

        await sb.from("group_members").update({ role: "kepsek" })
          .eq("group_id", g.id).ilike("username", newOwnerUsername);
        await sb.from("group_members").update({ role: "wakepsek" })
          .eq("group_id", g.id).ilike("username", currentUser.username);

        await sb.from("profiles").update({ group_role: "kepsek" }).ilike("username", newOwnerUsername);
        await sb.from("profiles").update({ group_role: "wakepsek" }).ilike("username", currentUser.username);
      } catch (err) {
        console.warn("Transfer ownership cloud sync notice:", err);
      }
    }
  }

  hideModal("modalTransferOwnership");
  hideModal("modalGroupSettings");

  alert(`Selamat! Otoritas Kepala Sekolah telah resmi diserahkan kepada ${newOwnerName}! Anda kini bertugas sebagai Wakil Kepala Sekolah.`);
  renderApp();
}

// ==========================================
// 13. KELOLA ROLE ANGGOTA & ATURAN OTORITAS
// ==========================================
function renderGroupMembers(g, searchQuery = "") {
  if (!g) return;
  const membersList = Array.isArray(g.members) ? g.members : [];

  // Selalu sinkronkan badge jumlah anggota di tab Anggota Kelas
  const tabMemberCountBadge = document.getElementById("tabMemberCountBadge");
  if (tabMemberCountBadge) {
    tabMemberCountBadge.textContent = `${membersList.length}/${g.maxMembers || 30}`;
  }

  const userMember = membersList.find(m => m.username && m.username.toLowerCase() === currentUser.username.toLowerCase());
  const userRoleKey = userMember ? userMember.role : "siswa";
  const userRoleMeta = getRoleMeta(userRoleKey);
  const isKepsek = userRoleMeta.isOwner || (g.ownerUsername && g.ownerUsername.toLowerCase() === currentUser.username.toLowerCase());
  const isWakepsek = userRoleKey === "wakepsek";

  const avatarPalette = ["#FF7A45", "#8B5CF6", "#10B981", "#3B82F6", "#F59E0B", "#EC4899", "#06B6D4"];
  const q = (searchQuery || "").trim().toLowerCase();
  const filteredMembers = q
    ? membersList.filter(m =>
        (m.name || "").toLowerCase().includes(q) ||
        (m.username || "").toLowerCase().includes(q) ||
        (getRoleMeta(m.role).label || "").toLowerCase().includes(q)
      )
    : membersList;

  // 1. Render ke Grid Card Tab Anggota Kelas (#membersGrid)
  const gridContainer = document.getElementById("membersGrid") || document.getElementById("membersGridList");
  if (gridContainer) {
    if (filteredMembers.length === 0) {
      gridContainer.innerHTML = `<div class="empty-state" style="grid-column: 1 / -1; text-align:center; padding:2rem; color:var(--text-muted);">Tidak ada anggota yang cocok dengan pencarian "${escapeHtml(searchQuery)}".</div>`;
    } else {
      gridContainer.innerHTML = filteredMembers.map((m, idx) => {
        const rMeta = getRoleMeta(m.role);
        const isSelf = m.username.toLowerCase() === currentUser.username.toLowerCase();
        const isTargetKepsek = rMeta.isOwner || (g.ownerUsername && g.ownerUsername.toLowerCase() === m.username.toLowerCase());
        let canManage = false;
        if (isKepsek && !isSelf) canManage = true;
        if (isWakepsek && !isSelf && !isTargetKepsek) canManage = true;

        const mName = m.name || m.displayName || m.username;
        const safeUser = escapeHtml(m.username);
        const safeName = escapeHtml(mName);
        const bgColor = avatarPalette[idx % avatarPalette.length];

        return `
          <div class="member-profile-card">
            <div class="mem-left" onclick="openMemberProfileStatsModal('${safeUser}', '${safeName}', '${escapeHtml(rMeta.label)}')" style="cursor:pointer;" title="Klik untuk melihat statistik belajar ${safeName}">
              <div class="mem-avatar" style="background: ${bgColor};">${getInitials(mName)}</div>
              <div class="mem-info">
                <h4>${safeName} ${isSelf ? '<span class="you-badge">(Anda)</span>' : ''}</h4>
                <div class="mem-sub">
                  <span>@${safeUser}</span>
                  <span>•</span>
                  <span class="role-chip ${rMeta.badgeClass}" style="font-size:0.72rem; padding:0.1rem 0.45rem;">${rMeta.icon} ${rMeta.label}</span>
                </div>
                <div style="font-size:0.74rem; color:var(--text-muted); margin-top:0.25rem; font-weight:600;">
                  💥 ${(m.damageContributed || 0).toLocaleString("id-ID")} DMG Boss
                </div>
              </div>
            </div>
            <div style="display:flex; align-items:center; gap:0.4rem;">
              ${canManage ? `
                <button type="button" class="btn-manage-member" onclick="openManageMemberModal('${safeUser}')" title="Kelola Jabatan & Anggota">
                  <i class="fa-solid fa-user-gear"></i>
                </button>
              ` : ''}
            </div>
          </div>
        `;
      }).join("");
    }
  }

  // 2. Render ke Tabel Top Kontributor Internal (#groupLeaderboardBody)
  const tableContainer = document.getElementById("groupLeaderboardBody");
  if (tableContainer) {
    const bossState = typeof getTodayBossState === "function" ? getTodayBossState(g.id) : { contributions: {} };
    const contribMap = {};
    Object.entries(bossState.contributions || {}).forEach(([uname, c]) => {
      contribMap[String(uname || "").toLowerCase()] = c;
    });

    const enrichedMembers = membersList.map(m => {
      const uLower = String(m.username || "").toLowerCase();
      const todayC = contribMap[uLower] || null;
      const dmg = Math.max(
        Number(m.damageContributed) || 0,
        Number(m.totalDamage) || 0,
        Number(m.bossDamage) || 0,
        Number(todayC && todayC.damageDone) || 0
      );
      const qSolved = Math.max(
        Number(m.questionsSolved) || 0,
        Number(todayC && todayC.questionsAnswered) || 0
      );
      return Object.assign({}, m, { _resolvedDmg: dmg, _resolvedQ: qSolved });
    });

    const sortedMembers = enrichedMembers.sort((a, b) => (b._resolvedDmg - a._resolvedDmg) || ((Number(b.level) || 1) - (Number(a.level) || 1)));
    tableContainer.innerHTML = sortedMembers.map((m, idx) => {
      const rMeta = getRoleMeta(m.role);
      const isSelf = m.username.toLowerCase() === currentUser.username.toLowerCase();
      const dmgVal = m._resolvedDmg || 0;
      const lvlVal = Number(m.level) || 1;

      return `
        <tr>
          <td class="text-center"><strong>#${idx + 1}</strong></td>
          <td>
            <div style="font-weight: 700; color: var(--text-main);">${escapeHtml(m.name || m.username)} ${isSelf ? '<span class="you-badge">(Anda)</span>' : ''}</div>
            <div style="font-size: 0.78rem; color: var(--text-muted);">@${escapeHtml(m.username)}</div>
          </td>
          <td>
            <span class="role-chip ${rMeta.badgeClass}">${rMeta.icon} ${rMeta.label}</span>
          </td>
          <td class="text-center">
            <span style="font-weight: 700; color: #475569;">Lv. ${lvlVal}</span>
          </td>
          <td class="text-right">
            <strong style="color: ${dmgVal > 0 ? '#EA580C' : 'var(--text-muted)'};">💥 ${dmgVal.toLocaleString("id-ID")} DMG</strong>
            ${m._resolvedQ > 0 ? `<div style="font-size:0.72rem; color:var(--text-muted);">${m._resolvedQ} soal Boss</div>` : ''}
          </td>
        </tr>
      `;
    }).join("");
  }
}

function openManageMemberModal(targetUsername) {
  const g = currentGroup;
  if (!g) return;

  const member = g.members.find(m => m.username.toLowerCase() === targetUsername.toLowerCase());
  if (!member) return;

  const targetRoleMeta = getRoleMeta(member.role);
  const isTargetKepsek = targetRoleMeta.isOwner || (g.ownerUsername && g.ownerUsername.toLowerCase() === targetUsername.toLowerCase());

  // Validasi hak akses pengelola
  const userMember = g.members.find(m => m.username.toLowerCase() === currentUser.username.toLowerCase());
  const myRole = userMember ? userMember.role : "siswa";
  const amIKepsek = myRole === "kepsek" || (g.ownerUsername && g.ownerUsername.toLowerCase() === currentUser.username.toLowerCase());
  const amIWakepsek = myRole === "wakepsek";

  // WAKIL KEPALA SEKOLAH DILARANG KERAS MENGELOLA / MENENDANG KEPALA SEKOLAH!
  if (amIWakepsek && isTargetKepsek) {
    alert("Wakil Kepala Sekolah tidak memiliki otoritas untuk mengubah jabatan ataupun mengeluarkan Kepala Sekolah!");
    return;
  }

  document.getElementById("manageMemberTargetUsername").value = targetUsername;
  document.getElementById("manageMemberTargetName").textContent = `${member.name} (@${member.username})`;

  // Pasang event listener tombol role chips
  document.querySelectorAll(".btn-role-opt-card, .btn-role-mini-chip").forEach(btn => {
    btn.onclick = () => {
      const selectedRole = btn.dataset.role;
      if (!selectedRole) return;
      assignMemberRole(targetUsername, selectedRole);
    };
  });

  // Tombol Kick
  const kickBtn = document.getElementById("btnConfirmKickMember");
  if (kickBtn) {
    kickBtn.onclick = () => kickMember(targetUsername);
  }

  showModal("modalManageMember");
}

async function assignMemberRole(targetUsername, newRole) {
  const g = currentGroup;
  if (!g) return;

  const userMember = g.members.find(m => m.username.toLowerCase() === currentUser.username.toLowerCase());
  const myRole = userMember ? userMember.role : "siswa";
  const amIKepsek = myRole === "kepsek" || (g.ownerUsername && g.ownerUsername.toLowerCase() === currentUser.username.toLowerCase());
  const amIWakepsek = myRole === "wakepsek";

  // Proteksi Otoritas:
  if (newRole === "kepsek") {
    alert("Role Kepala Sekolah hanya bisa dialihkan melalui fitur 'Transfer Otoritas Kepala Sekolah' di menu Pengaturan!");
    return;
  }

  // Wakil Kepala Sekolah tidak bisa mengangkat / mencopot Wakil Kepala Sekolah lain jika bukan Kepala Sekolah
  if (amIWakepsek && newRole === "wakepsek") {
    alert("Hanya Kepala Sekolah yang dapat mengangkat Wakil Kepala Sekolah!");
    return;
  }

  const groups = getStoredGroups();
  const gIdx = groups.findIndex(x => x.id === g.id);
  if (gIdx === -1) return;

  const mIdx = groups[gIdx].members.findIndex(m => m.username.toLowerCase() === targetUsername.toLowerCase());
  if (mIdx === -1) return;

  groups[gIdx].members[mIdx].role = newRole;
  saveStoredGroups(groups);
  currentGroup = groups[gIdx];

  // Sinkronisasi jabatan ke Supabase Cloud agar permanen saat refresh
  if (typeof getSupabase === "function") {
    const sb = getSupabase();
    if (sb) {
      try {
        await sb.from("group_members")
          .update({ role: newRole })
          .eq("group_id", g.id)
          .ilike("username", targetUsername);
        await sb.from("profiles")
          .update({ group_role: newRole })
          .ilike("username", targetUsername);
      } catch (err) {
        console.warn("Assign role cloud sync notice:", err);
      }
    }
  }

  hideModal("modalManageMember");

  alert(`Jabatan murid ${groups[gIdx].members[mIdx].name} berhasil diubah menjadi ${SCHOOL_ROLES[newRole].label}!`);
  renderApp();
}

async function kickMember(targetUsername) {
  const g = currentGroup;
  if (!g) return;

  const member = g.members.find(m => m.username.toLowerCase() === targetUsername.toLowerCase());
  if (!member) return;

  const isTargetKepsek = (g.ownerUsername && g.ownerUsername.toLowerCase() === targetUsername.toLowerCase());
  if (isTargetKepsek) {
    alert("Kepala Sekolah tidak dapat dikeluarkan dari kelompok belajar!");
    return;
  }

  // Cek apakah yang melakukan kick adalah Wakepsek yang mencoba meng-kick Wakepsek lain
  const userMember = g.members.find(m => m.username.toLowerCase() === currentUser.username.toLowerCase());
  const amIWakepsek = userMember && userMember.role === "wakepsek";
  if (amIWakepsek && member.role === "wakepsek") {
    alert("Wakil Kepala Sekolah tidak dapat mengeluarkan sesama Wakil Kepala Sekolah!");
    return;
  }

  if (!confirm(`Apakah Anda yakin ingin mengeluarkan ${member.name} (@${member.username}) dari sekolah ini?`)) {
    return;
  }

  const groups = getStoredGroups();
  const gIdx = groups.findIndex(x => x.id === g.id);
  if (gIdx === -1) return;

  groups[gIdx].members = groups[gIdx].members.filter(m => m.username.toLowerCase() !== targetUsername.toLowerCase());
  groups[gIdx].memberCount = groups[gIdx].members.length;
  saveStoredGroups(groups);
  currentGroup = groups[gIdx];

  // Bersihkan juga referensi grup di profil lokal target (jika ada di browser ini)
  try {
    const targetKey = `cpns_profile_${targetUsername.toLowerCase()}`;
    const rawTarget = localStorage.getItem(targetKey) || localStorage.getItem(`cpns_profile_${targetUsername}`);
    if (rawTarget) {
      const pObj = JSON.parse(rawTarget);
      pObj.studyGroup = null;
      pObj.study_group = null;
      pObj.groupRole = null;
      localStorage.setItem(targetKey, JSON.stringify(pObj));
    }
  } catch (e) {}

  // Hapus permanen dari Supabase Cloud (group_members, profiles, dan update member_count study_groups)
  if (typeof getSupabase === "function") {
    const sb = getSupabase();
    if (sb) {
      try {
        await sb.from("group_members")
          .delete()
          .eq("group_id", g.id)
          .ilike("username", targetUsername);

        await sb.from("profiles")
          .update({ study_group: null, group_role: null })
          .ilike("username", targetUsername);

        await sb.from("study_groups")
          .update({ member_count: Math.max(groups[gIdx].members.length, 1) })
          .eq("id", g.id);
      } catch (err) {
        console.warn("Kick member cloud sync notice:", err);
      }
    }
  }

  hideModal("modalManageMember");

  alert(`${member.name} telah dikeluarkan dari kelompok belajar.`);
  renderApp();
}

// ==========================================
// 14. FITUR KELUAR DARI GRUP (LEAVE GROUP)
// ==========================================
function handleLeaveGroup() {
  const g = currentGroup;
  if (!g) return;

  const isOwner = g.ownerUsername && g.ownerUsername.toLowerCase() === currentUser.username.toLowerCase();
  const otherMembersCount = (g.members || []).filter(m => m.username.toLowerCase() !== currentUser.username.toLowerCase()).length;

  // Jika Kepala Sekolah ingin keluar tapi masih ada anggota lain:
  if (isOwner && otherMembersCount > 0) {
    alert("Sebagai Kepala Sekolah, Anda TIDAK DAPAT langsung keluar dari grup selama masih ada anggota lain!\n\nSilakan serahkan kepemimpinan melalui menu 'Transfer Otoritas Kepala Sekolah' terlebih dahulu.");
    return;
  }

  const confirmMsg = (isOwner && otherMembersCount === 0)
    ? `Anda adalah anggota terakhir di "${g.name}". Jika Anda keluar, kelompok belajar ini akan dibubarkan secara permanen. Lanjutkan?`
    : `Apakah Anda yakin ingin keluar dari kelompok belajar "${g.name}"?`;

  if (!confirm(confirmMsg)) return;

  const groups = getStoredGroups();
  const gIdx = groups.findIndex(x => x.id === g.id);
  if (gIdx !== -1) {
    if (isOwner && otherMembersCount === 0) {
      // Hapus grup permanen
      groups.splice(gIdx, 1);
    } else {
      // Hapus membership user
      groups[gIdx].members = groups[gIdx].members.filter(m => m.username.toLowerCase() !== currentUser.username.toLowerCase());
    }
    saveStoredGroups(groups);
  }

  currentUser.studyGroup = null;
  currentUser.studyGroupId = null;
  currentUser.studyGroupCode = null;
  currentUser.groupRole = null;
  localStorage.setItem(KEY_CURRENT_USER, JSON.stringify(currentUser));

  try {
    const pKey = `cpns_profile_${currentUser.username}`;
    const pRaw = localStorage.getItem(pKey);
    const pObj = pRaw ? JSON.parse(pRaw) : {};
    pObj.studyGroup = null;
    pObj.study_group = null;
    pObj.groupRole = null;
    localStorage.setItem(pKey, JSON.stringify(pObj));
  } catch (e) {}

  if (typeof leaveStudyGroupInSupabase === 'function') {
    leaveStudyGroupInSupabase(currentUser.username, g.id, null, isOwner && otherMembersCount === 0);
  } else if (typeof getSupabase === 'function') {
    const sb = getSupabase();
    if (sb) {
      if (isOwner && otherMembersCount === 0) {
        sb.from('study_groups').delete().eq('id', g.id).then(() => {});
      } else {
        sb.from('study_groups').update({ member_count: Math.max(otherMembersCount, 1) }).eq('id', g.id).then(() => {});
      }
      sb.from('profiles').update({ study_group: null, group_role: null }).eq('username', currentUser.username).then(() => {});
    }
  }

  hideModal("modalGroupSettings");

  alert("Anda telah resmi keluar dari kelompok belajar.");
  renderApp();
}

// ==========================================
// 15. LEADERBOARD ANTAR GRUP & FEED DISKUSI
// ==========================================
function renderLeaderboard() {
  const groups = getStoredGroups();
  const podiumContainer = document.getElementById("groupPodiumWrap") || document.getElementById("leaderboardPodiumContainer");
  const tableBody = document.getElementById("interGroupLeaderboardBody") || document.getElementById("leaderboardTableBody");
  if (!tableBody) return;

  const sorted = [...groups].sort((a, b) => {
    if (currentLeaderboardMetric === "streak") return (b.streakDays || 0) - (a.streakDays || 0);
    if (currentLeaderboardMetric === "damage") {
      const dmgA = (a.members || []).reduce((acc, m) => acc + (m.damageContributed || 0), 0);
      const dmgB = (b.members || []).reduce((acc, m) => acc + (m.damageContributed || 0), 0);
      return dmgB - dmgA;
    }
    return (b.exp || 0) - (a.exp || 0);
  });

  // Render Podium Top 3
  if (podiumContainer) {
    const top1 = sorted[0];
    const top2 = sorted[1];
    const top3 = sorted[2];

    podiumContainer.innerHTML = `
      ${top2 ? `
        <div class="podium-step podium-silver">
          <div class="podium-crown">🥈</div>
          <div class="podium-group-name">${escapeHtml(top2.name)}</div>
          ${top2.equippedTitle ? `<div style="font-size: 0.72rem; color: #873800; font-weight: 700;">${escapeHtml(top2.equippedTitle)}</div>` : ""}
          <div class="podium-meta">Lvl ${top2.level || 1} • ${(top2.exp || 0).toLocaleString()} EXP</div>
          <div class="podium-block">2</div>
        </div>
      ` : ""}

      ${top1 ? `
        <div class="podium-step podium-gold">
          <div class="podium-crown">👑 🥇</div>
          <div class="podium-group-name">${escapeHtml(top1.name)}</div>
          ${top1.equippedTitle ? `<div style="font-size: 0.75rem; color: #873800; font-weight: 800;">${escapeHtml(top1.equippedTitle)}</div>` : ""}
          <div class="podium-meta">Lvl ${top1.level || 1} • ${(top1.exp || 0).toLocaleString()} EXP</div>
          <div class="podium-block">1</div>
        </div>
      ` : ""}

      ${top3 ? `
        <div class="podium-step podium-bronze">
          <div class="podium-crown">🥉</div>
          <div class="podium-group-name">${escapeHtml(top3.name)}</div>
          ${top3.equippedTitle ? `<div style="font-size: 0.72rem; color: #873800; font-weight: 700;">${escapeHtml(top3.equippedTitle)}</div>` : ""}
          <div class="podium-meta">Lvl ${top3.level || 1} • ${(top3.exp || 0).toLocaleString()} EXP</div>
          <div class="podium-block">3</div>
        </div>
      ` : ""}
    `;
  }

  // Render Tabel
  tableBody.innerHTML = sorted.map((g, idx) => {
    const isCurrent = currentGroup && g.id === currentGroup.id;
    const rankBadge = idx === 0 ? "🥇" : idx === 1 ? "🥈" : idx === 2 ? "🥉" : `#${idx + 1}`;
    const ownerMember = (g.members || []).find(m => m.username.toLowerCase() === (g.ownerUsername || "").toLowerCase());
    const ownerName = ownerMember ? ownerMember.name : (g.ownerUsername || "Kepala Sekolah");

    return `
      <tr class="${isCurrent ? 'current-group-row' : ''}" onclick="openInspectGroupModal('${g.id}')" style="cursor: pointer;" title="Klik untuk melihat detail grup & profil anggotanya">
        <td class="text-center"><strong>${rankBadge}</strong></td>
        <td>
          <div style="font-weight: 700; color: var(--text-main); display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
            <span>${escapeHtml(g.name)}</span>
            ${isCurrent ? '<span class="you-badge">(Grup Anda)</span>' : '<span style="font-size:0.7rem;color:#EA580C;background:#FFF4EE;border:1px solid #FFD6C4;padding:1px 6px;border-radius:6px;font-weight:700;">🔍 Inspect</span>'}
          </div>
          ${g.equippedTitle ? `<span class="group-equipped-title-badge" style="font-size: 0.7rem; padding: 0.1rem 0.45rem; margin-top: 0.2rem; display: inline-flex;"><i class="fa-solid fa-award"></i> ${escapeHtml(g.equippedTitle)}</span>` : ""}
        </td>
        <td>${escapeHtml(ownerName)}</td>
        <td class="text-center">${g.members ? g.members.length : 0}/30</td>
        <td class="text-center">Lvl ${g.level || 1}</td>
        <td class="text-center">🔥 ${g.streakDays || 0} Hari</td>
        <td class="text-right"><strong>${(g.exp || 0).toLocaleString()} EXP</strong></td>
      </tr>
    `;
  }).join("");
}

// ==========================================
// 15.1 INSPECT CLAN & PROFIL STATISTIK ANGGOTA (ALA COC)
// ==========================================
async function openInspectGroupModal(groupId) {
  const groups = getStoredGroups();
  let g = groups.find(x => x.id === groupId);
  if (!g) return;

  const titleEl = document.getElementById('inspectClanName');
  const subEl = document.getElementById('inspectClanSub');
  const bodyEl = document.getElementById('inspectClanBody');
  if (!bodyEl) return;

  if (titleEl) titleEl.innerText = g.name;
  if (subEl) subEl.innerText = `Level ${g.level || 1} • ${(g.exp || 0).toLocaleString()} EXP • 🔥 ${g.streakDays || 1} Hari Streak`;

  const isMyGroup = currentGroup && currentGroup.id === g.id;
  const members = Array.isArray(g.members) ? g.members : [];

  const membersHtml = members.length === 0
    ? '<p style="color:#7A6F6E; text-align:center; padding:1rem;">Belum ada data anggota.</p>'
    : members.map((m, i) => {
        const rm = getRoleMeta(m.role || 'siswa');
        const mName = m.name || m.displayName || m.username;
        const safeUser = escapeHtml(m.username);
        const safeName = escapeHtml(mName);
        return `
          <div onclick="openMemberProfileStatsModal('${safeUser}', '${safeName}', '${escapeHtml(rm.label)}')"
               style="display:flex; align-items:center; justify-content:space-between; padding:0.7rem 0.9rem; background:#FAF8F5; border:1px solid #EDE7E1; border-radius:12px; cursor:pointer; transition:all 0.2s;"
               onmouseover="this.style.borderColor='#FF7A45'; this.style.background='#FFF4EE';"
               onmouseout="this.style.borderColor='#EDE7E1'; this.style.background='#FAF8F5';">
            <div style="display:flex; align-items:center; gap:0.75rem;">
              <div style="width:36px; height:36px; border-radius:50%; background:#FFE8DF; color:#EA580C; font-weight:800; display:flex; align-items:center; justify-content:center;">
                ${safeName.charAt(0).toUpperCase()}
              </div>
              <div>
                <div style="font-weight:800; font-size:0.9rem; color:#2D2424;">${safeName}</div>
                <div style="font-size:0.75rem; color:#7A6F6E;">@${safeUser} • <span style="font-weight:700; color:${rm.color || '#EA580C'};">${rm.icon || ''} ${escapeHtml(rm.label)}</span></div>
              </div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:0.78rem; font-weight:800; color:#EA580C;">${(m.contributionExp || m.damageContributed || 0).toLocaleString()} PTS</div>
              <div style="font-size:0.7rem; color:#8A7B7A;">Lihat Profil ➔</div>
            </div>
          </div>
        `;
      }).join('');

  bodyEl.innerHTML = `
    <div style="background:#FFFDF9; border:1.5px solid #FFE4D6; border-radius:14px; padding:0.9rem 1rem; margin-bottom:1rem;">
      <div style="font-size:0.84rem; color:#5C4E4E; line-height:1.5; margin-bottom:0.6rem;">
        ${escapeHtml(g.description || g.motto || 'Kelompok belajar aktif pejuang NIP CPNS.')}
      </div>
      <div style="display:flex; gap:0.75rem; flex-wrap:wrap; font-size:0.78rem; font-weight:700; color:#7A6F6E;">
        <span>👥 ${members.length} / 30 Anggota</span>
        <span>👑 Kepala Sekolah: ${escapeHtml(g.ownerUsername || '-')}</span>
        <span>🔑 Kode: <code>${escapeHtml(g.code || '-')}</code></span>
      </div>
      ${!isMyGroup && currentGroup ? `
        <div style="margin-top:0.75rem; padding:0.5rem 0.75rem; background:#F1F5F9; border-radius:10px; font-size:0.76rem; color:#475569; font-weight:600;">
          <i class="fa-solid fa-lock"></i> Sistem 1 Pelajar = 1 Grup (Clan). Keluar dari grup Anda saat ini jika ingin bergabung ke grup ini.
        </div>
      ` : ''}
    </div>
    <h4 style="margin:0 0 0.65rem; font-size:0.88rem; color:#2D2424;">
      <i class="fa-solid fa-users" style="color:#FF7A45;"></i> Daftar Anggota (${members.length}) — Klik anggota untuk lihat statistik
    </h4>
    <div style="display:flex; flex-direction:column; gap:0.55rem;">
      ${membersHtml}
    </div>
  `;

  showModal('modalInspectClan');
}

async function openMemberProfileStatsModal(username, displayName, roleLabel) {
  const nameEl = document.getElementById('memberPubName');
  const subEl = document.getElementById('memberPubSub');
  const bodyEl = document.getElementById('memberPubBody');
  if (!bodyEl) return;

  if (nameEl) nameEl.innerText = displayName || username;
  if (subEl) subEl.innerText = `@${username} • ${roleLabel || 'Pelajar'}`;
  bodyEl.innerHTML = `<div style="text-align:center; padding:1.5rem; color:#7A6F6E;"><i class="fa-solid fa-spinner fa-spin"></i> Memuat statistik pelajar...</div>`;
  showModal('modalMemberPublicProfile');

  let stats = null;
  if (typeof fetchMemberPublicStatsFromSupabase === 'function') {
    stats = await fetchMemberPublicStatsFromSupabase(username);
  }

  const level = (stats && stats.level) || 1;
  const exp = (stats && stats.currentExp) || 0;
  const streak = (stats && stats.streakDays) || 0;
  const solved = (stats && stats.totalQuestionsSolved) || 0;
  const correct = (stats && stats.totalCorrect) || 0;
  const acc = solved > 0 ? Math.round((correct / solved) * 100) : 0;
  const bestTo = stats && stats.bestTryout;
  const lastTo = stats && stats.lastTryout;

  bodyEl.innerHTML = `
    <div style="display:flex; align-items:center; gap:0.9rem; margin-bottom:1rem; padding:0.85rem; background:#FAF8F5; border:1px solid #EDE7E1; border-radius:14px;">
      <div style="width:54px; height:54px; border-radius:50%; background:${(stats && stats.avatarBg) || '#FFE8DF'}; color:${(stats && stats.avatarColor) || '#EA580C'}; font-size:1.35rem; font-weight:900; display:flex; align-items:center; justify-content:center; flex-shrink:0;">
        ${(displayName || username).charAt(0).toUpperCase()}
      </div>
      <div>
        <div style="font-size:1.05rem; font-weight:800; color:#2D2424;">${escapeHtml(displayName || username)}</div>
        <div style="font-size:0.8rem; color:#7A6F6E; font-weight:600;">Level ${level} • ${exp.toLocaleString()} EXP • 🔥 ${streak} Hari Streak</div>
      </div>
    </div>

    <div style="display:grid; grid-template-columns:repeat(2, 1fr); gap:0.65rem; margin-bottom:1rem;">
      <div style="background:#FFFDF9; border:1px solid #FFE4D6; border-radius:12px; padding:0.7rem;">
        <div style="font-size:0.7rem; font-weight:800; color:#8A7B7A; text-transform:uppercase;">Soal Selesai</div>
        <div style="font-size:1.1rem; font-weight:800; color:#2D2424;">${solved.toLocaleString()} Butir</div>
      </div>
      <div style="background:#ECFDF5; border:1px solid #A7F3D0; border-radius:12px; padding:0.7rem;">
        <div style="font-size:0.7rem; font-weight:800; color:#047857; text-transform:uppercase;">Tingkat Akurasi</div>
        <div style="font-size:1.1rem; font-weight:800; color:#065F46;">${acc}%</div>
      </div>
      <div style="background:#EFF6FF; border:1px solid #BFDBFE; border-radius:12px; padding:0.7rem;">
        <div style="font-size:0.7rem; font-weight:800; color:#1D4ED8; text-transform:uppercase;">Skor TO Terbaik</div>
        <div style="font-size:1.1rem; font-weight:800; color:#1E40AF;">${bestTo ? `${bestTo.total_score} Poin` : '-'}</div>
      </div>
      <div style="background:#F5F3FF; border:1px solid #DDD6FE; border-radius:12px; padding:0.7rem;">
        <div style="font-size:0.7rem; font-weight:800; color:#6D28D9; text-transform:uppercase;">TO Terakhir</div>
        <div style="font-size:1.1rem; font-weight:800; color:#5B21B6;">${lastTo ? `${lastTo.totalScore} Poin` : '-'}</div>
      </div>
    </div>

    <div style="text-align:right;">
      <button type="button" class="btn-modal-cancel" onclick="hideModal('modalMemberPublicProfile')">Tutup</button>
    </div>
  `;
}

let _lastSyncedPostsGroupId = null;

async function syncGroupPostsFromCloud(groupId, force = false) {
  if (!groupId || typeof getSupabase !== "function") return;
  if (!force && _lastSyncedPostsGroupId === groupId) return;
  const sb = getSupabase();
  if (!sb) return;

  try {
    const { data, error } = await sb
      .from("group_posts")
      .select("*")
      .eq("group_id", groupId)
      .order("created_at", { ascending: false })
      .limit(50);

    if (!error && Array.isArray(data)) {
      _lastSyncedPostsGroupId = groupId;
      const localPosts = getStoredPosts();
      const otherGroupPosts = localPosts.filter(p => p.groupId !== groupId);
      const currentGroupLocal = localPosts.filter(p => p.groupId === groupId);

      const mappedCloud = data.map(row => {
        const att = row.attachment_data || {};
        return {
          id: row.id,
          groupId: row.group_id,
          authorUsername: row.author_username,
          authorName: row.author_name || row.author_username,
          authorRole: row.author_role || "siswa",
          type: row.post_type || "general",
          title: att.title || att.pilar || "",
          options: att.options || null,
          content: row.content || "",
          spoiler: att.spoiler || null,
          quizRoomCode: att.quizRoomCode || null,
          createdAt: row.created_at || new Date().toISOString(),
          likes: Array.isArray(row.liked_by) ? row.liked_by : [],
          comments: []
        };
      });

      // Pertahankan post lokal yang belum masuk cloud (jika ada)
      const mergedForGroup = [...mappedCloud];
      currentGroupLocal.forEach(lp => {
        const exists = mergedForGroup.some(cp =>
          cp.id === lp.id ||
          (cp.authorUsername === lp.authorUsername && cp.content === lp.content && Math.abs(new Date(cp.createdAt) - new Date(lp.createdAt)) < 60000)
        );
        if (!exists) mergedForGroup.push(lp);
      });

      saveStoredPosts([...mergedForGroup, ...otherGroupPosts]);
      if (currentGroup && currentGroup.id === groupId) {
        renderGroupFeed(currentGroup);
      }
    }
  } catch (err) {
    console.warn("Sync group_posts from cloud notice:", err);
  }
}

function renderGroupFeed(g) {
  const container = document.getElementById("postsStream") || document.getElementById("feedPostsList");
  if (!container || !g) return;

  // Trigger cloud sync di latar belakang jika belum sinkron untuk grup ini
  if (_lastSyncedPostsGroupId !== g.id) {
    syncGroupPostsFromCloud(g.id);
  }

  let posts = getStoredPosts().filter(p => p.groupId === g.id);

  // Filter berdasarkan chip aktif
  if (currentFeedFilter && currentFeedFilter !== "all") {
    posts = posts.filter(p => {
      const t = (p.type || "general").toLowerCase();
      if (currentFeedFilter === "general") return t === "general" || t === "discussion" || t === "tips";
      if (currentFeedFilter === "quiz_invite") return t === "quiz_invite" || t === "quiz_share";
      return t === currentFeedFilter;
    });
  }

  posts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (posts.length === 0) {
    container.innerHTML = `
      <div class="empty-feed-placeholder">
        <i class="fa-solid fa-feather-pointed"></i>
        <p>${currentFeedFilter === "all"
          ? "Belum ada postingan di kelas ini. Jadilah yang pertama menyapa atau bertanya soal!"
          : "Belum ada postingan pada kategori filter ini."}</p>
      </div>
    `;
    return;
  }

  const userMember = (g.members || []).find(m => m.username && m.username.toLowerCase() === currentUser.username.toLowerCase());
  const myRole = userMember ? userMember.role : "siswa";
  const isModOrKepsek = myRole === "kepsek" || myRole === "wakepsek" || (g.ownerUsername && g.ownerUsername.toLowerCase() === currentUser.username.toLowerCase());

  container.innerHTML = posts.map(p => {
    const rMeta = getRoleMeta(p.authorRole || "siswa");
    const likesArr = Array.isArray(p.likes) ? p.likes : [];
    const isLiked = likesArr.includes(currentUser.username);
    const canDelete = isModOrKepsek || (p.authorUsername && p.authorUsername.toLowerCase() === currentUser.username.toLowerCase());

    let typeBadgeHtml = `<span class="post-type-badge">💬 Diskusi</span>`;
    if (p.type === "question") typeBadgeHtml = `<span class="post-type-badge" style="background:#FEF3C7; color:#B45309;">❓ Tanya Soal</span>`;
    else if (p.type === "tips") typeBadgeHtml = `<span class="post-type-badge" style="background:#ECFDF5; color:#047857;">💡 Tips Trik</span>`;
    else if (p.type === "quiz_invite" || p.type === "quiz_share") typeBadgeHtml = `<span class="post-type-badge" style="background:#EDE9FE; color:#6D28D9;">🎮 Quiz Arena</span>`;

    const optionsHtml = (p.options && Object.keys(p.options).length > 0)
      ? `<div style="display:flex; flex-direction:column; gap:0.35rem; margin:0.65rem 0 0.85rem; padding:0.75rem; background:#FAF8F5; border:1px solid #EDE7E1; border-radius:12px;">
          ${Object.entries(p.options).map(([k, v]) => `
            <div style="font-size:0.86rem; color:var(--text-main);"><strong style="color:#EA580C;">${escapeHtml(k)}.</strong> ${escapeHtml(v)}</div>
          `).join("")}
        </div>`
      : "";

    return `
      <div class="post-card" id="post_${escapeHtml(p.id)}" style="background:var(--bg-card); border:1.5px solid var(--bg-card-border); border-radius:var(--radius-lg); padding:1.25rem; box-shadow:var(--shadow-card); margin-bottom:1rem;">
        <div class="post-card-header">
          <div class="post-author-wrap">
            <div class="post-user-avatar" style="width:40px; height:40px; font-size:0.9rem;">${getInitials(p.authorName || p.authorUsername)}</div>
            <div>
              <div style="display: flex; align-items: center; gap: 0.45rem; flex-wrap: wrap;">
                <strong style="color:var(--text-main); font-size:0.95rem;">${escapeHtml(p.authorName || p.authorUsername)}</strong>
                <span class="role-chip ${rMeta.badgeClass}" style="font-size:0.7rem; padding:0.1rem 0.45rem;">${rMeta.icon} ${rMeta.label}</span>
              </div>
              <span style="font-size:0.76rem; color:var(--text-muted);">${formatDate(p.createdAt)}</span>
            </div>
          </div>
          ${typeBadgeHtml}
        </div>
        ${p.title ? `<h4 style="font-size:0.95rem; font-weight:800; color:var(--text-main); margin:0 0 0.4rem;">${escapeHtml(p.title)}</h4>` : ""}
        <div class="post-card-content">${escapeHtml(p.content).replace(/\n/g, "<br>")}</div>
        ${optionsHtml}
        ${p.spoiler ? `
          <div class="post-spoiler-box" style="margin-bottom:0.85rem; background:#FFFBEB; border:1px solid #FDE68A; border-radius:10px; padding:0.65rem 0.85rem;">
            <details>
              <summary style="cursor:pointer; font-weight:700; font-size:0.84rem; color:#B45309;">💡 Buka Pembahasan / Jawaban</summary>
              <div class="spoiler-inner" style="margin-top:0.5rem; font-size:0.86rem; color:#78350F; line-height:1.5;">${escapeHtml(p.spoiler).replace(/\n/g, "<br>")}</div>
            </details>
          </div>
        ` : ""}
        ${p.quizRoomCode ? `
          <div class="quiz-invite-box" style="margin-bottom:0.85rem;">
            <div style="font-weight: 700; color:#FFF;">🎮 Undangan Room Quiz: ${escapeHtml(p.quizRoomCode)}</div>
            <a href="quiz.html?join=${encodeURIComponent(p.quizRoomCode)}" class="btn-onboard primary" style="display: inline-flex; margin-top: 0.6rem; text-decoration: none;">
              🚀 Masuk ke Room Quiz
            </a>
          </div>
        ` : ""}
        <div class="post-card-actions">
          <button type="button" class="btn-post-action ${isLiked ? "liked" : ""}" onclick="toggleLikePost('${escapeHtml(p.id)}')" style="cursor:pointer; display:inline-flex; align-items:center; gap:0.35rem; color:${isLiked ? "#EF4444" : "var(--text-muted)"}; font-weight:700;">
            <i class="fa-${isLiked ? "solid" : "regular"} fa-heart"></i>
            <span>${likesArr.length} Suka</span>
          </button>
          ${canDelete ? `
            <button type="button" class="btn-post-action" onclick="deleteGroupPost('${escapeHtml(p.id)}')" style="cursor:pointer; display:inline-flex; align-items:center; gap:0.35rem; color:#DC2626; margin-left:auto; font-weight:600;">
              <i class="fa-regular fa-trash-can"></i> Hapus
            </button>
          ` : ""}
        </div>
      </div>
    `;
  }).join("");
}

async function toggleLikePost(postId) {
  if (!currentGroup || !currentUser) return;
  const posts = getStoredPosts();
  const idx = posts.findIndex(p => p.id === postId);
  if (idx === -1) return;

  if (!Array.isArray(posts[idx].likes)) posts[idx].likes = [];
  const u = currentUser.username;
  const uIdx = posts[idx].likes.indexOf(u);
  if (uIdx === -1) {
    posts[idx].likes.push(u);
  } else {
    posts[idx].likes.splice(uIdx, 1);
  }
  saveStoredPosts(posts);
  renderGroupFeed(currentGroup);

  if (typeof getSupabase === "function") {
    const sb = getSupabase();
    if (sb) {
      sb.from("group_posts")
        .update({ liked_by: posts[idx].likes, likes_count: posts[idx].likes.length })
        .eq("id", postId)
        .then(() => {})
        .catch(() => {});
    }
  }
}

async function deleteGroupPost(postId) {
  if (!currentGroup) return;
  if (!confirm("Hapus postingan ini dari papan diskusi?")) return;

  const posts = getStoredPosts().filter(p => p.id !== postId);
  saveStoredPosts(posts);
  renderGroupFeed(currentGroup);

  if (typeof getSupabase === "function") {
    const sb = getSupabase();
    if (sb) {
      sb.from("group_posts").delete().eq("id", postId).then(() => {}).catch(() => {});
    }
  }
}

window.toggleLikePost = toggleLikePost;
window.deleteGroupPost = deleteGroupPost;

// Cek URL params untuk shared posts
function checkUrlParamsForSharedPosts() {
  const urlParams = new URLSearchParams(window.location.search);
  const action = urlParams.get("action");

  if (action === "share_quiz" && currentGroup) {
    const roomCode = urlParams.get("room");
    if (roomCode) {
      createNewPost(
        "quiz_invite",
        `Undangan Room Quiz: ${roomCode}`,
        `Ayo teman-teman, aku baru saja membuka room simulasi "${roomCode}". Mari masuk dan uji kecepatan bersama!`,
        null,
        roomCode
      );
      window.history.replaceState({}, document.title, window.location.pathname);
      alert(`Undangan Room Quiz "${roomCode}" berhasil diposting ke feed grup!`);
    }
  }
}

async function createNewPost(type, title, content, spoiler, quizRoomCode, optionsObj) {
  if (!currentGroup) return;

  const isBanned = (currentGroup.status === 'Banned' || isGroupBanned(currentGroup.id) || isGroupBanned(currentGroup.code) || isGroupBanned(currentGroup.name));
  if (isBanned) {
    alert("⛔ KELOMPOK DIBEKUKAN: Kelompok belajar ini sedang di-banned oleh Administrator. Tidak dapat membuat postingan baru.");
    return;
  }

  const cleanContent = (content || "").trim();
  if (!cleanContent) {
    alert("Tulis isi diskusi atau pertanyaan terlebih dahulu!");
    return;
  }

  const userMember = (currentGroup.members || []).find(m => m.username && m.username.toLowerCase() === currentUser.username.toLowerCase());
  const role = userMember ? userMember.role : "siswa";
  const authorName = currentUser.displayName || currentUser.name || currentUser.username;

  const newPost = {
    id: `post_${Date.now()}`,
    groupId: currentGroup.id,
    authorUsername: currentUser.username,
    authorName: authorName,
    authorRole: role,
    type: type || "general",
    title: title ? title.trim() : "",
    options: optionsObj || null,
    content: cleanContent,
    spoiler: spoiler ? spoiler.trim() : null,
    quizRoomCode: quizRoomCode ? quizRoomCode.trim() : null,
    createdAt: new Date().toISOString(),
    likes: [],
    comments: []
  };

  // Simpan ke Supabase Cloud terlebih dahulu jika terhubung agar mendapat UUID resmi & sinkron lintas perangkat
  if (typeof getSupabase === "function") {
    const sb = getSupabase();
    if (sb) {
      try {
        const { data, error } = await sb
          .from("group_posts")
          .insert([{
            group_id: currentGroup.id,
            author_username: currentUser.username,
            author_name: authorName,
            author_role: role,
            post_type: newPost.type,
            content: newPost.content,
            attachment_data: {
              title: newPost.title,
              options: newPost.options,
              spoiler: newPost.spoiler,
              quizRoomCode: newPost.quizRoomCode
            },
            likes_count: 0,
            liked_by: []
          }])
          .select()
          .maybeSingle();

        if (!error && data && data.id) {
          newPost.id = data.id;
          if (data.created_at) newPost.createdAt = data.created_at;
        }
      } catch (err) {
        console.warn("Create group_post cloud notice:", err);
      }
    }
  }

  const posts = getStoredPosts();
  posts.unshift(newPost);
  saveStoredPosts(posts);

  renderGroupFeed(currentGroup);
}

// ==========================================
// 16. OPERASI BUAT & GABUNG GRUP
// ==========================================
async function joinGroupByCode(code) {
  if (!code || !code.trim()) return;
  const cleanCode = code.trim().toUpperCase();

  if (currentGroup && currentGroup.code && currentGroup.code.toUpperCase() !== cleanCode) {
    alert(`Sistem 1 Pelajar = 1 Grup (Clan): Anda masih tergabung di "${currentGroup.name}". Silakan keluar dari grup Anda terlebih dahulu untuk bergabung ke grup lain.`);
    return;
  }

  // 1. Selalu cek langsung ke Supabase Cloud terlebih dahulu agar lintas perangkat (laptop teman) selalu ketemu!
  let groups = getStoredGroups();
  let target = null;

  if (typeof getSupabase === 'function') {
    const sb = getSupabase();
    if (sb) {
      try {
        const { data: cloudG, error } = await sb
          .from('study_groups')
          .select('*')
          .ilike('code', cleanCode)
          .maybeSingle();

        if (!error && cloudG) {
          // Tarik anggota terkini dari tabel group_members
          let cloudMembers = [];
          const { data: mRows } = await sb.from('group_members').select('*').eq('group_id', cloudG.id);
          if (Array.isArray(mRows)) {
            cloudMembers = mRows.map(m => ({
              username: String(m.username).toLowerCase(),
              name: m.display_name || m.username,
              role: m.role === 'owner' ? 'kepsek' : (m.role || 'siswa'),
              joinedAt: m.joined_at || new Date().toISOString(),
              damageContributed: m.contribution_exp || 0,
              avgScore: 0
            }));
          }

          const ownerU = String(cloudG.owner_username || '').toLowerCase();
          if (ownerU && !cloudMembers.some(m => m.username === ownerU)) {
            cloudMembers.unshift({
              username: ownerU,
              name: cloudG.owner_name || ownerU,
              role: 'kepsek',
              joinedAt: cloudG.created_at || new Date().toISOString(),
              damageContributed: 0,
              avgScore: 0
            });
          }

          const mappedGroup = {
            id: cloudG.id,
            code: cloudG.code,
            name: cloudG.name,
            motto: cloudG.description || 'Bersama tembus NIP!',
            equippedTitle: null,
            ownerUsername: ownerU,
            ownerName: cloudG.owner_name || ownerU,
            level: cloudG.level || 1,
            exp: cloudG.current_exp || 0,
            expTarget: 2000 + ((cloudG.level || 1) - 1) * 1000,
            streakDays: cloudG.streak_days || 1,
            maxMembers: cloudG.max_members || 30,
            announcement: cloudG.announcement || "Selamat datang di markas belajar! Mari saling dukung dan drill soal setiap hari.",
            status: cloudG.is_banned ? 'Banned' : (cloudG.status || 'Aktif'),
            members: cloudMembers
          };

          const existingIdx = groups.findIndex(g => g.id === mappedGroup.id || (g.code && g.code.toUpperCase() === cleanCode));
          if (existingIdx === -1) {
            groups.push(mappedGroup);
          } else {
            groups[existingIdx] = mappedGroup;
          }
          target = mappedGroup;
        }
      } catch (e) {
        console.warn('Supabase lookup group by code failed:', e);
      }
    }
  }

  // Fallback ke cache lokal jika offline
  if (!target) {
    target = groups.find(g => g.code && g.code.toUpperCase() === cleanCode);
  }

  if (!target) {
    alert(`Kode grup "${cleanCode}" tidak ditemukan di database! Silakan periksa kembali huruf dan angkanya.`);
    return;
  }

  const isBanned = (target.status === 'Banned' || isGroupBanned(target.id) || isGroupBanned(target.code));
  if (isBanned) {
    alert("⛔ KELOMPOK DIBEKUKAN: Kelompok belajar ini sedang di-banned oleh Administrator dan tidak dapat menerima anggota baru.");
    return;
  }

  const meLower = String(currentUser.username).toLowerCase();
  const meName = currentUser.displayName || currentUser.name || meLower;

  if (target.members && target.members.some(m => m.username.toLowerCase() === meLower)) {
    currentUser.studyGroupId = target.id;
    currentUser.studyGroupCode = target.code;
    currentUser.studyGroup = target.code;
    localStorage.setItem(KEY_CURRENT_USER, JSON.stringify(currentUser));
    saveStoredGroups(groups);
    alert(`Kamu sudah menjadi anggota dari "${target.name}". Membuka markas belajar...`);
    renderApp();
    return;
  }

  if (target.members && target.members.length >= (target.maxMembers || 30)) {
    alert("Maaf, kelompok belajar ini sudah penuh (maksimal 30 anggota)!");
    return;
  }

  if (!target.members) target.members = [];

  target.members.push({
    username: meLower,
    name: meName,
    role: "siswa",
    joinedAt: new Date().toISOString(),
    damageContributed: 0,
    avgScore: 0
  });

  saveStoredGroups(groups);
  currentUser.studyGroupId = target.id;
  currentUser.studyGroupCode = target.code;
  currentUser.studyGroup = target.code;
  currentUser.groupRole = "siswa";
  localStorage.setItem(KEY_CURRENT_USER, JSON.stringify(currentUser));

  try {
    const pKey = `cpns_profile_${meLower}`;
    const pRaw = localStorage.getItem(pKey);
    const pObj = pRaw ? JSON.parse(pRaw) : {};
    pObj.studyGroup = target.code;
    pObj.study_group = target.code;
    pObj.groupRole = "siswa";
    localStorage.setItem(pKey, JSON.stringify(pObj));
  } catch (e) {}

  // Simpan relasi ke 3 tabel Supabase: group_members, study_groups, dan profiles
  if (typeof getSupabase === 'function') {
    const sb = getSupabase();
    if (sb) {
      try {
        await sb.from('group_members').upsert([{
          group_id: target.id,
          username: meLower,
          display_name: meName,
          role: 'siswa',
          contribution_exp: 0
        }], { onConflict: 'group_id,username' });

        await sb.from('study_groups').update({ member_count: target.members.length }).eq('id', target.id);
        await sb.from('profiles').update({ study_group: target.code, group_role: 'siswa' }).ilike('username', meLower);
      } catch (e) {
        console.warn('Supabase join group sync notice:', e);
      }
    }
  }

  alert(`Selamat datang di "${target.name}"! Kamu bergabung sebagai Siswa Berjuang.`);
  if (typeof logUserActivity === 'function') {
    logUserActivity('GROUP_JOIN', `Bergabung ke Grup Belajar "${target.name}" (Kode: ${target.code})`, {
      category: 'GRUP',
      metadata: { groupId: target.id, groupCode: target.code, groupName: target.name }
    });
  }
  renderApp();
}

async function createNewGroup(name, motto) {
  if (currentGroup) {
    alert(`Sistem 1 Pelajar = 1 Grup (Clan): Anda sudah tergabung di "${currentGroup.name}". Silakan keluar dari grup Anda terlebih dahulu untuk membuat grup baru.`);
    return;
  }
  if (!name || !name.trim()) {
    alert("Nama grup belajar tidak boleh kosong!");
    return;
  }

  const ownerUsername = String(currentUser.username).trim().toLowerCase();
  const ownerDisplayName = currentUser.displayName || currentUser.name || ownerUsername;

  // Nama grup TIDAK unik: grup memiliki ID unik dan Kode Akses unik tersendiri
  const groups = getStoredGroups();
  const newCode = generateGroupCode(name.trim(), groups);
  const newId = `grp_${Date.now()}_${Math.floor(100 + Math.random() * 900)}`;

  const newGroup = {
    id: newId,
    code: newCode,
    name: name.trim(),
    motto: motto ? motto.trim() : "Bersama tembus NIP!",
    equippedTitle: null,
    ownerUsername: ownerUsername,
    ownerName: ownerDisplayName,
    level: 1,
    exp: 100,
    expTarget: 2000,
    streakDays: 1,
    maxMembers: 30,
    announcement: "Selamat datang di markas belajar! Mari saling dukung dan drill soal setiap hari.",
    announcementUpdatedBy: ownerUsername,
    announcementUpdatedAt: new Date().toISOString(),
    status: "Aktif",
    members: [
      {
        username: ownerUsername,
        name: ownerDisplayName,
        role: "kepsek", // Pembuat otomatis jadi Kepala Sekolah
        joinedAt: new Date().toISOString(),
        damageContributed: 0,
        avgScore: 0
      }
    ]
  };

  // 1. Simpan ke Supabase Cloud terlebih dahulu agar langsung bisa dicari oleh teman di perangkat lain!
  if (typeof getSupabase === 'function') {
    const sb = getSupabase();
    if (sb) {
      try {
        const { error: insertErr } = await sb.from('study_groups').insert([{
          id: newGroup.id,
          name: newGroup.name,
          code: newGroup.code,
          owner_username: ownerUsername,
          owner_name: ownerDisplayName,
          description: newGroup.motto,
          member_count: 1,
          max_members: 30,
          level: 1,
          current_exp: 100,
          streak_days: 1,
          announcement: newGroup.announcement,
          status: 'Aktif'
        }]);

        if (insertErr) {
          console.error('❌ [Supabase] Gagal menyimpan grup ke cloud:', insertErr);
          alert(`⚠️ Gagal menyimpan grup ke database cloud Supabase: ${insertErr.message}\n\nPastikan tabel study_groups sudah aktif di Supabase.`);
          return;
        }

        // Insert owner ke tabel relasi group_members
        await sb.from('group_members').upsert([{
          group_id: newGroup.id,
          username: ownerUsername,
          display_name: ownerDisplayName,
          role: 'kepsek',
          contribution_exp: 0
        }], { onConflict: 'group_id,username' });

        // Update kolom study_group & group_role di tabel profiles
        await sb.from('profiles').update({
          study_group: newGroup.code,
          group_role: 'kepsek'
        }).ilike('username', ownerUsername);
      } catch (err) {
        console.error('Supabase create group exception:', err);
      }
    }
  }

  groups.push(newGroup);
  saveStoredGroups(groups);

  currentUser.studyGroupId = newGroup.id;
  currentUser.studyGroupCode = newGroup.code;
  currentUser.studyGroup = newGroup.code;
  currentUser.groupRole = "kepsek";
  localStorage.setItem(KEY_CURRENT_USER, JSON.stringify(currentUser));

  try {
    const pKey = `cpns_profile_${ownerUsername}`;
    const pRaw = localStorage.getItem(pKey);
    const pObj = pRaw ? JSON.parse(pRaw) : {};
    pObj.studyGroup = newGroup.code;
    pObj.study_group = newGroup.code;
    pObj.groupRole = "kepsek";
    localStorage.setItem(pKey, JSON.stringify(pObj));
  } catch (e) {}

  alert(`✅ Kelompok belajar "${newGroup.name}" berhasil dibuat & tersimpan di database cloud!\n\n• Kode Undangan: ${newCode}\n• Owner (Kepala Sekolah): ${ownerDisplayName} (@${ownerUsername})\n\nTemanmu sekarang bisa langsung bergabung menggunakan kode ${newCode} dari perangkat mana pun!`);
  if (typeof logUserActivity === 'function') {
    logUserActivity('GROUP_CREATE', `Membuat Grup Belajar baru "${newGroup.name}" (Kode: ${newCode})`, {
      category: 'GRUP',
      metadata: { groupId: newGroup.id, groupCode: newCode, groupName: newGroup.name }
    });
  }
  renderApp();
}

function generateGroupCode(name, existingGroups) {
  const clean = name.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  const prefix = clean.substring(0, 4) || "SKD";
  const groups = existingGroups || getStoredGroups();
  let code = "";
  let isUnique = false;
  let attempts = 0;

  while (!isUnique && attempts < 100) {
    const rand = Math.floor(1000 + Math.random() * 9000);
    code = `${prefix}${rand}`;
    if (!groups.some(g => g.code && g.code.toUpperCase() === code)) {
      isUnique = true;
    }
    attempts++;
  }
  return code || `CPNS${Date.now().toString().slice(-4)}`;
}

function checkGroupLevelUp(group) {
  let target = group.expTarget || 2000;
  if (group.exp >= target) {
    group.level = (group.level || 1) + 1;
    group.exp = group.exp - target;
    group.expTarget = Math.round(target * 1.5);
    alert(`🎉 SELAMAT! Kelompok belajar "${group.name}" NAIK KE LEVEL ${group.level}!`);
  }
}

// ==========================================
// 17. EVENT LISTENERS & MODAL BINDINGS
// ==========================================
function setupEventListeners() {
  // Modal Buat Grup
  const btnOpenCreate = document.getElementById("btnOpenCreateGroupModal");
  const modalCreate = document.getElementById("modalCreateGroup");
  const btnCloseCreate = document.getElementById("btnCloseCreateGroupModal");
  const btnCancelCreate = document.getElementById("btnCancelCreateGroup");
  const formCreate = document.getElementById("formCreateGroup");

  if (btnOpenCreate && modalCreate) {
    btnOpenCreate.addEventListener("click", () => showModal(modalCreate));
  }
  if (btnCloseCreate && modalCreate) {
    btnCloseCreate.addEventListener("click", () => hideModal(modalCreate));
  }
  if (btnCancelCreate && modalCreate) {
    btnCancelCreate.addEventListener("click", () => hideModal(modalCreate));
  }
  if (formCreate) {
    formCreate.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = (document.getElementById("inputGroupName") || document.getElementById("inputNewGroupName")).value;
      const motto = (document.getElementById("inputGroupDesc") || document.getElementById("inputNewGroupMotto")).value;
      createNewGroup(name, motto);
      hideModal(modalCreate);
    });
  }

  // Modal Gabung Grup via Kode
  const btnOpenJoin = document.getElementById("btnOpenJoinGroupModal");
  const modalJoin = document.getElementById("modalJoinGroup");
  const btnCloseJoin = document.getElementById("btnCloseJoinGroupModal");
  const btnCancelJoin = document.getElementById("btnCancelJoinGroup");
  const formJoin = document.getElementById("formJoinGroup");

  if (btnOpenJoin && modalJoin) {
    btnOpenJoin.addEventListener("click", () => showModal(modalJoin));
  }
  if (btnCloseJoin && modalJoin) {
    btnCloseJoin.addEventListener("click", () => hideModal(modalJoin));
  }
  if (btnCancelJoin && modalJoin) {
    btnCancelJoin.addEventListener("click", () => hideModal(modalJoin));
  }
  if (formJoin) {
    formJoin.addEventListener("submit", (e) => {
      e.preventDefault();
      const code = (document.getElementById("inputJoinCode") || document.getElementById("inputJoinGroupCode")).value;
      joinGroupByCode(code);
      hideModal(modalJoin);
    });
  }

  // Salin Kode Grup
  const btnCopy = document.getElementById("btnCopyInviteCode") || document.getElementById("btnCopyGroupCode");
  if (btnCopy) {
    btnCopy.addEventListener("click", () => {
      if (currentGroup && currentGroup.code) {
        navigator.clipboard.writeText(currentGroup.code).then(() => {
          alert(`Kode kelompok "${currentGroup.code}" berhasil disalin!`);
        });
      }
    });
  }

  // Pengaturan Grup (Ganti Nama, Equipped Title, Leave)
  const btnGroupSettings = document.getElementById("btnGroupSettings");
  const modalGroupSettings = document.getElementById("modalGroupSettings");
  const btnCloseGroupSettings = document.getElementById("btnCloseGroupSettingsModal");
  const formUpdateInfo = document.getElementById("formUpdateGroupInfo");

  if (btnGroupSettings) {
    btnGroupSettings.addEventListener("click", openGroupSettingsModal);
  }
  if (btnCloseGroupSettings && modalGroupSettings) {
    btnCloseGroupSettings.addEventListener("click", () => hideModal(modalGroupSettings));
  }
  if (formUpdateInfo) {
    formUpdateInfo.addEventListener("submit", (e) => {
      e.preventDefault();
      const newName = document.getElementById("inputEditGroupName").value;
      const newMotto = document.getElementById("inputEditGroupMotto").value;
      const newTitle = document.getElementById("selectEquippedTitle").value;
      handleUpdateGroupInfo(newName, newMotto, newTitle);
    });
  }

  // Lemari Prestasi & Gelar Grup
  const btnOpenAch = document.getElementById("btnOpenAchievementsModal");
  const modalAch = document.getElementById("modalGroupAchievements");
  const btnCloseAch = document.getElementById("btnCloseAchievementsModal");

  if (btnOpenAch) {
    btnOpenAch.addEventListener("click", openAchievementsModal);
  }
  if (btnCloseAch && modalAch) {
    btnCloseAch.addEventListener("click", () => hideModal(modalAch));
  }

  // Transfer Otoritas Kepala Sekolah
  const btnOpenTransfer = document.getElementById("btnOpenTransferOwnerModal");
  const modalTransfer = document.getElementById("modalTransferOwnership");
  const btnCloseTransfer = document.getElementById("btnCloseTransferModal");
  const btnCancelTransfer = document.getElementById("btnCancelTransferOwner");
  const formTransfer = document.getElementById("formTransferOwnership");

  if (btnOpenTransfer) {
    btnOpenTransfer.addEventListener("click", openTransferOwnerModal);
  }
  if (btnCloseTransfer && modalTransfer) {
    btnCloseTransfer.addEventListener("click", () => hideModal(modalTransfer));
  }
  if (btnCancelTransfer && modalTransfer) {
    btnCancelTransfer.addEventListener("click", () => hideModal(modalTransfer));
  }
  if (formTransfer) {
    formTransfer.addEventListener("submit", (e) => {
      e.preventDefault();
      const targetUser = document.getElementById("selectNewOwner").value;
      handleTransferOwnership(targetUser);
    });
  }

  // Keluar dari Grup
  const btnLeave = document.getElementById("btnLeaveGroupAction") || document.getElementById("btnLeaveGroup");
  if (btnLeave) {
    btnLeave.addEventListener("click", handleLeaveGroup);
  }

  // Modal Edit Pengumuman (Kepsek & Wakepsek)
  const btnEditNotice = document.getElementById("btnEditNotice") || document.getElementById("btnEditAnnouncement");
  const modalNotice = document.getElementById("modalEditNotice") || document.getElementById("modalEditAnnouncement");
  const btnCloseNotice = document.getElementById("btnCloseEditNoticeModal");
  const btnCancelNotice = document.getElementById("btnCancelEditNotice");
  const formNotice = document.getElementById("formEditNotice") || document.getElementById("formEditAnnouncement");

  if (btnEditNotice && modalNotice) {
    btnEditNotice.addEventListener("click", () => {
      if (!currentGroup) return;
      const inp = document.getElementById("inputNoticeText") || document.getElementById("inputAnnouncementText");
      if (inp) inp.value = currentGroup.announcement || "";
      showModal(modalNotice);
    });
  }
  if (btnCloseNotice && modalNotice) {
    btnCloseNotice.addEventListener("click", () => hideModal(modalNotice));
  }
  if (btnCancelNotice && modalNotice) {
    btnCancelNotice.addEventListener("click", () => hideModal(modalNotice));
  }
  if (formNotice) {
    formNotice.addEventListener("submit", (e) => {
      e.preventDefault();
      const inp = document.getElementById("inputNoticeText") || document.getElementById("inputAnnouncementText");
      const text = inp ? inp.value.trim() : "";
      if (!text) return;

      const groups = getStoredGroups();
      const gIdx = groups.findIndex(g => g.id === currentGroup.id);
      if (gIdx !== -1) {
        groups[gIdx].announcement = text;
        groups[gIdx].announcementUpdatedBy = currentUser.username;
        groups[gIdx].announcementUpdatedAt = new Date().toISOString();
        saveStoredGroups(groups);
        currentGroup = groups[gIdx];
      }

      hideModal(modalNotice);
      renderGroupHub(currentGroup);
    });
  }

  // Close Manage Member Modal
  const btnCloseManage = document.getElementById("btnCloseManageMemberModal");
  const modalManage = document.getElementById("modalManageMember");
  if (btnCloseManage && modalManage) {
    btnCloseManage.addEventListener("click", () => hideModal(modalManage));
  }

  // Tutup Modal Otomatis saat Klik Area Luar (Backdrop Overlay)
  document.querySelectorAll(".modal-overlay").forEach(modal => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        hideModal(modal);
      }
    });
  });

  // Absensi Button
  const btnCheckin = document.getElementById("btnDoCheckin") || document.getElementById("btnDailyCheckin");
  if (btnCheckin) {
    btnCheckin.addEventListener("click", handleDailyCheckin);
  }

  // Battle Boss Button
  const btnBattle = document.getElementById("btnOpenDailyBossBattle") || document.getElementById("btnStartDailyBossBattle") || document.getElementById("btnStartBattleAction");
  if (btnBattle) {
    btnBattle.addEventListener("click", openDailyBossBattle);
  }
  window.openDailyBossBattle = openDailyBossBattle;

  // Finish Battle Button
  const btnFinishBattle = document.getElementById("btnFinishBattle");
  if (btnFinishBattle) {
    btnFinishBattle.addEventListener("click", () => {
      hideModal("modalDailyBossBattle");
      battleSession = null;
      renderApp();
    });
  }

  // Close Battle Modal
  const btnCloseBattle = document.getElementById("btnCloseBattleModal");
  if (btnCloseBattle) {
    btnCloseBattle.addEventListener("click", () => {
      hideModal("modalDailyBossBattle");
      battleSession = null;
    });
  }

  // Navigasi Tab Grup Belajar (Papan Diskusi | Anggota Kelas | Statistik & Leaderboard)
  document.querySelectorAll(".group-tabs-nav .tab-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const targetTabId = btn.dataset.tab;
      if (!targetTabId) return;

      document.querySelectorAll(".group-tabs-nav .tab-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      document.querySelectorAll(".tab-pane").forEach(pane => pane.classList.remove("active"));
      const targetPane = document.getElementById(targetTabId);
      if (targetPane) targetPane.classList.add("active");

      if (targetTabId === "tabMembers" && currentGroup) {
        const searchVal = document.getElementById("searchMemberInput")?.value || "";
        if (typeof renderGroupMembers === "function") renderGroupMembers(currentGroup, searchVal);
      } else if (targetTabId === "tabStats") {
        if (typeof renderLeaderboard === "function") renderLeaderboard();
        if (currentGroup && typeof renderGroupMembers === "function") renderGroupMembers(currentGroup);
      } else if (targetTabId === "tabFeed" && currentGroup) {
        if (typeof renderGroupFeed === "function") renderGroupFeed(currentGroup);
      }
    });
  });

  // Pencarian Anggota di Tab Anggota Kelas
  const searchMemberInput = document.getElementById("searchMemberInput");
  if (searchMemberInput) {
    searchMemberInput.addEventListener("input", (e) => {
      if (currentGroup) renderGroupMembers(currentGroup, e.target.value);
    });
  }

  // Papan Diskusi: Pilih Tipe Post (Diskusi / Tanya Soal / Tips Trik)
  let selectedPostType = "general";
  const questionFields = document.getElementById("questionComposerFields");
  document.querySelectorAll(".post-type-selector .type-pill").forEach(pill => {
    pill.addEventListener("click", () => {
      document.querySelectorAll(".post-type-selector .type-pill").forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      selectedPostType = pill.dataset.type || "general";
      if (questionFields) {
        questionFields.style.display = selectedPostType === "question" ? "flex" : "none";
      }
    });
  });

  // Papan Diskusi: Tombol Publikasikan Post
  const btnPublishPost = document.getElementById("btnPublishPost");
  if (btnPublishPost) {
    btnPublishPost.addEventListener("click", async () => {
      const contentEl = document.getElementById("inputPostContent");
      const contentVal = contentEl ? contentEl.value.trim() : "";
      if (!contentVal) {
        alert("Tulis isi diskusi, pertanyaan, atau tips terlebih dahulu sebelum mempublikasikan!");
        if (contentEl) contentEl.focus();
        return;
      }

      let titleVal = "";
      let spoilerVal = null;
      let optionsObj = null;

      if (selectedPostType === "question") {
        titleVal = (document.getElementById("inputQuestionPilar")?.value || "").trim();
        spoilerVal = (document.getElementById("inputQuestionExplanation")?.value || "").trim() || null;
        const opts = {};
        ["A", "B", "C", "D", "E"].forEach(k => {
          const val = (document.getElementById(`inputOption${k}`)?.value || "").trim();
          if (val) opts[k] = val;
        });
        if (Object.keys(opts).length > 0) optionsObj = opts;
      }

      btnPublishPost.disabled = true;
      const origHtml = btnPublishPost.innerHTML;
      btnPublishPost.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Mengirim...`;

      try {
        await createNewPost(selectedPostType, titleVal, contentVal, spoilerVal, null, optionsObj);
        if (contentEl) contentEl.value = "";
        if (selectedPostType === "question") {
          ["inputQuestionPilar", "inputOptionA", "inputOptionB", "inputOptionC", "inputOptionD", "inputOptionE", "inputQuestionExplanation"].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = "";
          });
        }
      } finally {
        btnPublishPost.disabled = false;
        btnPublishPost.innerHTML = origHtml;
      }
    });
  }

  // Papan Diskusi: Filter Chips
  document.querySelectorAll(".filter-chips .chip").forEach(chip => {
    chip.addEventListener("click", () => {
      document.querySelectorAll(".filter-chips .chip").forEach(c => c.classList.remove("active"));
      chip.classList.add("active");
      currentFeedFilter = chip.dataset.filter || "all";
      if (currentGroup) renderGroupFeed(currentGroup);
    });
  });

  // Papan Diskusi: Tombol Segarkan Feed dari Cloud
  const btnRefreshFeed = document.getElementById("btnRefreshFeed");
  if (btnRefreshFeed) {
    btnRefreshFeed.addEventListener("click", async () => {
      if (!currentGroup) return;
      const icon = btnRefreshFeed.querySelector("i");
      if (icon) icon.classList.add("fa-spin");
      try {
        await syncGroupPostsFromCloud(currentGroup.id, true);
      } finally {
        if (icon) setTimeout(() => icon.classList.remove("fa-spin"), 400);
      }
    });
  }

  // Leaderboard Metric Filters
  document.querySelectorAll(".m-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      document.querySelectorAll(".m-chip").forEach(c => c.classList.remove("active"));
      chip.classList.add("active");
      currentLeaderboardMetric = chip.dataset.metric || "exp";
      renderLeaderboard();
    });
  });

  // Switcher Scope Leaderboard
  const btnScopeInter = document.getElementById("btnScopeInterGroup");
  const btnScopeInternal = document.getElementById("btnScopeInternal");
  const secInter = document.getElementById("sectionInterGroupLeague");
  const secInternal = document.getElementById("sectionInternalMembers");

  if (btnScopeInter && btnScopeInternal && secInter && secInternal) {
    btnScopeInter.addEventListener("click", () => {
      btnScopeInter.classList.add("active");
      btnScopeInternal.classList.remove("active");
      secInter.style.display = "block";
      secInternal.style.display = "none";
    });
    btnScopeInternal.addEventListener("click", () => {
      btnScopeInternal.classList.add("active");
      btnScopeInter.classList.remove("active");
      secInter.style.display = "none";
      secInternal.style.display = "block";
    });
  }
}

// ==========================================
// 18. FORMATTING UTILITIES
// ==========================================
function escapeHtml(text) {
  if (!text) return "";
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function getInitials(name) {
  if (!name) return "P";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function formatDate(isoStr) {
  if (!isoStr) return "";
  const d = new Date(isoStr);
  const now = new Date();
  const diffSec = Math.floor((now - d) / 1000);

  if (diffSec < 60) return "Baru saja";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} mnt lalu`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)} jam lalu`;
  return `${d.getDate()} ${["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"][d.getMonth()]}`;
}
