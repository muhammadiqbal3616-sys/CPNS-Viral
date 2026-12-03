-- ============================================================================
-- VIRAL CPNS SQUAD - RPG XP DAILY CAP & REWARD LEDGER UPGRADE (IDEMPOTENT)
-- Jalankan di Supabase SQL Editor agar kuota harian 400 EXP & riwayat reward
-- sinkron mutlak lintas perangkat di Vercel (tanpa bergantung server lokal).
-- ============================================================================

-- 1. Tambah kolom pelacakan Kuota XP Harian & Level Max pada tabel profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS daily_exp_earned INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS daily_exp_date TEXT,
  ADD COLUMN IF NOT EXISTS unlocked_rewards JSONB DEFAULT '[]'::jsonb;

-- 2. Tabel riwayat perolehan XP & Reward (exp_ledger) untuk audit & anti-cheat
CREATE TABLE IF NOT EXISTS public.exp_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT NOT NULL,
  source TEXT NOT NULL,            -- 'DAILY_TASK' | 'TRYOUT' | 'LATIHAN' | 'TIME_ATTACK' | 'SURVIVAL' | 'QUIZ' | 'BOSS_GRUP'
  requested_exp INTEGER DEFAULT 0,
  awarded_exp INTEGER DEFAULT 0,   -- Sesudah pemotongan Daily Cap 400 EXP/hari
  daily_total_after INTEGER DEFAULT 0,
  level_before INTEGER DEFAULT 1,
  level_after INTEGER DEFAULT 1,
  total_exp_after INTEGER DEFAULT 0,
  reward_unlocked TEXT,            -- Gelar / Tier baru yang terbuka saat Level Up
  local_date TEXT NOT NULL,        -- YYYY-MM-DD (waktu lokal)
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_exp_ledger_user_date
  ON public.exp_ledger (username, local_date DESC);

-- 3. RLS & Akses Anon
ALTER TABLE public.exp_ledger ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'exp_ledger' AND policyname = 'Allow all anon exp_ledger'
  ) THEN
    CREATE POLICY "Allow all anon exp_ledger"
      ON public.exp_ledger FOR ALL
      USING (true) WITH CHECK (true);
  END IF;
END $$;

SELECT 'RPG XP & REWARD LEDGER READY' AS status;
