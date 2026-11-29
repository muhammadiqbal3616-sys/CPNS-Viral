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
    } catch (err) {
      console.warn('topbar init warning:', err);
    }
  }

  // Run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initStandardTopbar);
  } else {
    initStandardTopbar();
  }

  // Expose globally so other modules can trigger topbar refresh
  window.updateStandardTopbar = initStandardTopbar;
})();
