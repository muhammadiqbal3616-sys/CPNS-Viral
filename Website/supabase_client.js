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

// ==========================================================================
// 0. ROLE LEVEL / ACCOUNT TIER HELPERS (admin | spesial | biasa)
// ==========================================================================

function normalizeAccountTier(tier, username = '', role = '') {
  const u = String(username || '').trim().toLowerCase();
  const r = String(role || '').trim().toLowerCase();
  const t = String(tier || '').trim().toLowerCase();

  if (u === 'admin' || r === 'super admin' || r === 'admin' || t === 'admin') {
    return 'admin';
  }
  if (t === 'biasa' || t === 'regular' || t === 'pelajar biasa' || r === 'pelajar biasa') {
    return 'biasa';
  }
  if (t === 'spesial' || t === 'special' || t === 'pelajar spesial' || r === 'pelajar spesial') {
    return 'spesial';
  }
  // Akun eksisting sebelum fitur role level diperlakukan sebagai 'spesial'
  return 'spesial';
}

function getAccountTierLabel(tier) {
  const normalized = normalizeAccountTier(tier);
  if (normalized === 'admin') return 'Super Admin';
  if (normalized === 'spesial') return 'Pelajar Spesial';
  return 'Pelajar Biasa';
}

function getStoredUserTier(username) {
  if (!username) return 'biasa';
  const u = String(username).trim().toLowerCase();
  if (u === 'admin') return 'admin';

  // 1. Cek map override lokal (prioritas tinggi dari perubahan admin)
  try {
    const tierMap = JSON.parse(localStorage.getItem('cpns_user_tiers') || '{}');
    if (tierMap && tierMap[u]) {
      return normalizeAccountTier(tierMap[u], u);
    }
  } catch (e) {}

  // 2. Cek profil lokal
  try {
    const p = JSON.parse(localStorage.getItem(`cpns_profile_${u}`) || '{}');
    if (p && (p.accountTier || p.account_tier)) {
      return normalizeAccountTier(p.accountTier || p.account_tier, u, p.role);
    }
  } catch (e) {}

  // 3. Cek daftar squad lokal
  try {
    const squad = JSON.parse(localStorage.getItem('cpns_custom_squad') || '[]');
    if (Array.isArray(squad)) {
      const found = squad.find(m => m && m.username && m.username.toLowerCase() === u);
      if (found && (found.accountTier || found.account_tier)) {
        return normalizeAccountTier(found.accountTier || found.account_tier, u, found.role);
      }
    }
  } catch (e) {}

  // 4. Cek sesi auth aktif
  try {
    const auth = JSON.parse(localStorage.getItem('cpns_auth_user') || '{}');
    if (auth && auth.username && auth.username.toLowerCase() === u) {
      if (auth.isAdmin === true) return 'admin';
      if (auth.accountTier || auth.account_tier) {
        return normalizeAccountTier(auth.accountTier || auth.account_tier, u, auth.role);
      }
    }
  } catch (e) {}

  // Default untuk akun lama yang belum punya field accountTier = spesial
  return 'spesial';
}

function setStoredUserTier(username, newTier) {
  if (!username) return;
  const u = String(username).trim().toLowerCase();
  const normalized = normalizeAccountTier(newTier, u);

  // 1. Simpan di cpns_user_tiers
  try {
    const tierMap = JSON.parse(localStorage.getItem('cpns_user_tiers') || '{}');
    tierMap[u] = normalized;
    localStorage.setItem('cpns_user_tiers', JSON.stringify(tierMap));
  } catch (e) {}

  // 2. Update cpns_profile_<username>
  try {
    const key = `cpns_profile_${u}`;
    const raw = localStorage.getItem(key);
    if (raw) {
      const p = JSON.parse(raw);
      p.accountTier = normalized;
      p.account_tier = normalized;
      localStorage.setItem(key, JSON.stringify(p));
    }
  } catch (e) {}

  // 3. Update cpns_custom_squad
  try {
    const squad = JSON.parse(localStorage.getItem('cpns_custom_squad') || '[]');
    if (Array.isArray(squad)) {
      const idx = squad.findIndex(m => m && m.username && m.username.toLowerCase() === u);
      if (idx !== -1) {
        squad[idx].accountTier = normalized;
        squad[idx].account_tier = normalized;
        localStorage.setItem('cpns_custom_squad', JSON.stringify(squad));
      }
    }
  } catch (e) {}

  // 4. Update cpns_auth_user jika user ini yang sedang login
  try {
    const rawAuth = localStorage.getItem('cpns_auth_user');
    if (rawAuth) {
      const auth = JSON.parse(rawAuth);
      if (auth && auth.username && auth.username.toLowerCase() === u) {
        auth.accountTier = normalized;
        auth.account_tier = normalized;
        localStorage.setItem('cpns_auth_user', JSON.stringify(auth));
      }
    }
  } catch (e) {}
}

function getCurrentUserAccountTier() {
  try {
    const rawAuth = localStorage.getItem('cpns_auth_user');
    if (!rawAuth) return 'biasa';
    const auth = JSON.parse(rawAuth);
    if (!auth || !auth.username) return 'biasa';
    if (auth.username.toLowerCase() === 'admin' || auth.isAdmin === true) return 'admin';
    return getStoredUserTier(auth.username);
  } catch (e) {
    return 'biasa';
  }
}

function canCurrentUserAccessVerified() {
  const tier = getCurrentUserAccountTier();
  return tier === 'admin' || tier === 'spesial';
}

