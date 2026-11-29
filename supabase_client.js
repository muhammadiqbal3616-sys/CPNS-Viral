/**
 * VIRAL CPNS SQUAD - Supabase Client & Realtime Cloud Data Controller
 * Sinkronisasi penuh profil pengguna, EXP, level, dan riwayat simulasi Try Out (termasuk waktu per butir soal).
 * Memastikan data tersimpan terpusat di cloud database sehingga dapat diakses antar-perangkat (laptop/HP).
 */

const SUPABASE_CONFIG = {
  url: "https://ilthrficrsoxcwvjmniy.supabase.co",
  anonKey: "sb_publishable_2jjfEsJIzhOZ-uknP2cz8A_va687JSt"
};

let _supabaseInstance = null;

function getSupabase() {
  if (_supabaseInstance) return _supabaseInstance;

  if (typeof window.supabase !== 'undefined' && SUPABASE_CONFIG.url && !SUPABASE_CONFIG.url.includes('YOUR_PROJECT_ID')) {
    try {
      _supabaseInstance = window.supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
      return _supabaseInstance;
    } catch (err) {
      console.warn('⚠️ [Supabase] Inisialisasi client gagal:', err);
    }
  }
  return null;
}

// 1. Simpan / Perbarui Profil ke Supabase
async function syncProfileToSupabase(profile) {
  if (!profile || !profile.username) return;
  const sb = getSupabase();
  if (!sb) return;

  const payload = {
    username: profile.username.toLowerCase(),
    display_name: profile.displayName || profile.display_name,
    level: profile.level || 1,
    current_exp: profile.currentExp || profile.current_exp || 0,
    next_level_exp: profile.nextLevelExp || profile.next_level_exp || 150,
    streak_days: profile.streakDays || profile.streak_days || 1,
    total_questions_solved: profile.totalQuestionsSolved || profile.total_questions_solved || 0,
    total_correct: profile.totalCorrect || profile.total_correct || 0,
    survival_best_streak: profile.survivalBestStreak || profile.survival_best_streak || 0,
    last_tryout: profile.lastTryout || null,
    study_group: profile.studyGroup || profile.study_group || null,
    last_active_date: new Date().toISOString().split('T')[0]
  };

  if (profile.password) {
    payload.password = profile.password;
  }

  try {
    const { data, error } = await sb
      .from('profiles')
      .upsert(payload, { onConflict: 'username' });

    if (error) {
      console.warn('[Supabase Sync Profile Error]:', error.message);
    } else {
      console.log('☁️ [Supabase] Profil berhasil disinkronkan ke cloud untuk:', profile.username);
    }
  } catch (e) {
    console.warn('[Supabase Sync Profile Exception]:', e);
  }
}

// 2. Ambil Profil dari Supabase (Cross-Device Load)
async function fetchProfileFromSupabase(username) {
  const sb = getSupabase();
  if (!sb) return null;

  try {
    const { data, error } = await sb
      .from('profiles')
      .select('*')
      .eq('username', username)
      .maybeSingle();

    if (error) {
      console.warn('[Supabase Fetch Profile Error]:', error.message);
      return null;
    }
    return data;
  } catch (e) {
    console.warn('[Supabase Fetch Profile Exception]:', e);
    return null;
  }
}

// 2.1 Cek Ketersediaan Username Unik di Cloud Supabase
async function isUsernameTakenInCloud(username) {
  const sb = getSupabase();
  if (!sb || !username) return false;

  try {
    const { data, error } = await sb
      .from('profiles')
      .select('username')
      .ilike('username', username.trim().toLowerCase())
      .limit(1);

    if (error) {
      console.warn('[Supabase Check Username Error]:', error.message);
      return false;
    }
    return Array.isArray(data) && data.length > 0;
  } catch (e) {
    console.warn('[Supabase Check Username Exception]:', e);
    return false;
  }
}

