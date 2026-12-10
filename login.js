/**
 * VIRAL CPNS SQUAD - Login Authentication
 * Akses Internal Khusus 9 Anggota Belajar
 */

// 1. Database Akun Bawaan (Kosong Murni - Semua Akun Disimpan di Database Supabase)
const SQUAD_MEMBERS = [];

const DEFAULT_PASSWORD = 'lulus';

// Helper ambil kata sandi akun (kustom atau bawaan)
function getUserPassword(username) {
  try {
    const creds = JSON.parse(localStorage.getItem('cpns_user_credentials') || '{}');
    if (creds && creds[username.toLowerCase()]) {
      return creds[username.toLowerCase()];
    }
  } catch (e) {}
  return DEFAULT_PASSWORD;
}

// Helper ambil semua anggota squad (Murni dari Database Cloud & Cache Lokal)
function getSquadMembers() {
  try {
    const custom = JSON.parse(localStorage.getItem('cpns_custom_squad') || '[]');
    if (Array.isArray(custom)) {
      return custom;
    }
  } catch (e) {}
  return [];
}

// 2. DOM Elements
const usernameInput = document.getElementById('usernameInput');
const passwordInput = document.getElementById('passwordInput');
const alertBox = document.getElementById('alertBox');
const alertMsg = document.getElementById('alertMsg');
const speechBubble = document.getElementById('speechBubble');
const mascotMouth = document.getElementById('mascotMouth');
const btnTogglePwd = document.getElementById('btnTogglePwd');
const eyeIcon = document.getElementById('eyeIcon');

// 3. Animasi & Interaksi Maskot
function setMascotSpeech(htmlText, mood = 'neutral') {
  speechBubble.innerHTML = `<span>${htmlText}</span>`;
  
  if (mood === 'happy') {
    mascotMouth.setAttribute('d', 'M 54,54 Q 60,66 66,54'); // Senyum lebar
  } else if (mood === 'sad') {
    mascotMouth.setAttribute('d', 'M 55,62 Q 60,55 65,62'); // Cemberut halus
  } else {
    mascotMouth.setAttribute('d', 'M 56,56 Q 60,62 64,56'); // Senyum normal
  }
}

// 4. Toggle Show/Hide Password
btnTogglePwd.addEventListener('click', () => {
  const isPassword = passwordInput.getAttribute('type') === 'password';
  passwordInput.setAttribute('type', isPassword ? 'text' : 'password');
  eyeIcon.className = isPassword ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye';
});

// 5. Input Event Listeners
usernameInput.addEventListener('input', (e) => {
  const val = e.target.value.trim().toLowerCase();
  if (val.length > 0) {
    setMascotSpeech(`Semangat pejuang NIP! Masukkan akunmu 🎯`, 'neutral');
  } else {
    setMascotSpeech(`Selamat datang di VIRAL CPNS SQUAD ✨`, 'neutral');
  }
  hideAlert();
});

passwordInput.addEventListener('input', () => {
  hideAlert();
});

// 6. Alert Handlers
function showAlert(message) {
  alertMsg.innerText = message;
  alertBox.style.display = 'flex';
  setMascotSpeech(`Ups! Akun atau password tidak sesuai. Coba cek lagi ya 🙏`, 'sad');
}

function hideAlert() {
  alertBox.style.display = 'none';
}

function isUserBanned(username) {
  if (!username) return false;
  const u = username.toLowerCase();
  try {
    const banned = JSON.parse(localStorage.getItem('cpns_banned_users') || '[]');
    if (Array.isArray(banned) && banned.includes(u)) return true;
  } catch (e) {}
  try {
    const p = JSON.parse(localStorage.getItem(`cpns_profile_${u}`) || '{}');
    if (p.role === 'Banned' || p.isBanned === true) return true;
  } catch (e) {}
  return false;
}

