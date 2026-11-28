/**
 * VIRAL CPNS SQUAD - Supabase Client & Realtime Sync Module
 * Menyediakan sinkronisasi data profil, EXP, streak, dan hasil tryout ke Supabase.
 * Jika URL & Anon Key belum diisi, otomatis fallback aman ke localStorage.
 */

// Ganti nilai di bawah ini dengan URL dan Anon Key dari Dashboard Supabase Anda:
const SUPABASE_CONFIG = {
  url: "https://YOUR_PROJECT_ID.supabase.co",      // Masukkan Supabase Project URL Anda
  anonKey: "YOUR_SUPABASE_ANON_KEY_HERE"           // Masukkan Anon Public Key Anda
};

let _supabaseInstance = null;

function getSupabase() {
  if (_supabaseInstance) return _supabaseInstance;
  
  if (typeof window.supabase !== 'undefined' && SUPABASE_CONFIG.url && !SUPABASE_CONFIG.url.includes('YOUR_PROJECT_ID')) {
    try {
      _supabaseInstance = window.supabase.createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);
      console.log('✅ [Supabase] Connected to project:', SUPABASE_CONFIG.url);
      return _supabaseInstance;
    } catch (err) {
      console.warn('⚠️ [Supabase] Failed to initialize client:', err);
    }
  }
  return null;
}

// 1. Simpan / Perbarui Profil ke Supabase
async function syncProfileToSupabase(profile) {
  if (!profile || !profile.username) return;
  const sb = getSupabase();
  if (!sb) return; // Fallback diam ke localStorage

  try {
    const { data, error } = await sb
      .from('profiles')
      .upsert({
        username: profile.username,
        display_name: profile.displayName || profile.display_name,
        level: profile.level || 1,
        current_exp: profile.currentExp || profile.current_exp || 0,
        next_level_exp: profile.nextLevelExp || profile.next_level_exp || 100,
        streak_days: profile.streakDays || profile.streak_days || 1,
        survival_best_streak: profile.survivalBestStreak || profile.survival_best_streak || 0,
        last_active_date: new Date().toISOString().split('T')[0]
      }, { onConflict: 'username' });

    if (error) console.warn('[Supabase Sync Profile Error]:', error.message);
    else console.log('☁️ [Supabase] Profile synced for:', profile.username);
  } catch (e) {
    console.warn('[Supabase Sync Exception]:', e);
  }
}

// 2. Ambil Profil dari Supabase (misal saat login di perangkat baru)
async function fetchProfileFromSupabase(username) {
  const sb = getSupabase();
  if (!sb) return null;

  try {
    const { data, error } = await sb
      .from('profiles')
      .select('*')
      .eq('username', username)
      .single();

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

// 3. Simpan Hasil Tryout CAT ke Supabase
async function recordTryoutToSupabase(tryoutRecord) {
  const sb = getSupabase();
  if (!sb) return;

  try {
    const { data, error } = await sb
      .from('tryout_results')
      .insert([{
        username: tryoutRecord.username,
        package_id: tryoutRecord.packageId || tryoutRecord.package_id,
        package_title: tryoutRecord.packageTitle || tryoutRecord.package_title,
        twk_score: tryoutRecord.twkScore || tryoutRecord.twk_score || 0,
        tiu_score: tryoutRecord.tiuScore || tryoutRecord.tiu_score || 0,
        tkp_score: tryoutRecord.tkpScore || tryoutRecord.tkp_score || 0,
        total_score: tryoutRecord.totalScore || tryoutRecord.total_score || 0,
        is_pass: !!tryoutRecord.isPass,
        duration_seconds: tryoutRecord.durationSeconds || tryoutRecord.duration_seconds || 0
      }]);

    if (error) console.warn('[Supabase Record Tryout Error]:', error.message);
    else console.log('🏆 [Supabase] Tryout result recorded for:', tryoutRecord.username);
  } catch (e) {
    console.warn('[Supabase Record Tryout Exception]:', e);
  }
}

// 4. Ambil Leaderboard Seluruh Squad (9 Anggota)
async function fetchSquadLeaderboardFromSupabase() {
  const sb = getSupabase();
  if (!sb) return [];

  try {
    const { data, error } = await sb
      .from('profiles')
      .select('username, display_name, avatar_color, avatar_bg, level, current_exp, streak_days, survival_best_streak')
      .order('current_exp', { ascending: false });

    if (error) {
      console.warn('[Supabase Leaderboard Error]:', error.message);
      return [];
    }
    return data || [];
  } catch (e) {
    console.warn('[Supabase Leaderboard Exception]:', e);
    return [];
  }
}
