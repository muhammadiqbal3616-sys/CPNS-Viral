/**
 * VIRAL CPNS SQUAD - Global Leaderboard & Dynamic Exclusive Title Controller
 */
(function () {
  'use strict';

  let currentUser = null;
  let lbData = null;
  let championsMap = {};

  // Active Filter State
  let activeTab = 'TRYOUT'; // 'TRYOUT' | 'SURVIVAL' | 'TIME_ATTACK' | 'GLOBAL_STATS'
  let toPackageFilter = 'ALL';
  let toMetricFilter = 'TOTAL'; // 'TOTAL' | 'TIU' | 'TWK' | 'TKP'
  let survivalPillarFilter = 'ALL'; // 'ALL' | 'TIU' | 'TWK' | 'TKP' | 'DASAR'
  let taDurationFilter = 'ALL'; // 'ALL' | '3' | '5' | '10'
  let taPillarFilter = 'ALL'; // 'ALL' | 'TIU' | 'TWK' | 'TKP' | 'DASAR'
  let globalStatsMetric = 'EXP'; // 'EXP' | 'STREAK'
  let searchQuery = '';

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function isSpecialOrAdmin() {
    if (!currentUser) return false;
    const u = String(currentUser.username || '').toLowerCase();
    if (currentUser.isAdmin || u === 'admin' || currentUser.role === 'Admin' || currentUser.role === 'Super Admin') return true;
    const tier = String(currentUser.accountTier || currentUser.account_tier || '').toLowerCase();
    if (tier === 'biasa') return false;
    return true;
  }

  function formatShortPackageName(pkgId, pkgTitle) {
    const raw = String(pkgTitle || pkgId || 'Try Out').trim();
    const partMatch = raw.match(/PART[_\s-]*(\d+)/i) || String(pkgId || '').match(/PART[_\s-]*(\d+)/i);
    const isHots = /HOTS/i.test(raw) || /HOTS/i.test(String(pkgId || ''));
    const isUnver = /UNVERIFIED/i.test(raw) || /UNVERIFIED/i.test(String(pkgId || ''));
    if (isUnver) {
      const m = raw.match(/PAKET[_\s-]*(\d+)/i) || String(pkgId || '').match(/PAKET[_\s-]*(\d+)/i);
      return m ? `Try Out Part ${parseInt(m[1], 10)}` : 'Try Out Umum';
    }
    if (partMatch) {
      const num = parseInt(partMatch[1], 10);
      return isHots ? `TO HOTS Part ${num}` : `TO Part ${num}`;
    }
    return raw.length > 32 ? raw.slice(0, 32) + '…' : raw;
  }

  function isVerifiedPackage(pkgId, pkgTitle) {
    const s = `${pkgId || ''} ${pkgTitle || ''}`.toUpperCase();
    if (s.includes('UNVERIFIED')) return false;
    if (typeof TRYOUT_PACKAGES_CATALOG !== 'undefined' && Array.isArray(TRYOUT_PACKAGES_CATALOG)) {
      const found = TRYOUT_PACKAGES_CATALOG.find(p => p.id === pkgId);
      if (found) return found.isVerified !== false;
    }
    return true;
  }

  function getTitleBadgeHtml(username) {
    if (!lbData || !username) return '';
    const u = String(username).toLowerCase();
    const prof = lbData.profileMap[u];
    if (!prof || typeof getValidEquippedTitleForUser !== 'function') return '';
    const res = getValidEquippedTitleForUser(u, prof, championsMap);
    if (!res.activeTitle) return '';
    const t = res.activeTitle;
    return `<span class="lb-title-badge" style="color:${t.color};background:${t.bg};border-color:${t.border};" title="${escapeHtml(t.desc)}">${t.icon} ${escapeHtml(t.label)}</span>`;
  }

  function formatDateShort(isoStr) {
    if (!isoStr) return '-';
    try {
      return new Date(isoStr).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) {
      return '-';
    }
  }

  async function initLeaderboard(forceRefresh = false) {
    try {
      const rawAuth = localStorage.getItem('cpns_auth_user');
      if (rawAuth) currentUser = JSON.parse(rawAuth);
    } catch (e) {}

    const tbody = document.getElementById('lbTableBody');
    if (tbody) {
      tbody.innerHTML = `<tr><td colspan="6" class="lb-empty-state"><i class="fa-solid fa-spinner fa-spin"></i><div>Memuat data leaderboard global dari Supabase...</div></td></tr>`;
    }

    if (typeof fetchGlobalLeaderboardData !== 'function') {
      if (tbody) tbody.innerHTML = `<tr><td colspan="6" class="lb-empty-state">Koneksi Supabase tidak tersedia.</td></tr>`;
      return;
    }

    lbData = await fetchGlobalLeaderboardData(forceRefresh);
    if (!lbData) {
      if (tbody) tbody.innerHTML = `<tr><td colspan="6" class="lb-empty-state">Gagal mengambil data leaderboard. Periksa koneksi internetmu lalu klik Segarkan Data.</td></tr>`;
      return;
    }

    // Filter tryouts sesuai tier akun (Pelajar Biasa hanya melihat non-verified)
    if (!isSpecialOrAdmin()) {
      lbData = {
        ...lbData,
        tryouts: lbData.tryouts.filter(r => !isVerifiedPackage(r.package_id, r.package_title))
      };
    }

    championsMap = computeGlobalLeaderboardChampions(lbData);

    // Validasi title user saat ini (cabut otomatis jika sudah disalip!)
    if (currentUser && currentUser.username) {
      const myU = String(currentUser.username).toLowerCase();
      const myProf = lbData.profileMap[myU];
      const check = getValidEquippedTitleForUser(myU, myProf, championsMap);
      const alertBox = document.getElementById('lbRevokedAlert');
      const alertText = document.getElementById('lbRevokedAlertText');
      if (check.wasRevoked && check.revokedTitleDef) {
        if (typeof syncAndValidateMyLeaderboardTitle === 'function') {
          await syncAndValidateMyLeaderboardTitle(myU);
        }
        if (alertBox && alertText) {
          const overtaker = check.overtakenBy ? ` oleh <strong>${escapeHtml(check.overtakenBy)}</strong>` : '';
          alertText.innerHTML = `Title <strong>${check.revokedTitleDef.icon} ${escapeHtml(check.revokedTitleDef.label)}</strong> yang sebelumnya kamu sematkan telah otomatis dicabut karena skormu disalip${overtaker}. Rebut kembali peringkat #1 untuk memasangnya lagi!`;
          alertBox.classList.add('show');
        }
      } else if (alertBox) {
        alertBox.classList.remove('show');
      }
    }

    renderHallOfFame();
    renderMyTitlesPanel();
    renderCatalogModal();
    renderFilterControls();
    renderCurrentLeaderboard();
  }

  function renderHallOfFame() {
    const cTo = championsMap['top_global_to'];
    const cSurv = championsMap['top_survival_global'];
    const cTa = championsMap['top_time_attack'];
    const cStreak = championsMap['top_streak'];

    const setEl = (id, text) => { const el = document.getElementById(id); if (el) el.innerText = text; };

    if (cTo) {
      setEl('hofToHolder', cTo.displayName);
      setEl('hofToScore', `${cTo.score} Poin`);
      // Cari record asli untuk format nama paket TO yang bersih
      const topToRec = lbData.tryouts.find(r => String(r.username).toLowerCase() === cTo.username && Number(r.total_score) === cTo.score);
      const pkgText = topToRec ? formatShortPackageName(topToRec.package_id, topToRec.package_title) : 'Try Out';
      setEl('hofToPkg', `Di ${pkgText}`);
    } else {
      setEl('hofToHolder', 'Belum Ada Juara');
      setEl('hofToScore', '-');
      setEl('hofToPkg', 'Jadilah yang pertama!');
    }

    if (cSurv) {
      setEl('hofSurvHolder', cSurv.displayName);
      setEl('hofSurvScore', `${cSurv.score} Soal`);
      setEl('hofSurvSub', cSurv.detail || 'Survival Mode');
    } else {
      setEl('hofSurvHolder', 'Belum Ada Juara');
      setEl('hofSurvScore', '-');
      setEl('hofSurvSub', 'Mainkan Survival Mode');
    }

    if (cTa) {
      setEl('hofTaHolder', cTa.displayName);
      setEl('hofTaScore', `${cTa.score} Benar`);
      setEl('hofTaSub', cTa.detail || 'Time Attack');
    } else {
      setEl('hofTaHolder', 'Belum Ada Juara');
      setEl('hofTaScore', '-');
      setEl('hofTaSub', 'Mainkan Time Attack');
    }

    if (cStreak) {
      setEl('hofStreakHolder', cStreak.displayName);
      setEl('hofStreakScore', `🔥 ${cStreak.score}`);
      setEl('hofStreakSub', `${cStreak.score} Hari Beruntun`);
    } else {
      setEl('hofStreakHolder', 'Belum Ada Juara');
      setEl('hofStreakScore', '-');
      setEl('hofStreakSub', 'Selesaikan Task Harian');
    }
  }

  function renderMyTitlesPanel() {
    const listEl = document.getElementById('lbMyTitlesList');
    if (!listEl || !currentUser) return;
    const myU = String(currentUser.username || '').toLowerCase();
    const myProf = lbData.profileMap[myU] || {};
    const owned = getUserOwnedLeaderboardTitles(myU, championsMap);
    const validCheck = getValidEquippedTitleForUser(myU, myProf, championsMap);
    const equippedId = validCheck.activeTitle ? validCheck.activeTitle.id : null;

    if (owned.length === 0) {
      listEl.innerHTML = `<div class="lb-empty-titles">Kamu belum memegang peringkat #1 di kategori mana pun. Raih skor tertinggi di Try Out, Survival Mode, Time Attack, atau Streak untuk membuka Title Eksklusif yang bisa disematkan!</div>`;
      return;
    }

    listEl.innerHTML = owned.map(t => {
      const isEquipped = (equippedId === t.id);
      return `
        <div class="lb-title-chip" style="background:${t.bg};border-color:${t.border};color:${t.color};">
          <div>
            <div>${t.icon} <strong>${escapeHtml(t.label)}</strong></div>
            <div class="lb-title-chip-meta">${escapeHtml(t.detail)}</div>
          </div>
          <button type="button" class="lb-title-equip-btn ${isEquipped ? 'equipped' : 'equip'}" data-equip-id="${isEquipped ? '' : t.id}">
            ${isEquipped ? 'Terpasang ✓ (Lepas)' : 'Sematkan Title'}
          </button>
        </div>
      `;
    }).join('');

    listEl.querySelectorAll('.lb-title-equip-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const targetId = btn.getAttribute('data-equip-id') || null;
        btn.disabled = true;
        btn.innerText = 'Menyimpan...';
        const res = await equipLeaderboardTitle(myU, targetId);
        if (!res.ok) {
          alert(res.message || 'Gagal menyematkan title.');
        }
        await initLeaderboard(true);
        // Refresh topbar title pill jika fungsi tersedia
        if (typeof window.refreshTopbarLeaderboardTitle === 'function') {
          window.refreshTopbarLeaderboardTitle();
        }
      });
    });
  }

  function renderCatalogModal() {
    const grid = document.getElementById('lbCatalogGrid');
    if (!grid || typeof LEADERBOARD_TITLE_DEFINITIONS === 'undefined') return;
    grid.innerHTML = LEADERBOARD_TITLE_DEFINITIONS.map(def => {
      const champ = championsMap[def.id];
      const holderHtml = champ
        ? `<div class="lb-catalog-holder">👑 Pemegang #1: <strong>${escapeHtml(champ.displayName)}</strong> (@${escapeHtml(champ.username)}) — ${escapeHtml(champ.detail)}</div>`
        : `<div class="lb-catalog-holder" style="color:#9CA3AF;">Belum ada pemegang rekor (Kosong)</div>`;
      return `
        <div class="lb-catalog-item">
          <div><span class="lb-title-badge" style="color:${def.color};background:${def.bg};border-color:${def.border};">${def.icon} ${escapeHtml(def.label)}</span></div>
          <div style="font-size:0.78rem;color:#6B5E5D;">${escapeHtml(def.desc)}</div>
          ${holderHtml}
        </div>
      `;
    }).join('');
  }

  function getAvailablePackagesList() {
    const map = new Map();
    const canVerified = isSpecialOrAdmin();

    if (typeof TRYOUT_PACKAGES_CATALOG !== 'undefined' && Array.isArray(TRYOUT_PACKAGES_CATALOG)) {
      TRYOUT_PACKAGES_CATALOG.forEach(pkg => {
        if (!canVerified && pkg.isVerified !== false) return;
        map.set(pkg.id, formatShortPackageName(pkg.id, pkg.title || pkg.name));
      });
    }
    if (lbData && Array.isArray(lbData.tryouts)) {
      lbData.tryouts.forEach(r => {
        if (!r.package_id) return;
        if (!canVerified && isVerifiedPackage(r.package_id, r.package_title)) return;
        if (!map.has(r.package_id)) {
          map.set(r.package_id, formatShortPackageName(r.package_id, r.package_title));
        }
      });
    }
    return Array.from(map.entries()).map(([id, label]) => ({ id, label }));
  }

  function renderFilterControls() {
    const container = document.getElementById('lbFilterControls');
    if (!container) return;

    if (activeTab === 'TRYOUT') {
      const pkgs = getAvailablePackagesList();
      const pkgOptions = `<option value="ALL">🌐 Semua Paket TO (Global All-Time)</option>` +
        pkgs.map(p => `<option value="${escapeHtml(p.id)}" ${toPackageFilter === p.id ? 'selected' : ''}>${escapeHtml(p.label)}</option>`).join('');

      container.innerHTML = `
        <div class="lb-filter-field" style="min-width: 230px;">
          <label for="lbToPkgSelect"><i class="fa-solid fa-layer-group"></i> Pilih Paket Try Out</label>
          <select id="lbToPkgSelect" class="lb-filter-select">${pkgOptions}</select>
        </div>
        <div class="lb-filter-field">
          <label><i class="fa-solid fa-chart-simple"></i> Filter Sub-Skor TO</label>
          <div class="lb-pill-row">
            <button type="button" class="lb-sub-pill ${toMetricFilter === 'TOTAL' ? 'active' : ''}" data-to-metric="TOTAL">🏆 Total Skor</button>
            <button type="button" class="lb-sub-pill ${toMetricFilter === 'TIU' ? 'active' : ''}" data-to-metric="TIU">🧠 TIU Tertinggi</button>
            <button type="button" class="lb-sub-pill ${toMetricFilter === 'TWK' ? 'active' : ''}" data-to-metric="TWK">🏛️ TWK Tertinggi</button>
            <button type="button" class="lb-sub-pill ${toMetricFilter === 'TKP' ? 'active' : ''}" data-to-metric="TKP">🤝 TKP / TPA Tertinggi</button>
          </div>
        </div>
      `;

      const sel = document.getElementById('lbToPkgSelect');
      if (sel) sel.addEventListener('change', () => { toPackageFilter = sel.value; renderCurrentLeaderboard(); });
      container.querySelectorAll('[data-to-metric]').forEach(btn => {
        btn.addEventListener('click', () => {
          toMetricFilter = btn.getAttribute('data-to-metric');
          renderFilterControls();
          renderCurrentLeaderboard();
        });
      });
    } else if (activeTab === 'SURVIVAL') {
      container.innerHTML = `
        <div class="lb-filter-field">
          <label><i class="fa-solid fa-filter"></i> Filter Pilar Survival Mode</label>
          <div class="lb-pill-row">
            <button type="button" class="lb-sub-pill ${survivalPillarFilter === 'ALL' ? 'active' : ''}" data-surv-pilar="ALL">🔥 Semua Pilar (Global)</button>
            <button type="button" class="lb-sub-pill ${survivalPillarFilter === 'TIU' ? 'active' : ''}" data-surv-pilar="TIU">🧠 Survival TIU</button>
            <button type="button" class="lb-sub-pill ${survivalPillarFilter === 'TWK' ? 'active' : ''}" data-surv-pilar="TWK">🏛️ Survival TWK</button>
            <button type="button" class="lb-sub-pill ${survivalPillarFilter === 'TKP' ? 'active' : ''}" data-surv-pilar="TKP">🤝 Survival TKP / TPA</button>
            <button type="button" class="lb-sub-pill ${survivalPillarFilter === 'DASAR' ? 'active' : ''}" data-surv-pilar="DASAR">📐 Survival Matematika Dasar</button>
          </div>
        </div>
      `;
      container.querySelectorAll('[data-surv-pilar]').forEach(btn => {
        btn.addEventListener('click', () => {
          survivalPillarFilter = btn.getAttribute('data-surv-pilar');
          renderFilterControls();
          renderCurrentLeaderboard();
        });
      });
    } else if (activeTab === 'TIME_ATTACK') {
      container.innerHTML = `
        <div class="lb-filter-field">
          <label><i class="fa-solid fa-stopwatch"></i> Filter Durasi Time Attack</label>
          <div class="lb-pill-row">
            <button type="button" class="lb-sub-pill ${taDurationFilter === 'ALL' ? 'active' : ''}" data-ta-dur="ALL">⚡ Semua Durasi</button>
            <button type="button" class="lb-sub-pill ${taDurationFilter === '3' ? 'active' : ''}" data-ta-dur="3">3 Menit</button>
            <button type="button" class="lb-sub-pill ${taDurationFilter === '5' ? 'active' : ''}" data-ta-dur="5">5 Menit</button>
            <button type="button" class="lb-sub-pill ${taDurationFilter === '10' ? 'active' : ''}" data-ta-dur="10">10 Menit</button>
          </div>
        </div>
        <div class="lb-filter-field">
          <label><i class="fa-solid fa-filter"></i> Filter Pilar</label>
          <div class="lb-pill-row">
            <button type="button" class="lb-sub-pill ${taPillarFilter === 'ALL' ? 'active' : ''}" data-ta-pilar="ALL">Semua Pilar</button>
            <button type="button" class="lb-sub-pill ${taPillarFilter === 'TIU' ? 'active' : ''}" data-ta-pilar="TIU">TIU</button>
            <button type="button" class="lb-sub-pill ${taPillarFilter === 'TWK' ? 'active' : ''}" data-ta-pilar="TWK">TWK</button>
            <button type="button" class="lb-sub-pill ${taPillarFilter === 'TKP' ? 'active' : ''}" data-ta-pilar="TKP">TKP / TPA</button>
            <button type="button" class="lb-sub-pill ${taPillarFilter === 'DASAR' ? 'active' : ''}" data-ta-pilar="DASAR">Dasar</button>
          </div>
        </div>
      `;
      container.querySelectorAll('[data-ta-dur]').forEach(btn => {
        btn.addEventListener('click', () => { taDurationFilter = btn.getAttribute('data-ta-dur'); renderFilterControls(); renderCurrentLeaderboard(); });
      });
      container.querySelectorAll('[data-ta-pilar]').forEach(btn => {
        btn.addEventListener('click', () => { taPillarFilter = btn.getAttribute('data-ta-pilar'); renderFilterControls(); renderCurrentLeaderboard(); });
      });
    } else {
      container.innerHTML = `
        <div class="lb-filter-field">
          <label><i class="fa-solid fa-ranking-star"></i> Kategori Ranking Global</label>
          <div class="lb-pill-row">
            <button type="button" class="lb-sub-pill ${globalStatsMetric === 'EXP' ? 'active' : ''}" data-gs-metric="EXP">⭐ Level & EXP Tertinggi</button>
            <button type="button" class="lb-sub-pill ${globalStatsMetric === 'STREAK' ? 'active' : ''}" data-gs-metric="STREAK">🔥 Streak Harian Terpanjang</button>
          </div>
        </div>
      `;
      container.querySelectorAll('[data-gs-metric]').forEach(btn => {
        btn.addEventListener('click', () => { globalStatsMetric = btn.getAttribute('data-gs-metric'); renderFilterControls(); renderCurrentLeaderboard(); });
      });
    }
  }

  function buildRankedEntries() {
    if (!lbData) return [];
    const entries = [];

    if (activeTab === 'TRYOUT') {
      const bestByUser = new Map();
      lbData.tryouts.forEach(r => {
        if (toPackageFilter !== 'ALL' && r.package_id !== toPackageFilter) return;
        const u = String(r.username || '').toLowerCase();
        const metricVal = toMetricFilter === 'TIU'
          ? (Number(r.tiu_score) || 0)
          : toMetricFilter === 'TWK'
            ? (Number(r.twk_score) || 0)
            : toMetricFilter === 'TKP'
              ? (Number(r.tkp_score) || 0)
              : (Number(r.total_score) || 0);
        if (metricVal <= 0) return;

        const existing = bestByUser.get(u);
        if (!existing || metricVal > existing.score || (metricVal === existing.score && (Number(r.total_score) || 0) > existing.totalScore)) {
          const prof = lbData.profileMap[u] || {};
          bestByUser.set(u, {
            username: u,
            displayName: prof.display_name || u,
            avatarColor: prof.avatar_color || '#FF7A45',
            score: metricVal,
            scoreDisplay: `${metricVal} Poin`,
            totalScore: Number(r.total_score) || 0,
            twk: Number(r.twk_score) || 0,
            tiu: Number(r.tiu_score) || 0,
            tkp: Number(r.tkp_score) || 0,
            packageLabel: formatShortPackageName(r.package_id, r.package_title),
            isPass: !!r.is_pass,
            date: r.created_at
          });
        }
      });
      entries.push(...bestByUser.values());
      entries.sort((a, b) => b.score - a.score || b.totalScore - a.totalScore);
    } else if (activeTab === 'SURVIVAL') {
      const bestByUser = new Map();

      // Dari practice_history mode SURVIVAL
      lbData.practices.forEach(r => {
        if (String(r.mode || '').toUpperCase() !== 'SURVIVAL') return;
        const pillar = normalizePracticePillar(r);
        if (survivalPillarFilter !== 'ALL' && pillar !== survivalPillarFilter) return;
        const u = String(r.username || '').toLowerCase();
        const sVal = getSurvivalScoreFromRecord(r);
        if (sVal <= 0) return;

        const existing = bestByUser.get(u);
        if (!existing || sVal > existing.score) {
          const prof = lbData.profileMap[u] || {};
          bestByUser.set(u, {
            username: u,
            displayName: prof.display_name || u,
            avatarColor: prof.avatar_color || '#EA580C',
            score: sVal,
            scoreDisplay: `${sVal} Soal`,
            pillar: pillar === 'ALL' ? 'Semua Pilar' : pillar,
            accuracy: Number(r.accuracy) || 0,
            date: r.created_at
          });
        }
      });

      // Untuk filter Global (ALL), sertakan juga profiles.survival_best_streak jika lebih tinggi
      if (survivalPillarFilter === 'ALL') {
        lbData.profiles.forEach(p => {
          const best = Number(p.survival_best_streak) || 0;
          if (best <= 0) return;
          const u = String(p.username).toLowerCase();
          const existing = bestByUser.get(u);
          if (!existing || best > existing.score) {
            bestByUser.set(u, {
              username: u,
              displayName: p.display_name || u,
              avatarColor: p.avatar_color || '#EA580C',
              score: best,
              scoreDisplay: `${best} Soal`,
              pillar: 'Global',
              accuracy: p.total_questions_solved > 0 ? Math.round((p.total_correct / p.total_questions_solved) * 100) : 0,
              date: p.last_active_date || ''
            });
          }
        });
      }

      entries.push(...bestByUser.values());
      entries.sort((a, b) => b.score - a.score || b.accuracy - a.accuracy);
    } else if (activeTab === 'TIME_ATTACK') {
      const bestByUser = new Map();
      lbData.practices.forEach(r => {
        if (String(r.mode || '').toUpperCase() !== 'TIME_ATTACK') return;
        const pillar = normalizePracticePillar(r);
        if (taPillarFilter !== 'ALL' && pillar !== taPillarFilter) return;

        const mins = (r.meta && r.meta.timeAttackDurationMinutes)
          ? Number(r.meta.timeAttackDurationMinutes)
          : Math.max(1, Math.round((Number(r.duration_seconds) || 300) / 60));
        if (taDurationFilter !== 'ALL' && String(mins) !== taDurationFilter) return;

        const u = String(r.username || '').toLowerCase();
        const taVal = getTimeAttackScoreFromRecord(r);
        if (taVal <= 0) return;

        const existing = bestByUser.get(u);
        if (!existing || taVal > existing.score) {
          const prof = lbData.profileMap[u] || {};
          bestByUser.set(u, {
            username: u,
            displayName: prof.display_name || u,
            avatarColor: prof.avatar_color || '#EAB308',
            score: taVal,
            scoreDisplay: `${taVal} Benar`,
            totalAnswered: Number(r.total_questions) || taVal,
            durationLabel: `${mins} Menit`,
            pillar: pillar === 'ALL' ? 'Semua Pilar' : pillar,
            accuracy: Number(r.accuracy) || 0,
            date: r.created_at
          });
        }
      });
      entries.push(...bestByUser.values());
      entries.sort((a, b) => b.score - a.score || b.accuracy - a.accuracy);
    } else {
      lbData.profiles.forEach(p => {
        const u = String(p.username).toLowerCase();
        const exp = Number(p.current_exp) || 0;
        const lvl = Number(p.level) || 1;
        const st = Number(p.streak_days) || 0;
        const val = globalStatsMetric === 'STREAK' ? st : (lvl * 10000 + exp);
        entries.push({
          username: u,
          displayName: p.display_name || u,
          avatarColor: p.avatar_color || '#6366F1',
          score: val,
          scoreDisplay: globalStatsMetric === 'STREAK' ? `🔥 ${st} Hari` : `Lv. ${lvl} (${exp} EXP)`,
          level: lvl,
          exp,
          streak: st,
          solved: Number(p.total_questions_solved) || 0
        });
      });
      entries.sort((a, b) => b.score - a.score);
    }

    // Apply search query
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase().replace(/^@/, '');
      return entries.filter(e => e.username.includes(q) || String(e.displayName).toLowerCase().includes(q));
    }
    return entries;
  }

  function renderCurrentLeaderboard() {
    const entries = buildRankedEntries();
    const myU = currentUser ? String(currentUser.username || '').toLowerCase() : '';

    // Update Title & Count
    const titleEl = document.getElementById('lbTableTitle');
    const countEl = document.getElementById('lbCountPill');
    if (countEl) countEl.innerText = `${entries.length} Peserta`;

    if (titleEl) {
      if (activeTab === 'TRYOUT') {
        const metricLabel = toMetricFilter === 'TOTAL' ? 'Total Skor Tertinggi' : (toMetricFilter === 'TKP' ? 'TKP / TPA Tertinggi' : `${toMetricFilter} Tertinggi`);
        const pkgLabel = toPackageFilter === 'ALL' ? 'Semua Paket TO' : formatShortPackageName(toPackageFilter, '');
        titleEl.innerText = `🏆 Try Out — ${metricLabel} (${pkgLabel})`;
      } else if (activeTab === 'SURVIVAL') {
        const pLabel = survivalPillarFilter === 'ALL' ? 'Semua Pilar' : survivalPillarFilter;
        titleEl.innerText = `🔥 Survival Mode Terpanjang (${pLabel})`;
      } else if (activeTab === 'TIME_ATTACK') {
        const dLabel = taDurationFilter === 'ALL' ? 'Semua Durasi' : `${taDurationFilter} Menit`;
        const pLabel = taPillarFilter === 'ALL' ? 'Semua Pilar' : taPillarFilter;
        titleEl.innerText = `⚡ Time Attack Terbanyak (${dLabel} • ${pLabel})`;
      } else {
        titleEl.innerText = globalStatsMetric === 'STREAK' ? '🔥 Streak Belajar Harian Terpanjang' : '⭐ Level & EXP Tertinggi Global';
      }
    }

    // Render Top 3 Podium
    const podiumEl = document.getElementById('lbPodiumGrid');
    if (podiumEl) {
      if (entries.length === 0) {
        podiumEl.innerHTML = '';
      } else {
        const top3 = entries.slice(0, 3);
        const medals = ['🥇', '🥈', '🥉'];
        podiumEl.innerHTML = top3.map((e, idx) => {
          const rank = idx + 1;
          const metaLine = activeTab === 'TRYOUT'
            ? `<span class="lb-pkg-tag"><i class="fa-solid fa-file-lines"></i> ${escapeHtml(e.packageLabel)}</span>`
            : activeTab === 'SURVIVAL'
              ? `${escapeHtml(e.pillar)} • Akurasi ${e.accuracy}%`
              : activeTab === 'TIME_ATTACK'
                ? `${escapeHtml(e.durationLabel)} • ${escapeHtml(e.pillar)}`
                : `${e.solved} Soal Diselesaikan`;
          return `
            <div class="lb-podium-card rank-${rank}">
              <div class="lb-podium-medal">${medals[idx]}</div>
              <div class="lb-podium-avatar" style="background:${escapeHtml(e.avatarColor)};">${escapeHtml(e.displayName.charAt(0).toUpperCase())}</div>
              <div class="lb-podium-name">${escapeHtml(e.displayName)}</div>
              <div class="lb-podium-username">@${escapeHtml(e.username)}</div>
              <div style="margin-bottom:0.3rem;">${getTitleBadgeHtml(e.username)}</div>
              <div class="lb-podium-score">${escapeHtml(e.scoreDisplay)}</div>
              <div class="lb-podium-meta">${metaLine}</div>
            </div>
          `;
        }).join('');
      }
    }

    // Render Table Header & Body
    const thead = document.getElementById('lbTableHead');
    const tbody = document.getElementById('lbTableBody');
    if (!thead || !tbody) return;

    if (activeTab === 'TRYOUT') {
      thead.innerHTML = `<tr><th>#</th><th>Peserta & Title</th><th>Skor Utama</th><th>Rincian (TWK · TIU · TKP)</th><th>Paket Try Out</th><th>Tanggal</th></tr>`;
    } else if (activeTab === 'SURVIVAL') {
      thead.innerHTML = `<tr><th>#</th><th>Peserta & Title</th><th>Rekor Terpanjang</th><th>Pilar</th><th>Akurasi</th><th>Tanggal</th></tr>`;
    } else if (activeTab === 'TIME_ATTACK') {
      thead.innerHTML = `<tr><th>#</th><th>Peserta & Title</th><th>Benar Terbanyak</th><th>Durasi & Pilar</th><th>Akurasi</th><th>Tanggal</th></tr>`;
    } else {
      thead.innerHTML = `<tr><th>#</th><th>Peserta & Title</th><th>Pencapaian</th><th>Streak</th><th>Total Soal</th><th>Level</th></tr>`;
    }

    if (entries.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="lb-empty-state"><i class="fa-solid fa-trophy"></i><div>Belum ada catatan skor untuk filter ini. Jadilah yang pertama mencetak rekor!</div></td></tr>`;
      return;
    }

    tbody.innerHTML = entries.map((e, idx) => {
      const rank = idx + 1;
      const rankCls = rank === 1 ? 'r1' : (rank === 2 ? 'r2' : (rank === 3 ? 'r3' : ''));
      const isMe = e.username === myU;
      const userCell = `
        <div class="lb-user-cell">
          <div class="lb-user-avatar" style="background:${escapeHtml(e.avatarColor)};">${escapeHtml(e.displayName.charAt(0).toUpperCase())}</div>
          <div>
            <div class="lb-user-name-row">
              <strong>${escapeHtml(e.displayName)}</strong>
              ${isMe ? '<span class="lb-me-tag">ANDA</span>' : ''}
              ${getTitleBadgeHtml(e.username)}
            </div>
            <div class="lb-user-sub">@${escapeHtml(e.username)}</div>
          </div>
        </div>
      `;

      if (activeTab === 'TRYOUT') {
        return `
          <tr class="${isMe ? 'is-me' : ''}">
            <td><span class="lb-rank-num ${rankCls}">${rank}</span></td>
            <td>${userCell}</td>
            <td><span class="lb-score-main">${escapeHtml(e.scoreDisplay)}</span></td>
            <td><span class="lb-subscores">TWK ${e.twk} • TIU ${e.tiu} • TKP ${e.tkp}</span></td>
            <td><span class="lb-pkg-tag"><i class="fa-solid fa-file-lines"></i> ${escapeHtml(e.packageLabel)}</span></td>
            <td style="font-size:0.78rem;color:#8C7A75;">${formatDateShort(e.date)}</td>
          </tr>
        `;
      } else if (activeTab === 'SURVIVAL') {
        return `
          <tr class="${isMe ? 'is-me' : ''}">
            <td><span class="lb-rank-num ${rankCls}">${rank}</span></td>
            <td>${userCell}</td>
            <td><span class="lb-score-main">🔥 ${escapeHtml(e.scoreDisplay)}</span></td>
            <td><span class="lb-pkg-tag">${escapeHtml(e.pillar)}</span></td>
            <td><strong>${e.accuracy}%</strong></td>
            <td style="font-size:0.78rem;color:#8C7A75;">${formatDateShort(e.date)}</td>
          </tr>
        `;
      } else if (activeTab === 'TIME_ATTACK') {
        return `
          <tr class="${isMe ? 'is-me' : ''}">
            <td><span class="lb-rank-num ${rankCls}">${rank}</span></td>
            <td>${userCell}</td>
            <td><span class="lb-score-main">⚡ ${escapeHtml(e.scoreDisplay)}</span></td>
            <td><span class="lb-pkg-tag">${escapeHtml(e.durationLabel)} • ${escapeHtml(e.pillar)}</span></td>
            <td><strong>${e.accuracy}%</strong></td>
            <td style="font-size:0.78rem;color:#8C7A75;">${formatDateShort(e.date)}</td>
          </tr>
        `;
      } else {
        return `
          <tr class="${isMe ? 'is-me' : ''}">
            <td><span class="lb-rank-num ${rankCls}">${rank}</span></td>
            <td>${userCell}</td>
            <td><span class="lb-score-main">${escapeHtml(e.scoreDisplay)}</span></td>
            <td>🔥 ${e.streak}</td>
            <td>${e.solved} Butir</td>
            <td><strong>Lv. ${e.level}</strong></td>
          </tr>
        `;
      }
    }).join('');
  }

  document.addEventListener('DOMContentLoaded', () => {
    // Tab switching
    document.querySelectorAll('#lbTabsBar .lb-tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#lbTabsBar .lb-tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeTab = btn.getAttribute('data-tab') || 'TRYOUT';
        renderFilterControls();
        renderCurrentLeaderboard();
      });
    });

    // Search
    const searchEl = document.getElementById('lbSearchInput');
    if (searchEl) {
      searchEl.addEventListener('input', () => {
        searchQuery = searchEl.value || '';
        renderCurrentLeaderboard();
      });
    }

    // Refresh
    const btnRefresh = document.getElementById('btnRefreshLeaderboard');
    if (btnRefresh) {
      btnRefresh.addEventListener('click', () => initLeaderboard(true));
    }

    // Modal Katalog Title
    const modal = document.getElementById('lbCatalogModal');
    const btnOpen = document.getElementById('btnOpenTitleCatalog');
    const btnClose = document.getElementById('btnCloseCatalogModal');
    if (btnOpen && modal) btnOpen.addEventListener('click', () => modal.classList.add('open'));
    if (btnClose && modal) btnClose.addEventListener('click', () => modal.classList.remove('open'));
    if (modal) {
      modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });
    }

    initLeaderboard(false);
  });
})();