// 1. Simpan / Perbarui Profil ke Supabase
async function syncProfileToSupabase(profile) {
  if (!profile || !profile.username) return;
  const sb = getSupabase();
  if (!sb) return;

  const usernameLower = profile.username.toLowerCase();
  const resolvedTier = normalizeAccountTier(
    profile.accountTier || profile.account_tier || getStoredUserTier(usernameLower),
    usernameLower,
    profile.role
  );

  const payload = {
    username: usernameLower,
    display_name: profile.displayName || profile.display_name || profile.username,
    role: (usernameLower === 'admin') ? 'Admin' : 'Pelajar',
    account_tier: resolvedTier,
    avatar_color: profile.avatarColor || profile.avatar_color || (profile.color || '#4F46E5'),
    avatar_bg: profile.avatarBg || profile.avatar_bg || (profile.bg || '#EEF2FF'),
    level: profile.level || 1,
    current_exp: profile.currentExp || profile.current_exp || 0,
    next_level_exp: profile.nextLevelExp || profile.next_level_exp || 150,
    streak_days: profile.streakDays !== undefined ? Number(profile.streakDays) : (profile.streak_days !== undefined ? Number(profile.streak_days) : 0),
    last_daily_task_date: profile.lastDailyTaskDate || profile.last_daily_task_date || undefined,
    total_questions_solved: profile.totalQuestionsSolved || profile.total_questions_solved || 0,
    total_correct: profile.totalCorrect || profile.total_correct || 0,
    survival_best_streak: profile.survivalBestStreak || profile.survival_best_streak || 0,
    daily_exp_earned: profile.dailyExpEarned !== undefined ? Number(profile.dailyExpEarned) : (profile.daily_exp_earned !== undefined ? Number(profile.daily_exp_earned) : undefined),
    daily_exp_date: profile.dailyExpDate || profile.daily_exp_date || undefined,
    unlocked_rewards: Array.isArray(profile.unlockedRewards) ? profile.unlockedRewards : (Array.isArray(profile.unlocked_rewards) ? profile.unlocked_rewards : undefined),
    last_active_date: getLocalDateStr(0)
  };
  if (payload.last_daily_task_date === undefined) delete payload.last_daily_task_date;
  if (payload.daily_exp_earned === undefined) delete payload.daily_exp_earned;
  if (payload.daily_exp_date === undefined) delete payload.daily_exp_date;
  if (payload.unlocked_rewards === undefined) delete payload.unlocked_rewards;

  try {
    const { data, error } = await sb
      .from('profiles')
      .upsert(payload, { onConflict: 'username' });

    if (error) {
      // Fallback jika kolom account_tier belum dijalankan di SQL Editor Supabase
      if (String(error.message || '').toLowerCase().includes('account_tier')) {
        delete payload.account_tier;
        const retry = await sb.from('profiles').upsert(payload, { onConflict: 'username' });
        if (retry.error) {
          console.warn('[Supabase Sync Profile Retry Error]:', retry.error.message);
        }
      } else {
        console.warn('[Supabase Sync Profile Error]:', error.message);
      }
    } else {
      console.log('☁️ [Supabase] Profil berhasil disinkronkan ke cloud untuk:', usernameLower);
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

// 2.3 Update Role Level (Account Tier: 'biasa' | 'spesial') oleh Administrator
async function updateUserAccountTierInCloud(username, newTier) {
  const sb = getSupabase();
  if (!sb || !username) return false;
  const u = username.trim().toLowerCase();
  const normalized = normalizeAccountTier(newTier, u);

  try {
    const { error } = await sb
      .from('profiles')
      .update({ account_tier: normalized })
      .ilike('username', u);

    if (error) {
      console.warn('[Supabase Update Account Tier Error]:', error.message);
      return false;
    }
    console.log(`⭐ [Supabase] Role level akun @${u} berhasil diperbarui ke "${normalized}" di cloud.`);
    return true;
  } catch (e) {
    console.warn('[Supabase Update Account Tier Exception]:', e);
    return false;
  }
}

// Helper deteksi pillarMode dari row cloud
function detectPillarModeFromRow(row) {
  if (row.pillar_mode && ['FULL', 'TWK', 'TIU', 'TKP'].includes(row.pillar_mode.toUpperCase())) {
    return row.pillar_mode.toUpperCase();
  }
  if (row.time_analytics && row.time_analytics.pillarMode) {
    return String(row.time_analytics.pillarMode).toUpperCase();
  }
  const title = String(row.package_title || '').toUpperCase();
  if (title.includes('FOKUS TWK') || title.includes('(TWK)')) return 'TWK';
  if (title.includes('FOKUS TIU') || title.includes('(TIU)')) return 'TIU';
  if (title.includes('FOKUS TKP') || title.includes('(TKP)')) return 'TKP';
  if (row.total_questions === 30) return 'TWK';
  if (row.total_questions === 35) return 'TIU';
  if (row.total_questions === 45) return 'TKP';
  return 'FULL';
}

// 3. Simpan Hasil Try Out Lengkap ("Struk Belanja" Permanen) ke Supabase
async function recordTryoutToSupabase(tryoutRecord) {
  const sb = getSupabase();
  if (!sb) return null;

  const pillarMode = (tryoutRecord.pillarMode || tryoutRecord.pillar_mode || 'FULL').toUpperCase();
  const receiptCode = tryoutRecord.receiptCode || tryoutRecord.id || `RCPT-${Date.now()}`;
  const enrichedAnalytics = Object.assign({}, tryoutRecord.timeAnalytics || {}, {
    pillarMode: pillarMode,
    receiptCode: receiptCode
  });

  const baseDetailedPayload = {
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
    time_analytics: enrichedAnalytics,
    user_answers: tryoutRecord.userAnswers || {},
    doubt_status: tryoutRecord.doubtStatus || {},
    twk_correct: tryoutRecord.twkCorrect || 0,
    tiu_correct: tryoutRecord.tiuCorrect || 0,
    tkp_perfect_fives: tryoutRecord.tkpPerfectFives || 0,
    total_questions: tryoutRecord.totalQuestions || 110,
    total_answered: tryoutRecord.totalAnswered || Object.keys(tryoutRecord.userAnswers || {}).length
  };

  const fullPayloadWithReceipt = Object.assign({}, baseDetailedPayload, {
    pillar_mode: pillarMode,
    receipt_code: receiptCode
  });

  try {
    // 1. Coba insert lengkap dengan pillar_mode & receipt_code
    let res = await sb.from('tryout_results').insert([fullPayloadWithReceipt]).select('id').maybeSingle();
    if (!res.error) {
      console.log('🧾 [Supabase Struk] Riwayat Try Out permanen tersimpan:', receiptCode);
      return res.data ? res.data.id : true;
    }

    // 2. Fallback aman: jika kolom pillar_mode/receipt_code belum di-alter, tetap simpan user_answers & question_times!
    console.warn('[Supabase Struk] Mencoba insert tanpa kolom baru (tetap membawa user_answers & question_times):', res.error.message);
    res = await sb.from('tryout_results').insert([baseDetailedPayload]).select('id').maybeSingle();
    if (!res.error) {
      console.log('🧾 [Supabase Struk] Tersimpan via skema standar lengkap (jawaban & waktu aman).');
      return res.data ? res.data.id : true;
    }

    // 3. Fallback terakhir jika tabel benar-benar skema lama
    console.warn('[Supabase Struk Fallback Dasar]:', res.error.message);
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
    const basicRes = await sb.from('tryout_results').insert([basicPayload]).select('id').maybeSingle();
    return basicRes.data ? basicRes.data.id : null;
  } catch (e) {
    console.warn('[Supabase Record Tryout Exception]:', e);
    return null;
  }
}

// 3.1 Ambil 1 Struk Try Out Spesifik berdasarkan ID atau Receipt Code
async function fetchSingleTryoutFromSupabase(tryoutId) {
  const sb = getSupabase();
  if (!sb || !tryoutId) return null;
  try {
    let res = await sb.from('tryout_results').select('*').eq('id', tryoutId).maybeSingle();
    if (res.data) return mapCloudTryoutRowToHistoryItem(res.data);
    // Coba cari berdasarkan receipt_code
    res = await sb.from('tryout_results').select('*').eq('receipt_code', tryoutId).maybeSingle();
    if (res.data) return mapCloudTryoutRowToHistoryItem(res.data);
  } catch (e) {}
  return null;
}

function mapCloudTryoutRowToHistoryItem(row) {
  const pillarMode = detectPillarModeFromRow(row);
  return {
    id: row.id,
    receiptCode: row.receipt_code || (row.time_analytics && row.time_analytics.receiptCode) || row.id,
    packageId: row.package_id,
    packageTitle: row.package_title,
    packageFile: `data/${row.package_id}.json`,
    pillarMode: pillarMode,
    date: row.created_at,
    totalScore: row.total_score,
    twkScore: row.twk_score,
    tiuScore: row.tiu_score,
    tkpScore: row.tkp_score,
    twkCorrect: row.twk_correct || Math.round((row.twk_score || 0) / 5),
    twkWrong: Math.max(0, 30 - (row.twk_correct || Math.round((row.twk_score || 0) / 5))),
    tiuCorrect: row.tiu_correct || Math.round((row.tiu_score || 0) / 5),
    tiuWrong: Math.max(0, 35 - (row.tiu_correct || Math.round((row.tiu_score || 0) / 5))),
    tkpPerfectFives: row.tkp_perfect_fives || Math.round((row.tkp_score || 0) / 5),
    totalQuestions: row.total_questions || (pillarMode === 'TWK' ? 30 : pillarMode === 'TIU' ? 35 : pillarMode === 'TKP' ? 45 : 110),
    totalAnswered: row.total_answered || Object.keys(row.user_answers || {}).length,
    isPass: !!row.is_pass,
    durationSeconds: row.duration_seconds || 0,
    questionTimes: row.question_times || {},
    timeAnalytics: row.time_analytics || null,
    userAnswers: row.user_answers || {},
    doubtStatus: row.doubt_status || {}
  };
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

// 6. Muat Seluruh Data Pengguna dari Cloud dengan Smart Merge (Anti-Timpa Jawaban!)
async function loadCloudDataForUser(username) {
  const sb = getSupabase();
  if (!sb || !username) return null;

  try {
    // 1. Tarik Profil Cloud
    const pData = await fetchProfileFromSupabase(username);
    if (pData) {
      let existingLocalProfile = {};
      try {
        existingLocalProfile = JSON.parse(localStorage.getItem(`cpns_profile_${username}`) || '{}');
      } catch (e) {}

      const resolvedTier = normalizeAccountTier(
        pData.account_tier || existingLocalProfile.accountTier || existingLocalProfile.account_tier,
        pData.username,
        pData.role
      );

      const lastDailyDate = pData.last_daily_task_date || existingLocalProfile.lastDailyTaskDate || existingLocalProfile.last_daily_task_date || null;
      const rawStreak = pData.streak_days !== undefined ? Number(pData.streak_days) : (Number(existingLocalProfile.streakDays) || 0);
      const effectiveStreak = evaluateEffectiveStreak(rawStreak, lastDailyDate);

      const profileObj = Object.assign({}, existingLocalProfile, {
        username: pData.username,
        displayName: pData.display_name,
        role: (pData.username === 'admin') ? 'Admin' : 'Pelajar',
        accountTier: resolvedTier,
        account_tier: resolvedTier,
        avatarColor: pData.avatar_color || existingLocalProfile.avatarColor || '#9B8BE8',
        avatarBg: pData.avatar_bg || existingLocalProfile.avatarBg || '#EFEBFD',
        level: Math.max(pData.level || 1, existingLocalProfile.level || 1),
        currentExp: pData.current_exp !== undefined ? pData.current_exp : (existingLocalProfile.currentExp || 0),
        nextLevelExp: pData.next_level_exp || existingLocalProfile.nextLevelExp || 150,
        streakDays: effectiveStreak,
        lastDailyTaskDate: lastDailyDate,
        last_daily_task_date: lastDailyDate,
        totalQuestionsSolved: Math.max(pData.total_questions_solved || 0, existingLocalProfile.totalQuestionsSolved || 0),
        totalCorrect: Math.max(pData.total_correct || 0, existingLocalProfile.totalCorrect || 0),
        survivalBestStreak: Math.max(pData.survival_best_streak || 0, existingLocalProfile.survivalBestStreak || 0),
        lastActiveDate: pData.last_active_date || existingLocalProfile.lastActiveDate || getLocalDateStr(0),
        lastTryout: pData.last_tryout || existingLocalProfile.lastTryout || null,
        studyGroup: pData.study_group !== undefined ? pData.study_group : (existingLocalProfile.studyGroup || null),
        study_group: pData.study_group !== undefined ? pData.study_group : (existingLocalProfile.study_group || null),
        groupRole: pData.group_role !== undefined ? pData.group_role : (existingLocalProfile.groupRole || null),
        powerups: pData.powerups || existingLocalProfile.powerups || {},
        dailyAbsenDate: pData.daily_absen_date || existingLocalProfile.dailyAbsenDate || null,
        targetConfig: pData.target_config || existingLocalProfile.targetConfig || null
      });
      localStorage.setItem(`cpns_profile_${username}`, JSON.stringify(profileObj));
      setStoredUserTier(pData.username, resolvedTier);

      // Sinkronkan juga powerup & absen harian ke cache lokal grup bila ada di cloud
      if (pData.powerups && Object.keys(pData.powerups).length > 0) {
        try {
          const pStore = JSON.parse(localStorage.getItem('cpns_user_powerups') || '{}');
          pStore[username.toLowerCase()] = pData.powerups;
          localStorage.setItem('cpns_user_powerups', JSON.stringify(pStore));
        } catch (e) {}
      }
      if (pData.daily_absen_date) {
        try {
          const aStore = JSON.parse(localStorage.getItem('cpns_daily_absen') || '{}');
          aStore[`${username.toLowerCase()}_${pData.daily_absen_date}`] = true;
          localStorage.setItem('cpns_daily_absen', JSON.stringify(aStore));
        } catch (e) {}
      }

      console.log('☁️ [Supabase Sync] Profil cloud dimuat untuk:', username);
    }

    // 2. Tarik Seluruh Riwayat Try Out Cloud + SMART MERGE dengan lokal
    const toData = await fetchTryoutsFromSupabase(username);
    let localHistory = [];
    try {
      localHistory = JSON.parse(localStorage.getItem(`cpns_tryout_history_${username}`) || '[]');
    } catch (e) {}

    if (toData && toData.length > 0) {
      const cloudHistory = toData.map(row => mapCloudTryoutRowToHistoryItem(row));

      // Smart Merge: pertahankan userAnswers & questionTimes dari lokal jika cloud kosong (akibat skema lama)
      const mergedMap = new Map();
      cloudHistory.forEach(ch => {
        const localMatch = localHistory.find(lh =>
          lh.id === ch.id ||
          lh.id === ch.receiptCode ||
          (lh.receiptCode && lh.receiptCode === ch.receiptCode) ||
          (lh.packageId === ch.packageId && lh.totalScore === ch.totalScore &&
            Math.abs(new Date(lh.date).getTime() - new Date(ch.date).getTime()) < 120000)
        );
        if (localMatch) {
          if (!ch.userAnswers || Object.keys(ch.userAnswers).length === 0) {
            if (localMatch.userAnswers && Object.keys(localMatch.userAnswers).length > 0) {
              ch.userAnswers = localMatch.userAnswers;
            }
          }
          if (!ch.questionTimes || Object.keys(ch.questionTimes).length === 0) {
            if (localMatch.questionTimes && Object.keys(localMatch.questionTimes).length > 0) {
              ch.questionTimes = localMatch.questionTimes;
            }
          }
          if (!ch.timeAnalytics && localMatch.timeAnalytics) {
            ch.timeAnalytics = localMatch.timeAnalytics;
          }
          if (ch.pillarMode === 'FULL' && localMatch.pillarMode && localMatch.pillarMode !== 'FULL') {
            ch.pillarMode = localMatch.pillarMode;
          }
        }
        mergedMap.set(ch.id, ch);
      });

      // Sertakan juga riwayat lokal yang belum sempat terunggah ke cloud
      localHistory.forEach(lh => {
        const existsInCloud = Array.from(mergedMap.values()).some(ch =>
          ch.id === lh.id ||
          ch.receiptCode === lh.id ||
          (lh.receiptCode && ch.receiptCode === lh.receiptCode) ||
          (ch.packageId === lh.packageId && ch.totalScore === lh.totalScore &&
            Math.abs(new Date(ch.date).getTime() - new Date(lh.date).getTime()) < 120000)
        );
        if (!existsInCloud) {
          mergedMap.set(lh.id || `local_${Date.now()}_${Math.random()}`, lh);
        }
      });

      const finalHistoryList = Array.from(mergedMap.values()).sort((a, b) => new Date(b.date) - new Date(a.date));
      localStorage.setItem(`cpns_tryout_history_${username}`, JSON.stringify(finalHistoryList));

      const userRecords = {};
      finalHistoryList.forEach(h => {
        if (!userRecords[h.packageId]) {
          userRecords[h.packageId] = {
            packageId: h.packageId,
            packageTitle: h.packageTitle,
            pillarMode: h.pillarMode || 'FULL',
            date: h.date,
            totalScore: h.totalScore,
            twkScore: h.twkScore,
            tiuScore: h.tiuScore,
            tkpScore: h.tkpScore,
            isPass: h.isPass,
            durationSeconds: h.durationSeconds,
            userAnswers: h.userAnswers || {},
            questionTimes: h.questionTimes || {}
          };
        }
      });
      localStorage.setItem(`cpns_tryout_records_${username}`, JSON.stringify(userRecords));
      console.log(`☁️ [Supabase Sync] ${finalHistoryList.length} struk Try Out tersinkronisasi utuh untuk:`, username);
    }

    // 3. Tarik Riwayat Latihan & Kuis Cloud (practice_history) — PISAHKAN QUIZ_ARENA vs LATIHAN!
    try {
      const pracList = await fetchPracticeFromSupabase(username);
      if (pracList && pracList.length > 0) {
        const qHistKey = `cpns_quiz_history_${username}`;
        const lHistKey = `cpns_latihan_history_${username}`;
        let localQ = [];
        let localL = [];
        try { localQ = JSON.parse(localStorage.getItem(qHistKey) || '[]'); } catch (e) {}
        try { localL = JSON.parse(localStorage.getItem(lHistKey) || '[]'); } catch (e) {}

        // Bersihkan entry latihan yang sempat nyasar ke cpns_quiz_history sebelumnya
        localQ = localQ.filter(item => !item.mode || String(item.mode).toUpperCase() === 'QUIZ_ARENA');

        const qMap = new Map();
        const lMap = new Map();

        pracList.forEach(p => {
          const modeUp = String(p.mode || '').toUpperCase();
          const meta = p.meta || {};
          const corrVal = Number(p.correct_count !== undefined ? p.correct_count : (p.correct !== undefined ? p.correct : p.correctCount)) || 0;
          const totalVal = Number(p.total_questions !== undefined ? p.total_questions : (p.total !== undefined ? p.total : p.totalQuestions)) || 10;
          const durVal = Number(p.duration_seconds !== undefined ? p.duration_seconds : p.durationSeconds) || 0;
          const normalized = {
            id: p.id,
            mode: modeUp || 'DRILL',
            title: p.title || (modeUp === 'QUIZ_ARENA' ? 'Quiz Arena Multiplayer' : 'Latihan Soal Adaptif'),
            category: p.category || (meta.pillar && meta.pillar !== 'ALL' ? meta.pillar : 'MIX'),
            date: p.created_at || p.date || new Date().toISOString(),
            score: Number(p.score) || 0,
            correctCount: corrVal,
            wrongCount: Math.max(0, totalVal - corrVal),
            totalQuestions: totalVal,
            accuracyPercent: Number(p.accuracy) || (totalVal > 0 ? Math.round((corrVal / totalVal) * 100) : 0),
            durationSeconds: durVal,
            earnedExp: Number(meta.earnedExp) || 0,
            rank: meta.rank || 1,
            isWinner: !!(meta.isWinner || meta.rank === 1),
            isPodium: !!(meta.isWinner || (meta.rank && meta.rank <= 3)),
            meta
          };
          if (modeUp === 'QUIZ_ARENA') {
            normalized.sourceType = 'QUIZ_ARENA';
            qMap.set(String(p.id), normalized);
          } else {
            normalized.sourceType = 'LATIHAN_DRILL';
            lMap.set(String(p.id), normalized);
          }
        });

        localQ.forEach(lq => {
          if (lq && lq.id && !qMap.has(String(lq.id))) {
            // Hindari duplikasi lokal vs cloud jika tanggal & judul berjarak <15 detik
            const dup = Array.from(qMap.values()).some(cq =>
              cq.title === lq.title && Math.abs(new Date(cq.date) - new Date(lq.date || 0)) < 15000
            );
            if (!dup) qMap.set(String(lq.id), lq);
          }
        });

        localL.forEach(ll => {
          if (ll && ll.id && !lMap.has(String(ll.id))) {
            const dup = Array.from(lMap.values()).some(cl =>
              cl.title === ll.title && Math.abs(new Date(cl.date) - new Date(ll.date || 0)) < 15000
            );
            if (!dup) lMap.set(String(ll.id), ll);
          }
        });

        const mergedQ = Array.from(qMap.values()).sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
        const mergedL = Array.from(lMap.values()).sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
        localStorage.setItem(qHistKey, JSON.stringify(mergedQ.slice(0, 100)));
        localStorage.setItem(lHistKey, JSON.stringify(mergedL.slice(0, 100)));
      }
    } catch (e) {}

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

  return groupData;
}

// 8.2 Simpan grup lokal
function saveLocalStudyGroup(group) {
  try {
    let list = JSON.parse(localStorage.getItem('cpns_study_groups_store') || '[]');
    const idx = list.findIndex(g => (g.id && group.id && g.id === group.id) || (g.code && group.code && g.code === group.code));
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...group };
    } else {
      list.push(group);
    }
    localStorage.setItem('cpns_study_groups_store', JSON.stringify(list));
    localStorage.setItem('cpns_custom_study_groups', JSON.stringify(list));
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

// ==========================================================================
// 9. MODUL PERMANEN: TASK HARIAN, STRUK LATIHAN, POWERUP, CLAN & TEMAN
// ==========================================================================

// 9.1 Simpan & Tarik Task Harian (Streak Igniter) Permanen ke Supabase
async function saveDailyTaskToSupabase(username, taskDate, payload) {
  const sb = getSupabase();
  if (!sb || !username || !taskDate) return false;
  try {
    const row = {
      username: username.toLowerCase(),
      task_date: taskDate,
      questions: payload.questions || [],
      user_answers: payload.answers || payload.userAnswers || {},
      completed: !!payload.completed,
      exp_earned: payload.expEarnedToday || 0,
      streak_after: payload.streakAfter || 1,
      completed_at: payload.completed ? new Date().toISOString() : null
    };
    const { error } = await sb
      .from('daily_task_history')
      .upsert(row, { onConflict: 'username,task_date' });
    if (error) {
      console.warn('[Supabase Daily Task Upsert Error]:', error.message);
      return false;
    }
    return true;
  } catch (e) {
    console.warn('[Supabase Daily Task Exception]:', e);
    return false;
  }
}

async function fetchDailyTaskFromSupabase(username, taskDate) {
  const sb = getSupabase();
  if (!sb || !username || !taskDate) return null;
  try {
    const { data, error } = await sb
      .from('daily_task_history')
      .select('*')
      .eq('username', username.toLowerCase())
      .eq('task_date', taskDate)
      .maybeSingle();
    if (error || !data) return null;
    return {
      questions: data.questions || [],
      answers: data.user_answers || {},
      completed: !!data.completed,
      expEarnedToday: data.exp_earned || 0,
      streakAfter: data.streak_after || 1,
      completedAt: data.completed_at
    };
  } catch (e) {
    return null;
  }
}

// 9.2 Simpan & Tarik Struk Latihan Drill / Kuis / Time Attack / Survival
async function recordPracticeToSupabase(record) {
  const sb = getSupabase();
  if (!sb || !record || !record.username) return null;
  try {
    const row = {
      username: record.username.toLowerCase(),
      mode: record.mode || 'DRILL',
      title: record.title || 'Latihan Soal SKD',
      category: record.category || 'MIX',
      score: record.score || 0,
      correct_count: record.correctCount || record.correct || 0,
      total_questions: record.totalQuestions || record.total || 0,
      accuracy: record.accuracy || 0,
      duration_seconds: record.durationSeconds || 0,
      user_answers: record.userAnswers || {},
      question_times: record.questionTimes || {},
      meta: record.meta || {}
    };
    const { data, error } = await sb.from('practice_history').insert([row]).select('id').maybeSingle();
    if (error) {
      console.warn('[Supabase Practice History Error]:', error.message);
      return null;
    }
    return data ? data.id : true;
  } catch (e) {
    return null;
  }
}

async function fetchPracticeFromSupabase(username) {
  const sb = getSupabase();
  if (!sb || !username) return [];
  try {
    const { data, error } = await sb
      .from('practice_history')
      .select('*')
      .eq('username', username.toLowerCase())
      .order('created_at', { ascending: false })
      .limit(100);
    if (error || !data) return [];
    return data.map(r => ({
      id: r.id,
      mode: r.mode,
      title: r.title,
      category: r.category,
      score: r.score,
      correct: r.correct_count,
      correct_count: r.correct_count,
      total: r.total_questions,
      total_questions: r.total_questions,
      accuracy: r.accuracy,
      durationSeconds: r.duration_seconds,
      duration_seconds: r.duration_seconds,
      userAnswers: r.user_answers || {},
      questionTimes: r.question_times || {},
      meta: r.meta || {},
      date: r.created_at
    }));
  } catch (e) {
    return [];
  }
}

// 9.3 Sinkronisasi Power-Up, Absen Harian Grup & Boss Harian Grup ke Supabase
async function syncUserPowerupsAndAbsenToSupabase(username, powerups, absenDate) {
  const sb = getSupabase();
  if (!sb || !username) return false;
  try {
    const patch = {};
    if (powerups !== undefined) patch.powerups = powerups;
    if (absenDate !== undefined) patch.daily_absen_date = absenDate;
    const { error } = await sb.from('profiles').update(patch).eq('username', username.toLowerCase());
    return !error;
  } catch (e) {
    return false;
  }
}

async function syncGroupBossStateToSupabase(groupId, bossState) {
  const sb = getSupabase();
  if (!sb || !groupId || !bossState) return false;
  try {
    const { error } = await sb
      .from('study_groups')
      .update({ daily_boss_state: bossState })
      .eq('id', groupId);
    return !error;
  } catch (e) {
    return false;
  }
}

// 9.4 Strict Single-Clan (Ala COC): Leave Group, Transfer Owner, & Inspect Clan/Members
async function leaveStudyGroupInSupabase(username, groupId, newOwnerUsername = null, disband = false) {
  const sb = getSupabase();
  if (!sb || !username || !groupId) return false;
  const uLower = username.toLowerCase();
  try {
    if (disband) {
      await sb.from('profiles').update({ study_group: null, group_role: null }).eq('username', uLower);
      await sb.from('group_members').delete().eq('group_id', groupId);
      await sb.from('study_groups').delete().eq('id', groupId);
      return true;
    }

    if (newOwnerUsername) {
      const nextOwner = newOwnerUsername.toLowerCase();
      const { data: nextProf } = await sb.from('profiles').select('display_name').eq('username', nextOwner).maybeSingle();
      await sb.from('study_groups').update({
        owner_username: nextOwner,
        owner_name: (nextProf && nextProf.display_name) ? nextProf.display_name : nextOwner
      }).eq('id', groupId);
      await sb.from('group_members').update({ role: 'owner' }).eq('group_id', groupId).eq('username', nextOwner);
      await sb.from('profiles').update({ group_role: 'owner' }).eq('username', nextOwner);
    }

    await sb.from('group_members').delete().eq('group_id', groupId).eq('username', uLower);
    await sb.from('profiles').update({ study_group: null, group_role: null }).eq('username', uLower);

    // Perbarui member_count
    const { count } = await sb.from('group_members').select('*', { count: 'exact', head: true }).eq('group_id', groupId);
    if (typeof count === 'number') {
      await sb.from('study_groups').update({ member_count: count }).eq('id', groupId);
    }
    return true;
  } catch (e) {
    console.warn('[Supabase Leave Group Exception]:', e);
    return false;
  }
}

async function fetchAllGroupsWithMembersFromSupabase() {
  const sb = getSupabase();
  if (!sb) return [];
  try {
    const { data: groups, error } = await sb
      .from('study_groups')
      .select('*')
      .order('current_exp', { ascending: false });
    if (error || !groups) return [];

    const { data: members } = await sb.from('group_members').select('*');
    const memberMap = {};
    (members || []).forEach(m => {
      if (!memberMap[m.group_id]) memberMap[m.group_id] = [];
      memberMap[m.group_id].push({
        username: m.username,
        displayName: m.display_name,
        role: m.role || 'siswa',
        contributionExp: m.contribution_exp || 0,
        joinedAt: m.joined_at
      });
    });

    return groups.map(g => ({
      id: g.id,
      name: g.name,
      code: g.code,
      ownerUsername: g.owner_username,
      ownerName: g.owner_name,
      description: g.description || '',
      maxMembers: g.max_members || 30,
      level: g.level || 1,
      currentExp: g.current_exp || 0,
      streakDays: g.streak_days || 1,
      announcement: g.announcement || '',
      bannerColor: g.banner_color || 'gradient-orange',
      dailyBossState: g.daily_boss_state || null,
      status: g.status || 'Aktif',
      members: memberMap[g.id] || []
    }));
  } catch (e) {
    return [];
  }
}

async function fetchMemberPublicStatsFromSupabase(username) {
  const sb = getSupabase();
  if (!username) return null;
  const uLower = username.toLowerCase();

  // Fallback lokal dulu
  let localProf = null;
  try {
    const raw = localStorage.getItem(`cpns_profile_${uLower}`);
    if (raw) localProf = JSON.parse(raw);
  } catch (e) {}

  if (!sb) return localProf;

  try {
    const { data: p } = await sb
      .from('profiles')
      .select('username, display_name, role, avatar_color, avatar_bg, level, current_exp, streak_days, total_questions_solved, total_correct, survival_best_streak, last_tryout, study_group, group_role')
      .eq('username', uLower)
      .maybeSingle();

    const { data: tos } = await sb
      .from('tryout_results')
      .select('total_score, twk_score, tiu_score, tkp_score, is_pass, package_title, created_at')
      .eq('username', uLower)
      .order('total_score', { ascending: false })
      .limit(5);

    if (!p) return localProf;

    const bestTryout = (tos && tos.length > 0) ? tos[0] : null;
    const totalTryouts = tos ? tos.length : 0;

    return {
      username: p.username,
      displayName: p.display_name,
      avatarColor: p.avatar_color || '#FF7A45',
      avatarBg: p.avatar_bg || '#FFF4EE',
      level: p.level || 1,
      currentExp: p.current_exp || 0,
      streakDays: p.streak_days || 0,
      totalQuestionsSolved: p.total_questions_solved || 0,
      totalCorrect: p.total_correct || 0,
      survivalBestStreak: p.survival_best_streak || 0,
      lastTryout: p.last_tryout || null,
      bestTryout: bestTryout,
      totalTryouts: totalTryouts,
      studyGroup: p.study_group || null,
      groupRole: p.group_role || null
    };
  } catch (e) {
    return localProf;
  }
}

// 9.5 Sinkronisasi Lingkaran Teman & Feed Prestasi ke Supabase
async function fetchFriendshipsFromSupabase(username) {
  const sb = getSupabase();
  if (!sb || !username) return null;
  const u = username.toLowerCase();
  try {
    const { data, error } = await sb
      .from('friendships')
      .select('*')
      .or(`requester.eq.${u},addressee.eq.${u}`);
    if (error) return null;
    return data || [];
  } catch (e) {
    return null;
  }
}

async function upsertFriendshipInSupabase(requester, addressee, status = 'pending') {
  const sb = getSupabase();
  if (!sb || !requester || !addressee) return false;
  try {
    const { error } = await sb.from('friendships').upsert({
      requester: requester.toLowerCase(),
      addressee: addressee.toLowerCase(),
      status: status
    }, { onConflict: 'requester,addressee' });
    return !error;
  } catch (e) {
    return false;
  }
}

async function deleteFriendshipInSupabase(userA, userB) {
  const sb = getSupabase();
  if (!sb || !userA || !userB) return false;
  const a = userA.toLowerCase();
  const b = userB.toLowerCase();
  try {
    await sb.from('friendships').delete().eq('requester', a).eq('addressee', b);
    await sb.from('friendships').delete().eq('requester', b).eq('addressee', a);
    return true;
  } catch (e) {
    return false;
  }
}

async function fetchSocialFeedFromSupabase() {
  const sb = getSupabase();
  if (!sb) return null;
  try {
    const { data, error } = await sb
      .from('social_activity_feed')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);
    if (error) return null;
    return data || [];
  } catch (e) {
    return null;
  }
}

async function upsertSocialFeedItemToSupabase(item) {
  const sb = getSupabase();
  if (!sb || !item || !item.id) return false;
  try {
    const { error } = await sb.from('social_activity_feed').upsert({
      id: String(item.id),
      username: (item.username || 'pejuang').toLowerCase(),
      display_name: item.displayName || item.username || 'Pejuang',
      action_type: item.type || 'achievement',
      message: item.message || '',
      meta: item.meta || {},
      reactions: item.reactions || {}
    }, { onConflict: 'id' });
    return !error;
  } catch (e) {
    return false;
  }
}

// ==========================================================================
// 10. GLOBAL LEADERBOARD & DYNAMIC EXCLUSIVE TITLES ("KING OF THE HILL")
// ==========================================================================
const LEADERBOARD_TITLE_DEFINITIONS = [
  { id: 'top_global_to', label: 'Top Global Try Out', icon: '👑', color: '#D97706', bg: '#FEF3C7', border: '#F59E0B', desc: 'Pemegang Skor Total Try Out Tertinggi Global' },
  { id: 'top_global_tiu', label: 'Top Global TIU', icon: '🧠', color: '#2563EB', bg: '#DBEAFE', border: '#3B82F6', desc: 'Pemegang Skor TIU Tertinggi pada Try Out' },
  { id: 'top_global_twk', label: 'Top Global TWK', icon: '🏛️', color: '#B91C1C', bg: '#FEE2E2', border: '#EF4444', desc: 'Pemegang Skor TWK Tertinggi pada Try Out' },
  { id: 'top_global_tkp', label: 'Top Global TKP', icon: '🤝', color: '#7C3AED', bg: '#EDE9FE', border: '#8B5CF6', desc: 'Pemegang Skor TKP / TPA Tertinggi pada Try Out' },
  { id: 'top_survival_global', label: 'Raja Survival Mode', icon: '🔥', color: '#EA580C', bg: '#FFEDD5', border: '#F97316', desc: 'Pemegang Rekor Survival Mode Terpanjang Global' },
  { id: 'top_survival_tiu', label: 'Top Survival TIU', icon: '🎯', color: '#0284C7', bg: '#E0F2FE', border: '#0EA5E9', desc: 'Pemegang Rekor Survival Mode TIU Terpanjang' },
  { id: 'top_survival_twk', label: 'Top Survival TWK', icon: '🛡️', color: '#DC2626', bg: '#FEE2E2', border: '#F87171', desc: 'Pemegang Rekor Survival Mode TWK Terpanjang' },
  { id: 'top_survival_tkp', label: 'Top Survival TKP', icon: '💎', color: '#9333EA', bg: '#F3E8FF', border: '#A855F7', desc: 'Pemegang Rekor Survival Mode TKP / TPA Terpanjang' },
  { id: 'top_survival_dasar', label: 'Top Survival Dasar', icon: '📐', color: '#059669', bg: '#D1FAE5', border: '#10B981', desc: 'Pemegang Rekor Survival Matematika Dasar Terpanjang' },
  { id: 'top_time_attack', label: 'Dewa Time Attack', icon: '⚡', color: '#CA8A04', bg: '#FEF9C3', border: '#EAB308', desc: 'Pemegang Rekor Time Attack Terbanyak Global' },
  { id: 'top_streak', label: 'Legenda Streak', icon: '☄️', color: '#E11D48', bg: '#FFE4E6', border: '#F43F5E', desc: 'Pemegang Streak Belajar Harian Terpanjang Global' }
];

let _lbCache = { ts: 0, data: null };

function normalizePracticePillar(rec) {
  const metaPillar = rec && rec.meta && rec.meta.pillar ? String(rec.meta.pillar).toUpperCase() : '';
  if (metaPillar && metaPillar !== 'ALL' && metaPillar !== 'MIX') return metaPillar;
  const cat = rec && rec.category ? String(rec.category).toUpperCase() : '';
  if (cat && cat !== 'ALL' && cat !== 'MIX') return cat;
  const title = rec && rec.title ? String(rec.title).toUpperCase() : '';
  if (title.includes('TIU')) return 'TIU';
  if (title.includes('TWK')) return 'TWK';
  if (title.includes('TKP') || title.includes('TPA')) return 'TKP';
  if (title.includes('DASAR')) return 'DASAR';
  return 'ALL';
}

function getSurvivalScoreFromRecord(rec) {
  if (!rec) return 0;
  if (rec.meta && typeof rec.meta.survivalStreak === 'number') return rec.meta.survivalStreak;
  if (typeof rec.correct_count === 'number' && rec.correct_count > 0) return rec.correct_count;
  return Number(rec.score) || 0;
}

function getTimeAttackScoreFromRecord(rec) {
  if (!rec) return 0;
  if (typeof rec.correct_count === 'number') return rec.correct_count;
  return Number(rec.score) || 0;
}

async function fetchGlobalLeaderboardData(forceRefresh = false) {
  const now = Date.now();
  if (!forceRefresh && _lbCache.data && (now - _lbCache.ts) < 45000) {
    return _lbCache.data;
  }
  const sb = getSupabase();
  if (!sb) return null;
  try {
    const [profRes, toRes, pracRes] = await Promise.all([
      sb.from('profiles')
        .select('username, display_name, role, avatar_color, avatar_bg, level, current_exp, streak_days, survival_best_streak, total_questions_solved, total_correct, is_banned, target_config')
        .order('current_exp', { ascending: false })
        .limit(300),
      sb.from('tryout_results')
        .select('id, username, package_id, package_title, twk_score, tiu_score, tkp_score, total_score, is_pass, duration_seconds, pillar_mode, created_at')
        .order('total_score', { ascending: false })
        .limit(1000),
      sb.from('practice_history')
        .select('id, username, mode, category, score, correct_count, total_questions, accuracy, duration_seconds, title, meta, created_at')
        .in('mode', ['SURVIVAL', 'TIME_ATTACK'])
        .order('created_at', { ascending: false })
        .limit(1000)
    ]);

    const profiles = (profRes.data || []).filter(p => p && !p.is_banned && String(p.username || '').toLowerCase() !== 'admin');
    const profileMap = {};
    profiles.forEach(p => {
      profileMap[String(p.username).toLowerCase()] = p;
    });

    const tryouts = (toRes.data || []).filter(r => r && profileMap[String(r.username || '').toLowerCase()]);
    const practices = (pracRes.data || []).filter(r => r && profileMap[String(r.username || '').toLowerCase()]);

    const payload = { profiles, profileMap, tryouts, practices };
    _lbCache = { ts: now, data: payload };
    return payload;
  } catch (e) {
    console.warn('[Global Leaderboard Fetch Error]:', e);
    return null;
  }
}

// ==========================================================================
// 10.1 WEEKLY SEASON ENGINE (RESET TIAP 7 HARI: SENIN 00:00 - MINGGU 23:59)
// ==========================================================================
const WEEKLY_SEASON_MS = 7 * 24 * 60 * 60 * 1000;

function getSeason1EpochMs() {
  // Season 1 dimulai Senin, 30 November 2026 00:00:00 waktu lokal
  return new Date(2026, 10, 30, 0, 0, 0, 0).getTime();
}

function formatSeasonDateShort(d) {
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

function getCurrentSeasonNumber(nowDate) {
  const nowMs = (nowDate || new Date()).getTime();
  const epochMs = getSeason1EpochMs();
  if (nowMs < epochMs) return 1;
  return Math.floor((nowMs - epochMs) / WEEKLY_SEASON_MS) + 1;
}

function getSeasonInfoByNumber(seasonNum) {
  const num = Math.max(1, parseInt(seasonNum, 10) || 1);
  const epochMs = getSeason1EpochMs();
  const startMs = epochMs + (num - 1) * WEEKLY_SEASON_MS;
  const endMs = startMs + WEEKLY_SEASON_MS - 1;
  const startDate = new Date(startMs);
  const endDate = new Date(endMs);
  const currentNum = getCurrentSeasonNumber();
  return {
    seasonNumber: num,
    label: `Season ${num}`,
    startDate,
    endDate,
    startMs,
    endMs,
    dateRangeText: `${formatSeasonDateShort(startDate)} – ${formatSeasonDateShort(endDate)}`,
    isActive: num === currentNum,
    isFinished: num < currentNum
  };
}

function getCurrentSeasonInfo() {
  return getSeasonInfoByNumber(getCurrentSeasonNumber());
}

function getAllSeasonsList() {
  const currentNum = getCurrentSeasonNumber();
  const list = [];
  for (let n = currentNum; n >= 1; n--) {
    list.push(getSeasonInfoByNumber(n));
  }
  return list;
}

function filterLeaderboardDataBySeason(data, seasonSelector) {
  if (!data) return null;
  if (seasonSelector === 'ALL') {
    return { ...data, seasonInfo: null, isAllTime: true };
  }
  const sNum = (seasonSelector === 'CURRENT' || !seasonSelector)
    ? getCurrentSeasonNumber()
    : parseInt(seasonSelector, 10);
  const sInfo = getSeasonInfoByNumber(sNum);

  const inRange = (isoStr) => {
    if (!isoStr) return false;
    const t = new Date(isoStr).getTime();
    return !isNaN(t) && t >= sInfo.startMs && t <= sInfo.endMs;
  };

  return {
    ...data,
    seasonInfo: sInfo,
    isAllTime: false,
    tryouts: (data.tryouts || []).filter(r => inRange(r.created_at)),
    practices: (data.practices || []).filter(r => inRange(r.created_at))
  };
}

function computeGlobalLeaderboardChampions(data, seasonSelector = 'CURRENT') {
  const champions = {};
  if (!data) return champions;
  const scoped = filterLeaderboardDataBySeason(data, seasonSelector);
  const { profiles = [], profileMap = {}, tryouts = [], practices = [], seasonInfo, isAllTime } = scoped;
  const includeLiveProfileStats = isAllTime || (seasonInfo && seasonInfo.isActive);

  const setBest = (titleId, username, score, detailText, extraMeta) => {
    const u = String(username || '').toLowerCase();
    if (!u || !score || score <= 0) return;
    if (!champions[titleId] || score > champions[titleId].score) {
      const p = profileMap[u] || {};
      champions[titleId] = {
        titleId,
        username: u,
        displayName: p.display_name || u,
        avatarColor: p.avatar_color || '#FF7A45',
        score,
        detail: detailText || '',
        ...(extraMeta || {})
      };
    }
  };

  // 1. Try Out Champions (Global Total, TIU, TWK, TKP)
  tryouts.forEach(r => {
    const pkgLabel = r.package_title || r.package_id || 'Try Out';
    setBest('top_global_to', r.username, Number(r.total_score) || 0, `${Number(r.total_score) || 0} Poin • ${pkgLabel}`, { packageId: r.package_id, packageTitle: r.package_title });
    setBest('top_global_tiu', r.username, Number(r.tiu_score) || 0, `TIU ${Number(r.tiu_score) || 0} • ${pkgLabel}`, { packageId: r.package_id, packageTitle: r.package_title });
    setBest('top_global_twk', r.username, Number(r.twk_score) || 0, `TWK ${Number(r.twk_score) || 0} • ${pkgLabel}`, { packageId: r.package_id, packageTitle: r.package_title });
    setBest('top_global_tkp', r.username, Number(r.tkp_score) || 0, `TKP ${Number(r.tkp_score) || 0} • ${pkgLabel}`, { packageId: r.package_id, packageTitle: r.package_title });
  });

  // 2. Survival Mode Champions (Global + Per Pilar)
  if (includeLiveProfileStats) {
    profiles.forEach(p => {
      const best = Number(p.survival_best_streak) || 0;
      if (best > 0) setBest('top_survival_global', p.username, best, `${best} Soal Beruntun`);
    });
  }

  practices.forEach(r => {
    const mode = String(r.mode || '').toUpperCase();
    const pillar = normalizePracticePillar(r);
    if (mode === 'SURVIVAL') {
      const sVal = getSurvivalScoreFromRecord(r);
      setBest('top_survival_global', r.username, sVal, `${sVal} Soal (${pillar === 'ALL' ? 'Semua Pilar' : pillar})`);
      if (pillar === 'TIU') setBest('top_survival_tiu', r.username, sVal, `${sVal} Soal TIU`);
      if (pillar === 'TWK') setBest('top_survival_twk', r.username, sVal, `${sVal} Soal TWK`);
      if (pillar === 'TKP') setBest('top_survival_tkp', r.username, sVal, `${sVal} Soal TKP`);
      if (pillar === 'DASAR') setBest('top_survival_dasar', r.username, sVal, `${sVal} Soal Dasar`);
    } else if (mode === 'TIME_ATTACK') {
      const taVal = getTimeAttackScoreFromRecord(r);
      const mins = (r.meta && r.meta.timeAttackDurationMinutes) ? `${r.meta.timeAttackDurationMinutes} Menit` : `${Math.max(1, Math.round((r.duration_seconds || 300) / 60))} Menit`;
      setBest('top_time_attack', r.username, taVal, `${taVal} Benar (${mins})`);
    }
  });

  // 3. Streak Harian Champion (Hanya Season Aktif / All-Time)
  if (includeLiveProfileStats) {
    profiles.forEach(p => {
      const st = Number(p.streak_days) || 0;
      if (st > 0) setBest('top_streak', p.username, st, `${st} Hari Beruntun`);
    });
  }

  return champions;
}

function buildSeasonArchives(data) {
  const seasons = getAllSeasonsList();
  return seasons.map(sInfo => {
    const scoped = filterLeaderboardDataBySeason(data, sInfo.seasonNumber);
    const champions = computeGlobalLeaderboardChampions(data, sInfo.seasonNumber);
    const activeUsers = new Set();
    (scoped.tryouts || []).forEach(r => activeUsers.add(String(r.username || '').toLowerCase()));
    (scoped.practices || []).forEach(r => activeUsers.add(String(r.username || '').toLowerCase()));
    return {
      seasonInfo: sInfo,
      champions,
      totalTryouts: (scoped.tryouts || []).length,
      totalPractices: (scoped.practices || []).length,
      participantCount: activeUsers.size
    };
  });
}

function getTitleDefinitionById(titleId) {
  return LEADERBOARD_TITLE_DEFINITIONS.find(t => t.id === titleId) || null;
}

function getUserOwnedLeaderboardTitles(username, champions) {
  const u = String(username || '').toLowerCase();
  if (!u || !champions) return [];
  const owned = [];
  LEADERBOARD_TITLE_DEFINITIONS.forEach(def => {
    const champ = champions[def.id];
    if (champ && champ.username === u) {
      owned.push({ ...def, score: champ.score, detail: champ.detail });
    }
  });
  return owned;
}

function getValidEquippedTitleForUser(username, profileObj, champions) {
  const u = String(username || '').toLowerCase();
  if (!u || !champions) return { activeTitle: null, wasRevoked: false, revokedTitleDef: null, overtakenBy: null };
  const targetCfg = (profileObj && (profileObj.target_config || profileObj.targetConfig)) || {};
  const equippedId = targetCfg.equippedLeaderboardTitleId || null;
  if (!equippedId) return { activeTitle: null, wasRevoked: false, revokedTitleDef: null, overtakenBy: null };

  const def = getTitleDefinitionById(equippedId);
  if (!def) return { activeTitle: null, wasRevoked: false, revokedTitleDef: null, overtakenBy: null };

  const champ = champions[equippedId];
  if (champ && champ.username === u) {
    return { activeTitle: { ...def, score: champ.score, detail: champ.detail }, wasRevoked: false, revokedTitleDef: null, overtakenBy: null };
  }
  // Disalip orang lain! Title otomatis hilang!
  return {
    activeTitle: null,
    wasRevoked: true,
    revokedTitleDef: def,
    overtakenBy: champ ? champ.displayName : null
  };
}

async function equipLeaderboardTitle(username, titleId) {
  const u = String(username || '').toLowerCase();
  if (!u) return { ok: false, message: 'Username tidak valid' };

  const data = await fetchGlobalLeaderboardData(true);
  const champions = computeGlobalLeaderboardChampions(data);

  if (titleId) {
    const champ = champions[titleId];
    if (!champ || champ.username !== u) {
      return { ok: false, message: 'Kamu bukan pemegang peringkat #1 untuk title ini saat ini.' };
    }
  }

  const profileKey = `cpns_profile_${u}`;
  let localP = {};
  try { localP = JSON.parse(localStorage.getItem(profileKey) || '{}'); } catch (e) {}
  const cloudP = (data && data.profileMap && data.profileMap[u]) || {};
  const mergedCfg = Object.assign({}, cloudP.target_config || {}, localP.targetConfig || {}, {
    equippedLeaderboardTitleId: titleId || null
  });

  localP.targetConfig = mergedCfg;
  localStorage.setItem(profileKey, JSON.stringify(localP));

  // Simpan juga cache ringan untuk topbar lintas halaman
  if (titleId) {
    const def = getTitleDefinitionById(titleId);
    if (def) localStorage.setItem(`cpns_equipped_lb_title_${u}`, JSON.stringify(def));
  } else {
    localStorage.removeItem(`cpns_equipped_lb_title_${u}`);
  }

  const sb = getSupabase();
  if (sb) {
    try {
      await sb.from('profiles').update({ target_config: mergedCfg }).eq('username', u);
      _lbCache.ts = 0; // invalidate cache
    } catch (e) {
      console.warn('[Equip Title Supabase Error]:', e);
    }
  }
  return { ok: true, title: titleId ? getTitleDefinitionById(titleId) : null };
}

async function syncAndValidateMyLeaderboardTitle(username) {
  const u = String(username || '').toLowerCase();
  if (!u || u === 'admin') return null;
  const data = await fetchGlobalLeaderboardData(false);
  if (!data) return null;
  const champions = computeGlobalLeaderboardChampions(data);
  const profileObj = data.profileMap[u] || {};
  const check = getValidEquippedTitleForUser(u, profileObj, champions);

  if (check.activeTitle) {
    localStorage.setItem(`cpns_equipped_lb_title_${u}`, JSON.stringify(check.activeTitle));
    return check;
  }
  if (check.wasRevoked) {
    // Cabut otomatis di localStorage & Supabase!
    localStorage.removeItem(`cpns_equipped_lb_title_${u}`);
    const profileKey = `cpns_profile_${u}`;
    try {
      const localP = JSON.parse(localStorage.getItem(profileKey) || '{}');
      const updatedCfg = Object.assign({}, profileObj.target_config || {}, localP.targetConfig || {}, {
        equippedLeaderboardTitleId: null
      });
      localP.targetConfig = updatedCfg;
      localStorage.setItem(profileKey, JSON.stringify(localP));
      const sb = getSupabase();
      if (sb) await sb.from('profiles').update({ target_config: updatedCfg }).eq('username', u);
    } catch (e) {}
    return check;
  }
  localStorage.removeItem(`cpns_equipped_lb_title_${u}`);
  return check;
}

if (typeof window !== 'undefined') {
  window.LEADERBOARD_TITLE_DEFINITIONS = LEADERBOARD_TITLE_DEFINITIONS;
  window.fetchGlobalLeaderboardData = fetchGlobalLeaderboardData;
  window.computeGlobalLeaderboardChampions = computeGlobalLeaderboardChampions;
  window.getUserOwnedLeaderboardTitles = getUserOwnedLeaderboardTitles;
  window.getValidEquippedTitleForUser = getValidEquippedTitleForUser;
  window.equipLeaderboardTitle = equipLeaderboardTitle;
  window.syncAndValidateMyLeaderboardTitle = syncAndValidateMyLeaderboardTitle;
  window.normalizePracticePillar = normalizePracticePillar;
  window.getSurvivalScoreFromRecord = getSurvivalScoreFromRecord;
  window.getTimeAttackScoreFromRecord = getTimeAttackScoreFromRecord;
  window.getCurrentSeasonInfo = getCurrentSeasonInfo;
  window.getSeasonInfoByNumber = getSeasonInfoByNumber;
  window.getAllSeasonsList = getAllSeasonsList;
  window.filterLeaderboardDataBySeason = filterLeaderboardDataBySeason;
  window.buildSeasonArchives = buildSeasonArchives;
}

// ==========================================================================
// 11. ATOMIC RENAME USERNAME DI SUPABASE CLOUD (ANTI-DUPLIKAT AKUN!)
// ==========================================================================
const RESERVED_SYSTEM_USERNAMES = [
  'admin', 'administrator', 'root', 'superuser', 'superadmin',
  'system', 'sysadmin', 'moderator', 'mod', 'staff', 'support', 'guest'
];

function isReservedUsername(username) {
  const u = String(username || '').trim().toLowerCase();
  return RESERVED_SYSTEM_USERNAMES.includes(u);
}

async function checkUsernameAvailabilityInSupabase(newUsername, excludeUsername = '') {
  const cleanNew = String(newUsername || '').trim().toLowerCase();
  const cleanExcl = String(excludeUsername || '').trim().toLowerCase();
  if (!cleanNew || cleanNew.length < 3 || cleanNew.length > 24) {
    return { available: false, reason: 'Username harus terdiri dari 3 hingga 24 karakter.' };
  }
  if (!/^[a-z0-9._-]+$/.test(cleanNew)) {
    return { available: false, reason: 'Username hanya boleh mengandung huruf kecil, angka, titik (.), garis bawah (_), atau strip (-).' };
  }
  if (isReservedUsername(cleanNew)) {
    return { available: false, reason: `Username "${cleanNew}" adalah kata kunci sistem yang dilarang digunakan.` };
  }
  if (cleanNew === cleanExcl) {
    return { available: true };
  }
  const sb = getSupabase();
  if (!sb) {
    return { available: true, offline: true };
  }
  try {
    const { data, error } = await sb
      .from('profiles')
      .select('username')
      .ilike('username', cleanNew)
      .maybeSingle();
    if (error) {
      console.warn('[Check Username Availability Error]:', error.message);
      return { available: false, reason: 'Gagal memverifikasi keunikan username ke server. Coba lagi.' };
    }
    if (data && String(data.username || '').toLowerCase() !== cleanExcl) {
      return { available: false, reason: `Username "@${cleanNew}" sudah digunakan oleh pengguna lain!` };
    }
    return { available: true };
  } catch (e) {
    return { available: false, reason: 'Tidak dapat terhubung ke database untuk memverifikasi username.' };
  }
}

async function migrateAllRelationalTablesUsername(sb, oldU, newU, displayName) {
  const ops = [
    sb.from('tryout_results').update({ username: newU }).eq('username', oldU),
    sb.from('practice_history').update({ username: newU }).eq('username', oldU),
    sb.from('daily_task_history').update({ username: newU }).eq('username', oldU),
    sb.from('group_members').update(displayName ? { username: newU, display_name: displayName } : { username: newU }).eq('username', oldU),
    sb.from('study_groups').update(displayName ? { owner_username: newU, owner_name: displayName } : { owner_username: newU }).eq('owner_username', oldU),
    sb.from('group_posts').update(displayName ? { author_username: newU, author_name: displayName } : { author_username: newU }).eq('author_username', oldU),
    sb.from('friendships').update({ requester: newU }).eq('requester', oldU),
    sb.from('friendships').update({ addressee: newU }).eq('addressee', oldU),
    sb.from('social_activity_feed').update(displayName ? { username: newU, display_name: displayName } : { username: newU }).eq('username', oldU),
    sb.from('question_attempts').update({ username: newU }).eq('username', oldU),
    sb.from('user_analytics_snapshots').update({ username: newU }).eq('username', oldU)
  ];
  await Promise.allSettled(ops);
}

async function renameUsernameInSupabase(oldUsername, newUsername, extraUpdates = {}) {
  const oldU = String(oldUsername || '').trim().toLowerCase();
  const newU = String(newUsername || '').trim().toLowerCase();
  if (!oldU || !newU) return { ok: false, error: 'Username lama dan baru wajib diisi.' };
  if (oldU === newU) return { ok: true, unchanged: true };

  // 1. Cek keunikan ketat di Supabase
  const avail = await checkUsernameAvailabilityInSupabase(newU, oldU);
  if (!avail.available) {
    return { ok: false, error: avail.reason };
  }

  const sb = getSupabase();
  if (!sb) {
    return { ok: true, offline: true };
  }

  try {
    // 2. Ambil data profil lama secara utuh
    const { data: oldProfile, error: fetchErr } = await sb
      .from('profiles')
      .select('*')
      .eq('username', oldU)
      .maybeSingle();

    if (fetchErr) {
      return { ok: false, error: 'Gagal membaca profil lama di server: ' + fetchErr.message };
    }

    const updatePatch = { username: newU };
    if (extraUpdates.displayName) updatePatch.display_name = extraUpdates.displayName;
    if (extraUpdates.password) updatePatch.password = extraUpdates.password;

    if (oldProfile) {
      // 3A. Coba UPDATE langsung pada baris profiles (berhasil mulus jika FK ON UPDATE CASCADE)
      const directRes = await sb
        .from('profiles')
        .update(updatePatch)
        .eq('username', oldU);

      if (!directRes.error) {
        // Pastikan semua tabel relasi yang mungkin tidak punya FK CASCADE ikut terupdate
        await migrateAllRelationalTablesUsername(sb, oldU, newU, extraUpdates.displayName || oldProfile.display_name);
        _lbCache.ts = 0;
        return { ok: true, method: 'direct_update' };
      }

      // 3B. Fallback aman jika FK menolak direct UPDATE: Clone ke newU -> Pindahkan relasi -> DELETE oldU!
      console.warn('[Rename Direct Update Fallback]:', directRes.error.message);
      const clonedRow = Object.assign({}, oldProfile, updatePatch);
      delete clonedRow.id;
      const insRes = await sb.from('profiles').insert([clonedRow]);
      if (insRes.error) {
        return { ok: false, error: 'Gagal membuat profil username baru: ' + insRes.error.message };
      }
      await migrateAllRelationalTablesUsername(sb, oldU, newU, extraUpdates.displayName || oldProfile.display_name);
      await sb.from('profiles').delete().eq('username', oldU);
      _lbCache.ts = 0;
      return { ok: true, method: 'clone_migrate_delete' };
    } else {
      // Profil lama belum ada di cloud (edge case)
      _lbCache.ts = 0;
      return { ok: true, method: 'no_old_cloud_row' };
    }
  } catch (e) {
    return { ok: false, error: 'Terjadi kesalahan saat memigrasikan username di server: ' + (e.message || e) };
  }
}

if (typeof window !== 'undefined') {
  window.isReservedUsername = isReservedUsername;
  window.checkUsernameAvailabilityInSupabase = checkUsernameAvailabilityInSupabase;
  window.renameUsernameInSupabase = renameUsernameInSupabase;
}

// ==========================================================================
// 11. SUPER ANALYTICS GRANULAR TELEMETRY (question_attempts & snapshots)
// ==========================================================================

function normalizeAnalyticsPillar(rawPillar, subTopic = '') {
  const p = String(rawPillar || '').trim().toUpperCase();
  const s = String(subTopic || '').trim().toUpperCase();
  if (p === 'TWK' || p.includes('WAWASAN') || s.includes('PANCASILA') || s.includes('UUD') || s.includes('NASIONALISME') || s.includes('INTEGRITAS') || s.includes('BELA NEGARA') || s.includes('PILAR NEGARA')) return 'TWK';
  if (p === 'TKP' || p.includes('KARAKTER') || s.includes('PELAYANAN') || s.includes('JEJARING') || s.includes('SOSIAL BUDAYA') || s.includes('PROFESIONALISME') || s.includes('ANTI RADIKAL')) return 'TKP';
  if (p === 'DASAR' || p === 'MTK' || p === 'MATEMATIKA' || p.includes('DASAR') || p.includes('BERHITUNG')) return 'DASAR';
  if (p === 'TIU' || p.includes('INTELEGEN') || p.includes('FIGURAL') || p.includes('SILOGISME') || p.includes('DERET') || p.includes('VERBAL') || p.includes('NUMERIK')) return 'TIU';
  return 'TIU';
}

function cacheQuestionAttemptsLocally(username, rows) {
  if (!username || !Array.isArray(rows) || rows.length === 0) return;
  const u = String(username).trim().toLowerCase();
  const key = `cpns_attempts_cache_${u}`;
  try {
    let existing = [];
    try { existing = JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) {}
    if (!Array.isArray(existing)) existing = [];
    const seen = new Set(existing.map(r => `${r.session_id || ''}|${r.question_id || ''}|${r.created_at || ''}`));
    const merged = [...existing];
    rows.forEach(r => {
      const sig = `${r.session_id || ''}|${r.question_id || ''}|${r.created_at || ''}`;
      if (!seen.has(sig)) {
        seen.add(sig);
        merged.unshift(r);
      }
    });
    if (merged.length > 1800) merged.length = 1800;
    localStorage.setItem(key, JSON.stringify(merged));
  } catch (e) {
    console.warn('[Local Attempts Cache Warning]:', e);
  }
}

async function recordQuestionAttemptsToSupabase(attemptsArray) {
  if (!Array.isArray(attemptsArray) || attemptsArray.length === 0) return { ok: false, count: 0 };
  const nowIso = new Date().toISOString();
  const cleanRows = attemptsArray
    .filter(a => a && a.username)
    .map(a => {
      const pillar = normalizeAnalyticsPillar(a.pillar, a.sub_topic);
      return {
        username: String(a.username).trim().toLowerCase(),
        source_type: String(a.source_type || 'LATIHAN').toUpperCase(),
        session_id: a.session_id ? String(a.session_id) : null,
        package_id: a.package_id ? String(a.package_id) : null,
        question_id: a.question_id !== undefined && a.question_id !== null ? String(a.question_id) : null,
        pillar,
        sub_topic: String(a.sub_topic || 'Umum').trim().slice(0, 80),
        difficulty: String(a.difficulty || 'MEDIUM').toUpperCase(),
        is_verified: Boolean(a.is_verified),
        selected_answer: a.selected_answer !== undefined && a.selected_answer !== null ? String(a.selected_answer) : null,
        correct_answer: a.correct_answer !== undefined && a.correct_answer !== null ? String(a.correct_answer) : null,
        is_correct: Boolean(a.is_correct),
        is_blank: Boolean(a.is_blank),
        score_earned: Number.isFinite(Number(a.score_earned)) ? Math.round(Number(a.score_earned)) : 0,
        max_score: Number.isFinite(Number(a.max_score)) ? Math.round(Number(a.max_score)) : 5,
        time_spent_seconds: Math.max(0, Math.min(3600, Math.round(Number(a.time_spent_seconds) || 0))),
        was_doubtful: Boolean(a.was_doubtful),
        answer_changed: Boolean(a.answer_changed),
        created_at: a.created_at || nowIso
      };
    });

  if (cleanRows.length === 0) return { ok: false, count: 0 };

  // 1. Selalu simpan ke cache lokal segera (zero latency)
  cacheQuestionAttemptsLocally(cleanRows[0].username, cleanRows);

  // 2. Batch insert ke Supabase (chunks of 80)
  const sb = getSupabase();
  if (!sb) return { ok: true, offline: true, count: cleanRows.length };

  try {
    const chunkSize = 80;
    for (let i = 0; i < cleanRows.length; i += chunkSize) {
      const chunk = cleanRows.slice(i, i + chunkSize);
      const { error } = await sb.from('question_attempts').insert(chunk);
      if (error) {
        console.warn('[Supabase question_attempts insert error]:', error.message);
        return { ok: false, error: error.message, count: i };
      }
    }
    return { ok: true, count: cleanRows.length };
  } catch (e) {
    console.warn('[Supabase question_attempts exception]:', e);
    return { ok: false, error: e.message || String(e), count: 0 };
  }
}

async function fetchQuestionAttemptsFromSupabase(username, limit = 2000) {
  if (!username) return [];
  const u = String(username).trim().toLowerCase();
  const cacheKey = `cpns_attempts_cache_${u}`;
  let localRows = [];
  try {
    const raw = localStorage.getItem(cacheKey);
    if (raw) localRows = JSON.parse(raw) || [];
  } catch (e) {}

  const sb = getSupabase();
  if (!sb) return localRows;

  try {
    const { data, error } = await sb
      .from('question_attempts')
      .select('*')
      .eq('username', u)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error || !Array.isArray(data)) {
      console.warn('[Supabase fetchQuestionAttempts]:', error ? error.message : 'empty');
      return localRows;
    }

    // Gabungkan cloud + local tanpa duplikasi (utamakan cloud)
    const seen = new Set();
    const merged = [];
    const pushUnique = (row) => {
      if (!row) return;
      const key = row.id
        ? `id:${row.id}`
        : `sig:${row.session_id || ''}|${row.question_id || ''}|${String(row.created_at || '').slice(0, 19)}`;
      const softKey = `soft:${row.session_id || ''}|${row.question_id || ''}|${row.source_type || ''}`;
      if (seen.has(key) || (row.session_id && row.question_id && seen.has(softKey))) return;
      seen.add(key);
      if (row.session_id && row.question_id) seen.add(softKey);
      merged.push(row);
    };

    data.forEach(pushUnique);
    localRows.forEach(pushUnique);

    // Perbarui cache lokal agar selalu fresh
    try {
      localStorage.setItem(cacheKey, JSON.stringify(merged.slice(0, 1800)));
    } catch (e) {}

    return merged;
  } catch (e) {
    console.warn('[Supabase fetchQuestionAttempts exception]:', e);
    return localRows;
  }
}

async function saveAnalyticsSnapshotToSupabase(username, snap) {
  if (!username || !snap) return false;
  const u = String(username).trim().toLowerCase();
  const sb = getSupabase();
  if (!sb) return false;

  const d = new Date();
  const localDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  try {
    const payload = {
      username: u,
      snapshot_date: snap.snapshot_date || localDate,
      predicted_twk: Math.round(Number(snap.predicted_twk) || 0),
      predicted_tiu: Math.round(Number(snap.predicted_tiu) || 0),
      predicted_tkp: Math.round(Number(snap.predicted_tkp) || 0),
      predicted_total: Math.round(Number(snap.predicted_total) || 0),
      pass_probability_pct: Number((Number(snap.pass_probability_pct) || 0).toFixed(2)),
      overall_accuracy: Number((Number(snap.overall_accuracy) || 0).toFixed(2)),
      avg_seconds_per_q: Number((Number(snap.avg_seconds_per_q) || 0).toFixed(2)),
      total_questions_day: Math.round(Number(snap.total_questions_day) || 0),
      total_study_seconds_day: Math.round(Number(snap.total_study_seconds_day) || 0),
      metrics_json: snap.metrics_json || {},
      updated_at: new Date().toISOString()
    };

    const { error } = await sb
      .from('user_analytics_snapshots')
      .upsert([payload], { onConflict: 'username,snapshot_date' });

    if (error) {
      console.warn('[Supabase saveAnalyticsSnapshot]:', error.message);
      return false;
    }
    return true;
  } catch (e) {
    console.warn('[Supabase saveAnalyticsSnapshot exception]:', e);
    return false;
  }
}

async function fetchAnalyticsSnapshotsFromSupabase(username, limit = 30) {
  if (!username) return [];
  const u = String(username).trim().toLowerCase();
  const sb = getSupabase();
  if (!sb) return [];
  try {
    const { data, error } = await sb
      .from('user_analytics_snapshots')
      .select('*')
      .eq('username', u)
      .order('snapshot_date', { ascending: true })
      .limit(limit);
    if (error || !Array.isArray(data)) return [];
    return data;
  } catch (e) {
    return [];
  }
}

if (typeof window !== 'undefined') {
  window.normalizeAnalyticsPillar = normalizeAnalyticsPillar;
  window.recordQuestionAttemptsToSupabase = recordQuestionAttemptsToSupabase;
  window.fetchQuestionAttemptsFromSupabase = fetchQuestionAttemptsFromSupabase;
  window.saveAnalyticsSnapshotToSupabase = saveAnalyticsSnapshotToSupabase;
  window.fetchAnalyticsSnapshotsFromSupabase = fetchAnalyticsSnapshotsFromSupabase;
}

// ==========================================================================
// 11. ACTIVITY LOGGER & MULTI-DEVICE DETECTOR (AUDIT TRAIL PENGGUNA)
// ==========================================================================

function getOrCreateDeviceId() {
  const KEY = 'cpns_device_uid';
  try {
    let existing = localStorage.getItem(KEY);
    if (existing && existing.length >= 6) return existing;
    const part1 = Math.random().toString(36).substring(2, 6).toUpperCase();
    const part2 = Date.now().toString(36).slice(-4).toUpperCase();
    const generated = `DEV-${part1}-${part2}`;
    localStorage.setItem(KEY, generated);
    return generated;
  } catch (e) {
    return 'DEV-UNKNOWN';
  }
}

function getDeviceFingerprintInfo() {
  const ua = (typeof navigator !== 'undefined' && navigator.userAgent) ? navigator.userAgent : '';
  const uaLow = ua.toLowerCase();

  // Deteksi OS
  let deviceOs = 'Unknown OS';
  if (/android/i.test(ua)) deviceOs = 'Android';
  else if (/iphone|ipad|ipod/i.test(ua)) deviceOs = 'iOS';
  else if (/windows nt 10\.0/i.test(ua)) deviceOs = 'Windows 10/11';
  else if (/windows/i.test(ua)) deviceOs = 'Windows';
  else if (/mac os x|macintosh/i.test(ua)) deviceOs = 'macOS';
  else if (/cros/i.test(ua)) deviceOs = 'ChromeOS';
  else if (/linux/i.test(ua)) deviceOs = 'Linux';

  // Deteksi Browser
  let deviceBrowser = 'Browser';
  if (/edg\//i.test(ua)) deviceBrowser = 'Edge';
  else if (/opr\/|opera/i.test(ua)) deviceBrowser = 'Opera';
  else if (/samsungbrowser/i.test(ua)) deviceBrowser = 'Samsung Internet';
  else if (/firefox|fxios/i.test(ua)) deviceBrowser = 'Firefox';
  else if (/chrome|crios/i.test(ua)) deviceBrowser = 'Chrome';
  else if (/safari/i.test(ua)) deviceBrowser = 'Safari';

  // Deteksi Tipe Perangkat
  let deviceType = 'Desktop';
  if (/ipad|tablet|playbook|silk/i.test(ua) || (deviceOs === 'Android' && !/mobile/i.test(uaLow))) {
    deviceType = 'Tablet';
  } else if (/mobi|iphone|ipod|android/i.test(ua)) {
    deviceType = 'Mobile';
  }

  const screenRes = (typeof window !== 'undefined' && window.screen)
    ? `${window.screen.width}x${window.screen.height}`
    : '';
  const pageUrl = (typeof window !== 'undefined' && window.location)
    ? (window.location.pathname.split('/').pop() || 'index.html')
    : '';
  const deviceId = getOrCreateDeviceId();
  const deviceLabel = `${deviceOs} • ${deviceBrowser} (${deviceType})`;

  return {
    deviceId,
    deviceType,
    deviceOs,
    deviceBrowser,
    deviceLabel,
    screenRes,
    userAgent: ua.slice(0, 300),
    pageUrl
  };
}

function inferActivityCategory(eventType) {
  const ev = String(eventType || '').toUpperCase();
  if (ev.startsWith('LOGIN') || ev.startsWith('LOGOUT')) return 'AUTH';
  if (ev.startsWith('TRYOUT')) return 'TRYOUT';
  if (ev.startsWith('LATIHAN')) return 'LATIHAN';
  if (ev.startsWith('QUIZ')) return 'QUIZ';
  if (ev.startsWith('DAILY')) return 'DAILY';
  if (ev.startsWith('GROUP')) return 'GRUP';
  if (ev.startsWith('PROFILE') || ev.startsWith('BIO') || ev.startsWith('PASSWORD') || ev.startsWith('AVATAR') || ev.startsWith('TITLE')) return 'PROFIL';
  if (ev.startsWith('ADMIN')) return 'ADMIN';
  return 'GENERAL';
}

async function logUserActivity(eventType, description, options = {}) {
  try {
    let authUser = null;
    try {
      const raw = localStorage.getItem('cpns_auth_user');
      if (raw) authUser = JSON.parse(raw);
    } catch (e) {}

    const username = String(options.username || (authUser && authUser.username) || '').trim().toLowerCase();
    if (!username) return false;

    const displayName = options.displayName || (authUser && (authUser.displayName || authUser.name)) || username;
    const dev = getDeviceFingerprintInfo();
    const category = options.category || inferActivityCategory(eventType);

    const record = {
      username: username,
      display_name: displayName,
      event_type: String(eventType || 'ACTIVITY').toUpperCase(),
      category: String(category).toUpperCase(),
      description: String(description || eventType),
      metadata: options.metadata || {},
      device_id: dev.deviceId,
      device_type: dev.deviceType,
      device_os: dev.deviceOs,
      device_browser: dev.deviceBrowser,
      device_label: dev.deviceLabel,
      screen_res: dev.screenRes,
      user_agent: dev.userAgent,
      page_url: options.pageUrl || dev.pageUrl
    };

    // 1. Simpan ke cache lokal agar tetap terlihat meski offline
    try {
      const cacheKey = 'cpns_activity_logs_cache';
      let cache = JSON.parse(localStorage.getItem(cacheKey) || '[]');
      if (!Array.isArray(cache)) cache = [];
      cache.unshift({
        ...record,
        id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        created_at: new Date().toISOString()
      });
      if (cache.length > 250) cache = cache.slice(0, 250);
      localStorage.setItem(cacheKey, JSON.stringify(cache));
    } catch (e) {}

    // 2. Kirim ke Supabase Cloud (tabel activity_logs)
    const sb = getSupabase();
    if (sb) {
      const { error } = await sb.from('activity_logs').insert([record]);
      if (error) {
        console.warn('[ActivityLog Supabase Insert Notice]:', error.message);
        return false;
      }
      return true;
    }
    return false;
  } catch (e) {
    console.warn('[ActivityLog Exception]:', e);
    return false;
  }
}

async function fetchActivityLogsFromSupabase(opts = {}) {
  const sb = getSupabase();
  if (!sb) return null;
  try {
    const limit = opts.limit || 500;
    let query = sb
      .from('activity_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit);

    if (opts.username) {
      query = query.ilike('username', String(opts.username).trim().toLowerCase());
    }
    if (opts.category && opts.category !== 'ALL') {
      query = query.eq('category', String(opts.category).toUpperCase());
    }
    if (opts.eventType && opts.eventType !== 'ALL') {
      query = query.eq('event_type', String(opts.eventType).toUpperCase());
    }

    const { data, error } = await query;
    if (error) {
      console.warn('[ActivityLog Fetch Error]:', error.message);
      return null;
    }
    return Array.isArray(data) ? data : [];
  } catch (e) {
    console.warn('[ActivityLog Fetch Exception]:', e);
    return null;
  }
}

if (typeof window !== 'undefined') {
  window.getOrCreateDeviceId = getOrCreateDeviceId;
  window.getDeviceFingerprintInfo = getDeviceFingerprintInfo;
  window.logUserActivity = logUserActivity;
  window.fetchActivityLogsFromSupabase = fetchActivityLogsFromSupabase;
}

// ==========================================================================
// 12. STREAK VALIDATOR & SHARED GROUP BOSS ATTACKS (SUPABASE SYNC)
// ==========================================================================

function getLocalDateStr(offsetDays = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function normalizeDateOnlyStr(val) {
  if (!val) return null;
  const s = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  return null;
}

// Evaluasi streak efektif hari ini: jika terakhir selesai bukan hari ini & bukan kemarin -> PUTUS (0)
function evaluateEffectiveStreak(storedStreak, lastDailyTaskDate) {
  const n = Number(storedStreak) || 0;
  if (n <= 0) return 0;
  const lastStr = normalizeDateOnlyStr(lastDailyTaskDate);
  if (!lastStr) return 0;
  const todayStr = getLocalDateStr(0);
  const yesterdayStr = getLocalDateStr(-1);
  if (lastStr === todayStr || lastStr === yesterdayStr) {
    return n;
  }
  return 0;
}

// Hitung nilai streak baru saat Task Harian tuntas hari ini
function computeNextStreakOnDailyComplete(storedStreak, lastDailyTaskDate) {
  const n = Number(storedStreak) || 0;
  const lastStr = normalizeDateOnlyStr(lastDailyTaskDate);
  const todayStr = getLocalDateStr(0);
  const yesterdayStr = getLocalDateStr(-1);

  if (lastStr === todayStr) {
    return Math.max(n, 1);
  }
  if (lastStr === yesterdayStr) {
    return n + 1;
  }
  // Putus (bolos >= 1 hari) atau baru mulai pertama kali -> reset ke 1
  return 1;
}

// Fallback cek tanggal terakhir selesai Task Harian dari tabel daily_task_history (untuk backfill akun lama)
async function fetchLatestCompletedDailyTaskDate(username) {
  const sb = getSupabase();
  if (!sb || !username) return null;
  try {
    const { data, error } = await sb
      .from('daily_task_history')
      .select('task_date')
      .eq('username', String(username).trim().toLowerCase())
      .eq('completed', true)
      .order('task_date', { ascending: false })
      .limit(1);
    if (error || !Array.isArray(data) || data.length === 0) return null;
    return normalizeDateOnlyStr(data[0].task_date);
  } catch (e) {
    return null;
  }
}

// Catat transaksi serangan Bos Grup bersama ke tabel group_boss_attacks (Anti Race-Condition)
async function recordGroupBossAttackToSupabase(payload) {
  const sb = getSupabase();
  if (!sb || !payload || !payload.groupId || !payload.username) return { ok: false };
  const battleDate = payload.battleDate || getLocalDateStr(0);
  try {
    const row = {
      group_id: payload.groupId,
      battle_date: battleDate,
      username: String(payload.username).trim().toLowerCase(),
      display_name: payload.displayName || payload.username,
      damage: Math.max(0, Math.round(Number(payload.damage) || 0)),
      correct_count: Math.max(0, Math.round(Number(payload.correctCount) || 0)),
      total_questions: Math.max(1, Math.round(Number(payload.totalQuestions) || 3)),
      is_overkill: !!payload.isOverkill
    };
    const { data, error } = await sb.from('group_boss_attacks').insert([row]).select();
    if (error) {
      console.warn('[Supabase Group Boss Attack Insert Error]:', error.message);
      return { ok: false, error: error.message };
    }
    return { ok: true, data: data && data[0] ? data[0] : row };
  } catch (e) {
    console.warn('[Supabase Group Boss Attack Exception]:', e);
    return { ok: false, error: e.message };
  }
}

// Tarik seluruh serangan Bos Grup pada hari tertentu untuk menghitung Shared HP Bos secara akurat
async function fetchTodayGroupBossAttacksFromSupabase(groupId, battleDate = null) {
  const sb = getSupabase();
  if (!sb || !groupId) return null;
  const targetDate = battleDate || getLocalDateStr(0);
  try {
    const { data, error } = await sb
      .from('group_boss_attacks')
      .select('*')
      .eq('group_id', groupId)
      .eq('battle_date', targetDate)
      .order('created_at', { ascending: true });
    if (error) {
      console.warn('[Supabase Fetch Group Boss Attacks Error]:', error.message);
      return null;
    }
    return Array.isArray(data) ? data : [];
  } catch (e) {
    console.warn('[Supabase Fetch Group Boss Attacks Exception]:', e);
    return null;
  }
}

if (typeof window !== 'undefined') {
  window.getLocalDateStr = getLocalDateStr;
  window.normalizeDateOnlyStr = normalizeDateOnlyStr;
  window.evaluateEffectiveStreak = evaluateEffectiveStreak;
  window.computeNextStreakOnDailyComplete = computeNextStreakOnDailyComplete;
  window.fetchLatestCompletedDailyTaskDate = fetchLatestCompletedDailyTaskDate;
  window.recordGroupBossAttackToSupabase = recordGroupBossAttackToSupabase;
  window.fetchTodayGroupBossAttacksFromSupabase = fetchTodayGroupBossAttacksFromSupabase;
}




