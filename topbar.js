/**
 * topbar.js - Standardized Global Topbar Navbar for VIRAL CPNS SQUAD
 * Populates brand, admin badge, streak pill, level pill, user avatar, and logout on all navigation pages.
 */
(function () {
  function initStandardTopbar() {
    try {
      const rawAuth = localStorage.getItem('cpns_auth_user');
      if (!rawAuth) return;
      const user = JSON.parse(rawAuth);

      // 1. User Name & Avatar
      const nameLabel = document.getElementById('userNameLabel');
      const avatarCircle = document.getElementById('userAvatarCircle');
      const displayName = user.displayName || user.username || 'Pejuang';

      if (nameLabel) {
        nameLabel.innerText = displayName;
      }
      if (avatarCircle) {
        avatarCircle.innerText = displayName.charAt(0).toUpperCase();
        if (user.avatarColor) {
          avatarCircle.style.background = user.avatarColor;
        }
      }

      // 2. Admin Pill
      const adminPill = document.getElementById('adminShortcutPill');
      if (adminPill) {
        const isAdmin = user.isAdmin === true || (user.username && String(user.username).toLowerCase() === 'admin');
        if (isAdmin) {
          adminPill.style.display = 'inline-flex';
        } else {
          adminPill.style.display = 'none';
        }
      }

      // 3. Level & Streak Stats
      let level = 1;
      let streakDays = 0;
      const uKey = user.username || '';
      let rawProfile = localStorage.getItem(`cpns_profile_${uKey}`);
      if (!rawProfile && uKey) {
        rawProfile = localStorage.getItem(`cpns_profile_${uKey.toLowerCase()}`);
      }

      if (rawProfile) {
        try {
          const profile = JSON.parse(rawProfile);
          if (profile.level) level = profile.level;
          if (profile.streakDays !== undefined && profile.streakDays !== null) streakDays = profile.streakDays;
        } catch (e) {}
      }

      const levelLabel = document.getElementById('levelLabel');
      const streakCount = document.getElementById('streakCount');
      if (levelLabel) levelLabel.innerText = `Lv. ${level} Pejuang`;
      if (streakCount) streakCount.innerText = `${streakDays}`;

      // 3b. Dynamic Exclusive Leaderboard Title Pill (Auto-hide jika disalip!)
      renderTopbarLeaderboardTitle(user);

      // 4. Logout Handler
      const btnLogout = document.getElementById('btnLogout');
      if (btnLogout && !btnLogout.dataset.boundLogout) {
        btnLogout.dataset.boundLogout = 'true';
        btnLogout.addEventListener('click', function (e) {
          e.preventDefault();
          if (confirm('Keluar dari sesi belajar dan ganti akun?')) {
            localStorage.removeItem('cpns_auth_user');
            window.location.href = 'login.html';
          }
        });
      }

      // 5. Inisialisasi DOM Modal Notifikasi In-App
      ensureGlobalAlertDom();
    } catch (err) {
      console.warn('topbar init warning:', err);
    }
  }

  function applyTitlePillToTopbar(titleDef) {
    const statusBar = document.querySelector('.nav-user-status');
    if (!statusBar) return;
    let pill = document.getElementById('topbarEquippedTitlePill');
    if (!titleDef) {
      if (pill) pill.remove();
      return;
    }
    if (!pill) {
      pill = document.createElement('a');
      pill.id = 'topbarEquippedTitlePill';
      pill.href = 'leaderboard.html';
      pill.className = 'stat-pill hide-mobile';
      pill.style.textDecoration = 'none';
      pill.style.fontWeight = '800';
      pill.style.fontSize = '0.78rem';
      const userBadge = statusBar.querySelector('.user-profile-badge');
      if (userBadge) statusBar.insertBefore(pill, userBadge);
      else statusBar.appendChild(pill);
    }
    pill.style.color = titleDef.color || '#D97706';
    pill.style.background = titleDef.bg || '#FEF3C7';
    pill.style.borderColor = titleDef.border || '#F59E0B';
    pill.title = `${titleDef.desc || 'Title Eksklusif Leaderboard'} (Klik untuk kelola)`;
    pill.innerHTML = `<span>${titleDef.icon || '👑'}</span><span>${titleDef.label}</span>`;
  }

  function renderTopbarLeaderboardTitle(user) {
    if (!user || !user.username) return;
    const uKey = String(user.username).toLowerCase();
    if (uKey === 'admin') return;

    // 1. Tampilkan segera dari cache lokal jika ada
    try {
      const cached = localStorage.getItem(`cpns_equipped_lb_title_${uKey}`);
      if (cached) {
        applyTitlePillToTopbar(JSON.parse(cached));
      } else {
        applyTitlePillToTopbar(null);
      }
    } catch (e) {}

    // 2. Validasi real-time ke Supabase (jika sudah disalip orang lain, otomatis hilang!)
    if (typeof window.syncAndValidateMyLeaderboardTitle === 'function') {
      window.syncAndValidateMyLeaderboardTitle(uKey).then((res) => {
        if (!res) return;
        applyTitlePillToTopbar(res.activeTitle || null);
      }).catch(() => {});
    }
  }

  window.refreshTopbarLeaderboardTitle = function () {
    try {
      const rawAuth = localStorage.getItem('cpns_auth_user');
      if (rawAuth) renderTopbarLeaderboardTitle(JSON.parse(rawAuth));
    } catch (e) {}
  };

  // =========================================================================
  // UNIVERSAL IN-APP MODAL & ALERT REPLACEMENT (NO BROWSER POPUPS)
  // =========================================================================
  function ensureGlobalAlertDom() {
    if (document.getElementById('globalAppAlertModal')) return;

    const modalHtml = `
      <div id="globalAppAlertModal" style="display: none; position: fixed; inset: 0; z-index: 99999; background: rgba(30, 24, 24, 0.55); backdrop-filter: blur(8px); align-items: center; justify-content: center; padding: 1.25rem;">
        <div style="background: #FFFFFF; border-radius: 24px; max-width: 420px; width: 100%; padding: 1.75rem 1.5rem; text-align: center; box-shadow: 0 25px 60px rgba(0, 0, 0, 0.3); border: 1.5px solid #EAE3DC; animation: globalModalPop 0.22s cubic-bezier(0.2, 0.8, 0.2, 1);">
          <div id="globalAlertIcon" style="font-size: 2.8rem; margin-bottom: 0.6rem;">✨</div>
          <h3 id="globalAlertTitle" style="font-size: 1.25rem; font-weight: 800; color: #1F2937; margin-bottom: 0.4rem;">Pemberitahuan</h3>
          <div id="globalAlertMessage" style="font-size: 0.9rem; color: #4B5563; line-height: 1.55; margin-bottom: 1.4rem; white-space: pre-line;"></div>
          <button type="button" id="btnGlobalAlertClose" style="width: 100%; padding: 0.85rem 1.5rem; border-radius: 9999px; border: none; background: linear-gradient(135deg, #FF7A45, #EA580C); color: white; font-weight: 800; font-size: 0.95rem; cursor: pointer; box-shadow: 0 4px 14px rgba(234, 88, 12, 0.35); transition: transform 0.2s;">
            <span>Mengerti</span>
          </button>
        </div>
      </div>
      <style>
        @keyframes globalModalPop {
          from { opacity: 0; transform: scale(0.92); }
          to { opacity: 1; transform: scale(1); }
        }
      </style>
    `;
    if (document.body) {
      document.body.insertAdjacentHTML('beforeend', modalHtml);
      const closeBtn = document.getElementById('btnGlobalAlertClose');
      if (closeBtn) {
        closeBtn.addEventListener('click', () => {
          document.getElementById('globalAppAlertModal').style.display = 'none';
          if (typeof window._currentAlertCallback === 'function') {
            window._currentAlertCallback();
            window._currentAlertCallback = null;
          }
        });
      }
    }
  }

  window.showInAppAlert = function (title, message, iconType = 'info', callback = null) {
    ensureGlobalAlertDom();
    const modal = document.getElementById('globalAppAlertModal');
    const titleEl = document.getElementById('globalAlertTitle');
    const msgEl = document.getElementById('globalAlertMessage');
    const iconEl = document.getElementById('globalAlertIcon');

    let iconChar = '✨';
    if (iconType === 'success' || (message && (message.includes('Berhasil') || message.includes('Selamat')))) iconChar = '🎉';
    else if (iconType === 'warning' || (message && message.includes('⚠️'))) iconChar = '⚠️';
    else if (iconType === 'error' || (message && (message.includes('Gagal') || message.includes('Ditolak')))) iconChar = '❌';
    else if (iconType === 'fire' || (message && message.includes('Streak'))) iconChar = '🔥';

    if (iconEl) iconEl.innerText = iconChar;
    if (titleEl) titleEl.innerText = title || 'Pemberitahuan';
    if (msgEl) msgEl.innerText = message || '';

    window._currentAlertCallback = callback;
    if (modal) modal.style.display = 'flex';
  };

  // Override window.alert so all native browser alerts become sleek in-app modals!
  window.alert = function (msg) {
    window.showInAppAlert('Pemberitahuan', String(msg));
  };

  // Run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initStandardTopbar);
  } else {
    initStandardTopbar();
  }

  // Expose globally so other modules can trigger topbar refresh
  window.updateStandardTopbar = initStandardTopbar;
})();