// 2.2 Update Password Akun Pengguna oleh Administrator
async function updateUserPasswordInCloud(username, newPassword) {
  const sb = getSupabase();
  if (!sb || !username || !newPassword) return false;

  try {
    const { error } = await sb
      .from('profiles')
      .update({ password: newPassword })
      .ilike('username', username.trim().toLowerCase());

    if (error) {
      console.warn('[Supabase Update Password Error]:', error.message);
      return false;
    }
    console.log(`🔐 [Supabase] Password akun @${username} berhasil diperbarui di cloud.`);
    return true;
  } catch (e) {
    console.warn('[Supabase Update Password Exception]:', e);
    return false;
  }
}

// 3. Simpan Hasil Try Out Lengkap (Termasuk Analisis Waktu Per Soal) ke Supabase
async function recordTryoutToSupabase(tryoutRecord) {
  const sb = getSupabase();
  if (!sb) return;

  const fullPayload = {
    username: tryoutRecord.username,
    package_id: tryoutRecord.packageId || tryoutRecord.package_id,
    package_title: tryoutRecord.packageTitle || tryoutRecord.package_title,
    twk_score: tryoutRecord.twkScore || tryoutRecord.twk_score || 0,
    tiu_score: tryoutRecord.tiuScore || tryoutRecord.tiu_score || 0,
    tkp_score: tryoutRecord.tkpScore || tryoutRecord.tkp_score || 0,
    total_score: tryoutRecord.totalScore || tryoutRecord.total_score || 0,
    is_pass: !!tryoutRecord.isPass,
    duration_seconds: tryoutRecord.durationSeconds || tryoutRecord.duration_seconds || 0,
    question_times: tryoutRecord.questionTimes || {},
    time_analytics: tryoutRecord.timeAnalytics || null,
    user_answers: tryoutRecord.userAnswers || {},
    doubt_status: tryoutRecord.doubtStatus || {},
    twk_correct: tryoutRecord.twkCorrect || 0,
    tiu_correct: tryoutRecord.tiuCorrect || 0,
    tkp_perfect_fives: tryoutRecord.tkpPerfectFives || 0,
    total_questions: tryoutRecord.totalQuestions || 110,
    total_answered: tryoutRecord.totalAnswered || 110
  };

  try {
    const { data, error } = await sb
      .from('tryout_results')
      .insert([fullPayload]);

    if (error) {
      console.warn('[Supabase Record Tryout Full Error, mencoba fallback dasar]:', error.message);
      // Fallback ke kolom dasar jika tabel cloud belum di-alter
      const basicPayload = {
        username: tryoutRecord.username,
        package_id: tryoutRecord.packageId || tryoutRecord.package_id,
        package_title: tryoutRecord.packageTitle || tryoutRecord.package_title,
        twk_score: tryoutRecord.twkScore || 0,
        tiu_score: tryoutRecord.tiuScore || 0,
        tkp_score: tryoutRecord.tkpScore || 0,
        total_score: tryoutRecord.totalScore || 0,
        is_pass: !!tryoutRecord.isPass,
        duration_seconds: tryoutRecord.durationSeconds || 0
      };
      await sb.from('tryout_results').insert([basicPayload]);
    } else {
      console.log('🏆 [Supabase] Riwayat Try Out berhasil tersimpan di cloud:', tryoutRecord.packageTitle);
    }
  } catch (e) {
    console.warn('[Supabase Record Tryout Exception]:', e);
  }
}

// 4. Ambil Semua Riwayat Try Out dari Supabase
async function fetchTryoutsFromSupabase(username) {
  const sb = getSupabase();
  if (!sb) return [];

  try {
    const { data, error } = await sb
      .from('tryout_results')
      .select('*')
      .eq('username', username)
      .order('created_at', { ascending: false });

    if (error) {
      console.warn('[Supabase Fetch Tryouts Error]:', error.message);
      return [];
    }
    return data || [];
  } catch (e) {
    console.warn('[Supabase Fetch Tryouts Exception]:', e);
    return [];
  }
}

