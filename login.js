/**
 * VIRAL CPNS SQUAD - Login Authentication
 * Akses Internal Khusus 9 Anggota Belajar
 */

// 1. Database Internal Anggota Squad (9 Akun)
const SQUAD_MEMBERS = [
  { username: 'aul', displayName: 'Aul', role: 'Kandidat NIP', color: '#FF7A45', bg: '#FFE8DF' },
  { username: 'iqbal', displayName: 'Iqbal', role: 'Kandidat NIP', color: '#9B8BE8', bg: '#EFEBFD' },
  { username: 'nawwaf', displayName: 'Nawwaf', role: 'Kandidat NIP', color: '#36B37E', bg: '#E3FCEF' },
  { username: 'jayadi', displayName: 'Jayadi', role: 'Kandidat NIP', color: '#FFAB00', bg: '#FFF0B3' },
  { username: 'ariel', displayName: 'Ariel', role: 'Kandidat NIP', color: '#00B8D9', bg: '#E6FCFF' },
  { username: 'nail', displayName: 'Nail', role: 'Kandidat NIP', color: '#6554C0', bg: '#EAE6FF' },
  { username: 'ariq', displayName: 'Ariq', role: 'Kandidat NIP', color: '#FF5630', bg: '#FFEBE6' },
  { username: 'sul', displayName: 'Sul', role: 'Kandidat NIP', color: '#0065FF', bg: '#DEEBFF' },
  { username: 'rendy', displayName: 'Rendy', role: 'Kandidat NIP', color: '#57D9A3', bg: '#E3FCEF' },
  { username: 'fudhol', displayName: 'Fudhol', role: 'Kandidat NIP', color: '#00B8D9', bg: '#E6FCFF' },
];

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

// Helper ambil semua anggota squad (termasuk yang ditambahkan Admin)
function getSquadMembers() {
  let list = [...SQUAD_MEMBERS];
  try {
    const custom = JSON.parse(localStorage.getItem('cpns_custom_squad') || '[]');
    if (Array.isArray(custom)) {
      custom.forEach(c => {
        if (!list.some(m => m.username === c.username)) {
          list.push(c);
        }
      });
    }
  } catch (e) {}
  return list;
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
      color: '#10B981',
      bg: '#D1FAE5',
      isAdmin: true,
      loginAt: new Date().toISOString()
    };

    localStorage.setItem('cpns_auth_user', JSON.stringify(adminPayload));
    initUserProfileData('admin', 'Administrator CPNS');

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
  const member = allMembers.find(m => m.username.toLowerCase() === enteredUsername);
  let expectedPassword = getUserPassword(enteredUsername);

  // Jika password berbeda di lokal, sinkronkan pengecekan ke Supabase jika baru saja diubah oleh Admin
  if (enteredPassword !== expectedPassword && typeof fetchProfileFromSupabase === 'function') {
    try {
      const remote = await fetchProfileFromSupabase(enteredUsername);
      if (remote && remote.password) {
        expectedPassword = remote.password;
        try {
          const creds = JSON.parse(localStorage.getItem('cpns_user_credentials') || '{}');
          creds[enteredUsername.toLowerCase()] = remote.password;
          localStorage.setItem('cpns_user_credentials', JSON.stringify(creds));
        } catch (e) {}
      }
    } catch (e) {}
  }

  if (!member || enteredPassword !== expectedPassword) {
    showAlert('Username atau password salah. Pastikan kamu anggota resmi VIRAL CPNS SQUAD atau Admin.');
    passwordInput.value = '';
    passwordInput.focus();
    return;
  }

  // Berhasil Login!
  setMascotSpeech(`Yey! Selamat datang kembali, <b>${member.displayName}</b>! 🎉`, 'happy');

  const authPayload = {
    username: member.username,
    displayName: member.displayName,
    role: member.role,
    avatarColor: member.color,
    avatarBg: member.bg,
    loginAt: new Date().toISOString()
  };

  localStorage.setItem('cpns_auth_user', JSON.stringify(authPayload));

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
      streakDays: 1,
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
