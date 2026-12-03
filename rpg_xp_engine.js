/**
 * ============================================================================
 * VIRAL CPNS SQUAD - UNIFIED RPG XP ENGINE & FULL-SCREEN CELEBRATION OVERLAY
 * Single Source of Truth:
 *  - Level 1 s.d. Level 20 MAX = 6.000 Total EXP (6 Tier, 20 Gelar Reward)
 *  - Daily EXP Cap = 400 EXP / hari (waktu lokal YYYY-MM-DD, sinkron Supabase)
 *  - Full-Screen Game-Style Overlay untuk LEVEL UP! (X >> Y), TIER UP!,
 *    MAX LEVEL 20!, dan REWARD EXP!
 * ============================================================================
 */

(function (global) {
  'use strict';

  const DAILY_EXP_CAP = 400;
  const MAX_LEVEL = 20;
  const MAX_LEVEL_EXP = 6000;

  const RPG_LEVEL_TABLE = [
    { level: 1,  tier: 1, tierName: 'Tier 1: Pejuang Baru 🌱',      title: '🌱 Pejuang Baru',                 expNeeded: 120, totalExp: 0 },
    { level: 2,  tier: 1, tierName: 'Tier 1: Pejuang Baru 🌱',      title: '⚔️ Kadet Terlatih',               expNeeded: 140, totalExp: 120 },
    { level: 3,  tier: 2, tierName: 'Tier 2: Calon Terlatih 🛡️',    title: '🛡️ Penjaga Ambang Batas',         expNeeded: 160, totalExp: 260 },
    { level: 4,  tier: 2, tierName: 'Tier 2: Calon Terlatih 🛡️',    title: '📖 Penjelajah Modul',             expNeeded: 180, totalExp: 420 },
    { level: 5,  tier: 2, tierName: 'Tier 2: Calon Terlatih 🛡️',    title: '🔍 Analis Soal Muda',             expNeeded: 200, totalExp: 600 },
    { level: 6,  tier: 3, tierName: 'Tier 3: Taktisi Teruji ⚡',    title: '⚡ Taktisi TIU Cepat',            expNeeded: 220, totalExp: 800 },
    { level: 7,  tier: 3, tierName: 'Tier 3: Taktisi Teruji ⚡',    title: '🏛️ Pengawal Konstitusi',          expNeeded: 240, totalExp: 1020 },
    { level: 8,  tier: 3, tierName: 'Tier 3: Taktisi Teruji ⚡',    title: '🎯 Penembak Jitu Passing Grade',  expNeeded: 260, totalExp: 1260 },
    { level: 9,  tier: 3, tierName: 'Tier 3: Taktisi Teruji ⚡',    title: '💼 Calon Birokrat Unggul',        expNeeded: 280, totalExp: 1520 },
    { level: 10, tier: 4, tierName: 'Tier 4: Spesialis Ujian 🎖️',   title: '🎖️ Penguasa Tryout Akbar',        expNeeded: 310, totalExp: 1800 },
    { level: 11, tier: 4, tierName: 'Tier 4: Spesialis Ujian 🎖️',   title: '🔥 Veteran Drill Tanpa Henti',    expNeeded: 340, totalExp: 2110 },
    { level: 12, tier: 4, tierName: 'Tier 4: Spesialis Ujian 🎖️',   title: '🧠 Mental Baja CASN',             expNeeded: 370, totalExp: 2450 },
    { level: 13, tier: 4, tierName: 'Tier 4: Spesialis Ujian 🎖️',   title: '📊 Ahli Strategi TKP',            expNeeded: 400, totalExp: 2820 },
    { level: 14, tier: 5, tierName: 'Tier 5: Elit Ambang Batas 🌟', title: '🌟 Elit Ruang Ujian',             expNeeded: 430, totalExp: 3220 },
    { level: 15, tier: 5, tierName: 'Tier 5: Elit Ambang Batas 🌟', title: '💎 Kandidat Terpilih',            expNeeded: 470, totalExp: 3650 },
    { level: 16, tier: 5, tierName: 'Tier 5: Elit Ambang Batas 🌟', title: '🦅 Pandu Pertahanan Negara',      expNeeded: 510, totalExp: 4120 },
    { level: 17, tier: 6, tierName: 'Tier 6: Master Legenda 👑',    title: '🏆 Jawara Simulasi CAT',          expNeeded: 550, totalExp: 4630 },
    { level: 18, tier: 6, tierName: 'Tier 6: Master Legenda 👑',    title: '💫 Pengukir Rekor Tertinggi',     expNeeded: 590, totalExp: 5180 },
    { level: 19, tier: 6, tierName: 'Tier 6: Master Legenda 👑',    title: '📜 Penggenggam SK Pengangkatan',  expNeeded: 230, totalExp: 5770 },
    { level: 20, tier: 6, tierName: 'Tier 6: Master Legenda 👑',    title: '👑 Legenda Abdi Negara (MAX)',    expNeeded: 0,   totalExp: 6000 }
  ];

  function getLocalDateStr(dObj) {
    const d = dObj || new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function calculateLevel(totalExp) {
    const exp = Math.max(0, Math.round(Number(totalExp) || 0));
    let cur = RPG_LEVEL_TABLE[0];
    for (let i = RPG_LEVEL_TABLE.length - 1; i >= 0; i--) {
      if (exp >= RPG_LEVEL_TABLE[i].totalExp) {
        cur = RPG_LEVEL_TABLE[i];
        break;
      }
    }
    const isMax = cur.level >= MAX_LEVEL;
    const inLevelExp = isMax ? 0 : Math.max(0, exp - cur.totalExp);
    const nextLevelExp = isMax ? 0 : cur.expNeeded;
    const progressPct = isMax ? 100 : Math.min(100, Math.round((inLevelExp / Math.max(1, nextLevelExp)) * 100));

    return {
      level: cur.level,
      tier: cur.tier,
      tierName: cur.tierName,
      title: cur.title,
      inLevelExp,
      nextLevelExp,
      totalExp: exp,
      expToNext: isMax ? 0 : Math.max(0, nextLevelExp - inLevelExp),
      progressPct,
      isMax
    };
  }

  function getProfileKey(username) {
    return `cpns_profile_${String(username || '').trim().toLowerCase()}`;
  }

  function getDailyCapKey(username) {
    return `cpns_daily_exp_${String(username || '').trim().toLowerCase()}_${getLocalDateStr()}`;
  }

  function readLocalProfile(username) {
    const u = String(username || '').trim().toLowerCase();
    let p = {};
    try { p = JSON.parse(localStorage.getItem(getProfileKey(u)) || '{}'); } catch (e) {}
    return p && typeof p === 'object' ? p : {};
  }

  function getDailyCapState(username) {
    const u = String(username || '').trim().toLowerCase();
    const today = getLocalDateStr();
    const p = readLocalProfile(u);
    let earnedToday = 0;

    try {
      const storedToday = Number(localStorage.getItem(getDailyCapKey(u)) || 0);
      if (Number.isFinite(storedToday) && storedToday > earnedToday) earnedToday = storedToday;
    } catch (e) {}

    if (p.dailyExpDate === today && Number(p.dailyExpEarned) > earnedToday) {
      earnedToday = Number(p.dailyExpEarned);
    }

    earnedToday = Math.max(0, Math.min(DAILY_EXP_CAP, Math.round(earnedToday)));
    return {
      date: today,
      cap: DAILY_EXP_CAP,
      earnedToday,
      remaining: Math.max(0, DAILY_EXP_CAP - earnedToday),
      isCapped: earnedToday >= DAILY_EXP_CAP
    };
  }

  function injectOverlayStyles() {
    if (document.getElementById('rpgXpOverlayStyle')) return;
    const style = document.createElement('style');
    style.id = 'rpgXpOverlayStyle';
    style.textContent = `
      .rpg-celeb-overlay {
        position: fixed;
        inset: 0;
        z-index: 99999;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 1.5rem;
        background: radial-gradient(circle at 50% 35%, rgba(15, 23, 42, 0.92), rgba(2, 6, 23, 0.97));
        backdrop-filter: blur(10px);
        animation: rpgFadeIn 0.25s ease-out;
        font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
      }
      .rpg-celeb-overlay.theme-levelup {
        background: radial-gradient(circle at 50% 30%, rgba(13, 148, 136, 0.92), rgba(15, 23, 42, 0.97) 72%);
      }
      .rpg-celeb-overlay.theme-tierup {
        background: radial-gradient(circle at 50% 30%, rgba(124, 58, 237, 0.94), rgba(15, 23, 42, 0.98) 72%);
      }
      .rpg-celeb-overlay.theme-maxlevel {
        background: radial-gradient(circle at 50% 30%, rgba(217, 119, 6, 0.94), rgba(15, 23, 42, 0.98) 72%);
      }
      .rpg-celeb-overlay.theme-reward {
        background: radial-gradient(circle at 50% 35%, rgba(15, 118, 110, 0.88), rgba(15, 23, 42, 0.96) 72%);
      }
      .rpg-celeb-card {
        position: relative;
        width: 100%;
        max-width: 490px;
        text-align: center;
        color: #FFFFFF;
        padding: 2.2rem 1.8rem 1.85rem;
        border-radius: 28px;
        background: rgba(255, 255, 255, 0.08);
        border: 1.5px solid rgba(255, 255, 255, 0.22);
        box-shadow: 0 28px 70px rgba(0, 0, 0, 0.55), 0 0 60px rgba(251, 191, 36, 0.18);
        animation: rpgPopIn 0.4s cubic-bezier(0.22, 1.25, 0.36, 1);
        overflow: hidden;
      }
      .rpg-celeb-burst {
        font-size: 3.4rem;
        line-height: 1;
        margin-bottom: 0.65rem;
        filter: drop-shadow(0 0 18px rgba(253, 224, 71, 0.75));
        animation: rpgFloat 2.2s ease-in-out infinite;
      }
      .rpg-celeb-kicker {
        display: inline-block;
        padding: 0.28rem 0.9rem;
        border-radius: 999px;
        background: rgba(253, 224, 71, 0.18);
        border: 1px solid rgba(253, 224, 71, 0.45);
        color: #FDE047;
        font-size: 0.75rem;
        font-weight: 900;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        margin-bottom: 0.6rem;
      }
      .rpg-celeb-title {
        margin: 0;
        font-size: 2.1rem;
        font-weight: 900;
        letter-spacing: -0.02em;
        text-shadow: 0 4px 18px rgba(0, 0, 0, 0.35);
      }
      .rpg-lvl-transition {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.9rem;
        margin: 1.05rem 0 0.85rem;
        padding: 0.65rem 1.45rem;
        border-radius: 18px;
        background: rgba(0, 0, 0, 0.28);
        border: 1px solid rgba(255, 255, 255, 0.18);
        font-family: 'JetBrains Mono', monospace;
      }
      .rpg-lvl-old {
        font-size: 2.15rem;
        font-weight: 800;
        color: rgba(255, 255, 255, 0.58);
      }
      .rpg-lvl-arrow {
        font-size: 1.55rem;
        font-weight: 900;
        color: #FDE047;
        animation: rpgPulseArrow 1s ease-in-out infinite;
      }
      .rpg-lvl-new {
        font-size: 2.75rem;
        font-weight: 900;
        color: #FDE047;
        text-shadow: 0 0 20px rgba(253, 224, 71, 0.7);
      }
      .rpg-exp-pill {
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        padding: 0.4rem 1.05rem;
        border-radius: 999px;
        background: rgba(16, 185, 129, 0.22);
        border: 1px solid rgba(52, 211, 153, 0.5);
        color: #6EE7B7;
        font-size: 0.92rem;
        font-weight: 800;
        margin: 0.35rem 0 0.8rem;
      }
      .rpg-exp-pill.capped {
        background: rgba(245, 158, 11, 0.22);
        border-color: rgba(251, 191, 36, 0.5);
        color: #FDE68A;
      }
      .rpg-reward-box {
        margin: 0.65rem 0 0.95rem;
        padding: 0.85rem 1rem;
        border-radius: 16px;
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(253, 224, 71, 0.35);
      }
      .rpg-reward-lbl {
        font-size: 0.7rem;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.08em;
        color: #FDE047;
        margin-bottom: 0.25rem;
      }
      .rpg-reward-val {
        font-size: 1.05rem;
        font-weight: 800;
        color: #FFFFFF;
      }
      .rpg-progress-wrap {
        margin: 0.8rem 0 1.25rem;
        text-align: left;
      }
      .rpg-progress-meta {
        display: flex;
        justify-content: space-between;
        font-size: 0.76rem;
        font-weight: 700;
        color: rgba(255, 255, 255, 0.82);
        margin-bottom: 0.35rem;
      }
      .rpg-progress-track {
        width: 100%;
        height: 11px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.18);
        overflow: hidden;
      }
      .rpg-progress-fill {
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(90deg, #FDE047, #34D399);
        transition: width 0.6s ease;
      }
      .rpg-cap-note {
        font-size: 0.75rem;
        color: rgba(255, 255, 255, 0.74);
        margin-bottom: 1.2rem;
      }
      .rpg-celeb-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        width: 100%;
        padding: 0.9rem 1.4rem;
        border-radius: 16px;
        border: none;
        background: #FFFFFF;
        color: #0F172A;
        font-size: 0.96rem;
        font-weight: 900;
        cursor: pointer;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.25);
        transition: transform 0.16s ease, box-shadow 0.16s ease;
      }
      .rpg-celeb-btn:hover { transform: translateY(-2px); box-shadow: 0 14px 30px rgba(0, 0, 0, 0.35); }
      @keyframes rpgFadeIn { from { opacity: 0; } to { opacity: 1; } }
      @keyframes rpgPopIn { from { opacity: 0; transform: scale(0.84) translateY(20px); } to { opacity: 1; transform: scale(1) translateY(0); } }
      @keyframes rpgFloat { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6px); } }
      @keyframes rpgPulseArrow { 0%, 100% { opacity: 0.6; transform: translateX(0); } 50% { opacity: 1; transform: translateX(4px); } }
    `;
    document.head.appendChild(style);
  }

  function showCelebrationOverlay(result, onClose) {
    if (!result || typeof document === 'undefined') return;
    injectOverlayStyles();

    const existing = document.getElementById('rpgCelebrationOverlay');
    if (existing) existing.remove();

    const leveledUp = result.levelAfter > result.levelBefore;
    const reachedMaxNow = result.isMax && result.levelBefore < MAX_LEVEL;
    const tieredUp = result.tierAfter > result.tierBefore;
    const isCappedZero = result.awardedExp === 0 && result.requestedExp > 0;

    let theme = 'theme-reward';
    let icon = '⚡';
    let kicker = 'REWARD AKTIVITAS';
    let title = 'Reward Diterima!';

    if (reachedMaxNow) {
      theme = 'theme-maxlevel';
      icon = '👑';
      kicker = 'PENCAPAIAN TERTINGGI • 6.000 EXP';
      title = 'MAX LEVEL 20!';
    } else if (tieredUp) {
      theme = 'theme-tierup';
      icon = '🌟';
      kicker = 'PROMOSI PANGKAT BARU';
      title = 'TIER UP & LEVEL UP!';
    } else if (leveledUp) {
      theme = 'theme-levelup';
      icon = '🏆';
      kicker = 'KENAIKAN LEVEL RPG';
      title = 'LEVEL UP!';
    } else if (isCappedZero) {
      theme = 'theme-reward';
      icon = '🛡️';
      kicker = 'KUOTA EXP HARIAN PENUH';
      title = 'Mode Belajar Murni';
    }

    const transitionHtml = leveledUp ? `
      <div class="rpg-lvl-transition" id="rpgLevelTransitionBadge">
        <span class="rpg-lvl-old">Lv. ${result.levelBefore}</span>
        <span class="rpg-lvl-arrow">&gt;&gt;</span>
        <span class="rpg-lvl-new">Lv. ${result.levelAfter}</span>
      </div>
    ` : `
      <div class="rpg-lvl-transition" id="rpgLevelTransitionBadge">
        <span class="rpg-lvl-new" style="font-size:2rem;">Lv. ${result.levelAfter}${result.isMax ? ' MAX' : ''}</span>
      </div>
    `;

    const expPillHtml = isCappedZero
      ? `<div class="rpg-exp-pill capped">🔥 Batas ${DAILY_EXP_CAP} / ${DAILY_EXP_CAP} EXP Hari Ini Tercapai (+0 EXP)</div>`
      : `<div class="rpg-exp-pill">⚡ +${result.awardedExp} EXP ${result.wasTrimmedByCap ? `(Dipotong ke batas ${DAILY_EXP_CAP} EXP/hari)` : 'Tersimpan Permanen'}</div>`;

    const rewardHtml = (result.unlockedTitles && result.unlockedTitles.length > 0) ? `
      <div class="rpg-reward-box">
        <div class="rpg-reward-lbl">${tieredUp ? 'Pangkat & Gelar Baru Terbuka' : 'Gelar Baru Terbuka'}</div>
        <div class="rpg-reward-val">${result.unlockedTitles.join(' • ')}</div>
        ${tieredUp ? `<div style="font-size:0.82rem;color:#CCFBF1;margin-top:4px;">${result.tierNameAfter}</div>` : ''}
      </div>
    ` : '';

    const progressMetaRight = result.isMax
      ? 'LEVEL MAKSIMAL (100%)'
      : `${result.inLevelExp} / ${result.nextLevelExp} EXP (${result.progressPct}%)`;

    const overlay = document.createElement('div');
    overlay.id = 'rpgCelebrationOverlay';
    overlay.className = `rpg-celeb-overlay ${theme}`;
    overlay.setAttribute('data-level-before', String(result.levelBefore));
    overlay.setAttribute('data-level-after', String(result.levelAfter));
    overlay.setAttribute('data-awarded-exp', String(result.awardedExp));
    overlay.setAttribute('data-daily-total', String(result.dailyExpAfter));
    overlay.innerHTML = `
      <div class="rpg-celeb-card">
        <div class="rpg-celeb-burst">${icon}</div>
        <div class="rpg-celeb-kicker">${kicker}</div>
        <h2 class="rpg-celeb-title">${title}</h2>
        ${transitionHtml}
        <div>${expPillHtml}</div>
        ${rewardHtml}
        <div class="rpg-progress-wrap">
          <div class="rpg-progress-meta">
            <span>Total EXP: ${result.totalExpAfter.toLocaleString('id-ID')} / ${MAX_LEVEL_EXP.toLocaleString('id-ID')}</span>
            <span>${progressMetaRight}</span>
          </div>
          <div class="rpg-progress-track">
            <div class="rpg-progress-fill" style="width:${result.progressPct}%;"></div>
          </div>
        </div>
        <div class="rpg-cap-note">
          Kuota XP Harian: <strong>${result.dailyExpAfter} / ${DAILY_EXP_CAP} EXP</strong> • Sisa hari ini: <strong>${result.remainingCapAfter} EXP</strong>
        </div>
        <button type="button" class="rpg-celeb-btn" id="btnCloseRpgCelebration">
          <span>${leveledUp ? '🎉 Klaim & Lanjutkan' : 'Lanjutkan'}</span>
        </button>
      </div>
    `;

    document.body.appendChild(overlay);
    const closeHandler = () => {
      overlay.remove();
      if (typeof onClose === 'function') onClose(result);
    };
    const btn = overlay.querySelector('#btnCloseRpgCelebration');
    if (btn) btn.addEventListener('click', closeHandler);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeHandler();
    });
  }

  async function awardExp(opts) {
    const {
      username,
      requestedExp = 0,
      source = 'ACTIVITY',
      showOverlay = true,
      skipCap = false,
      onClose = null
    } = opts || {};

    if (!username) return null;
    const u = String(username).trim().toLowerCase();
    const today = getLocalDateStr();
    const reqExp = Math.max(0, Math.round(Number(requestedExp) || 0));

    // 1. Baca profil lokal + sinkronkan jika cloud lebih tinggi
    let p = readLocalProfile(u);
    if (typeof global.fetchProfileFromSupabase === 'function') {
      try {
        const cp = await global.fetchProfileFromSupabase(u);
        if (cp) {
          p.currentExp = Math.max(Number(p.currentExp) || 0, Number(cp.current_exp) || 0);
          p.streakDays = Math.max(Number(p.streakDays) || 0, Number(cp.streak_days) || 0);
          if (cp.daily_exp_date === today) {
            p.dailyExpDate = today;
            p.dailyExpEarned = Math.max(Number(p.dailyExpEarned) || 0, Number(cp.daily_exp_earned) || 0);
          }
          if (Array.isArray(cp.unlocked_rewards)) {
            p.unlockedRewards = Array.from(new Set([...(Array.isArray(p.unlockedRewards) ? p.unlockedRewards : []), ...cp.unlocked_rewards]));
          }
          if (cp.display_name && !p.displayName) p.displayName = cp.display_name;
        }
      } catch (e) {}
    }

    const capState = getDailyCapState(u);
    const currentDaily = Math.max(capState.earnedToday, (p.dailyExpDate === today ? (Number(p.dailyExpEarned) || 0) : 0));
    const remainingBefore = Math.max(0, DAILY_EXP_CAP - currentDaily);
    const awardedExp = skipCap ? reqExp : Math.min(reqExp, remainingBefore);
    const wasTrimmedByCap = !skipCap && reqExp > remainingBefore && awardedExp > 0;
    const dailyExpAfter = skipCap ? currentDaily : Math.min(DAILY_EXP_CAP, currentDaily + awardedExp);
    const remainingCapAfter = Math.max(0, DAILY_EXP_CAP - dailyExpAfter);

    const prevTotalExp = Math.max(0, Number(p.currentExp) || 0);
    const beforeMeta = calculateLevel(prevTotalExp);
    const totalExpAfter = prevTotalExp + awardedExp;
    const afterMeta = calculateLevel(totalExpAfter);

    // Kumpulkan semua gelar baru yang terbuka saat naik level
    const unlockedTitles = [];
    if (afterMeta.level > beforeMeta.level) {
      for (let lv = beforeMeta.level + 1; lv <= afterMeta.level; lv++) {
        const row = RPG_LEVEL_TABLE.find(x => x.level === lv);
        if (row) unlockedTitles.push(row.title);
      }
    }

    const mergedRewards = Array.from(new Set([
      ...(Array.isArray(p.unlockedRewards) ? p.unlockedRewards : []),
      ...unlockedTitles
    ]));

    // 2. Simpan ke localStorage
    const updatedProfile = Object.assign({}, p, {
      username: u,
      level: afterMeta.level,
      currentExp: totalExpAfter,
      nextLevelExp: afterMeta.nextLevelExp,
      dailyExpEarned: dailyExpAfter,
      dailyExpDate: today,
      unlockedRewards: mergedRewards,
      lastActiveDate: today
    });
    try {
      localStorage.setItem(getProfileKey(u), JSON.stringify(updatedProfile));
      localStorage.setItem(getDailyCapKey(u), String(dailyExpAfter));
    } catch (e) {}

    // 3. Perbarui Topbar UI jika ada
    try {
      const lbl = document.getElementById('levelLabel');
      if (lbl) lbl.innerText = afterMeta.isMax ? `Lv. 20 MAX 👑` : `Lv. ${afterMeta.level} Pejuang`;
    } catch (e) {}

    // 4. Sinkronkan ke Supabase (profiles + exp_ledger)
    if (typeof global.syncProfileToSupabase === 'function') {
      global.syncProfileToSupabase(updatedProfile);
    }
    if (typeof global.getSupabase === 'function' && global.getSupabase() && reqExp > 0) {
      try {
        const sb = global.getSupabase();
        await sb.from('exp_ledger').insert([{
          username: u,
          source: String(source || 'ACTIVITY').toUpperCase(),
          requested_exp: reqExp,
          awarded_exp: awardedExp,
          daily_total_after: dailyExpAfter,
          level_before: beforeMeta.level,
          level_after: afterMeta.level,
          total_exp_after: totalExpAfter,
          reward_unlocked: unlockedTitles.length > 0 ? unlockedTitles.join(' | ') : null,
          local_date: today
        }]);
      } catch (e) {
        console.warn('[Supabase exp_ledger insert]:', e);
      }
    }

    const result = {
      username: u,
      source,
      requestedExp: reqExp,
      awardedExp,
      wasTrimmedByCap,
      dailyExpAfter,
      remainingCapAfter,
      levelBefore: beforeMeta.level,
      levelAfter: afterMeta.level,
      tierBefore: beforeMeta.tier,
      tierAfter: afterMeta.tier,
      tierNameAfter: afterMeta.tierName,
      totalExpBefore: prevTotalExp,
      totalExpAfter,
      inLevelExp: afterMeta.inLevelExp,
      nextLevelExp: afterMeta.nextLevelExp,
      progressPct: afterMeta.progressPct,
      isMax: afterMeta.isMax,
      unlockedTitles
    };

    // 5. Tampilkan Full-Screen Celebration Overlay saat ada reward / level up / daily cap penuh
    if (showOverlay && reqExp > 0) {
      showCelebrationOverlay(result, onClose);
    }

    return result;
  }

  global.RpgXpEngine = {
    DAILY_EXP_CAP,
    MAX_LEVEL,
    MAX_LEVEL_EXP,
    LEVEL_TABLE: RPG_LEVEL_TABLE,
    calculateLevel,
    getDailyCapState,
    awardExp,
    showCelebrationOverlay
  };
})(window);