// 5. Hapus Sesi Try Out dari Database Supabase
async function deleteTryoutFromSupabase(tryoutId, username, packageId) {
  const sb = getSupabase();
  if (!sb) return false;

  try {
    let query = sb.from('tryout_results').delete();
    if (tryoutId && tryoutId.includes('-')) {
      query = query.eq('id', tryoutId);
    } else if (username && packageId) {
      query = query.eq('username', username).eq('package_id', packageId);
    } else if (tryoutId) {
      query = query.eq('id', tryoutId);
    }

    const { error } = await query;
    if (error) {
      console.warn('[Supabase Delete Tryout Error]:', error.message);
      return false;
    }
    console.log('🗑️ [Supabase] Riwayat Tryout berhasil dihapus dari cloud:', tryoutId || packageId);
    return true;
  } catch (e) {
    console.warn('[Supabase Delete Tryout Exception]:', e);
    return false;
  }
}

// 6. Muat Seluruh Data Pengguna dari Cloud (Dipanggil saat Login / Buka Profil)
async function loadCloudDataForUser(username) {
  const sb = getSupabase();
  if (!sb || !username) return null;

  try {
    // 1. Tarik Profil Cloud
    const pData = await fetchProfileFromSupabase(username);
    if (pData) {
      const profileObj = {
        username: pData.username,
        displayName: pData.display_name,
        role: (pData.username === 'admin') ? 'Admin' : 'Pelajar',
        avatarColor: pData.avatar_color || '#9B8BE8',
        avatarBg: pData.avatar_bg || '#EFEBFD',
        level: pData.level || 1,
        currentExp: pData.current_exp || 0,
        nextLevelExp: pData.next_level_exp || 150,
        streakDays: pData.streak_days || 1,
        totalQuestionsSolved: pData.total_questions_solved || 0,
        totalCorrect: pData.total_correct || 0,
        survivalBestStreak: pData.survival_best_streak || 0,
        lastActiveDate: pData.last_active_date || new Date().toISOString().split('T')[0],
        lastTryout: pData.last_tryout || null
      };
      localStorage.setItem(`cpns_profile_${username}`, JSON.stringify(profileObj));
      console.log('☁️ [Supabase Sync] Profil cloud dimuat untuk:', username);
    }

    // 2. Tarik Seluruh Riwayat Try Out Cloud
    const toData = await fetchTryoutsFromSupabase(username);
    if (toData && toData.length > 0) {
      const historyList = toData.map(row => ({
        id: row.id,
        packageId: row.package_id,
        packageTitle: row.package_title,
        packageFile: `data/${row.package_id}.json`,
        date: row.created_at,
        totalScore: row.total_score,
        twkScore: row.twk_score,
        tiuScore: row.tiu_score,
        tkpScore: row.tkp_score,
        twkCorrect: row.twk_correct || Math.round(row.twk_score / 5),
        twkWrong: Math.max(0, 30 - (row.twk_correct || Math.round(row.twk_score / 5))),
        tiuCorrect: row.tiu_correct || Math.round(row.tiu_score / 5),
        tiuWrong: Math.max(0, 35 - (row.tiu_correct || Math.round(row.tiu_score / 5))),
        tkpPerfectFives: row.tkp_perfect_fives || Math.round(row.tkp_score / 5),
        totalQuestions: row.total_questions || 110,
        totalAnswered: row.total_answered || 110,
        isPass: !!row.is_pass,
        durationSeconds: row.duration_seconds || 0,
        questionTimes: row.question_times || {},
        timeAnalytics: row.time_analytics || null,
        userAnswers: row.user_answers || {},
        doubtStatus: row.doubt_status || {}
      }));

      localStorage.setItem(`cpns_tryout_history_${username}`, JSON.stringify(historyList));

      const userRecords = {};
      historyList.forEach(h => {
        if (!userRecords[h.packageId]) {
          userRecords[h.packageId] = {
            packageId: h.packageId,
            packageTitle: h.packageTitle,
            date: h.date,
            totalScore: h.totalScore,
            twkScore: h.twkScore,
            tiuScore: h.tiuScore,
            tkpScore: h.tkpScore,
            isPass: h.isPass,
            durationSeconds: h.durationSeconds
          };
        }
      });
      localStorage.setItem(`cpns_tryout_records_${username}`, JSON.stringify(userRecords));
      console.log(`☁️ [Supabase Sync] ${historyList.length} sesi Try Out dimuat dari cloud untuk:`, username);
    }
    if (pData || (toData && toData.length > 0)) {
      return { profile: pData, history: toData || [] };
    }
  } catch (err) {
    console.warn('⚠️ [Supabase Sync] loadCloudDataForUser error:', err);
  }
  return null;
}

