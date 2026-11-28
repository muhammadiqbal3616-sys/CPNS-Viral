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

-- 1.1 TABEL DAFTAR GRUP BELAJAR (STUDY GROUPS & RPG GUILD)
CREATE TABLE IF NOT EXISTS study_groups (
  id TEXT PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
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

ALTER TABLE study_groups ADD COLUMN IF NOT EXISTS max_members INTEGER DEFAULT 30;
ALTER TABLE study_groups ADD COLUMN IF NOT EXISTS level INTEGER DEFAULT 1;
ALTER TABLE study_groups ADD COLUMN IF NOT EXISTS current_exp INTEGER DEFAULT 0;
ALTER TABLE study_groups ADD COLUMN IF NOT EXISTS streak_days INTEGER DEFAULT 1;
ALTER TABLE study_groups ADD COLUMN IF NOT EXISTS announcement TEXT;
ALTER TABLE study_groups ADD COLUMN IF NOT EXISTS banner_color TEXT DEFAULT 'gradient-orange';
ALTER TABLE study_groups ADD COLUMN IF NOT EXISTS boss_data JSONB DEFAULT NULL;
ALTER TABLE study_groups ADD COLUMN IF NOT EXISTS quests_data JSONB DEFAULT NULL;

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

-- 5. SEED 10 AKUN ANGGOTA RESMI SQUAD (Termasuk Fudhol)
INSERT INTO profiles (username, display_name, role, avatar_color, avatar_bg, level, current_exp, streak_days)
VALUES
  ('aul', 'Aul', 'Kandidat NIP', '#FF7A45', '#FFE8DF', 1, 0, 1),
  ('iqbal', 'Iqbal', 'Kandidat NIP', '#9B8BE8', '#EFEBFD', 1, 0, 1),
  ('nawwaf', 'Nawwaf', 'Kandidat NIP', '#36B37E', '#E3FCEF', 1, 0, 1),
  ('jayadi', 'Jayadi', 'Kandidat NIP', '#FFAB00', '#FFF0B3', 1, 0, 1),
  ('ariel', 'Ariel', 'Kandidat NIP', '#00B8D9', '#E6FCFF', 1, 0, 1),
  ('nail', 'Nail', 'Kandidat NIP', '#6554C0', '#EAE6FF', 1, 0, 1),
  ('ariq', 'Ariq', 'Kandidat NIP', '#FF5630', '#FFEBE6', 1, 0, 1),
  ('sul', 'Sul', 'Kandidat NIP', '#0065FF', '#DEEBFF', 1, 0, 1),
  ('rendy', 'Rendy', 'Kandidat NIP', '#57D9A3', '#E3FCEF', 1, 0, 1),
  ('fudhol', 'Fudhol', 'Kandidat NIP', '#00B8D9', '#E6FCFF', 1, 0, 1)
ON CONFLICT (username) DO UPDATE SET
  display_name = EXCLUDED.display_name,
  role = EXCLUDED.role;
