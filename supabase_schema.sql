-- ==========================================================================
-- VIRAL CPNS SQUAD - Supabase Database Schema
-- Eksekusi query ini di: Supabase Dashboard -> SQL Editor -> New Query -> RUN
-- ==========================================================================

-- 1. TABEL PROFIL PENGGUNA (9 Anggota Squad)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  role TEXT DEFAULT 'Kandidat NIP',
  avatar_color TEXT DEFAULT '#FF7A45',
  avatar_bg TEXT DEFAULT '#FFE8DF',
  level INTEGER DEFAULT 1,
  current_exp INTEGER DEFAULT 0,
  next_level_exp INTEGER DEFAULT 100,
  streak_days INTEGER DEFAULT 1,
  last_active_date DATE DEFAULT CURRENT_DATE,
  total_questions_solved INTEGER DEFAULT 0,
  total_correct INTEGER DEFAULT 0,
  survival_best_streak INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. TABEL HASIL TRYOUT SIMULASI CAT BKN
CREATE TABLE IF NOT EXISTS tryout_results (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username TEXT NOT NULL REFERENCES profiles(username) ON UPDATE CASCADE ON DELETE CASCADE,
  package_id TEXT NOT NULL,
  package_title TEXT NOT NULL,
  twk_score INTEGER NOT NULL,
  tiu_score INTEGER NOT NULL,
  tkp_score INTEGER NOT NULL,
  total_score INTEGER NOT NULL,
  is_pass BOOLEAN NOT NULL,
  duration_seconds INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. ENABLE ROW LEVEL SECURITY (RLS) & PUBLIC ACCESS POLICIES
-- Karena website ini internal squad dan menggunakan anon key, aktifkan akses baca & tulis:
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE tryout_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to profiles" 
ON profiles FOR SELECT USING (true);

CREATE POLICY "Allow public update access to profiles" 
ON profiles FOR UPDATE USING (true);

CREATE POLICY "Allow public insert access to profiles" 
ON profiles FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public read access to tryout_results" 
ON tryout_results FOR SELECT USING (true);

CREATE POLICY "Allow public insert access to tryout_results" 
ON tryout_results FOR INSERT WITH CHECK (true);

-- 4. SEED 9 AKUN ANGGOTA RESMI SQUAD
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
  ('rendy', 'Rendy', 'Kandidat NIP', '#57D9A3', '#E3FCEF', 1, 0, 1)
ON CONFLICT (username) DO NOTHING;