// 7. Unggah Riwayat Lokal yang Ada ke Cloud (Satu Klik Cloud Backup)
async function syncAllLocalToCloud(username) {
  const sb = getSupabase();
  if (!sb || !username) return false;

  try {
    // Unggah Profil
    const rawP = localStorage.getItem(`cpns_profile_${username}`);
    if (rawP) {
      await syncProfileToSupabase(JSON.parse(rawP));
    }

    // Unggah Riwayat Try Out
    const rawH = localStorage.getItem(`cpns_tryout_history_${username}`);
    if (rawH) {
      const historyList = JSON.parse(rawH);
      for (const h of historyList) {
        await recordTryoutToSupabase({
          username: username,
          packageId: h.packageId,
          packageTitle: h.packageTitle,
          twkScore: h.twkScore,
          tiuScore: h.tiuScore,
          tkpScore: h.tkpScore,
          totalScore: h.totalScore,
          isPass: h.isPass,
          durationSeconds: h.durationSeconds,
          questionTimes: h.questionTimes || {},
          timeAnalytics: h.timeAnalytics || null,
          userAnswers: h.userAnswers || {},
          doubtStatus: h.doubtStatus || {},
          twkCorrect: h.twkCorrect,
          tiuCorrect: h.tiuCorrect,
          tkpPerfectFives: h.tkpPerfectFives,
          totalQuestions: h.totalQuestions,
          totalAnswered: h.totalAnswered
        });
      }
    }
    return true;
  } catch (err) {
    console.warn('⚠️ [Supabase] syncAllLocalToCloud error:', err);
    return false;
  }
}

// ==========================================================================
// 8. MODUL GRUP BELAJAR & RAID BOSS ENGINE (HYBRID CLOUD & LOCAL CACHE)
// ==========================================================================

const DEFAULT_BOSS_STATE = {
  name: "Titan Silogisme & Analitis",
  title: "Raid Boss Mingguan #1",
  maxHp: 10000,
  currentHp: 10000,
  level: 1,
  weakness: "Kemampuan Numerik & Penalaran Logis",
  periodEnd: new Date(Date.now() + 6 * 24 * 3600 * 1000).toISOString(),
  recentLogs: [
    { username: "iqbal", name: "Iqbal", damage: 120, time: "Baru saja", source: "Latihan Soal TIU" }
  ]
};

const DEFAULT_GROUP_QUESTS = [
  { id: "q1", title: "Drill Harian Squad", desc: "Selesaikan total 50 soal latihan bersama", target: 50, current: 0, rewardExp: 150, completed: false },
  { id: "q2", title: "Mabar Quiz Arena", desc: "Gelar 1 sesi Quiz Room multiplayer", target: 1, current: 0, rewardExp: 200, completed: false },
  { id: "q3", title: "Diskusi Pembahasan", desc: "Tuliskan atau tanggapi 3 postingan di feed kelas", target: 3, current: 0, rewardExp: 100, completed: false }
];

