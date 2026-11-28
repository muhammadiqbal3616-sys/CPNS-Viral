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
    username: profile.username,
    display_name: profile.displayName || profile.display_name,
    level: profile.level || 1,
    current_exp: profile.currentExp || profile.current_exp || 0,
    next_level_exp: profile.nextLevelExp || profile.next_level_exp || 150,
    streak_days: profile.streakDays || profile.streak_days || 1,
    total_questions_solved: profile.totalQuestionsSolved || profile.total_questions_solved || 0,
    total_correct: profile.totalCorrect || profile.total_correct || 0,
    survival_best_streak: profile.survivalBestStreak || profile.survival_best_streak || 0,
    last_tryout: profile.lastTryout || null,
    last_active_date: new Date().toISOString().split('T')[0]
  };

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
        role: pData.role || 'Kandidat NIP',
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
