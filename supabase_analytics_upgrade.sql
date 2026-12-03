-- ============================================================================
-- VIRAL CPNS SQUAD - SUPER ANALYTICS DATABASE UPGRADE (IDEMPOTENT / SAFE)
-- Jalankan seluruh script ini di Supabase SQL Editor (1x klik Run).
-- Aman dijalankan berulang kali (IF NOT EXISTS) & tidak menghapus data lama.
-- ============================================================================

-- 1. TABEL GRANULAR PER-SOAL: question_attempts
-- Jantung Analitik Super Lengkap (multi-filter Pilar, Sumber, Sub-Topik, Waktu, Ragu-Ragu, Ganti Jawaban)
CREATE TABLE IF NOT EXISTS public.question_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT NOT NULL,
  source_type TEXT NOT NULL,          -- 'TO' | 'LATIHAN' | 'TIME_ATTACK' | 'SURVIVAL' | 'QUIZ' | 'DAILY_TASK' | 'BOSS_GRUP'
  session_id TEXT,                    -- Referensi ID sesi / receipt_code
  package_id TEXT,                    -- ID paket TO atau bank soal
  question_id TEXT,                   -- ID unik butir soal
  pillar TEXT NOT NULL,               -- 'TWK' | 'TIU' | 'TKP' | 'DASAR'
  sub_topic TEXT DEFAULT 'Umum',      -- Contoh: 'Silogisme', 'Figural Serial', 'Nasionalisme', 'Pelayanan Publik'
  difficulty TEXT DEFAULT 'MEDIUM',   -- 'EASY' | 'MEDIUM' | 'HOTS'
  is_verified BOOLEAN DEFAULT FALSE,
  selected_answer TEXT,               -- 'A'..'E' atau NULL jika kosong
  correct_answer TEXT,                -- 'A'..'E'
  is_correct BOOLEAN NOT NULL DEFAULT FALSE,
  is_blank BOOLEAN NOT NULL DEFAULT FALSE,
  score_earned INTEGER DEFAULT 0,     -- 0/5 (TWK/TIU) atau 1..5 (TKP)
  max_score INTEGER DEFAULT 5,
  time_spent_seconds INTEGER DEFAULT 0,
  was_doubtful BOOLEAN DEFAULT FALSE,
  answer_changed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_qa_username_created
  ON public.question_attempts (username, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_qa_username_pillar_source
  ON public.question_attempts (username, pillar, source_type);
CREATE INDEX IF NOT EXISTS idx_qa_username_subtopic
  ON public.question_attempts (username, sub_topic);
CREATE INDEX IF NOT EXISTS idx_qa_session
  ON public.question_attempts (session_id);

-- 2. TABEL SNAPSHOT & TREN PREDIKSI SKOR: user_analytics_snapshots
CREATE TABLE IF NOT EXISTS public.user_analytics_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT NOT NULL,
  snapshot_date DATE NOT NULL DEFAULT CURRENT_DATE,
  predicted_twk INTEGER DEFAULT 0,
  predicted_tiu INTEGER DEFAULT 0,
  predicted_tkp INTEGER DEFAULT 0,
  predicted_total INTEGER DEFAULT 0,
  pass_probability_pct NUMERIC(5,2) DEFAULT 0,
  overall_accuracy NUMERIC(5,2) DEFAULT 0,
  avg_seconds_per_q NUMERIC(6,2) DEFAULT 0,
  total_questions_day INTEGER DEFAULT 0,
  total_study_seconds_day INTEGER DEFAULT 0,
  metrics_json JSONB DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT uq_user_snapshot_date UNIQUE (username, snapshot_date)
);

CREATE INDEX IF NOT EXISTS idx_uas_username_date
  ON public.user_analytics_snapshots (username, snapshot_date DESC);

-- 3. PENAMBAHAN KOLOM ANALITIK PADA TABEL EKSISTING (NON-BREAKING)
ALTER TABLE public.tryout_results
  ADD COLUMN IF NOT EXISTS subtopic_breakdown JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS tkp_score_distribution JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS blank_count INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS wrong_count INTEGER DEFAULT 0;

ALTER TABLE public.practice_history
  ADD COLUMN IF NOT EXISTS wrong_count INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS blank_count INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS subtopic_breakdown JSONB DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS avg_time_per_question NUMERIC(6,2) DEFAULT 0;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS total_study_seconds INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS analytics_cache JSONB DEFAULT '{}'::jsonb;

-- 4. RLS & AKSES ANON (Selaras dengan arsitektur Supabase client aplikasi)
ALTER TABLE public.question_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_analytics_snapshots ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'question_attempts' AND policyname = 'Allow all anon question_attempts'
  ) THEN
    CREATE POLICY "Allow all anon question_attempts"
      ON public.question_attempts FOR ALL
      USING (true) WITH CHECK (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'user_analytics_snapshots' AND policyname = 'Allow all anon user_analytics_snapshots'
  ) THEN
    CREATE POLICY "Allow all anon user_analytics_snapshots"
      ON public.user_analytics_snapshots FOR ALL
      USING (true) WITH CHECK (true);
  END IF;
END $$;

-- Verifikasi sukses
SELECT 'SUPER ANALYTICS SCHEMA READY' AS status;