// 8.1 Ambil Data Grup Pengguna (Cloud + Local Fallback)
async function fetchUserStudyGroup(username) {
  if (!username) return null;
  const sb = getSupabase();

  // 1. Cek di profil pengguna terlebih dahulu
  let userGroupCodeOrId = null;
  try {
    const rawP = localStorage.getItem(`cpns_profile_${username}`);
    if (rawP) {
      const p = JSON.parse(rawP);
      userGroupCodeOrId = p.studyGroup || p.study_group;
    }
  } catch (e) {}

  if (sb) {
    try {
      const { data: prof } = await sb.from('profiles').select('study_group').eq('username', username).maybeSingle();
      if (prof && prof.study_group) {
        userGroupCodeOrId = prof.study_group;
      }
    } catch (e) {}
  }

  // Default fallback untuk squad utama jika belum terdata
  if (!userGroupCodeOrId) {
    const defaultSquad = ['iqbal', 'aul', 'nawwaf', 'jayadi', 'ariel', 'nail', 'ariq', 'sul', 'rendy', 'fudhol'];
    if (defaultSquad.includes(username.toLowerCase())) {
      userGroupCodeOrId = 'SQUAD-2027';
    }
  }

  if (!userGroupCodeOrId) return null;

  // 2. Muat data grup berdasarkan ID atau Code
  let groupData = null;
  if (sb) {
    try {
      const { data, error } = await sb
        .from('study_groups')
        .select('*')
        .or(`id.eq.${userGroupCodeOrId},code.eq.${userGroupCodeOrId},name.eq.${userGroupCodeOrId}`)
        .maybeSingle();

      if (data && !error) {
        groupData = data;
      }
    } catch (e) {}
  }

  // Local fallback
  if (!groupData) {
    const localGroups = JSON.parse(localStorage.getItem('cpns_study_groups_store') || '[]');
    groupData = localGroups.find(g => g.id === userGroupCodeOrId || g.code === userGroupCodeOrId || g.name === userGroupCodeOrId);
  }

  // Jika tetap belum ada dan merupakan SQUAD-2027, buat objek default
  if (!groupData && (userGroupCodeOrId === 'SQUAD-2027' || userGroupCodeOrId === 'VIRAL CPNS SQUAD')) {
    groupData = {
      id: "group_viral_cpns",
      name: "VIRAL CPNS SQUAD",
      code: "SQUAD-2027",
      owner_username: "iqbal",
      owner_name: "Iqbal",
      description: "Markas resmi pejuang NIP 2027. Drill soal, mabar quiz, dan taklukkan passing grade bersama!",
      member_count: 10,
      max_members: 30,
      level: 3,
      current_exp: 840,
      streak_days: 12,
      announcement: "📢 Selamat datang di Squad! Target kita minggu ini: Kuasai Penalaran Logis TIU dan tancapkan skor Try Out tembus 450+!",
      banner_color: "gradient-orange",
      boss_data: DEFAULT_BOSS_STATE,
      quests_data: DEFAULT_GROUP_QUESTS,
      status: "Aktif"
    };
    saveLocalStudyGroup(groupData);
  }

  return groupData;
}

// 8.2 Simpan grup lokal
function saveLocalStudyGroup(group) {
  try {
    let list = JSON.parse(localStorage.getItem('cpns_study_groups_store') || '[]');
    const idx = list.findIndex(g => g.id === group.id || g.code === group.code);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...group };
    } else {
      list.push(group);
    }
    localStorage.setItem('cpns_study_groups_store', JSON.stringify(list));
  } catch (e) {}
}

