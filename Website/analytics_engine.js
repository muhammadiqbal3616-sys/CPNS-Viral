/**
 * ============================================================================
 * VIRAL CPNS SQUAD - SUPER ANALYTICS ENGINE (v1.0)
 * Enterprise-grade Learning Analytics Dashboard Engine
 * Benchmark: UWorld, AMBOSS, Khan Academy, Duolingo, BKN CAT SKD, EWMA Model
 * ============================================================================
 */

(function (global) {
  'use strict';

  const BKN_PG = { TWK: 65, TIU: 80, TKP: 166, MAX_TWK: 150, MAX_TIU: 175, MAX_TKP: 225, MAX_TOTAL: 550, TARGET_SEC: 54 };
  const PILLAR_LIST = ['TWK', 'TIU', 'TKP', 'DASAR'];
  const SOURCE_LIST = [
    { id: 'TO', label: 'Try Out', icon: '⏱️' },
    { id: 'LATIHAN', label: 'Latihan Biasa', icon: '🎯' },
    { id: 'TIME_ATTACK', label: 'Time Attack', icon: '⚡' },
    { id: 'SURVIVAL', label: 'Survival', icon: '❤️' },
    { id: 'QUIZ', label: 'Quiz Arena', icon: '⚔️' },
    { id: 'DAILY_TASK', label: 'Task Harian', icon: '🔥' },
    { id: 'BOSS_GRUP', label: 'Boss Grup', icon: '👹' }
  ];

  const SuperAnalyticsState = {
    activeTab: 'ALL',        // 'ALL' | 'TWK' | 'TIU' | 'TKP'
    pillars: new Set(),      // Empty = ALL pillars
    sources: new Set(),      // Empty = ALL sources
    toTierFilter: 'ALL',     // 'ALL' | 'VERIFIED' | 'UNVERIFIED' (special users only)
    timeframe: 'ALL',        // 'ALL' | 'TODAY' | 'WEEK' | 'MONTH' | 'CUSTOM'
    customStartDate: '',     // YYYY-MM-DD
    customEndDate: '',       // YYYY-MM-DD
    subtopicSort: 'acc_asc', // 'acc_asc' | 'acc_desc' | 'vol_desc' | 'time_desc'
    filterExpanded: false,   // Default tertutup agar halaman statistik bersih & tidak ramai
    rawContext: null,
    unifiedAttempts: [],
    lastSnapshotHash: ''
  };

  // --------------------------------------------------------------------------
  // 1. HELPERS
  // --------------------------------------------------------------------------
  function safeNum(v, fallback = 0) {
    const n = Number(v);
    return Number.isFinite(n) ? n : fallback;
  }

  function formatSec(sec) {
    const s = Math.max(0, Math.round(safeNum(sec, 0)));
    if (s < 60) return `${s} dtk`;
    const m = Math.floor(s / 60);
    const rem = s % 60;
    if (m < 60) return rem > 0 ? `${m}m ${rem}d` : `${m} mnt`;
    const h = Math.floor(m / 60);
    const rm = m % 60;
    return rm > 0 ? `${h}j ${rm}m` : `${h} jam`;
  }

  function toLocalDateStr(isoOrDate) {
    const d = isoOrDate ? new Date(isoOrDate) : new Date();
    if (isNaN(d.getTime())) return '';
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function normPillar(p, sub = '') {
    if (typeof global.normalizeAnalyticsPillar === 'function') {
      return global.normalizeAnalyticsPillar(p, sub);
    }
    const u = String(p || '').toUpperCase();
    if (u.includes('TWK')) return 'TWK';
    if (u.includes('TKP')) return 'TKP';
    if (u.includes('DASAR') || u.includes('MTK')) return 'DASAR';
    return 'TIU';
  }

  function normSource(raw) {
    const s = String(raw || '').toUpperCase();
    if (s === 'TO' || s.includes('TRYOUT') || s.includes('SIMULASI')) return 'TO';
    if (s.includes('TIME_ATTACK') || s.includes('TIME ATTACK')) return 'TIME_ATTACK';
    if (s.includes('SURVIVAL')) return 'SURVIVAL';
    if (s.includes('QUIZ')) return 'QUIZ';
    if (s.includes('DAILY')) return 'DAILY_TASK';
    if (s.includes('BOSS')) return 'BOSS_GRUP';
    return 'LATIHAN';
  }

  function canUserSeeVerified(username) {
    if (typeof global.getStoredUserTier === 'function') {
      const tier = global.getStoredUserTier(username);
      return tier === 'spesial' || tier === 'admin';
    }
    return true;
  }

  // --------------------------------------------------------------------------
  // 2. HYBRID ANTI-DOUBLE-COUNT UNIFIER (Granular + Legacy Backfill)
  // --------------------------------------------------------------------------
  function buildUnifiedAttempts(ctx) {
    const {
      username,
      rawAttempts = [],
      tryouts = [],
      latihan = [],
      quiz = [],
      dailyTasks = []
    } = ctx || {};

    const allowVerified = canUserSeeVerified(username);
    const unified = [];
    const coveredSessions = new Set();
    const granularSessionMeta = new Map(); // session_id -> { source, tsMs, count }

    // A. Ingest real granular question_attempts (highest fidelity)
    (rawAttempts || []).forEach(r => {
      if (!r) return;
      if (!allowVerified && r.is_verified === true) return;
      const src = normSource(r.source_type);
      const pil = normPillar(r.pillar, r.sub_topic);
      const sKey = r.session_id ? String(r.session_id) : `gran_${r.id || Math.random()}`;
      if (r.session_id) {
        coveredSessions.add(sKey);
        const tsMs = new Date(r.created_at || Date.now()).getTime();
        if (!granularSessionMeta.has(sKey)) {
          granularSessionMeta.set(sKey, { source: src, tsMs: Number.isFinite(tsMs) ? tsMs : 0, count: 0 });
        }
        const metaObj = granularSessionMeta.get(sKey);
        metaObj.count++;
        if (Number.isFinite(tsMs) && tsMs > metaObj.tsMs) metaObj.tsMs = tsMs;
      }
      unified.push({
        source: src,
        session_id: sKey,
        package_id: r.package_id || '',
        pillar: pil,
        sub_topic: r.sub_topic || (pil === 'TWK' ? 'Wawasan Kebangsaan' : pil === 'TKP' ? 'Karakteristik Pribadi' : pil === 'DASAR' ? 'Matematika Dasar' : 'Intelegensia Umum'),
        is_verified: Boolean(r.is_verified),
        is_correct: Boolean(r.is_correct),
        is_blank: Boolean(r.is_blank),
        score_earned: safeNum(r.score_earned, r.is_correct ? 5 : 0),
        max_score: safeNum(r.max_score, 5),
        time_spent_seconds: safeNum(r.time_spent_seconds, 0),
        was_doubtful: Boolean(r.was_doubtful),
        answer_changed: Boolean(r.answer_changed),
        created_at: r.created_at || new Date().toISOString(),
        is_legacy: false
      });
    });

    const granularWindows = Array.from(granularSessionMeta.values());
    const isCoveredByGranular = (src, sId, extraId, createdAtIso) => {
      if (sId && coveredSessions.has(String(sId))) return true;
      if (extraId && coveredSessions.has(String(extraId))) return true;
      const ts = new Date(createdAtIso || 0).getTime();
      if (!Number.isFinite(ts) || ts <= 0) return false;
      return granularWindows.some(gw => gw.source === src && Math.abs(gw.tsMs - ts) <= 90000);
    };

    // B. Backfill legacy Try Out sessions NOT yet in question_attempts
    (tryouts || []).forEach((t, tIdx) => {
      if (!t) return;
      const pkgId = String(t.packageId || t.package_id || '');
      const isVer = t.isVerified !== undefined ? Boolean(t.isVerified) : !/UNVERIFIED/i.test(pkgId);
      if (!allowVerified && isVer) return;

      const sId = String(t.receiptCode || t.receipt_code || t.id || `to_leg_${tIdx}`);
      const createdAt = t.date || t.created_at || new Date().toISOString();
      if (isCoveredByGranular('TO', sId, t.id, createdAt)) return;
      coveredSessions.add(sId);
      const dur = safeNum(t.durationSeconds || t.duration_seconds, 0);
      const pMode = String(t.pillarMode || t.pillar_mode || 'FULL').toUpperCase();
      const totalQ = safeNum(t.totalQuestions || t.total_questions, pMode === 'TWK' ? 30 : (pMode === 'TIU' ? 35 : (pMode === 'TKP' ? 45 : 110)));
      const totalAns = safeNum(t.totalAnswered || t.total_answered, totalQ);
      const avgSec = totalQ > 0 && dur > 0 ? Math.max(1, Math.round(dur / totalQ)) : 35;

      const twkScore = safeNum(t.twkScore !== undefined ? t.twkScore : t.twk_score, 0);
      const tiuScore = safeNum(t.tiuScore !== undefined ? t.tiuScore : t.tiu_score, 0);
      const tkpScore = safeNum(t.tkpScore !== undefined ? t.tkpScore : t.tkp_score, 0);

      const twkCorrect = safeNum(t.twkCorrect !== undefined ? t.twkCorrect : t.twk_correct, Math.round(twkScore / 5));
      const tiuCorrect = safeNum(t.tiuCorrect !== undefined ? t.tiuCorrect : t.tiu_correct, Math.round(tiuScore / 5));
      const tkpFives = safeNum(t.tkpPerfectFives !== undefined ? t.tkpPerfectFives : t.tkp_perfect_fives, Math.max(0, Math.min(45, Math.round((tkpScore - 135) / 2))));

      const doubtObj = t.doubtStatus || t.doubt_status || {};
      const doubtCount = Object.values(doubtObj).filter(Boolean).length;

      const pushPillarLegacy = (pil, count, correctCnt, subName, tkpTotalPts = null) => {
        if (count <= 0) return;
        const blankRatio = totalQ > 0 ? Math.max(0, totalQ - totalAns) / totalQ : 0;
        const estBlank = Math.min(count - correctCnt, Math.round(count * blankRatio));
        for (let i = 0; i < count; i++) {
          const isOk = i < correctCnt;
          const isBlk = !isOk && i >= (count - estBlank);
          let pts = isOk ? 5 : 0;
          if (pil === 'TKP' && !isBlk) {
            if (isOk) pts = 5;
            else {
              // Distribusi realistis poin TKP 4/3/2/1 dari sisa skor TKP
              const avgRem = (count - correctCnt) > 0 ? Math.max(1, Math.min(4, Math.round(((tkpTotalPts || 0) - correctCnt * 5) / Math.max(1, count - correctCnt - estBlank)))) : 3;
              pts = avgRem;
            }
          }
          unified.push({
            source: 'TO',
            session_id: sId,
            package_id: pkgId,
            pillar: pil,
            sub_topic: subName,
            is_verified: isVer,
            is_correct: isOk,
            is_blank: isBlk,
            score_earned: pts,
            max_score: 5,
            time_spent_seconds: avgSec,
            was_doubtful: i < Math.ceil(doubtCount / 3),
            answer_changed: false,
            created_at: createdAt,
            is_legacy: true
          });
        }
      };

      if (pMode === 'TWK') {
        pushPillarLegacy('TWK', totalQ || 30, twkCorrect, 'Wawasan Kebangsaan (TO)');
      } else if (pMode === 'TIU') {
        pushPillarLegacy('TIU', totalQ || 35, tiuCorrect, 'Intelegensia Umum (TO)');
      } else if (pMode === 'TKP') {
        pushPillarLegacy('TKP', totalQ || 45, tkpFives, 'Karakteristik Pribadi (TO)', tkpScore);
      } else {
        pushPillarLegacy('TWK', 30, twkCorrect, 'Wawasan Kebangsaan (TO)');
        pushPillarLegacy('TIU', 35, tiuCorrect, 'Intelegensia Umum (TO)');
        pushPillarLegacy('TKP', 45, tkpFives, 'Karakteristik Pribadi (TO)', tkpScore);
      }
    });

    // C. Backfill legacy Latihan / Time Attack / Survival sessions NOT yet in question_attempts
    (latihan || []).forEach((l, lIdx) => {
      if (!l) return;
      const sId = String(l.id || `lat_leg_${lIdx}`);
      const src = normSource(l.mode || 'LATIHAN');
      const createdAt = l.date || l.created_at || new Date().toISOString();
      const clientSid = l.meta && l.meta.clientSessionId ? String(l.meta.clientSessionId) : null;
      if (isCoveredByGranular(src, sId, clientSid, createdAt)) return;
      coveredSessions.add(sId);

      const rawCat = String(l.category || (l.meta && l.meta.pillar) || 'MIX').toUpperCase();
      const totalQ = Math.max(0, safeNum(l.totalQuestions || l.total_questions, 0));
      const corrQ = Math.min(totalQ, Math.max(0, safeNum(l.correctCount || l.correct_count, 0)));
      const dur = safeNum(l.durationSeconds || l.duration_seconds, totalQ * 25);
      const avgSec = totalQ > 0 ? Math.max(1, Math.round(dur / totalQ)) : 25;
      const subName = (l.meta && l.meta.subtopic && l.meta.subtopic !== 'ALL') ? l.meta.subtopic : (rawCat === 'MIX' ? 'Latihan Campuran' : `Latihan ${rawCat}`);
      const cycle = ['TWK', 'TIU', 'TKP'];

      for (let i = 0; i < totalQ; i++) {
        const pil = (rawCat === 'MIX' || rawCat === 'ALL') ? cycle[i % 3] : normPillar(rawCat, subName);
        const isOk = i < corrQ;
        unified.push({
          source: src,
          session_id: sId,
          package_id: 'legacy_practice',
          pillar: pil,
          sub_topic: subName,
          is_verified: false,
          is_correct: isOk,
          is_blank: false,
          score_earned: isOk ? 5 : (pil === 'TKP' ? 3 : 0),
          max_score: 5,
          time_spent_seconds: avgSec,
          was_doubtful: false,
          answer_changed: false,
          created_at: createdAt,
          is_legacy: true
        });
      }
    });

    // D. Backfill legacy Quiz Arena sessions NOT yet in question_attempts
    (quiz || []).forEach((q, qIdx) => {
      if (!q) return;
      const sId = String(q.id || `quiz_leg_${qIdx}`);
      const createdAt = q.date || q.created_at || new Date().toISOString();
      const clientSid = q.meta && q.meta.clientSessionId ? String(q.meta.clientSessionId) : null;
      if (isCoveredByGranular('QUIZ', sId, clientSid, createdAt)) return;
      coveredSessions.add(sId);

      const totalQ = Math.max(1, safeNum(q.totalQuestions || q.total_questions, 10));
      const corrQ = Math.min(totalQ, Math.max(0, safeNum(q.correctCount !== undefined ? q.correctCount : Math.round(safeNum(q.score, 0) / 100), 0)));
      const dur = safeNum(q.durationSeconds || q.duration_seconds, totalQ * 20);
      const avgSec = Math.max(5, Math.round(dur / totalQ));
      const cycle = ['TWK', 'TIU', 'TKP'];

      for (let i = 0; i < totalQ; i++) {
        const isOk = i < corrQ;
        unified.push({
          source: 'QUIZ',
          session_id: sId,
          package_id: 'quiz_arena',
          pillar: cycle[i % 3],
          sub_topic: 'Quiz Arena',
          is_verified: false,
          is_correct: isOk,
          is_blank: false,
          score_earned: isOk ? 5 : 0,
          max_score: 5,
          time_spent_seconds: avgSec,
          was_doubtful: false,
          answer_changed: false,
          created_at: createdAt,
          is_legacy: true
        });
      }
    });

    // E. Backfill Daily Tasks if passed
    (dailyTasks || []).forEach((dt, dIdx) => {
      if (!dt || !dt.completed) return;
      const sId = `daily_${dt.task_date || dIdx}`;
      if (coveredSessions.has(sId)) return;
      coveredSessions.add(sId);
      const qs = Array.isArray(dt.questions) ? dt.questions : [];
      const ansMap = dt.user_answers || {};
      const createdAt = dt.completed_at || (dt.task_date ? `${dt.task_date}T12:00:00` : new Date().toISOString());
      qs.forEach((q, qi) => {
        const ans = ansMap[q.id] !== undefined ? ansMap[q.id] : ansMap[qi];
        const isBlk = ans === undefined || ans === null;
        const pil = normPillar(q.kategori, q.subKategoriNama);
        const isOk = !isBlk && q.kunci !== undefined && Number(ans) === Number(q.kunci);
        unified.push({
          source: 'DAILY_TASK',
          session_id: sId,
          package_id: 'daily_task',
          pillar: pil,
          sub_topic: q.subKategoriNama || q.subKategori || `Task Harian ${pil}`,
          is_verified: false,
          is_correct: isOk,
          is_blank: isBlk,
          score_earned: isOk ? 5 : (pil === 'TKP' && !isBlk ? 3 : 0),
          max_score: 5,
          time_spent_seconds: 35,
          was_doubtful: false,
          answer_changed: false,
          created_at: createdAt,
          is_legacy: true
        });
      });
    });

    return unified;
  }

  // --------------------------------------------------------------------------
  // 3. FILTER ENGINE (Multi-Select Pillars x Multi-Select Sources x Timeframe / Custom Range)
  // --------------------------------------------------------------------------
  function getDateBounds(timeframe) {
    const now = new Date();
    if (!timeframe || timeframe === 'ALL') return { start: null, end: null };
    if (timeframe === 'TODAY') {
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
      return { start, end: null };
    }
    if (timeframe === 'WEEK') {
      // Mulai dari Senin minggu ini (atau 7 hari terakhir)
      const day = now.getDay(); // 0=Min, 1=Sen...
      const diffToMon = (day === 0 ? 6 : day - 1);
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - diffToMon, 0, 0, 0, 0);
      return { start, end: null };
    }
    if (timeframe === 'MONTH') {
      const start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
      return { start, end: null };
    }
    if (timeframe === 'CUSTOM') {
      const start = SuperAnalyticsState.customStartDate
        ? new Date(SuperAnalyticsState.customStartDate + 'T00:00:00')
        : null;
      const end = SuperAnalyticsState.customEndDate
        ? new Date(SuperAnalyticsState.customEndDate + 'T23:59:59.999')
        : null;
      return {
        start: (start && !isNaN(start.getTime())) ? start : null,
        end: (end && !isNaN(end.getTime())) ? end : null
      };
    }
    const days = timeframe === '7D' ? 7 : (timeframe === '30D' ? 30 : 90);
    return { start: new Date(Date.now() - days * 86400000), end: null };
  }

  function filterAttempts(allAttempts) {
    const { start, end } = getDateBounds(SuperAnalyticsState.timeframe);
    const activePillars = SuperAnalyticsState.pillars;
    const activeSources = SuperAnalyticsState.sources;
    const toTier = SuperAnalyticsState.toTierFilter;

    return (allAttempts || []).filter(a => {
      if (activePillars.size > 0 && !activePillars.has(a.pillar)) return false;
      if (activeSources.size > 0 && !activeSources.has(a.source)) return false;
      if (a.source === 'TO' && toTier === 'VERIFIED' && !a.is_verified) return false;
      if (a.source === 'TO' && toTier === 'UNVERIFIED' && a.is_verified) return false;
      if (start || end) {
        const dt = new Date(a.created_at);
        if (!isNaN(dt.getTime())) {
          if (start && dt < start) return false;
          if (end && dt > end) return false;
        }
      }
      return true;
    });
  }

  // --------------------------------------------------------------------------
  // 4. EWMA RECENCY-WEIGHTED CAT BKN SCORE PREDICTOR (NOT NAIVE AVERAGE!)
  // --------------------------------------------------------------------------
  function logisticPassProb(pred, pg, se) {
    const scale = Math.max(5, se * 0.65);
    const z = (pred - pg) / scale;
    return 1 / (1 + Math.exp(-z));
  }

  function computeEwmaForSeries(values, alpha = 0.55) {
    // values ordered oldest -> newest, take up to last 3 valid TO sessions per pillar
    const recent = values.slice(-3);
    if (recent.length === 0) return { mean: null, se: 18, n: 0, delta: 0 };
    // Exponential recency weights: newest gets highest weight
    const n = recent.length;
    let wSum = 0;
    let valSum = 0;
    const weights = [];
    for (let i = 0; i < n; i++) {
      const distFromLatest = (n - 1) - i;
      const w = alpha * Math.pow(1 - alpha, distFromLatest);
      weights.push(w);
      wSum += w;
      valSum += w * recent[i];
    }
    const mean = valSum / (wSum || 1);
    let varSum = 0;
    for (let i = 0; i < n; i++) {
      varSum += (weights[i] / (wSum || 1)) * Math.pow(recent[i] - mean, 2);
    }
    const std = Math.sqrt(varSum);
    const samplePenalty = n === 1 ? 14 : (n === 2 ? 9 : 6);
    const se = Math.max(6, Math.min(22, Math.round(std * 0.75 + samplePenalty)));
    const delta = n >= 2 ? Math.round(recent[n - 1] - recent[n - 2]) : 0;
    return { mean, se, n, delta };
  }

  function countAnsweredInPillar(tryout, pillar, mode) {
    const ansObj = tryout.userAnswers || tryout.user_answers || null;
    if (ansObj && typeof ansObj === 'object' && Object.keys(ansObj).length > 0) {
      const keys = Object.keys(ansObj).filter(k => ansObj[k] !== undefined && ansObj[k] !== null && ansObj[k] !== '');
      if (mode === pillar) {
        return keys.length;
      }
      if (mode === 'FULL') {
        // Standar CAT BKN: 0..29 TWK (30), 30..64 TIU (35), 65..109 TKP (45)
        const minIdx = pillar === 'TWK' ? 0 : (pillar === 'TIU' ? 30 : 65);
        const maxIdx = pillar === 'TWK' ? 29 : (pillar === 'TIU' ? 64 : 109);
        return keys.filter(k => {
          const idx = Number(k);
          return Number.isFinite(idx) && idx >= minIdx && idx <= maxIdx;
        }).length;
      }
    }
    // Fallback untuk record TO lama tanpa user_answers detail
    const totalAns = safeNum(tryout.totalAnswered !== undefined ? tryout.totalAnswered : tryout.total_answered, 0);
    if (mode === pillar) return totalAns;
    if (mode === 'FULL') {
      if (totalAns >= 55) {
        return pillar === 'TWK' ? 15 : (pillar === 'TIU' ? 18 : 23);
      }
      const sc = pillar === 'TWK'
        ? safeNum(tryout.twkScore !== undefined ? tryout.twkScore : tryout.twk_score, 0)
        : (pillar === 'TIU'
          ? safeNum(tryout.tiuScore !== undefined ? tryout.tiuScore : tryout.tiu_score, 0)
          : safeNum(tryout.tkpScore !== undefined ? tryout.tkpScore : tryout.tkp_score, 0));
      // Jika skor jelas menunjukkan pengerjaan >= 50% pilar
      if (pillar === 'TWK' && sc >= 45) return 15;
      if (pillar === 'TIU' && sc >= 55) return 18;
      if (pillar === 'TKP' && sc >= 90) return 23;
    }
    return 0;
  }

  function computeEwmaScorePrediction(tryouts) {
    const sortedTO = [...(tryouts || [])]
      .filter(t => t && (t.date || t.created_at))
      .sort((a, b) => new Date(a.date || a.created_at) - new Date(b.date || b.created_at));

    const twkSeries = [];
    const tiuSeries = [];
    const tkpSeries = [];
    let ignoredCount = 0;

    // Minimal 50% soal terjawab PER PILAR (TWK >= 15/30, TIU >= 18/35, TKP >= 23/45)
    sortedTO.forEach(t => {
      const mode = String(t.pillarMode || t.pillar_mode || 'FULL').toUpperCase();
      const twk = safeNum(t.twkScore !== undefined ? t.twkScore : t.twk_score, 0);
      const tiu = safeNum(t.tiuScore !== undefined ? t.tiuScore : t.tiu_score, 0);
      const tkp = safeNum(t.tkpScore !== undefined ? t.tkpScore : t.tkp_score, 0);

      if (mode === 'FULL' || mode === 'TWK') {
        if (countAnsweredInPillar(t, 'TWK', mode) >= 15) twkSeries.push(Math.min(150, Math.max(0, twk)));
        else ignoredCount++;
      }
      if (mode === 'FULL' || mode === 'TIU') {
        if (countAnsweredInPillar(t, 'TIU', mode) >= 18) tiuSeries.push(Math.min(175, Math.max(0, tiu)));
        else ignoredCount++;
      }
      if (mode === 'FULL' || mode === 'TKP') {
        if (countAnsweredInPillar(t, 'TKP', mode) >= 23) tkpSeries.push(Math.min(225, Math.max(0, tkp)));
        else ignoredCount++;
      }
    });

    const calcPillarProj = (pillar, series, maxScore, pg) => {
      const ewma = computeEwmaForSeries(series, 0.55);
      const hasData = ewma.mean !== null;
      const projected = hasData ? Math.max(0, Math.min(maxScore, Math.round(ewma.mean))) : 0;
      const se = ewma.se;
      const low = hasData ? Math.max(0, projected - se) : 0;
      const high = hasData ? Math.min(maxScore, projected + se) : 0;
      const passProb = hasData ? logisticPassProb(projected, pg, se) : 0;
      const gap = projected - pg;
      return { pillar, projected, low, high, se, pg, maxScore, passProb, gap, delta: ewma.delta, toCount: ewma.n, hasData };
    };

    const twk = calcPillarProj('TWK', twkSeries, 150, BKN_PG.TWK);
    const tiu = calcPillarProj('TIU', tiuSeries, 175, BKN_PG.TIU);
    const tkp = calcPillarProj('TKP', tkpSeries, 225, BKN_PG.TKP);

    const total = twk.projected + tiu.projected + tkp.projected;
    const totalLow = twk.low + tiu.low + tkp.low;
    const totalHigh = Math.min(550, twk.high + tiu.high + tkp.high);
    const combinedPassProbPct = Math.round((twk.passProb * tiu.passProb * tkp.passProb) * 100);
    const totalDelta = twk.delta + tiu.delta + tkp.delta;
    const totalSamples = twk.toCount + tiu.toCount + tkp.toCount;
    const confidenceLabel = (twk.toCount >= 3 && tiu.toCount >= 3 && tkp.toCount >= 3)
      ? 'Tinggi'
      : (totalSamples >= 3 ? 'Sedang' : 'Awal (Butuh TO Valid)');

    const basisNote = `Basis: maks. 3 TO valid terakhir per pilar (≥50% terjawab) • TWK: ${twk.toCount}/3 • TIU: ${tiu.toCount}/3 • TKP: ${tkp.toCount}/3${ignoredCount > 0 ? ` • ${ignoredCount} blok tidak tuntas diabaikan` : ''}`;

    const pillarsSortedByGap = [twk, tiu, tkp].sort((a, b) => a.gap - b.gap);
    const weakest = pillarsSortedByGap[0];
    let advice = '';
    if (!twk.hasData && !tiu.hasData && !tkp.hasData) {
      advice = 'Belum ada sesi Try Out dengan ≥50% soal terjawab per pilar. Selesaikan minimal 1 TO (Full atau Fokus Pilar) untuk melihat proyeksi akurat.';
    } else if (!twk.hasData || !tiu.hasData || !tkp.hasData) {
      const missing = [twk, tiu, tkp].filter(p => !p.hasData).map(p => p.pillar).join(', ');
      advice = `Pilar ${missing} belum memiliki sesi TO valid (≥50% terjawab). Kerjakan TO Fokus ${missing} atau TO Full agar proyeksi 3 pilar lengkap!`;
    } else if (weakest.gap < 0) {
      advice = `Prioritas Utama: Dongkrak ${weakest.pillar} sebesar +${Math.abs(weakest.gap)} poin lagi untuk menembus ambang batas resmi PG ${weakest.pg}.`;
    } else if (combinedPassProbPct < 75) {
      advice = `Semua pilar sudah di atas PG, namun margin ${weakest.pillar} masih tipis (+${weakest.gap}). Tambah buffer +15 poin agar aman di hari H!`;
    } else {
      advice = `Proyeksi sangat kuat! Pertahankan konsistensi 3 TO terakhir dan jaga kecepatan rata-rata di bawah 54 detik/soal.`;
    }

    return {
      twk, tiu, tkp,
      total, totalLow, totalHigh,
      combinedPassProbPct,
      totalDelta,
      confidenceLabel,
      basisNote,
      advice
    };
  }

  // --------------------------------------------------------------------------
  // 5. COMPUTE ALL FILTERED METRICS
  // --------------------------------------------------------------------------
  function computeAnalyticsMetrics(filteredAttempts, allAttempts, ctx) {
    const total = filteredAttempts.length;
    let correct = 0, wrong = 0, blank = 0, totalTimeSec = 0;
    let correctTimeSum = 0, correctTimeCnt = 0, wrongTimeSum = 0, wrongTimeCnt = 0;
    let doubtTotal = 0, doubtCorrect = 0, changedTotal = 0, changedCorrect = 0;

    const sessionSet = new Set();
    const byPillar = {};
    PILLAR_LIST.forEach(p => {
      byPillar[p] = { pillar: p, total: 0, correct: 0, wrong: 0, blank: 0, timeSec: 0, scoreSum: 0 };
    });

    const bySource = {};
    SOURCE_LIST.forEach(s => {
      bySource[s.id] = { id: s.id, label: s.label, icon: s.icon, total: 0, correct: 0, wrong: 0, blank: 0, sessions: new Set() };
    });

    const bySubtopic = {};
    const tkpDist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let tkpTotal = 0;

    const hourBlocks = [
      { id: 'subuh', label: 'Subuh (04–07)', total: 0, correct: 0 },
      { id: 'pagi', label: 'Pagi (08–11)', total: 0, correct: 0 },
      { id: 'siang', label: 'Siang (12–15)', total: 0, correct: 0 },
      { id: 'sore', label: 'Sore (16–18)', total: 0, correct: 0 },
      { id: 'malam', label: 'Malam (19–21)', total: 0, correct: 0 },
      { id: 'larut', label: 'Larut (22–03)', total: 0, correct: 0 }
    ];

    const heatmapCounts = {}; // YYYY-MM-DD -> count
    const activeDays30 = new Set();
    const cutoff30 = new Date(Date.now() - 30 * 86400000);

    filteredAttempts.forEach(a => {
      if (a.session_id) sessionSet.add(a.session_id);
      const tSec = safeNum(a.time_spent_seconds, 0);
      totalTimeSec += tSec;

      if (a.is_blank) {
        blank++;
      } else if (a.is_correct) {
        correct++;
        if (tSec > 0) { correctTimeSum += tSec; correctTimeCnt++; }
      } else {
        wrong++;
        if (tSec > 0) { wrongTimeSum += tSec; wrongTimeCnt++; }
      }

      if (a.was_doubtful) {
        doubtTotal++;
        if (a.is_correct) doubtCorrect++;
      }
      if (a.answer_changed) {
        changedTotal++;
        if (a.is_correct) changedCorrect++;
      }

      // Pillar
      const pObj = byPillar[a.pillar] || byPillar.TIU;
      pObj.total++;
      if (a.is_blank) pObj.blank++;
      else if (a.is_correct) pObj.correct++;
      else pObj.wrong++;
      pObj.timeSec += tSec;
      pObj.scoreSum += safeNum(a.score_earned, 0);

      // Source
      const sObj = bySource[a.source] || bySource.LATIHAN;
      sObj.total++;
      if (a.is_blank) sObj.blank++;
      else if (a.is_correct) sObj.correct++;
      else sObj.wrong++;
      if (a.session_id) sObj.sessions.add(a.session_id);

      // Sub-topic
      const subKey = `${a.pillar}::${a.sub_topic || 'Umum'}`;
      if (!bySubtopic[subKey]) {
        bySubtopic[subKey] = { pillar: a.pillar, subTopic: a.sub_topic || 'Umum', total: 0, correct: 0, wrong: 0, blank: 0, timeSec: 0 };
      }
      const st = bySubtopic[subKey];
      st.total++;
      if (a.is_blank) st.blank++;
      else if (a.is_correct) st.correct++;
      else st.wrong++;
      st.timeSec += tSec;

      // TKP Score Distribution
      if (a.pillar === 'TKP' && !a.is_blank) {
        const pts = Math.max(1, Math.min(5, Math.round(safeNum(a.score_earned, a.is_correct ? 5 : 3))));
        tkpDist[pts] = (tkpDist[pts] || 0) + 1;
        tkpTotal++;
      }

      // Time-of-day & Heatmap
      const dt = new Date(a.created_at);
      if (!isNaN(dt.getTime())) {
        const dStr = toLocalDateStr(dt);
        if (dStr) heatmapCounts[dStr] = (heatmapCounts[dStr] || 0) + 1;
        if (dt >= cutoff30 && dStr) activeDays30.add(dStr);
        const hr = dt.getHours();
        const bIdx = (hr >= 4 && hr <= 7) ? 0 : (hr >= 8 && hr <= 11) ? 1 : (hr >= 12 && hr <= 15) ? 2 : (hr >= 16 && hr <= 18) ? 3 : (hr >= 19 && hr <= 21) ? 4 : 5;
        hourBlocks[bIdx].total++;
        if (a.is_correct) hourBlocks[bIdx].correct++;
      }
    });

    const accuracyPct = total > 0 ? Math.round((correct / total) * 100) : 0;
    const avgSecPerQ = total > 0 ? Math.round(totalTimeSec / total) : 0;
    const avgSecCorrect = correctTimeCnt > 0 ? Math.round(correctTimeSum / correctTimeCnt) : 0;
    const avgSecWrong = wrongTimeCnt > 0 ? Math.round(wrongTimeSum / wrongTimeCnt) : 0;
    const doubtAccPct = doubtTotal > 0 ? Math.round((doubtCorrect / doubtTotal) * 100) : null;
    const changedAccPct = changedTotal > 0 ? Math.round((changedCorrect / changedTotal) * 100) : null;

    // Trend series grouped by session (chronological)
    const sessMap = new Map();
    filteredAttempts.forEach(a => {
      const sid = a.session_id || 'unknown';
      if (!sessMap.has(sid)) {
        sessMap.set(sid, { id: sid, source: a.source, date: a.created_at, total: 0, correct: 0, score: 0 });
      }
      const sm = sessMap.get(sid);
      sm.total++;
      if (a.is_correct) sm.correct++;
      sm.score += safeNum(a.score_earned, 0);
      if (new Date(a.created_at) > new Date(sm.date)) sm.date = a.created_at;
    });
    const trendSessions = Array.from(sessMap.values())
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(-14)
      .map((s, idx) => ({
        idx: idx + 1,
        label: toLocalDateStr(s.date).slice(5),
        source: s.source,
        accuracy: s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0,
        total: s.total,
        correct: s.correct,
        score: s.score
      }));

    // Try Out specific stats
    const tryouts = (ctx && ctx.tryouts) || [];
    const fullTOs = tryouts.filter(t => String(t.pillarMode || t.pillar_mode || 'FULL').toUpperCase() === 'FULL');
    const passTOCount = fullTOs.filter(t => Boolean(t.isPass !== undefined ? t.isPass : t.is_pass)).length;
    const passRateTO = fullTOs.length > 0 ? Math.round((passTOCount / fullTOs.length) * 100) : 0;
    const bestTOScore = tryouts.reduce((mx, t) => Math.max(mx, safeNum(t.totalScore !== undefined ? t.totalScore : t.total_score, 0)), 0);

    // EWMA Score Prediction (computed from all user data, independent of narrow pillar filter)
    const prediction = computeEwmaScorePrediction(tryouts, allAttempts);

    // Readiness Score (0-100)
    const speedScore = avgSecPerQ === 0 ? 50 : (avgSecPerQ <= 54 ? 100 : Math.max(25, Math.round(100 - (avgSecPerQ - 54) * 1.4)));
    const consistencyScore = Math.min(100, Math.round((activeDays30.size / 14) * 100));
    const readinessScore = total === 0
      ? 0
      : Math.min(100, Math.round(prediction.combinedPassProbPct * 0.40 + accuracyPct * 0.25 + speedScore * 0.20 + consistencyScore * 0.15));

    // Sub-topic array
    const subtopics = Object.values(bySubtopic).map(s => ({
      ...s,
      accuracy: s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0,
      avgSec: s.total > 0 ? Math.round(s.timeSec / s.total) : 0
    }));

    return {
      total, correct, wrong, blank, accuracyPct,
      totalTimeSec, avgSecPerQ, avgSecCorrect, avgSecWrong,
      sessionCount: sessionSet.size,
      doubtTotal, doubtCorrect, doubtAccPct,
      changedTotal, changedCorrect, changedAccPct,
      byPillar, bySource, subtopics, tkpDist, tkpTotal,
      hourBlocks, heatmapCounts, activeDays30Count: activeDays30.size,
      trendSessions,
      fullTOCount: fullTOs.length, passTOCount, passRateTO, bestTOScore,
      prediction, readinessScore
    };
  }

  // --------------------------------------------------------------------------
  // 6. SVG VISUALIZATION BUILDERS
  // --------------------------------------------------------------------------
  function buildTrendSvg(sessions) {
    if (!sessions || sessions.length === 0) {
      return `<div class="sa-empty-chart"><i class="fa-solid fa-chart-line"></i><p>Belum ada data sesi pada filter ini. Selesaikan Latihan atau Try Out untuk melihat kurva tren.</p></div>`;
    }
    const W = 560, H = 200, padL = 38, padR = 16, padT = 18, padB = 30;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;
    const n = sessions.length;
    const xAt = (i) => n === 1 ? padL + innerW / 2 : padL + (i / (n - 1)) * innerW;
    const yAt = (pct) => padT + innerH - (Math.max(0, Math.min(100, pct)) / 100) * innerH;

    let gridLines = '';
    [0, 25, 50, 70, 100].forEach(val => {
      const y = yAt(val);
      const isTarget = val === 70;
      gridLines += `
        <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="${isTarget ? '#0D9488' : '#E5DDD5'}" stroke-width="${isTarget ? 1.4 : 1}" stroke-dasharray="${isTarget ? '4 4' : '2 3'}"/>
        <text x="${padL - 6}" y="${y + 4}" text-anchor="end" font-size="10" fill="${isTarget ? '#0D9488' : '#8C7E7D'}" font-weight="${isTarget ? '800' : '600'}">${val}%</text>
      `;
    });

    const pts = sessions.map((s, i) => `${xAt(i).toFixed(1)},${yAt(s.accuracy).toFixed(1)}`);
    const areaPts = `${xAt(0).toFixed(1)},${(padT + innerH).toFixed(1)} ${pts.join(' ')} ${xAt(n - 1).toFixed(1)},${(padT + innerH).toFixed(1)}`;

    let dots = '';
    sessions.forEach((s, i) => {
      const cx = xAt(i).toFixed(1);
      const cy = yAt(s.accuracy).toFixed(1);
      const col = s.accuracy >= 70 ? '#10B981' : (s.accuracy >= 45 ? '#F59E0B' : '#EF4444');
      dots += `
        <g class="sa-trend-pt">
          <circle cx="${cx}" cy="${cy}" r="5" fill="${col}" stroke="#FFF" stroke-width="2">
            <title>Sesi #${s.idx} (${s.source} • ${s.label}): Akurasi ${s.accuracy}% (${s.correct}/${s.total} Benar)</title>
          </circle>
          <text x="${cx}" y="${Math.max(12, Number(cy) - 9)}" text-anchor="middle" font-size="9.5" font-weight="800" fill="#2D2424">${s.accuracy}%</text>
          <text x="${cx}" y="${H - 8}" text-anchor="middle" font-size="9" font-weight="600" fill="#7A6F6E">${s.label || ('S' + s.idx)}</text>
        </g>
      `;
    });

    return `
      <svg viewBox="0 0 ${W} ${H}" class="sa-svg-chart" role="img" aria-label="Grafik Tren Akurasi Historis">
        <defs>
          <linearGradient id="saTrendGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0D9488" stop-opacity="0.28"/>
            <stop offset="100%" stop-color="#0D9488" stop-opacity="0.02"/>
          </linearGradient>
        </defs>
        ${gridLines}
        ${n > 1 ? `<polygon points="${areaPts}" fill="url(#saTrendGrad)"/>` : ''}
        ${n > 1 ? `<polyline points="${pts.join(' ')}" fill="none" stroke="#0D9488" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
        ${dots}
      </svg>
    `;
  }

  function buildDonutSvg(correct, wrong, blank) {
    const total = correct + wrong + blank;
    if (total === 0) {
      return `<div class="sa-empty-chart"><i class="fa-solid fa-chart-pie"></i><p>Belum ada butir soal pada filter ini.</p></div>`;
    }
    const r = 56, cx = 74, cy = 74, circ = 2 * Math.PI * r;
    const pC = correct / total, pW = wrong / total, pB = blank / total;
    const lenC = pC * circ, lenW = pW * circ, lenB = pB * circ;
    const accPct = Math.round(pC * 100);

    return `
      <div class="sa-donut-layout">
        <svg viewBox="0 0 148 148" width="148" height="148" class="sa-donut-svg">
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#F1EAE3" stroke-width="18"/>
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#10B981" stroke-width="18"
            stroke-dasharray="${lenC.toFixed(2)} ${(circ - lenC).toFixed(2)}"
            stroke-dashoffset="${(circ * 0.25).toFixed(2)}" stroke-linecap="butt"/>
          <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#EF4444" stroke-width="18"
            stroke-dasharray="${lenW.toFixed(2)} ${(circ - lenW).toFixed(2)}"
            stroke-dashoffset="${(circ * 0.25 - lenC).toFixed(2)}" stroke-linecap="butt"/>
          ${lenB > 0.5 ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#94A3B8" stroke-width="18"
            stroke-dasharray="${lenB.toFixed(2)} ${(circ - lenB).toFixed(2)}"
            stroke-dashoffset="${(circ * 0.25 - lenC - lenW).toFixed(2)}" stroke-linecap="butt"/>` : ''}
          <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="22" font-weight="800" fill="#1E293B">${accPct}%</text>
          <text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="10" font-weight="700" fill="#64748B">${total} Soal</text>
        </svg>
        <div class="sa-donut-legend">
          <div class="sa-leg-row"><span class="sa-dot" style="background:#10B981;"></span><span>Benar</span><strong>${correct} (${Math.round(pC * 100)}%)</strong></div>
          <div class="sa-leg-row"><span class="sa-dot" style="background:#EF4444;"></span><span>Salah</span><strong>${wrong} (${Math.round(pW * 100)}%)</strong></div>
          <div class="sa-leg-row"><span class="sa-dot" style="background:#94A3B8;"></span><span>Kosong</span><strong>${blank} (${Math.round(pB * 100)}%)</strong></div>
        </div>
      </div>
    `;
  }

  function buildQuadrantSvg(byPillar, subtopics) {
    const points = [];
    Object.values(byPillar).forEach(p => {
      if (p.total > 0) {
        points.push({
          label: p.pillar,
          acc: Math.round((p.correct / p.total) * 100),
          sec: Math.max(5, Math.min(110, Math.round(p.timeSec / p.total))),
          total: p.total,
          isPillar: true
        });
      }
    });
    // Tambah max 6 sub-topik dengan volume terbanyak
    [...subtopics].sort((a, b) => b.total - a.total).slice(0, 6).forEach(st => {
      if (st.total >= 2) {
        points.push({
          label: st.subTopic.slice(0, 14),
          acc: st.accuracy,
          sec: Math.max(5, Math.min(110, st.avgSec || 30)),
          total: st.total,
          isPillar: false
        });
      }
    });

    if (points.length === 0) {
      return `<div class="sa-empty-chart"><i class="fa-solid fa-crosshairs"></i><p>Belum cukup data untuk memetakan Kuadran Kecepatan vs Akurasi.</p></div>`;
    }

    const W = 460, H = 220, padL = 40, padR = 16, padT = 18, padB = 30;
    const iW = W - padL - padR, iH = H - padT - padB;
    // X: 0..110s (threshold 54s), Y: 0..100% (threshold 70%)
    const xPos = (sec) => padL + (Math.min(110, Math.max(0, sec)) / 110) * iW;
    const yPos = (acc) => padT + iH - (Math.min(100, Math.max(0, acc)) / 100) * iH;
    const midX = xPos(54), midY = yPos(70);

    const dotsHtml = points.map(pt => {
      const cx = xPos(pt.sec).toFixed(1);
      const cy = yPos(pt.acc).toFixed(1);
      const col = (pt.acc >= 70 && pt.sec <= 54) ? '#10B981' : (pt.acc >= 70 ? '#3B82F6' : (pt.sec <= 54 ? '#F59E0B' : '#EF4444'));
      const rad = pt.isPillar ? 7 : 5;
      return `
        <g>
          <circle cx="${cx}" cy="${cy}" r="${rad}" fill="${col}" fill-opacity="0.88" stroke="#FFF" stroke-width="1.8">
            <title>${escapeHtml(pt.label)}: Akurasi ${pt.acc}% • Rata-rata ${pt.sec} dtk/soal (${pt.total} soal)</title>
          </circle>
          <text x="${cx}" y="${Math.max(12, Number(cy) - 9)}" text-anchor="middle" font-size="${pt.isPillar ? 10 : 8.5}" font-weight="${pt.isPillar ? '800' : '600'}" fill="#1E293B">${escapeHtml(pt.label)}</text>
        </g>
      `;
    }).join('');

    return `
      <svg viewBox="0 0 ${W} ${H}" class="sa-svg-chart" role="img" aria-label="Kuadran Kecepatan vs Akurasi">
        <!-- 4 Quadrant Backgrounds -->
        <rect x="${padL}" y="${padT}" width="${(midX - padL).toFixed(1)}" height="${(midY - padT).toFixed(1)}" fill="#ECFDF5"/>
        <rect x="${midX.toFixed(1)}" y="${padT}" width="${(W - padR - midX).toFixed(1)}" height="${(midY - padT).toFixed(1)}" fill="#EFF6FF"/>
        <rect x="${padL}" y="${midY.toFixed(1)}" width="${(midX - padL).toFixed(1)}" height="${(padT + iH - midY).toFixed(1)}" fill="#FFFBEB"/>
        <rect x="${midX.toFixed(1)}" y="${midY.toFixed(1)}" width="${(W - padR - midX).toFixed(1)}" height="${(padT + iH - midY).toFixed(1)}" fill="#FEF2F2"/>

        <!-- Quadrant Labels -->
        <text x="${padL + 6}" y="${padT + 13}" font-size="9" font-weight="800" fill="#047857">⚡ MASTERY (Cepat & Tepat)</text>
        <text x="${W - padR - 6}" y="${padT + 13}" text-anchor="end" font-size="9" font-weight="800" fill="#1D4ED8">🐢 LAMBAT-TEPAT (Perlu Pacing)</text>
        <text x="${padL + 6}" y="${padT + iH - 6}" font-size="9" font-weight="800" fill="#B45309">💨 CEROBOH (Cepat tapi Salah)</text>
        <text x="${W - padR - 6}" y="${padT + iH - 6}" text-anchor="end" font-size="9" font-weight="800" fill="#B91C1C">🚨 KRITIS (Lambat & Salah)</text>

        <!-- Axes -->
        <line x1="${midX.toFixed(1)}" y1="${padT}" x2="${midX.toFixed(1)}" y2="${padT + iH}" stroke="#64748B" stroke-width="1.2" stroke-dasharray="4 3"/>
        <line x1="${padL}" y1="${midY.toFixed(1)}" x2="${W - padR}" y2="${midY.toFixed(1)}" stroke="#64748B" stroke-width="1.2" stroke-dasharray="4 3"/>
        <text x="${midX.toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">Target 54 dtk/soal →</text>
        <text x="${padL - 6}" y="${midY + 3}" text-anchor="end" font-size="9.5" font-weight="700" fill="#475569">70%</text>
        <text x="${padL - 6}" y="${padT + 8}" text-anchor="end" font-size="9" fill="#94A3B8">100%</text>
        <text x="${padL - 6}" y="${padT + iH}" text-anchor="end" font-size="9" fill="#94A3B8">0%</text>
        ${dotsHtml}
      </svg>
    `;
  }

  function buildHeatmapHtml(heatmapCounts) {
    const today = new Date();
    const cells = [];
    for (let i = 83; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
      const key = toLocalDateStr(d);
      const cnt = heatmapCounts[key] || 0;
      const lvl = cnt === 0 ? 0 : (cnt <= 9 ? 1 : (cnt <= 29 ? 2 : (cnt <= 59 ? 3 : 4)));
      cells.push(`<div class="sa-heat-cell lvl-${lvl}" title="${key}: ${cnt} soal dikerjakan"></div>`);
    }
    return `
      <div class="sa-heatmap-grid">${cells.join('')}</div>
      <div class="sa-heat-legend">
        <span>84 Hari Terakhir</span>
        <div class="sa-heat-scale">
          <span>Sedikit</span>
          <span class="sa-heat-cell lvl-0"></span>
          <span class="sa-heat-cell lvl-1"></span>
          <span class="sa-heat-cell lvl-2"></span>
          <span class="sa-heat-cell lvl-3"></span>
          <span class="sa-heat-cell lvl-4"></span>
          <span>Intensif (60+)</span>
        </div>
      </div>
    `;
  }

  // --------------------------------------------------------------------------
  // 7. MAIN DASHBOARD RENDERER
  // --------------------------------------------------------------------------
  function renderSuperAnalyticsDashboard() {
    const root = document.getElementById('superAnalyticsRoot');
    if (!root || !SuperAnalyticsState.rawContext) return;

    const ctx = SuperAnalyticsState.rawContext;
    const allowVerified = canUserSeeVerified(ctx.username);
    const allAttempts = SuperAnalyticsState.unifiedAttempts;
    const filtered = filterAttempts(allAttempts);
    const m = computeAnalyticsMetrics(filtered, allAttempts, ctx);

    // Hitung jumlah per pilar & per sumber (untuk badge pada filter chips)
    const pillarCounts = { TWK: 0, TIU: 0, TKP: 0, DASAR: 0 };
    const sourceCounts = {};
    SOURCE_LIST.forEach(s => { sourceCounts[s.id] = 0; });
    allAttempts.forEach(a => {
      if (pillarCounts[a.pillar] !== undefined) pillarCounts[a.pillar]++;
      if (sourceCounts[a.source] !== undefined) sourceCounts[a.source]++;
    });

    // Save daily analytics snapshot ke Supabase (throttled per perubahan nilai)
    const snapHash = `${m.prediction.total}_${m.accuracyPct}_${m.total}`;
    if (snapHash !== SuperAnalyticsState.lastSnapshotHash && typeof global.saveAnalyticsSnapshotToSupabase === 'function' && ctx.username) {
      SuperAnalyticsState.lastSnapshotHash = snapHash;
      const todayKey = toLocalDateStr(new Date());
      global.saveAnalyticsSnapshotToSupabase(ctx.username, {
        snapshot_date: todayKey,
        predicted_twk: m.prediction.twk.projected,
        predicted_tiu: m.prediction.tiu.projected,
        predicted_tkp: m.prediction.tkp.projected,
        predicted_total: m.prediction.total,
        pass_probability_pct: m.prediction.combinedPassProbPct,
        overall_accuracy: m.accuracyPct,
        avg_seconds_per_q: m.avgSecPerQ,
        total_questions_day: m.heatmapCounts[todayKey] || 0,
        total_study_seconds_day: m.totalTimeSec,
        metrics_json: {
          readinessScore: m.readinessScore,
          totalFiltered: m.total,
          correct: m.correct,
          wrong: m.wrong,
          blank: m.blank
        }
      });
    }

    // Active filter description
    const pDesc = SuperAnalyticsState.pillars.size === 0 ? 'Semua Pilar' : Array.from(SuperAnalyticsState.pillars).join(' + ');
    const sDesc = SuperAnalyticsState.sources.size === 0 ? 'Semua Sumber' : Array.from(SuperAnalyticsState.sources).map(id => {
      const found = SOURCE_LIST.find(x => x.id === id);
      return found ? found.label : id;
    }).join(' + ');
    const tfLabelMap = {
      ALL: 'All Time',
      TODAY: 'Hari Ini',
      WEEK: 'Minggu Ini',
      MONTH: 'Bulan Ini',
      CUSTOM: (SuperAnalyticsState.customStartDate || SuperAnalyticsState.customEndDate)
        ? `${SuperAnalyticsState.customStartDate || '...'} s/d ${SuperAnalyticsState.customEndDate || '...'}`
        : 'Rentang Kustom'
    };
    const tDesc = tfLabelMap[SuperAnalyticsState.timeframe] || 'All Time';

    // Speed badge
    const speedBadge = m.avgSecPerQ === 0
      ? '<span class="sa-badge neutral">Belum ada data</span>'
      : (m.avgSecPerQ <= 45 ? '<span class="sa-badge good">Sangat Cepat ⚡</span>'
        : (m.avgSecPerQ <= 54 ? '<span class="sa-badge good">Ideal BKN ✅</span>'
          : '<span class="sa-badge warn">Perlu Dipercepat ⏱️</span>'));

    // Pillar comparison bars
    const activePillarsToShow = PILLAR_LIST.filter(p => SuperAnalyticsState.pillars.size === 0 || SuperAnalyticsState.pillars.has(p));
    const pillarColors = { TWK: '#2563EB', TIU: '#10B981', TKP: '#7C3AED', DASAR: '#F59E0B' };
    const pillarBarsHtml = activePillarsToShow.map(p => {
      const d = m.byPillar[p];
      const acc = d.total > 0 ? Math.round((d.correct / d.total) * 100) : 0;
      const avgS = d.total > 0 ? Math.round(d.timeSec / d.total) : 0;
      return `
        <div class="sa-pillar-row">
          <div class="sa-pillar-top">
            <span class="sa-pillar-name"><i style="background:${pillarColors[p]};"></i>${p}</span>
            <span class="sa-pillar-meta"><strong>${acc}%</strong> • ✅ ${d.correct} / ❌ ${d.wrong}${d.blank > 0 ? ` / ⚪ ${d.blank}` : ''} (${d.total} soal) • ⏱️ ${avgS}s/soal</span>
          </div>
          <div class="sa-bar-track">
            <div class="sa-bar-fill" style="width:${Math.max(d.total > 0 ? 4 : 0, acc)}%; background:${pillarColors[p]};"></div>
          </div>
        </div>
      `;
    }).join('');

    // Source breakdown bars
    const maxSrcVol = Math.max(1, ...Object.values(m.bySource).map(s => s.total));
    const sourceBarsHtml = SOURCE_LIST.map(s => {
      const d = m.bySource[s.id];
      const w = Math.round((d.total / maxSrcVol) * 100);
      const acc = d.total > 0 ? Math.round((d.correct / d.total) * 100) : 0;
      return `
        <div class="sa-src-row">
          <div class="sa-src-top">
            <span>${s.icon} ${s.label}</span>
            <span><strong>${d.total} soal</strong> (${d.sessions.size} sesi • ${acc}%)</span>
          </div>
          <div class="sa-bar-track sm">
            <div class="sa-bar-fill" style="width:${d.total > 0 ? Math.max(4, w) : 0}%; background:#0D9488;"></div>
          </div>
        </div>
      `;
    }).join('');

    // TKP Distribution Bars
    const tkpColors = { 5: '#10B981', 4: '#3B82F6', 3: '#F59E0B', 2: '#F97316', 1: '#EF4444' };
    const tkpLabels = { 5: 'Poin 5 (Sempurna)', 4: 'Poin 4 (Baik)', 3: 'Poin 3 (Cukup)', 2: 'Poin 2 (Kurang)', 1: 'Poin 1 (Rendah)' };
    const tkpBarsHtml = m.tkpTotal === 0
      ? `<div class="sa-empty-chart"><i class="fa-solid fa-star-half-stroke"></i><p>Belum ada data soal TKP pada filter ini.</p></div>`
      : [5, 4, 3, 2, 1].map(pt => {
          const cnt = m.tkpDist[pt] || 0;
          const pct = Math.round((cnt / m.tkpTotal) * 100);
          return `
            <div class="sa-tkp-row">
              <div class="sa-src-top">
                <span>${tkpLabels[pt]}</span>
                <span><strong>${cnt}</strong> (${pct}%)</span>
              </div>
              <div class="sa-bar-track sm">
                <div class="sa-bar-fill" style="width:${cnt > 0 ? Math.max(4, pct) : 0}%; background:${tkpColors[pt]};"></div>
              </div>
            </div>
          `;
        }).join('');

    // Peak study hours bars
    const maxHr = Math.max(1, ...m.hourBlocks.map(h => h.total));
    const bestHr = [...m.hourBlocks].sort((a, b) => b.total - a.total)[0];
    const hourBarsHtml = m.hourBlocks.map(h => {
      const pct = Math.round((h.total / maxHr) * 100);
      const acc = h.total > 0 ? Math.round((h.correct / h.total) * 100) : 0;
      return `
        <div class="sa-src-row">
          <div class="sa-src-top">
            <span>${h.label}</span>
            <span><strong>${h.total} soal</strong>${h.total > 0 ? ` • Akurasi ${acc}%` : ''}</span>
          </div>
          <div class="sa-bar-track sm">
            <div class="sa-bar-fill" style="width:${h.total > 0 ? Math.max(4, pct) : 0}%; background:#FF7A45;"></div>
          </div>
        </div>
      `;
    }).join('');

    // Sub-topic Mastery Matrix
    const sortedSubs = [...m.subtopics].sort((a, b) => {
      if (SuperAnalyticsState.subtopicSort === 'acc_desc') return b.accuracy - a.accuracy;
      if (SuperAnalyticsState.subtopicSort === 'vol_desc') return b.total - a.total;
      if (SuperAnalyticsState.subtopicSort === 'time_desc') return b.avgSec - a.avgSec;
      return a.accuracy - b.accuracy;
    });
    const subtopicHtml = sortedSubs.length === 0
      ? `<div class="sa-empty-chart"><p>Belum ada data sub-topik pada filter ini.</p></div>`
      : sortedSubs.slice(0, 18).map(st => {
          const stClass = st.accuracy >= 75 ? 'good' : (st.accuracy >= 50 ? 'warn' : 'bad');
          const stLabel = st.accuracy >= 75 ? 'Kuat' : (st.accuracy >= 50 ? 'Cukup' : 'Perlu Drill');
          return `
            <div class="sa-subtopic-item">
              <div class="sa-sub-left">
                <span class="sa-pil-tag pil-${st.pillar.toLowerCase()}">${st.pillar}</span>
                <div>
                  <div class="sa-sub-name">${escapeHtml(st.subTopic)}</div>
                  <div class="sa-sub-meta">✅ ${st.correct} Benar • ❌ ${st.wrong}${st.blank > 0 ? ` • ⚪ ${st.blank}` : ''} • ⏱️ ~${st.avgSec}s/soal</div>
                </div>
              </div>
              <div class="sa-sub-right">
                <div class="sa-sub-bar-wrap">
                  <div class="sa-bar-track sm"><div class="sa-bar-fill ${stClass}" style="width:${Math.max(4, st.accuracy)}%;"></div></div>
                </div>
                <strong class="sa-sub-pct">${st.accuracy}%</strong>
                <span class="sa-badge ${stClass}">${stLabel}</span>
              </div>
            </div>
          `;
        }).join('');

    // Prediction Card
    const pred = m.prediction;
    const renderPredPillar = (obj) => {
      const pctBar = Math.min(100, Math.round((obj.projected / obj.maxScore) * 100));
      const pgLeft = Math.round((obj.pg / obj.maxScore) * 100);
      const passPct = Math.round(obj.passProb * 100);
      const statusCls = obj.projected >= obj.pg ? 'good' : 'bad';
      return `
        <div class="sa-pred-pillar">
          <div class="sa-pred-p-top">
            <span class="sa-pred-p-name">${obj.pillar}</span>
            <span class="sa-badge ${statusCls}">Peluang PG: ${passPct}%</span>
          </div>
          <div class="sa-pred-p-score">
            <strong>${obj.projected}</strong> <span>/ ${obj.maxScore}</span>
            <small>(Rentang ${obj.low}–${obj.high} • PG ${obj.pg})</small>
          </div>
          <div class="sa-pred-bar-wrap">
            <div class="sa-bar-track">
              <div class="sa-bar-fill ${statusCls}" style="width:${pctBar}%;"></div>
            </div>
            <div class="sa-pg-line" style="left:${pgLeft}%;" title="Passing Grade BKN: ${obj.pg}"></div>
          </div>
        </div>
      `;
    };

    // Build Multi-Select Filter Chips
    const pillarChipsHtml = `
      <button type="button" class="sa-chip ${SuperAnalyticsState.pillars.size === 0 ? 'active' : ''}" onclick="SuperAnalytics.togglePillar('ALL')">Semua Pilar</button>
      ${PILLAR_LIST.map(p => `
        <button type="button" class="sa-chip ${SuperAnalyticsState.pillars.has(p) ? 'active' : ''}" data-pillar="${p}" onclick="SuperAnalytics.togglePillar('${p}')">
          ${p} <span class="sa-chip-cnt">${pillarCounts[p] || 0}</span>
        </button>
      `).join('')}
    `;

    const sourceChipsHtml = `
      <button type="button" class="sa-chip ${SuperAnalyticsState.sources.size === 0 ? 'active' : ''}" onclick="SuperAnalytics.toggleSource('ALL')">Semua Sumber</button>
      ${SOURCE_LIST.map(s => `
        <button type="button" class="sa-chip ${SuperAnalyticsState.sources.has(s.id) ? 'active' : ''}" data-source="${s.id}" onclick="SuperAnalytics.toggleSource('${s.id}')">
          ${s.icon} ${s.label} <span class="sa-chip-cnt">${sourceCounts[s.id] || 0}</span>
        </button>
      `).join('')}
    `;

    const toTierHtml = allowVerified ? `
      <div class="sa-filter-row">
        <span class="sa-filter-label"><i class="fa-solid fa-shield-halved"></i> Paket TO:</span>
        <div class="sa-chip-group">
          <button type="button" class="sa-chip sm ${SuperAnalyticsState.toTierFilter === 'ALL' ? 'active' : ''}" onclick="SuperAnalytics.setToTier('ALL')">Semua TO</button>
          <button type="button" class="sa-chip sm ${SuperAnalyticsState.toTierFilter === 'VERIFIED' ? 'active' : ''}" onclick="SuperAnalytics.setToTier('VERIFIED')">TO Verified</button>
          <button type="button" class="sa-chip sm ${SuperAnalyticsState.toTierFilter === 'UNVERIFIED' ? 'active' : ''}" onclick="SuperAnalytics.setToTier('UNVERIFIED')">TO Unverified</button>
        </div>
      </div>
    ` : '';

    const timeChipsHtml = [
      { id: 'ALL', lbl: 'All Time' },
      { id: 'TODAY', lbl: 'Hari Ini' },
      { id: 'WEEK', lbl: 'Minggu Ini' },
      { id: 'MONTH', lbl: 'Bulan Ini' },
      { id: 'CUSTOM', lbl: 'Pilih Tanggal' }
    ].map(tf => {
      return `<button type="button" class="sa-chip sm ${SuperAnalyticsState.timeframe === tf.id ? 'active' : ''}" onclick="SuperAnalytics.setTimeframe('${tf.id}')">${tf.lbl}</button>`;
    }).join('');

    const customRangeHtml = SuperAnalyticsState.timeframe === 'CUSTOM' ? `
      <div class="sa-custom-date-row">
        <label>Dari: <input type="date" id="saDateStart" class="sa-date-input" value="${escapeHtml(SuperAnalyticsState.customStartDate)}" onchange="SuperAnalytics.setCustomDateRange(this.value, document.getElementById('saDateEnd')?.value || '')"></label>
        <label>Sampai: <input type="date" id="saDateEnd" class="sa-date-input" value="${escapeHtml(SuperAnalyticsState.customEndDate)}" onchange="SuperAnalytics.setCustomDateRange(document.getElementById('saDateStart')?.value || '', this.value)"></label>
      </div>
    ` : '';

    // Bangun Ringkasan Akurasi & Kecepatan + Submateri Terkuat/Terlemah
    const overviewSubs = [...(m.subtopics || [])].filter(s => s.total >= 1);
    const strongestSub = overviewSubs.length > 0
      ? [...overviewSubs].sort((a, b) => (b.accuracyPct - a.accuracyPct) || (a.avgSec - b.avgSec))[0]
      : null;
    const weakestSub = overviewSubs.length > 0
      ? [...overviewSubs].sort((a, b) => (a.accuracyPct - b.accuracyPct) || (b.avgSec - a.avgSec))[0]
      : null;
    const speedRatioPct = m.avgSecPerQ > 0 ? Math.min(100, Math.round((BKN_PG.TARGET_SEC / Math.max(10, m.avgSecPerQ)) * 100)) : 0;
    const speedStatusText = m.avgSecPerQ === 0
      ? 'Belum ada data waktu'
      : (m.avgSecPerQ <= 45 ? 'Sangat Cepat ⚡' : (m.avgSecPerQ <= BKN_PG.TARGET_SEC ? 'Ideal Target SKD ✅' : 'Perlu Dipercepat ⏱️'));

    // Bangun daftar 8 sesi pengerjaan terbaru (Multi-Source) terfilter rentang waktu
    const { start: rStart, end: rEnd } = getDateBounds(SuperAnalyticsState.timeframe);
    const recentSessionsMap = new Map();
    filtered.forEach(a => {
      const k = `${a.source}_${a.session_id}`;
      if (!recentSessionsMap.has(k)) {
        recentSessionsMap.set(k, {
          source: a.source,
          session_id: a.session_id,
          package_id: a.package_id || '',
          date: a.created_at,
          total: 0,
          correct: 0,
          score: 0,
          timeSec: 0
        });
      }
      const s = recentSessionsMap.get(k);
      s.total++;
      if (a.is_correct) s.correct++;
      s.score += safeNum(a.score_earned, 0);
      s.timeSec += safeNum(a.time_spent_seconds, 0);
      if (new Date(a.created_at) > new Date(s.date)) s.date = a.created_at;
    });
    const recentSessions = Array.from(recentSessionsMap.values())
      .filter(s => {
        const dt = new Date(s.date);
        if (rStart && dt < rStart) return false;
        if (rEnd && dt > rEnd) return false;
        return true;
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 8);

    const recentRowsHtml = recentSessions.length === 0
      ? `<tr><td colspan="6" style="text-align:center; padding:1.25rem; color:#7A6F6E;">Belum ada riwayat pengerjaan pada filter &amp; rentang waktu ini.</td></tr>`
      : recentSessions.map(s => {
          const srcObj = SOURCE_LIST.find(x => x.id === s.source) || { icon: '📘', label: s.source };
          const dtObj = new Date(s.date);
          const dtStr = isNaN(dtObj.getTime()) ? '-' : dtObj.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
          const acc = s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0;
          const avgSpq = s.total > 0 ? Math.round(s.timeSec / s.total) : 0;
          const accCls = acc >= 75 ? 'good' : (acc >= 50 ? 'mid' : 'low');
          const titleStr = s.package_id ? `${srcObj.icon} ${srcObj.label} • ${escapeHtml(s.package_id)}` : `${srcObj.icon} ${srcObj.label}`;
          return `
            <tr>
              <td><span class="sa-rec-date">${dtStr}</span></td>
              <td><strong class="sa-rec-title">${titleStr}</strong></td>
              <td>${s.total} soal</td>
              <td><strong>${s.score}</strong></td>
              <td><span class="sa-rec-pill ${accCls}">${acc}%</span></td>
              <td><span class="sa-rec-speed">⏱️ ${avgSpq > 0 ? `${avgSpq}s/soal` : formatSec(s.timeSec)}</span></td>
            </tr>
          `;
        }).join('');

    const activeFilterCount =
      SuperAnalyticsState.pillars.size +
      SuperAnalyticsState.sources.size +
      (SuperAnalyticsState.timeframe !== 'ALL' ? 1 : 0) +
      (SuperAnalyticsState.toTierFilter !== 'ALL' ? 1 : 0);
    const isExp = Boolean(SuperAnalyticsState.filterExpanded);

    root.innerHTML = `
      <!-- A. MULTI-SELECT FILTER STUDIO (COLLAPSIBLE BY DEFAULT) -->
      <section class="sa-card sa-filter-studio ${isExp ? 'is-expanded' : 'is-collapsed'}" id="saFilterStudio">
        <div class="sa-filter-top">
          <div class="sa-filter-title">
            <i class="fa-solid fa-sliders" style="color:#0D9488;"></i>
            <div>
              <h3>Filter Analitik Multi-Dimensi</h3>
              <p id="saActiveFilterSummary">Aktif: <strong>${escapeHtml(pDesc)}</strong> • <strong>${escapeHtml(sDesc)}</strong> • <strong>${tDesc}</strong> (${m.total} butir dari ${m.sessionCount} sesi)</p>
            </div>
          </div>
          <div class="sa-filter-actions">
            ${activeFilterCount > 0 ? `
              <button type="button" class="sa-btn-reset" id="saBtnResetFilter" onclick="SuperAnalytics.resetFilters()">
                <i class="fa-solid fa-rotate-left"></i> Reset
              </button>
            ` : `<button type="button" class="sa-btn-reset" id="saBtnResetFilter" onclick="SuperAnalytics.resetFilters()" style="display:none;"><i class="fa-solid fa-rotate-left"></i> Reset</button>`}
            <button type="button" class="sa-btn-toggle-filter ${isExp ? 'active' : ''}" id="saBtnToggleFilter" onclick="SuperAnalytics.toggleFilterPanel()" aria-expanded="${isExp}">
              <i class="fa-solid fa-filter"></i>
              <span>${isExp ? 'Tutup Filter' : 'Filter'}</span>
              ${activeFilterCount > 0 ? `<span class="sa-filter-badge">${activeFilterCount}</span>` : ''}
              <i class="fa-solid fa-chevron-${isExp ? 'up' : 'down'}" style="font-size:0.72rem; margin-left:2px;"></i>
            </button>
          </div>
        </div>

        <div class="sa-filter-collapsible" id="saFilterCollapsible" style="display:${isExp ? 'flex' : 'none'};">
          <div class="sa-filter-row sa-filter-divided">
            <span class="sa-filter-label"><i class="fa-solid fa-layer-group"></i> Pilar (Multi-Pilih)</span>
            <div class="sa-chip-group" id="saPillarChips">${pillarChipsHtml}</div>
          </div>
          <div class="sa-filter-row sa-filter-divided">
            <span class="sa-filter-label"><i class="fa-solid fa-database"></i> Sumber Detail</span>
            <div class="sa-chip-group" id="saSourceChips">${sourceChipsHtml}</div>
          </div>
          ${toTierHtml ? `<div class="sa-filter-divided-wrap">${toTierHtml}</div>` : ''}
        </div>

        <!-- Quick Filter Bar (2 Baris Rapi: Periode & Sumber Cepat TO / Latihan Drill) -->
        <div class="sa-quick-filters-wrap">
          <div class="sa-quick-row">
            <span class="sqt-label"><i class="fa-regular fa-clock"></i> Periode</span>
            <div class="sa-chip-group">${timeChipsHtml}</div>
          </div>
          ${customRangeHtml}
          <div class="sa-quick-row">
            <span class="sqt-label"><i class="fa-solid fa-bolt"></i> Sumber</span>
            <div class="sa-chip-group">
              <button type="button" class="sa-chip sm ${SuperAnalyticsState.sources.size === 0 ? 'active' : ''}" onclick="SuperAnalytics.setQuickSource('ALL')">Semua</button>
              <button type="button" class="sa-chip sm ${SuperAnalyticsState.sources.size === 1 && SuperAnalyticsState.sources.has('TO') ? 'active' : ''}" onclick="SuperAnalytics.setQuickSource('TO')">⏱️ Try Out</button>
              <button type="button" class="sa-chip sm ${SuperAnalyticsState.sources.has('LATIHAN') && !SuperAnalyticsState.sources.has('TO') ? 'active' : ''}" onclick="SuperAnalytics.setQuickSource('DRILL')">🎯 Latihan Drill</button>
            </div>
          </div>
        </div>
      </section>

      <!-- 4 MENU UTAMA STATISTIK (ALL | TWK | TIU | TKP) -->
      <nav class="sa-main-tabs" role="tablist">
        <button type="button" class="sa-main-tab ${SuperAnalyticsState.activeTab === 'ALL' ? 'active' : ''}" onclick="SuperAnalytics.setActiveTab('ALL')">🌐 All (Semua)</button>
        <button type="button" class="sa-main-tab ${SuperAnalyticsState.activeTab === 'TWK' ? 'active' : ''}" onclick="SuperAnalytics.setActiveTab('TWK')">🛡️ TWK (5 Materi)</button>
        <button type="button" class="sa-main-tab ${SuperAnalyticsState.activeTab === 'TIU' ? 'active' : ''}" onclick="SuperAnalytics.setActiveTab('TIU')">🧠 TIU (10 Materi)</button>
        <button type="button" class="sa-main-tab ${SuperAnalyticsState.activeTab === 'TKP' ? 'active' : ''}" onclick="SuperAnalytics.setActiveTab('TKP')">❤️ TKP (6 Materi)</button>
      </nav>

      ${(() => {
        const tab = SuperAnalyticsState.activeTab || 'ALL';
        const OFFICIAL_SUBS = {
          TWK: [
            { id: 'twk_nasionalisme', name: 'Nasionalisme', match: ['nasionalisme'] },
            { id: 'twk_bela_negara', name: 'Bela Negara', match: ['bela negara', 'bela_negara'] },
            { id: 'twk_integritas', name: 'Integritas', match: ['integritas'] },
            { id: 'twk_empat_konsensus', name: 'Empat Konsensus Kebangsaan', match: ['konsensus', 'pilar negara', 'pilar_negara', 'pancasila', 'uud', 'sejarah'] },
            { id: 'twk_bahasa_indonesia', name: 'Bahasa Indonesia', match: ['bahasa indonesia', 'bahasa_indonesia'] }
          ],
          TIU: [
            { id: 'tiu_verbal_silogisme', name: 'Verbal (Silogisme)', match: ['silogisme', 'kuantor'] },
            { id: 'tiu_verbal_analitis', name: 'Verbal (Analitis)', match: ['analitis'] },
            { id: 'tiu_verbal_induktif', name: 'Verbal (Penalaran Induktif)', match: ['induktif'] },
            { id: 'tiu_numerik_berhitung', name: 'Numerik (Berhitung)', match: ['berhitung', 'pecahan', 'aljabar'] },
            { id: 'tiu_numerik_deret', name: 'Numerik (Deret Angka)', match: ['deret'] },
            { id: 'tiu_numerik_perbandingan', name: 'Numerik (Perbandingan Kuantitatif)', match: ['perbandingan', 'kecukupan'] },
            { id: 'tiu_numerik_cerita', name: 'Numerik (Soal Cerita)', match: ['cerita'] },
            { id: 'tiu_figural_analogi', name: 'Figural (Analogi)', match: ['figural_analogi', 'figural (analogi)'] },
            { id: 'tiu_figural_serial', name: 'Figural (Serial)', match: ['figural_serial', 'figural (serial)', 'figural'] },
            { id: 'tiu_figural_matriks', name: 'Figural (Penalaran Matriks)', match: ['matriks'] }
          ],
          TKP: [
            { id: 'tkp_pelayanan_publik', name: 'Pelayanan Publik', match: ['pelayanan'] },
            { id: 'tkp_jejaring_kerja', name: 'Jejaring Kerja', match: ['jejaring'] },
            { id: 'tkp_profesionalisme', name: 'Profesionalisme', match: ['profesionalisme'] },
            { id: 'tkp_sosial_budaya', name: 'Sosial Budaya', match: ['sosial', 'budaya'] },
            { id: 'tkp_tik', name: 'Teknologi Informasi & Komunikasi (TIK)', match: ['tik', 'teknologi'] },
            { id: 'tkp_anti_radikalisme', name: 'Anti Radikalisme', match: ['radikalisme'] }
          ]
        };

        if (tab === 'ALL') {
          const pCards = ['TWK', 'TIU', 'TKP'].map(p => {
            const d = m.byPillar[p] || { total: 0, correct: 0, wrong: 0, timeSec: 0 };
            const acc = d.total > 0 ? Math.round((d.correct / d.total) * 100) : 0;
            const avgS = d.total > 0 ? Math.round(d.timeSec / d.total) : 0;
            const cMap = { TWK: '#FF7A45', TIU: '#9B8BE8', TKP: '#2EC4B6' };
            const lMap = { TWK: 'Tes Wawasan Kebangsaan', TIU: 'Tes Intelegensi Umum', TKP: 'Tes Karakteristik Pribadi' };
            return `
              <button type="button" class="sa-pilar-jump-card" onclick="SuperAnalytics.setActiveTab('${p}')">
                <div class="spj-top">
                  <span class="spj-badge" style="background:${cMap[p]};">${p}</span>
                  <span class="spj-name">${lMap[p]}</span>
                  <span class="spj-arrow">Detail →</span>
                </div>
                <div class="spj-bar-track"><div class="spj-bar-fill" style="width:${d.total > 0 ? Math.max(4, acc) : 0}%; background:${cMap[p]};"></div></div>
                <div class="spj-meta">
                  <span>Win Rate: <strong>${acc}%</strong> (${d.correct}/${d.total} soal)</span>
                  <span>⏱️ <strong>${avgS > 0 ? avgS + 's/soal' : '--'}</strong></span>
                </div>
              </button>
            `;
          }).join('');

          return `
            <section class="sa-card sa-overview-deck">
              <div class="sa-overview-head">
                <div>
                  <h3>Ringkasan Keseluruhan</h3>
                  <p>Akurasi &amp; Kecepatan Kerja Soal (${escapeHtml(tDesc)})</p>
                </div>
                <span class="sa-overview-pill">${speedStatusText}</span>
              </div>
              <div class="sa-overview-grid-4">
                <div class="sa-ov-card ov-peach">
                  <div class="sa-ov-icon"><i class="fa-solid fa-layer-group"></i></div>
                  <div class="sa-ov-body">
                    <span class="sa-ov-lbl">Sesi Selesai</span>
                    <strong class="sa-ov-val">${m.sessionCount} <small>sesi</small></strong>
                    <span class="sa-ov-sub">Total waktu ${formatSec(m.totalTimeSec)}</span>
                  </div>
                </div>
                <div class="sa-ov-card ov-lavender">
                  <div class="sa-ov-icon"><i class="fa-solid fa-pen-to-square"></i></div>
                  <div class="sa-ov-body">
                    <span class="sa-ov-lbl">Soal Dikerjakan</span>
                    <strong class="sa-ov-val">${m.total} <small>butir</small></strong>
                    <span class="sa-ov-sub">✅ ${m.correct} Benar • ❌ ${m.wrong} Salah</span>
                  </div>
                </div>
                <div class="sa-ov-card ov-emerald">
                  <div class="sa-ov-icon"><i class="fa-solid fa-bullseye"></i></div>
                  <div class="sa-ov-body">
                    <span class="sa-ov-lbl">Win Rate / Akurasi</span>
                    <strong class="sa-ov-val">${m.accuracyPct}%</strong>
                    <span class="sa-ov-sub">Target aman SKD ≥ 75%</span>
                  </div>
                </div>
                <div class="sa-ov-card ov-amber">
                  <div class="sa-ov-icon"><i class="fa-solid fa-gauge-high"></i></div>
                  <div class="sa-ov-body">
                    <span class="sa-ov-lbl">Kecepatan Kerja</span>
                    <strong class="sa-ov-val">${m.avgSecPerQ > 0 ? m.avgSecPerQ + 's' : '--'} <small>/soal</small></strong>
                    <span class="sa-ov-sub">Target BKN ≤ 54s/soal</span>
                  </div>
                </div>
              </div>

              <div class="sa-pilar-jump-grid">${pCards}</div>

              <div class="sa-recent-box" style="margin-top:1.15rem;">
                <div class="sa-recent-head">
                  <h4><i class="fa-solid fa-clock-rotate-left"></i> Pengerjaan Terbaru</h4>
                  <button type="button" class="sa-btn-link" onclick="if(typeof openHistoryModal==='function') openHistoryModal()">Lihat semua riwayat →</button>
                </div>
                <div class="sa-recent-table-wrap">
                  <table class="sa-recent-table">
                    <thead><tr><th>Tanggal</th><th>Aktivitas / Paket</th><th>Soal</th><th>Skor</th><th>Akurasi</th><th>Kecepatan</th></tr></thead>
                    <tbody>${recentRowsHtml}</tbody>
                  </table>
                </div>
              </div>
            </section>
          `;
        }

        // TAB SPESIFIK: TWK / TIU / TKP
        const pItems = filtered.filter(a => a.pillar === tab);
        const pTotal = pItems.length;
        const pCorrect = pItems.filter(a => a.is_correct).length;
        const pAcc = pTotal > 0 ? Math.round((pCorrect / pTotal) * 100) : 0;
        const pTime = pItems.reduce((acc, a) => acc + safeNum(a.time_spent_seconds, 0), 0);
        const pAvgS = pTotal > 0 ? Math.round(pTime / pTotal) : 0;
        const subDefs = OFFICIAL_SUBS[tab] || [];

        const subStats = subDefs.map(sd => {
          const matched = pItems.filter(a => {
            const raw = String(a.sub_topic || '').toLowerCase();
            if (raw === sd.id) return true;
            return sd.match.some(kw => raw.includes(kw));
          });
          const tot = matched.length;
          const cor = matched.filter(a => a.is_correct).length;
          const wr = tot > 0 ? Math.round((cor / tot) * 100) : 0;
          const tm = matched.reduce((acc, a) => acc + safeNum(a.time_spent_seconds, 0), 0);
          const spq = tot > 0 ? Math.round(tm / tot) : 0;
          const avgPt = tot > 0 ? (matched.reduce((acc, a) => acc + safeNum(a.score_earned, 0), 0) / tot).toFixed(1) : '0.0';
          return { name: sd.name, total: tot, correct: cor, winRate: wr, avgSec: spq, avgPt };
        });

        const barColor = tab === 'TWK' ? '#FF7A45' : (tab === 'TIU' ? '#9B8BE8' : '#2EC4B6');
        const subRowsHtml = subStats.map(st => `
          <div class="sa-sub-win-row">
            <div class="ssw-top">
              <strong class="ssw-name">${escapeHtml(st.name)}</strong>
              <span class="ssw-stats">
                ${tab === 'TKP'
                  ? `Rata-rata <strong>${st.avgPt}/5</strong> • Poin 5: <strong>${st.winRate}%</strong>`
                  : `Win Rate: <strong>${st.winRate}%</strong> (${st.correct}/${st.total})`}
                &nbsp;•&nbsp; ⏱️ ${st.avgSec > 0 ? st.avgSec + 's/soal' : '--'}
              </span>
            </div>
            <div class="spj-bar-track"><div class="spj-bar-fill" style="width:${st.total > 0 ? Math.max(4, st.winRate) : 0}%; background:${barColor};"></div></div>
          </div>
        `).join('');

        let tkpDistBlock = '';
        if (tab === 'TKP') {
          const dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
          let sumPt = 0;
          pItems.forEach(a => {
            const pt = Math.max(1, Math.min(5, Math.round(safeNum(a.score_earned, a.is_correct ? 5 : 3))));
            dist[pt]++;
            sumPt += pt;
          });
          const avgTkpPt = pTotal > 0 ? (sumPt / pTotal).toFixed(2) : '0.00';
          const cTkp = { 5: '#2EC4B6', 4: '#9B8BE8', 3: '#FFB347', 2: '#FF9466', 1: '#EF4444' };
          tkpDistBlock = `
            <div class="sa-tkp-dist-card">
              <div class="sa-tkp-dist-head">
                <h4><i class="fa-solid fa-star" style="color:#FFB347;"></i> Distribusi Poin TKP (Skala 1–5)</h4>
                <span class="sa-overview-pill">Rata-rata: ${avgTkpPt} / 5.00</span>
              </div>
              <div class="sa-tkp-dist-bars">
                ${[5, 4, 3, 2, 1].map(pt => {
                  const cnt = dist[pt];
                  const pct = pTotal > 0 ? Math.round((cnt / pTotal) * 100) : 0;
                  return `
                    <div class="sa-sub-win-row">
                      <div class="ssw-top">
                        <strong class="ssw-name">Poin ${pt} ${pt === 5 ? '(Sempurna)' : ''}</strong>
                        <span class="ssw-stats"><strong>${cnt} soal</strong> (${pct}%)</span>
                      </div>
                      <div class="spj-bar-track"><div class="spj-bar-fill" style="width:${cnt > 0 ? Math.max(4, pct) : 0}%; background:${cTkp[pt]};"></div></div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }

        return `
          <section class="sa-card sa-overview-deck">
            <div class="sa-overview-head">
              <div>
                <h3>Statistik Fokus ${tab}</h3>
                <p>Rincian ${subDefs.length} submateri resmi ${tab} (${escapeHtml(tDesc)})</p>
              </div>
              <span class="sa-overview-pill">${pTotal} Soal Tercatat</span>
            </div>
            <div class="sa-overview-grid-4">
              <div class="sa-ov-card ov-peach">
                <div class="sa-ov-icon"><i class="fa-solid fa-list-check"></i></div>
                <div class="sa-ov-body">
                  <span class="sa-ov-lbl">Total Soal ${tab}</span>
                  <strong class="sa-ov-val">${pTotal} <small>butir</small></strong>
                </div>
              </div>
              <div class="sa-ov-card ov-emerald">
                <div class="sa-ov-icon"><i class="fa-solid fa-bullseye"></i></div>
                <div class="sa-ov-body">
                  <span class="sa-ov-lbl">${tab === 'TKP' ? 'Persentase Poin 5' : 'Win Rate Benar'}</span>
                  <strong class="sa-ov-val">${pAcc}%</strong>
                </div>
              </div>
              <div class="sa-ov-card ov-amber">
                <div class="sa-ov-icon"><i class="fa-solid fa-gauge-high"></i></div>
                <div class="sa-ov-body">
                  <span class="sa-ov-lbl">Kecepatan ${tab}</span>
                  <strong class="sa-ov-val">${pAvgS > 0 ? pAvgS + 's' : '--'} <small>/soal</small></strong>
                </div>
              </div>
              <div class="sa-ov-card ov-lavender">
                <div class="sa-ov-icon"><i class="fa-regular fa-clock"></i></div>
                <div class="sa-ov-body">
                  <span class="sa-ov-lbl">Total Waktu ${tab}</span>
                  <strong class="sa-ov-val">${formatSec(pTime)}</strong>
                </div>
              </div>
            </div>

            ${tkpDistBlock}

            <div class="sa-sub-win-card">
              <h4><i class="fa-solid fa-chart-simple" style="color:${barColor};"></i> ${tab === 'TKP' ? 'Performa per 6 Submateri TKP' : 'Win Rate per ' + subDefs.length + ' Submateri Resmi ' + tab}</h4>
              <div class="sa-sub-win-list">${subRowsHtml}</div>
            </div>
          </section>
        `;
      })()}
    `;

    // Sinkronkan juga Quick Stats & Radar/Mastery lama agar 100% selaras dengan angka terfilter!
    try {
      const elQ = document.getElementById('statQuestionsVal');
      const elAcc = document.getElementById('statAccuracyVal');
      if (elQ) elQ.innerText = `${m.total} Butir`;
      if (elAcc) elAcc.innerText = `${m.accuracyPct}%`;
    } catch (e) {}
  }

  // --------------------------------------------------------------------------
  // 8. PUBLIC CONTROLLER API
  // --------------------------------------------------------------------------
  const SuperAnalytics = {
    async init(ctx) {
      SuperAnalyticsState.rawContext = ctx || {};
      let rawAttempts = [];
      if (ctx && ctx.username && typeof global.fetchQuestionAttemptsFromSupabase === 'function') {
        try {
          rawAttempts = await global.fetchQuestionAttemptsFromSupabase(ctx.username, 2000);
        } catch (e) {
          console.warn('[SuperAnalytics fetchQuestionAttempts]:', e);
        }
      }
      SuperAnalyticsState.rawContext.rawAttempts = rawAttempts;
      SuperAnalyticsState.unifiedAttempts = buildUnifiedAttempts(SuperAnalyticsState.rawContext);
      renderSuperAnalyticsDashboard();
    },

    refresh(ctx) {
      if (ctx) {
        SuperAnalyticsState.rawContext = Object.assign({}, SuperAnalyticsState.rawContext || {}, ctx);
        SuperAnalyticsState.unifiedAttempts = buildUnifiedAttempts(SuperAnalyticsState.rawContext);
      }
      renderSuperAnalyticsDashboard();
    },

    togglePillar(pillar) {
      if (pillar === 'ALL') {
        SuperAnalyticsState.pillars.clear();
      } else {
        if (SuperAnalyticsState.pillars.has(pillar)) SuperAnalyticsState.pillars.delete(pillar);
        else SuperAnalyticsState.pillars.add(pillar);
        if (SuperAnalyticsState.pillars.size === PILLAR_LIST.length) SuperAnalyticsState.pillars.clear();
      }
      renderSuperAnalyticsDashboard();
    },

    toggleSource(src) {
      if (src === 'ALL') {
        SuperAnalyticsState.sources.clear();
      } else {
        if (SuperAnalyticsState.sources.has(src)) SuperAnalyticsState.sources.delete(src);
        else SuperAnalyticsState.sources.add(src);
        if (SuperAnalyticsState.sources.size === SOURCE_LIST.length) SuperAnalyticsState.sources.clear();
      }
      renderSuperAnalyticsDashboard();
    },

    setQuickSource(mode) {
      SuperAnalyticsState.sources.clear();
      if (mode === 'TO') {
        SuperAnalyticsState.sources.add('TO');
      } else if (mode === 'DRILL') {
        SuperAnalyticsState.sources.add('LATIHAN');
        SuperAnalyticsState.sources.add('TIME_ATTACK');
        SuperAnalyticsState.sources.add('SURVIVAL');
      }
      renderSuperAnalyticsDashboard();
    },

    setToTier(tier) {
      SuperAnalyticsState.toTierFilter = tier || 'ALL';
      renderSuperAnalyticsDashboard();
    },

    setActiveTab(tab) {
      SuperAnalyticsState.activeTab = tab || 'ALL';
      renderSuperAnalyticsDashboard();
    },

    setTimeframe(tf) {
      SuperAnalyticsState.timeframe = tf || 'ALL';
      renderSuperAnalyticsDashboard();
    },

    setCustomDateRange(startStr, endStr) {
      SuperAnalyticsState.timeframe = 'CUSTOM';
      SuperAnalyticsState.customStartDate = startStr || '';
      SuperAnalyticsState.customEndDate = endStr || '';
      renderSuperAnalyticsDashboard();
    },

    setSubtopicSort(sortKey) {
      SuperAnalyticsState.subtopicSort = sortKey || 'acc_asc';
      renderSuperAnalyticsDashboard();
    },

    toggleFilterPanel() {
      SuperAnalyticsState.filterExpanded = !SuperAnalyticsState.filterExpanded;
      renderSuperAnalyticsDashboard();
    },

    resetFilters() {
      SuperAnalyticsState.pillars.clear();
      SuperAnalyticsState.sources.clear();
      SuperAnalyticsState.toTierFilter = 'ALL';
      SuperAnalyticsState.timeframe = 'ALL';
      SuperAnalyticsState.customStartDate = '';
      SuperAnalyticsState.customEndDate = '';
      renderSuperAnalyticsDashboard();
    },

    getState() {
      return {
        pillars: Array.from(SuperAnalyticsState.pillars),
        sources: Array.from(SuperAnalyticsState.sources),
        toTierFilter: SuperAnalyticsState.toTierFilter,
        timeframe: SuperAnalyticsState.timeframe,
        totalUnified: SuperAnalyticsState.unifiedAttempts.length
      };
    }
  };

  global.SuperAnalytics = SuperAnalytics;
})(window);
