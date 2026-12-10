-- ==========================================================================
-- VIRAL CPNS SQUAD - Supabase Database Schema & Permissions
-- Eksekusi query ini di: Supabase Dashboard -> SQL Editor -> New Query -> RUN
-- ==========================================================================

-- 1. TABEL PROFIL PENGGUNA (Squad Pejuang)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  role TEXT DEFAULT 'Kandidat NIP',
  avatar_color TEXT DEFAULT '#FF7A45',
  avatar_bg TEXT DEFAULT '#FFE8DF',
  level INTEGER DEFAULT 1,
  current_exp INTEGER DEFAULT 0,
  next_level_exp INTEGER DEFAULT 150,
  streak_days INTEGER DEFAULT 1,
  last_active_date DATE DEFAULT CURRENT_DATE,
  total_questions_solved INTEGER DEFAULT 0,
  total_correct INTEGER DEFAULT 0,
  survival_best_streak INTEGER DEFAULT 0,
  last_tryout JSONB DEFAULT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Pastikan kolom baru ada jika tabel sudah pernah dibuat sebelumnya:
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS last_tryout JSONB DEFAULT NULL;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS total_questions_solved INTEGER DEFAULT 0;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS total_correct INTEGER DEFAULT 0;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS survival_best_streak INTEGER DEFAULT 0;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS password TEXT DEFAULT 'lulus';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS study_group TEXT DEFAULT NULL;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS group_role TEXT DEFAULT NULL;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS powerups JSONB DEFAULT '{}'::jsonb;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS daily_absen_date DATE DEFAULT NULL;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS target_config JSONB DEFAULT NULL;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_banned BOOLEAN DEFAULT FALSE;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS account_tier TEXT;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS last_daily_task_date DATE DEFAULT NULL;

-- Backfill akun eksisting menjadi 'spesial' (default akun saat ini), admin menjadi 'admin',
-- lalu set default untuk akun baru yang dibuat ke depannya menjadi 'biasa'.
UPDATE profiles SET account_tier = 'admin' WHERE LOWER(username) = 'admin' AND (account_tier IS NULL OR account_tier = '');
UPDATE profiles SET account_tier = 'spesial' WHERE LOWER(username) != 'admin' AND (account_tier IS NULL OR account_tier = '');
ALTER TABLE profiles ALTER COLUMN account_tier SET DEFAULT 'biasa';