// 8.3 Buat Grup Belajar Baru (Owner otomatis pembuat)
async function createNewStudyGroup(groupPayload, creatorProfile) {
  const sb = getSupabase();
  const groupId = 'group_' + Date.now();
  const code = (groupPayload.code || 'SQUAD-' + Math.floor(1000 + Math.random() * 9000)).toUpperCase();

  const newGroup = {
    id: groupId,
    name: groupPayload.name,
    code: code,
    owner_username: creatorProfile.username,
    owner_name: creatorProfile.displayName || creatorProfile.display_name || creatorProfile.username,
    description: groupPayload.description || 'Kelompok belajar pejuang CPNS',
    member_count: 1,
    max_members: 30,
    level: 1,
    current_exp: 0,
    streak_days: 1,
    announcement: "Selamat datang di grup belajar! Mari bersama raih NIP impian kita.",
    banner_color: groupPayload.bannerColor || 'gradient-orange',
    boss_data: DEFAULT_BOSS_STATE,
    quests_data: DEFAULT_GROUP_QUESTS,
    status: 'Aktif',
    created_at: new Date().toISOString()
  };

  // Simpan ke local
  saveLocalStudyGroup(newGroup);

  // Update profil creator
  creatorProfile.studyGroup = code;
  creatorProfile.study_group = code;
  creatorProfile.groupRole = 'owner';
  localStorage.setItem(`cpns_profile_${creatorProfile.username}`, JSON.stringify(creatorProfile));

  if (sb) {
    try {
      await sb.from('study_groups').insert([newGroup]);
      await sb.from('group_members').insert([{
        group_id: newGroup.id,
        username: creatorProfile.username,
        display_name: creatorProfile.displayName || creatorProfile.username,
        role: 'owner',
        contribution_exp: 0
      }]);
      await sb.from('profiles').update({ study_group: code, group_role: 'owner' }).eq('username', creatorProfile.username);
    } catch (e) {
      console.warn('⚠️ [Supabase] Create group cloud notice:', e.message);
    }
  }

  return newGroup;
}

// 8.4 Gabung Grup Belajar dengan Kode
async function joinStudyGroupByCode(code, userProfile) {
  const cleanCode = code.trim().toUpperCase();
  const sb = getSupabase();
  let group = null;

  if (sb) {
    try {
      const { data } = await sb.from('study_groups').select('*').eq('code', cleanCode).maybeSingle();
      if (data) group = data;
    } catch (e) {}
  }

  if (!group) {
    const list = JSON.parse(localStorage.getItem('cpns_study_groups_store') || '[]');
    group = list.find(g => g.code === cleanCode || g.name.toLowerCase() === cleanCode.toLowerCase());
  }

  if (!group && cleanCode === 'SQUAD-2027') {
    group = {
      id: "group_viral_cpns",
      name: "VIRAL CPNS SQUAD",
      code: "SQUAD-2027",
      owner_username: "iqbal",
      owner_name: "Iqbal",
      description: "Markas resmi pejuang NIP 2027.",
      member_count: 10,
      max_members: 30,
      level: 3,
      current_exp: 840,
      streak_days: 12,
      announcement: "📢 Selamat datang di Squad!",
      boss_data: DEFAULT_BOSS_STATE,
      quests_data: DEFAULT_GROUP_QUESTS,
      status: "Aktif"
    };
    saveLocalStudyGroup(group);
  }

  if (!group) {
    return { success: false, message: "Grup belajar dengan kode tersebut tidak ditemukan." };
  }

  if (group.member_count >= (group.max_members || 30)) {
    return { success: false, message: "Grup belajar sudah penuh (maksimal 30 anggota)." };
  }

  // Update profil user
  userProfile.studyGroup = group.code;
  userProfile.study_group = group.code;
  userProfile.groupRole = (group.owner_username === userProfile.username) ? 'owner' : 'member';
  localStorage.setItem(`cpns_profile_${userProfile.username}`, JSON.stringify(userProfile));

  // Update member count
  group.member_count = (group.member_count || 1) + 1;
  saveLocalStudyGroup(group);

  if (sb) {
    try {
      await sb.from('study_groups').update({ member_count: group.member_count }).eq('id', group.id);
      await sb.from('group_members').upsert({
        group_id: group.id,
        username: userProfile.username,
        display_name: userProfile.displayName || userProfile.username,
        role: userProfile.groupRole,
        contribution_exp: 0
      }, { onConflict: 'group_id,username' });
      await sb.from('profiles').update({ study_group: group.code, group_role: userProfile.groupRole }).eq('username', userProfile.username);
    } catch (e) {}
  }

  return { success: true, group };
}