// 7. Eksekusi Login
async function handleLogin(event) {
  event.preventDefault();

  const enteredUsername = usernameInput.value.trim().toLowerCase();
  const enteredPassword = passwordInput.value.trim();

  // 1. Validasi Akun Super Admin
  if (enteredUsername === 'admin' && enteredPassword === 'lulus1') {
    setMascotSpeech(`Selamat datang, <b>Administrator</b>! Membuka Portal Admin 🛡️`, 'happy');

    const adminPayload = {
      username: 'admin',
      displayName: 'Administrator CPNS',
      role: 'Super Admin',
      accountTier: 'admin',
      color: '#10B981',
      bg: '#D1FAE5',
      isAdmin: true,
      loginAt: new Date().toISOString()
    };

    localStorage.setItem('cpns_auth_user', JSON.stringify(adminPayload));
    initUserProfileData('admin', 'Administrator CPNS');

    if (typeof logUserActivity === 'function') {
      await logUserActivity('LOGIN', 'Administrator login ke Portal Admin', {
        category: 'AUTH',
        username: 'admin',
        displayName: 'Administrator CPNS',
        metadata: { role: 'Super Admin' }
      });
    }

    const submitBtn = document.getElementById('btnSubmit');
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span>Membuka Portal Admin...</span> <i class="fa-solid fa-spinner fa-spin"></i>`;

    setTimeout(() => {
      window.location.href = 'admin.html';
    }, 600);
    return;
  }

  // 2. Validasi Akun Internal Anggota Squad (Default + Custom Admin)
  const allMembers = getSquadMembers();
  let member = allMembers.find(m => m.username.toLowerCase() === enteredUsername);

  // Jika belum ada di memori lokal, periksa langsung ke Cloud Supabase
  if (!member && typeof fetchProfileFromSupabase === 'function') {
    try {
      const remote = await fetchProfileFromSupabase(enteredUsername);
      if (remote && remote.username && remote.username !== 'admin') {
        const isRemoteBanned = (remote.role === 'Banned') || isUserBanned(remote.username);
        const remoteTier = (typeof normalizeAccountTier === 'function')
          ? normalizeAccountTier(remote.account_tier, remote.username, remote.role)
          : (remote.account_tier || 'spesial');
        member = {
          username: remote.username,
          displayName: remote.display_name || remote.username,
          role: isRemoteBanned ? 'Banned' : 'Pelajar',
          accountTier: remoteTier,
          account_tier: remoteTier,
          isBanned: isRemoteBanned,
          color: remote.avatar_color || '#4F46E5',
          bg: remote.avatar_bg || '#EEF2FF',
          studyGroup: remote.study_group || null
        };
        if (typeof setStoredUserTier === 'function') {
          setStoredUserTier(member.username, remoteTier);
        }
        let custom = getSquadMembers();
        if (!custom.some(c => c.username === member.username)) {
          custom.push(member);
          localStorage.setItem('cpns_custom_squad', JSON.stringify(custom));
        }
      }
    } catch (e) {}
  }

  // Cek apakah akun di-banned oleh Admin
  const isBanned = isUserBanned(enteredUsername) || (member && (member.role === 'Banned' || member.isBanned === true));
  if (isBanned) {
    showAlert('⛔ AKUN DIBEKUKAN: Akun @' + enteredUsername + ' telah di-banned oleh Administrator.');
    setMascotSpeech(`⛔ Akun @${enteredUsername} telah dinonaktifkan oleh Administrator.`, 'sad');
    passwordInput.value = '';
    return;
  }

  let expectedPassword = getUserPassword(enteredUsername);

  // Jika password atau account_tier diubah di cloud oleh Admin
  if (typeof fetchProfileFromSupabase === 'function') {
    try {
      const remote = await fetchProfileFromSupabase(enteredUsername);
      if (remote) {
        if (remote.password) {
          expectedPassword = remote.password;
          try {
            const creds = JSON.parse(localStorage.getItem('cpns_user_credentials') || '{}');
            creds[enteredUsername.toLowerCase()] = remote.password;
            localStorage.setItem('cpns_user_credentials', JSON.stringify(creds));
          } catch (e) {}
        }
        if (remote.account_tier && typeof setStoredUserTier === 'function') {
          const syncedTier = (typeof normalizeAccountTier === 'function')
            ? normalizeAccountTier(remote.account_tier, remote.username, remote.role)
            : remote.account_tier;
          setStoredUserTier(remote.username, syncedTier);
          if (member) {
            member.accountTier = syncedTier;
            member.account_tier = syncedTier;
          }
        }
      }
    } catch (e) {}
  }

  if (!member || enteredPassword !== expectedPassword) {
    showAlert('Username atau password salah. Pastikan akun kamu telah dibuat oleh Administrator di database.');
    passwordInput.value = '';
    passwordInput.focus();
    return;
  }

  // Berhasil Login!
  setMascotSpeech(`Yey! Selamat datang kembali, <b>${member.displayName}</b>! 🎉`, 'happy');

  const resolvedTier = (typeof getStoredUserTier === 'function')
    ? getStoredUserTier(member.username)
    : (member.accountTier || member.account_tier || 'spesial');

  const authPayload = {
    username: member.username,
    displayName: member.displayName,
    role: member.role,
    accountTier: resolvedTier,
    account_tier: resolvedTier,
    avatarColor: member.color,
    avatarBg: member.bg,
    loginAt: new Date().toISOString()
  };

  localStorage.setItem('cpns_auth_user', JSON.stringify(authPayload));

  // Catat Log Login + Info Perangkat ke Cloud Audit Trail
  if (typeof logUserActivity === 'function') {
    const devInfo = (typeof getDeviceFingerprintInfo === 'function') ? getDeviceFingerprintInfo() : null;
    logUserActivity('LOGIN', `Login berhasil dari ${devInfo ? devInfo.deviceLabel : 'perangkat'}`, {
      category: 'AUTH',
      username: member.username,
      displayName: member.displayName,
      metadata: { accountTier: resolvedTier }
    });
  }

  // Animasi Tombol
  const submitBtn = document.getElementById('btnSubmit');
  submitBtn.disabled = true;
  submitBtn.innerHTML = `<span>Sinkronisasi Data Cloud...</span> <i class="fa-solid fa-spinner fa-spin"></i>`;

  // 1. Sinkronisasi data dari database cloud Supabase TERLEBIH DAHULU (Cross-Device Sync)
  let cloudLoaded = false;
  if (typeof loadCloudDataForUser === 'function') {
    try {
      const cloudRes = await loadCloudDataForUser(member.username);
      if (cloudRes && (cloudRes.profile || (cloudRes.history && cloudRes.history.length > 0))) {
        cloudLoaded = true;
      }
    } catch (e) {
      console.warn('Sync cloud login skip:', e);
    }
  }

  // 2. Jika belum ada di cloud dan belum ada di lokal, baru inisialisasi default 0
  initUserProfileData(member.username, member.displayName, !cloudLoaded);

  setTimeout(() => {
    window.location.href = 'index.html';
  }, 400);
}

// 8. Inisialisasi Data Profil Pengguna (Hanya jika belum ada)
function initUserProfileData(username, displayName, shouldSyncCloud = true) {
  const profileKey = `cpns_profile_${username}`;
  let profile = localStorage.getItem(profileKey);

  if (!profile) {
    const defaultProfile = {
      username: username,
      displayName: displayName,
      level: 1,
      currentExp: 0,
      nextLevelExp: 100,
      streakDays: 0,
      lastActiveDate: new Date().toISOString().split('T')[0],
      totalQuestionsSolved: 0,
      totalCorrect: 0,
      createdAt: new Date().toISOString()
    };
    localStorage.setItem(profileKey, JSON.stringify(defaultProfile));
    if (shouldSyncCloud && typeof syncProfileToSupabase === 'function') {
      syncProfileToSupabase(defaultProfile);
    }
  }
}

// 9. Cek Sesi Sebelumnya (Prefill Username Saja Jika Ada)
window.addEventListener('DOMContentLoaded', () => {
  const lastAuth = localStorage.getItem('cpns_auth_user');
  if (lastAuth) {
    try {
      const parsed = JSON.parse(lastAuth);
      if (parsed.username) {
        usernameInput.value = parsed.username;
        setMascotSpeech(`Halo <b>${parsed.displayName}</b>, silakan masukkan password untuk masuk ✨`, 'happy');
        passwordInput.focus();
      }
    } catch (e) {}
  } else {
    setMascotSpeech('Selamat datang di VIRAL CPNS SQUAD ✨', 'happy');
  }
});