-- 1.1 TABEL DAFTAR GRUP BELAJAR (STUDY GROUPS & RPG GUILD)
-- Catatan: Nama grup TIDAK unik (grup memiliki id unik dan code unik tersendiri)
CREATE TABLE IF NOT EXISTS study_groups (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT UNIQUE NOT NULL,
  owner_username TEXT NOT NULL,
  owner_name TEXT NOT NULL,
  description TEXT,
  member_count INTEGER DEFAULT 1,
  max_members INTEGER DEFAULT 30,
  level INTEGER DEFAULT 1,
  current_exp INTEGER DEFAULT 0,
  streak_days INTEGER DEFAULT 1,
  announcement TEXT,
  banner_color TEXT DEFAULT 'gradient-orange',
  boss_data JSONB DEFAULT NULL,
  quests_data JSONB DEFAULT NULL,
  status TEXT DEFAULT 'Aktif',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Hapus unique constraint pada nama grup jika ada
ALTER TABLE study_groups DROP CONSTRAINT IF EXISTS study_groups_name_key;

ALTER TABLE study_groups ADD COLUMN IF NOT EXISTS max_members INTEGER DEFAULT 30;
ALTER TABLE study_groups ADD COLUMN IF NOT EXISTS level INTEGER DEFAULT 1;
ALTER TABLE study_groups ADD COLUMN IF NOT EXISTS current_exp INTEGER DEFAULT 0;
ALTER TABLE study_groups ADD COLUMN IF NOT EXISTS streak_days INTEGER DEFAULT 1;
ALTER TABLE study_groups ADD COLUMN IF NOT EXISTS announcement TEXT;
ALTER TABLE study_groups ADD COLUMN IF NOT EXISTS banner_color TEXT DEFAULT 'gradient-orange';
ALTER TABLE study_groups ADD COLUMN IF NOT EXISTS boss_data JSONB DEFAULT NULL;
ALTER TABLE study_groups ADD COLUMN IF NOT EXISTS quests_data JSONB DEFAULT NULL;
ALTER TABLE study_groups ADD COLUMN IF NOT EXISTS daily_boss_state JSONB DEFAULT NULL;
ALTER TABLE study_groups ADD COLUMN IF NOT EXISTS is_banned BOOLEAN DEFAULT FALSE;

-- 1.2 TABEL ANGGOTA GRUP BELAJAR (MEMBERS & ROLES)
CREATE TABLE IF NOT EXISTS group_members (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id TEXT NOT NULL,
  username TEXT NOT NULL,
  display_name TEXT NOT NULL,
  role TEXT DEFAULT 'member', -- 'owner', 'moderator', 'member'
  contribution_exp INTEGER DEFAULT 0,
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(group_id, username)
);

-- 1.3 TABEL POSTINGAN & DISKUSI GRUP (COMMUNITY FEED)
CREATE TABLE IF NOT EXISTS group_posts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id TEXT NOT NULL,
  author_username TEXT NOT NULL,
  author_name TEXT NOT NULL,
  author_role TEXT DEFAULT 'member',
  post_type TEXT DEFAULT 'general', -- 'general', 'question', 'quiz_invite', 'achievement'
  content TEXT NOT NULL,
  attachment_data JSONB DEFAULT NULL,
  likes_count INTEGER DEFAULT 0,
  liked_by JSONB DEFAULT '[]'::jsonb,
  comments_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 1.4 TABEL KOMENTAR POSTINGAN GRUP
CREATE TABLE IF NOT EXISTS group_comments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id UUID REFERENCES group_posts(id) ON DELETE CASCADE,
  group_id TEXT NOT NULL,
  author_username TEXT NOT NULL,
  author_name TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. TABEL HASIL TRYOUT SIMULASI CAT BKN (Termasuk Waktu Per Soal)
CREATE TABLE IF NOT EXISTS tryout_results (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username TEXT NOT NULL,
  package_id TEXT NOT NULL,
  package_title TEXT NOT NULL,
  twk_score INTEGER NOT NULL,
  tiu_score INTEGER NOT NULL,
  tkp_score INTEGER NOT NULL,
  total_score INTEGER NOT NULL,
  is_pass BOOLEAN NOT NULL,
  duration_seconds INTEGER DEFAULT 0,
  question_times JSONB DEFAULT '{}'::jsonb,
  time_analytics JSONB DEFAULT NULL,
  user_answers JSONB DEFAULT '{}'::jsonb,
  doubt_status JSONB DEFAULT '{}'::jsonb,
  twk_correct INTEGER DEFAULT 0,
  tiu_correct INTEGER DEFAULT 0,
  tkp_perfect_fives INTEGER DEFAULT 0,
  total_questions INTEGER DEFAULT 110,
  total_answered INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Pastikan kolom waktu dan detail ada jika tabel sudah pernah dibuat:
ALTER TABLE tryout_results ADD COLUMN IF NOT EXISTS question_times JSONB DEFAULT '{}'::jsonb;
ALTER TABLE tryout_results ADD COLUMN IF NOT EXISTS time_analytics JSONB DEFAULT NULL;
ALTER TABLE tryout_results ADD COLUMN IF NOT EXISTS user_answers JSONB DEFAULT '{}'::jsonb;
ALTER TABLE tryout_results ADD COLUMN IF NOT EXISTS doubt_status JSONB DEFAULT '{}'::jsonb;
ALTER TABLE tryout_results ADD COLUMN IF NOT EXISTS twk_correct INTEGER DEFAULT 0;
ALTER TABLE tryout_results ADD COLUMN IF NOT EXISTS tiu_correct INTEGER DEFAULT 0;
ALTER TABLE tryout_results ADD COLUMN IF NOT EXISTS tkp_perfect_fives INTEGER DEFAULT 0;
ALTER TABLE tryout_results ADD COLUMN IF NOT EXISTS total_questions INTEGER DEFAULT 110;
ALTER TABLE tryout_results ADD COLUMN IF NOT EXISTS total_answered INTEGER DEFAULT 0;
ALTER TABLE tryout_results ADD COLUMN IF NOT EXISTS pillar_mode TEXT DEFAULT 'FULL';
ALTER TABLE tryout_results ADD COLUMN IF NOT EXISTS receipt_code TEXT DEFAULT NULL;

-- 2.1 TABEL STRUK RIWAYAT TASK HARIAN (PERMANEN LINTAS PERANGKAT)
CREATE TABLE IF NOT EXISTS daily_task_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username TEXT NOT NULL,
  task_date DATE NOT NULL,
  questions JSONB DEFAULT '[]'::jsonb,
  user_answers JSONB DEFAULT '{}'::jsonb,
  completed BOOLEAN DEFAULT FALSE,
  exp_earned INTEGER DEFAULT 0,
  streak_after INTEGER DEFAULT 1,
  completed_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  UNIQUE(username, task_date)
);

-- 2.2 TABEL STRUK RIWAYAT LATIHAN DRILL, KUIS & TIME ATTACK
CREATE TABLE IF NOT EXISTS practice_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username TEXT NOT NULL,
  mode TEXT NOT NULL, -- 'DRILL', 'QUIZ', 'TIME_ATTACK', 'SURVIVAL'
  title TEXT NOT NULL,
  category TEXT DEFAULT 'MIX',
  score INTEGER DEFAULT 0,
  correct_count INTEGER DEFAULT 0,
  total_questions INTEGER DEFAULT 0,
  accuracy INTEGER DEFAULT 0,
  duration_seconds INTEGER DEFAULT 0,
  user_answers JSONB DEFAULT '{}'::jsonb,
  question_times JSONB DEFAULT '{}'::jsonb,
  meta JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2.3 TABEL LINGKARAN TEMAN & FEED AKTIVITAS SOSIAL (PERMANEN)
CREATE TABLE IF NOT EXISTS friendships (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  requester TEXT NOT NULL,
  addressee TEXT NOT NULL,
  status TEXT DEFAULT 'pending', -- 'pending', 'accepted'
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
  UNIQUE(requester, addressee)
);

CREATE TABLE IF NOT EXISTS social_activity_feed (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL,
  display_name TEXT NOT NULL,
  action_type TEXT NOT NULL,
  message TEXT NOT NULL,
  meta JSONB DEFAULT '{}'::jsonb,
  reactions JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. TABEL BANK SOAL (VERIFIED & UNVERIFIED)
CREATE TABLE IF NOT EXISTS bank_soal (
  id TEXT PRIMARY KEY,
  package_id TEXT DEFAULT 'CUSTOM',
  kategori TEXT NOT NULL,
  sub_kategori TEXT,
  pertanyaan TEXT NOT NULL,
  pilihan JSONB NOT NULL,
  kunci INTEGER NOT NULL,
  pembahasan TEXT,
  is_verified BOOLEAN DEFAULT FALSE,
  created_by TEXT DEFAULT 'admin',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3.1 TABEL AUDIT & LOG AKTIVITAS PENGGUNA (GLOBAL & PER-AKUN + DETEKSI MULTI-DEVICE)
CREATE TABLE IF NOT EXISTS activity_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username TEXT NOT NULL,
  display_name TEXT,
  event_type TEXT NOT NULL,
  category TEXT DEFAULT 'GENERAL',
  description TEXT NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  device_id TEXT,
  device_type TEXT,
  device_os TEXT,
  device_browser TEXT,
  device_label TEXT,
  screen_res TEXT,
  user_agent TEXT,
  page_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_activity_logs_username ON activity_logs (LOWER(username));
CREATE INDEX IF NOT EXISTS idx_activity_logs_created_at ON activity_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_logs_event_type ON activity_logs (event_type);
CREATE INDEX IF NOT EXISTS idx_activity_logs_device_id ON activity_logs (device_id);

-- 3.2 TABEL TRANSAKSI SERANGAN BOS GRUP BERSAMA (SHARED BOSS HP & ANTI RACE-CONDITION)
CREATE TABLE IF NOT EXISTS group_boss_attacks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  group_id TEXT NOT NULL REFERENCES study_groups(id) ON UPDATE CASCADE ON DELETE CASCADE,
  battle_date DATE NOT NULL DEFAULT CURRENT_DATE,
  username TEXT NOT NULL REFERENCES profiles(username) ON UPDATE CASCADE ON DELETE CASCADE,
  display_name TEXT,
  damage INTEGER NOT NULL DEFAULT 0,
  correct_count INTEGER NOT NULL DEFAULT 0,
  total_questions INTEGER NOT NULL DEFAULT 3,
  is_overkill BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_group_boss_attacks_group_date
  ON group_boss_attacks (group_id, battle_date);
CREATE INDEX IF NOT EXISTS idx_group_boss_attacks_user_date
  ON group_boss_attacks (LOWER(username), battle_date);

-- 4. HAK AKSES RESMI UNTUK ANON & AUTHENTICATED (KUNCI AGAR DATABASE BISA DIBACA & DITULIS CROSS-DEVICE)
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO anon, authenticated;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated;

-- Nonaktifkan RLS agar seluruh anggota squad dapat menyimpan & membaca data secara bebas
ALTER TABLE IF EXISTS profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS tryout_results DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS bank_soal DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS study_groups DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS group_members DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS group_posts DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS group_comments DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS daily_task_history DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS practice_history DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS friendships DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS social_activity_feed DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS activity_logs DISABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS group_boss_attacks DISABLE ROW LEVEL SECURITY;

-- 5. AKUN UTAMA ADMINISTRATOR SISTEM (Satu-Satunya Akun Bawaan)
INSERT INTO profiles (username, display_name, role, avatar_color, avatar_bg, level, current_exp, streak_days)
VALUES
  ('admin', 'Administrator CPNS', 'Admin', '#10B981', '#D1FAE5', 1, 0, 1)
ON CONFLICT (username) DO UPDATE SET
  display_name = EXCLUDED.display_name,
  role = EXCLUDED.role;

-- 6. NORMALISASI RELASIONAL & INTEGRITAS REFERENSIAL (FOREIGN KEY CONSTRAINTS)
-- Membersihkan data dummy dan grup yatim yang owner-nya tidak terdaftar di profiles:
DELETE FROM group_comments WHERE post_id NOT IN (SELECT id FROM group_posts);
DELETE FROM group_posts WHERE group_id NOT IN (SELECT id FROM study_groups);
DELETE FROM group_posts WHERE author_username NOT IN (SELECT username FROM profiles);
DELETE FROM group_members WHERE group_id NOT IN (SELECT id FROM study_groups);
DELETE FROM group_members WHERE username NOT IN (SELECT username FROM profiles);
DELETE FROM study_groups WHERE owner_username NOT IN (SELECT username FROM profiles);

-- Menerapkan Relasi Foreign Key Bersyarat Cascade (ON DELETE CASCADE)
ALTER TABLE study_groups
  DROP CONSTRAINT IF EXISTS fk_study_groups_owner,
  ADD CONSTRAINT fk_study_groups_owner
  FOREIGN KEY (owner_username)
  REFERENCES profiles(username)
  ON UPDATE CASCADE
  ON DELETE CASCADE;

ALTER TABLE group_members
  DROP CONSTRAINT IF EXISTS fk_group_members_group,
  DROP CONSTRAINT IF EXISTS fk_group_members_user,
  ADD CONSTRAINT fk_group_members_group
  FOREIGN KEY (group_id)
  REFERENCES study_groups(id)
  ON UPDATE CASCADE
  ON DELETE CASCADE,
  ADD CONSTRAINT fk_group_members_user
  FOREIGN KEY (username)
  REFERENCES profiles(username)
  ON UPDATE CASCADE
  ON DELETE CASCADE;

ALTER TABLE group_posts
  DROP CONSTRAINT IF EXISTS fk_group_posts_group,
  DROP CONSTRAINT IF EXISTS fk_group_posts_author,
  ADD CONSTRAINT fk_group_posts_group
  FOREIGN KEY (group_id)
  REFERENCES study_groups(id)
  ON UPDATE CASCADE
  ON DELETE CASCADE,
  ADD CONSTRAINT fk_group_posts_author
  FOREIGN KEY (author_username)
  REFERENCES profiles(username)
  ON UPDATE CASCADE
  ON DELETE CASCADE;