// 8.5 Beri Damage ke Raid Boss Mingguan
async function attackGroupBoss(groupIdOrCode, username, userName, damageAmount, sourceLabel) {
  let group = await fetchUserStudyGroup(username);
  if (!group) return null;

  let boss = group.boss_data || DEFAULT_BOSS_STATE;
  const newHp = Math.max(0, (boss.currentHp ?? boss.maxHp ?? 10000) - damageAmount);

  boss.currentHp = newHp;
  if (!Array.isArray(boss.recentLogs)) boss.recentLogs = [];
  boss.recentLogs.unshift({
    username: username,
    name: userName || username,
    damage: damageAmount,
    time: "Baru saja",
    source: sourceLabel || "Latihan Mandiri"
  });
  if (boss.recentLogs.length > 10) boss.recentLogs.pop();

  // Tambah EXP Grup
  group.current_exp = (group.current_exp || 0) + damageAmount;
  const expNeeded = (group.level || 1) * 500;
  if (group.current_exp >= expNeeded) {
    group.level = (group.level || 1) + 1;
    group.current_exp -= expNeeded;
  }

  group.boss_data = boss;
  saveLocalStudyGroup(group);

  const sb = getSupabase();
  if (sb) {
    try {
      await sb.from('study_groups').update({
        boss_data: boss,
        current_exp: group.current_exp,
        level: group.level
      }).eq('id', group.id);
    } catch (e) {}
  }

  return { currentHp: newHp, maxHp: boss.maxHp, boss };
}

// 8.6 Ambil Postingan Feed Grup
async function fetchGroupFeedPosts(groupId) {
  const sb = getSupabase();
  if (sb) {
    try {
      const { data, error } = await sb
        .from('group_posts')
        .select('*')
        .eq('group_id', groupId)
        .order('created_at', { ascending: false });

      if (data && !error && data.length > 0) {
        return data;
      }
    } catch (e) {}
  }

  // Local fallback
  const store = JSON.parse(localStorage.getItem(`cpns_feed_posts_${groupId}`) || '[]');
  return store;
}

// 8.7 Buat Postingan Baru ke Grup
async function createGroupFeedPost(groupId, postData) {
  const newPost = {
    id: 'post_' + Date.now(),
    group_id: groupId,
    author_username: postData.authorUsername,
    author_name: postData.authorName,
    author_role: postData.authorRole || 'member',
    post_type: postData.postType || 'general',
    content: postData.content,
    attachment_data: postData.attachmentData || null,
    likes_count: 0,
    liked_by: [],
    comments_count: 0,
    created_at: new Date().toISOString()
  };

  // Local save
  try {
    let posts = JSON.parse(localStorage.getItem(`cpns_feed_posts_${groupId}`) || '[]');
    posts.unshift(newPost);
    localStorage.setItem(`cpns_feed_posts_${groupId}`, JSON.stringify(posts));
  } catch (e) {}

  const sb = getSupabase();
  if (sb) {
    try {
      await sb.from('group_posts').insert([newPost]);
    } catch (e) {}
  }

  return newPost;
}

// 8.8 Hapus Seluruh Riwayat Try Out untuk Satu Pengguna (Digunakan Admin saat Reset)
async function deleteAllTryoutsForUserFromSupabase(username) {
  const sb = getSupabase();
  if (!sb || !username) return false;
  try {
    const { error } = await sb.from('tryout_results').delete().eq('username', username.toLowerCase());
    if (error) {
      console.warn('[Supabase Delete All Tryouts Error]:', error.message);
      return false;
    }
    return true;
  } catch (e) {
    console.warn('[Supabase Delete All Tryouts Exception]:', e);
    return false;
  }
}

// 8.9 Uji Koneksi dan Izin Supabase
async function testSupabaseConnection() {
  const sb = getSupabase();
  if (!sb) {
    return { ok: false, error: 'Library Supabase SDK belum termuat atau konfigurasi URL kosong.' };
  }
  try {
    const { data, error } = await sb.from('profiles').select('username').limit(1);
    if (error) {
      return { ok: false, error: error.message, code: error.code };
    }
    return { ok: true, count: data ? data.length : 0 };
  } catch (e) {
    return { ok: false, error: e.message || String(e) };
  }
}

