/**
 * VIRAL CPNS SQUAD - Latihan Soal Engine
 * 3 Mode: Cepat (Quick Drill), Normal (Topic Practice), Survival Mode
 */

// 1. Global State
let activeUser = null;
let currentMode = 'CEPAT'; // 'CEPAT', 'NORMAL', 'SURVIVAL'

// Subtopics Metadata per Pilar (Default pertama selalu "ALL" / SEMUA)
const SUBTOPICS_BY_PILAR = {
  ALL: [
    { id: 'ALL', name: '🎲 Semua Pilar & Sub-Materi (Campuran)', desc: 'Kombinasi acak butir soal dari seluruh pilar materi (DASAR, TIU, TWK, TKP)' }
  ],
  DASAR: [
    { id: 'ALL', name: '🎲 Semua Operasi Dasar (Campuran)', desc: 'Kombinasi acak latihan seluruh operasi dasar matematika' },
    { id: 'pecahan_dasar', name: '🍰 Operasi Pecahan Murni', desc: 'Murni Hitungan Pecahan Biasa, Campuran, KPK Penyebut, dan Bentuk Desimal (30 Soal)' },
    { id: 'penjumlahan', name: '➕ Penjumlahan Bersusun', desc: 'Operasi Penjumlahan Bersusun ke Bawah & Teknik Menyimpan (Carrying)' },
    { id: 'pengurangan', name: '➖ Pengurangan Bersusun', desc: 'Operasi Pengurangan Bersusun ke Bawah & Teknik Meminjam (Borrowing)' },
    { id: 'perkalian', name: '✖️ Perkalian Bersusun', desc: 'Operasi Perkalian Bersusun ke Bawah per Digit & Pergeseran Puluhan' },
    { id: 'pembagian', name: '➗ Pembagian Bersusun (Porogapit)', desc: 'Pembagian Bersusun ke Bawah (Bagi, Kali, Kurang, Turunkan Angka)' }
  ],
  TIU: [
    { id: 'ALL', name: '🎲 Semua Sub-Materi TIU (Campuran)', desc: 'Kombinasi acak butir soal TIU (Penalaran & Perhitungan) dari seluruh paket bank soal' },
    { id: 'tiu_penalaran', name: '🧠 1. Soal Penalaran (Logika) — Semua', desc: 'Seluruh soal Penalaran/Logika TIU: Analogi, Silogisme & Argumen, Analitis, dan Figural' },
    { id: 'tiu_perhitungan', name: '🧮 2. Soal Perhitungan (Numerik) — Semua', desc: 'Seluruh soal Perhitungan TIU: Pecahan, Berhitung Cepat/Estimasi, Deret/Pola, Kecukupan Data, dan Soal Cerita' },
    { id: 'analogi_kata', name: '🔗 [Penalaran] Analogi Kata & Kalimat', desc: 'Hubungan makna 2 kata, 3 kata, dan padanan hubungan kalimat logis' },
    { id: 'silogisme_kuantor', name: '⚖️ [Penalaran] Silogisme, Kuantor & Argumen', desc: 'Hukum kuantor, penarikan kesimpulan, modus ponens/tollens, serta evaluasi argumen & kesimpulan' },
    { id: 'analitis', name: '🧩 [Penalaran] Penalaran Analitis & Urutan Posisi', desc: 'Urutan posisi duduk, meja bundar, jadwal, rute jalur, dan pengelompokan bersyarat' },
    { id: 'figural', name: '🔲 [Penalaran] Kemampuan Figural', desc: 'Analogi gambar, ketidaksamaan pola (odd one out), dan serial gambar' },
    { id: 'operasi_pecahan', name: '🍰 [Perhitungan] Operasi Pecahan, Desimal & Persen', desc: 'Operasi hitung pecahan biasa, campuran, desimal, dan persentase' },
    { id: 'hitung_aljabar', name: '🔢 [Perhitungan] Berhitung Cepat, Estimasi & Ekuivalensi', desc: 'Estimasi pecahan bilangan besar, ekuivalensi perkalian/pembagian, dan hitung cepat' },
    { id: 'deret_angka', name: '📈 [Perhitungan] Deret Angka & Pola Bilangan', desc: 'Barisan angka bertingkat, selang-seling, suku ke-n, serta pola tabel/kotak bilangan' },
    { id: 'kecukupan_data', name: '⚖️ [Perhitungan] Perbandingan Kuantitatif & Kecukupan Data', desc: 'Hubungan kuantitas X vs Y dan kecukupan pernyataan (1) & (2)' },
    { id: 'soal_cerita', name: '📊 [Perhitungan] Soal Cerita & Perbandingan', desc: 'Perbandingan senilai & berbalik nilai, kecepatan-jarak-waktu, proyek pekerja, dan aritmetika sosial' }
  ],
  TWK: [
    { id: 'ALL', name: '🎲 Semua Sub-Materi TWK (Campuran)', desc: 'Kombinasi acak butir soal TWK dari seluruh paket bank soal' },
    { id: 'pilar_negara', name: '🏛️ Pilar Negara (Pancasila & UUD 1945)', desc: 'Pengamalan 5 Sila Pancasila, Butir Konstitusi, NKRI, Bhinneka Tunggal Ika' },
    { id: 'nasionalisme', name: '🇮🇩 Nasionalisme & Persatuan Bangsa', desc: 'Cinta Tanah Air, Integrasi Nasional, Semangat Kebangsaan' },
    { id: 'bela_negara', name: '🛡️ Bela Negara & Pertahanan', desc: 'Hak & Kewajiban Warga Negara, Sikap Bela Negara, Penanganan Ancaman' },
    { id: 'integritas', name: '⚖️ Integritas & Anti-Korupsi', desc: 'Kejujuran ASN, Kode Etik, Transparansi & Nilai Integritas KPK' },
    { id: 'bahasa_indonesia', name: '📖 Bahasa Indonesia', desc: 'EYD/PUEBI, Kalimat Efektif, Ide Pokok Paragraf & Struktur Makna' },
    { id: 'sejarah_kebangsaan', name: '📜 Sejarah & Tokoh Perjuangan', desc: 'Peristiwa BPUPKI, PPKI, Sumpah Pemuda & Tokoh Kemerdekaan' }
  ],
  TKP: [
    { id: 'ALL', name: '🎲 Semua Sub-Materi TKP (Campuran)', desc: 'Kombinasi acak butir soal TKP dari seluruh paket bank soal' },
    { id: 'pelayanan_publik', name: '🤝 Pelayanan Publik', desc: 'Orientasi Kepuasan Masyarakat, Solutif, Ramah & Bertanggung Jawab' },
    { id: 'jejaring_kerja', name: '🌐 Jejaring Kerja & Kolaborasi', desc: 'Kerja Sama Tim, Komunikasi Efektif, Sinergi & Koordinasi' },
    { id: 'anti_radikalisme', name: '🛡️ Anti Radikalisme', desc: 'Pencegahan Intoleransi, Deteksi Dini Ekstremisme & Moderasi Beragama' },
    { id: 'tik', name: '💻 TIK (Teknologi Informasi & Komunikasi)', desc: 'Adaptasi Teknologi Digital, Efisiensi Kerja & Inovasi Sistem' },
    { id: 'sosial_budaya', name: '👥 Sosial Budaya & Keberagaman', desc: 'Toleransi Multikultural, Adaptasi Lingkungan & Penghormatan Adat' },
    { id: 'profesionalisme', name: '💼 Profesionalisme & Kinerja', desc: 'Integritas Jabatan, Disiplin Kerja & Kinerja Unggul ASN' }
  ]
};

// Normal Mode (Sub-Materi) Config (Default submateri: SEMUA / ALL)
let normalPilar = 'ALL';
let normalSubtopic = 'ALL';
let normalVerification = 'ALL'; // 'ALL', 'VERIFIED', 'UNVERIFIED'
let normalCount = 10;

// Survival Mode Config (Default submateri: SEMUA / ALL)
let survivalPilar = 'ALL';
let survivalSubtopic = 'ALL';
let survivalVerification = 'ALL'; // 'ALL', 'VERIFIED', 'UNVERIFIED'
const SURVIVAL_MAX_HEARTS = 3;
let survivalTimePerQuestion = 45; // 15, 30, 45, 60 (1m), 120 (2m), 180 (3m)
let survivalHearts = SURVIVAL_MAX_HEARTS;
let survivalTimer = survivalTimePerQuestion;
let survivalInterval = null;
let survivalStreak = 0;

// Time Attack Mode Config (3m, 5m, 10m) (Default submateri: SEMUA / ALL)
let timeAttackDuration = 300; // in seconds: 180 (3m), 300 (5m), 600 (10m)
let timeAttackPilar = 'ALL';
let timeAttackSubtopic = 'ALL';
let timeAttackVerification = 'ALL'; // 'ALL', 'VERIFIED', 'UNVERIFIED'
let timeAttackTimer = 300;
let timeAttackInterval = null;
let timeAttackQuestionsAnswered = 0;

// Active Drill Session State
let sessionQuestions = [];
let sessionCurrentIndex = 0;
let sessionCorrectCount = 0;
let sessionAttemptsLog = [];
let questionRenderedAtMs = Date.now();
let sessionEarnedExp = 0;
let isOptionLocked = false;

function isLatihanSpecialUser() {
  if (typeof canCurrentUserAccessVerified === 'function') {
    return canCurrentUserAccessVerified();
  }
  return true;
}

function applyLatihanRoleRestrictions() {
  if (isLatihanSpecialUser()) return;

  // Pelajar Biasa: tidak dapat memilih filter verified/unverified & tidak melihat badge status
  normalVerification = 'UNVERIFIED';
  survivalVerification = 'UNVERIFIED';
  timeAttackVerification = 'UNVERIFIED';

  ['btnNormalVerVERIFIED', 'btnTAVerVERIFIED', 'btnSurvVerVERIFIED'].forEach(btnId => {
    const btn = document.getElementById(btnId);
    if (btn) {
      const container = btn.closest('.sub-filter-group') || btn.closest('.config-group') || (btn.parentElement && btn.parentElement.parentElement);
      if (container) container.style.display = 'none';
    }
  });

  const statusBadge = document.getElementById('drillStatusBadge');
  if (statusBadge) statusBadge.style.display = 'none';
}

// 2. Inisialisasi DOM
document.addEventListener('DOMContentLoaded', () => {
  // Load Auth User
  const rawAuth = localStorage.getItem('cpns_auth_user');
  if (rawAuth) {
    activeUser = JSON.parse(rawAuth);
    const nameLabel = document.getElementById('latihanUserName');
    const avatarCircle = document.getElementById('latihanAvatarCircle');
    if (nameLabel && activeUser.displayName) nameLabel.innerText = activeUser.displayName;
    if (avatarCircle && activeUser.displayName) {
      avatarCircle.innerText = activeUser.displayName.charAt(0).toUpperCase();
      if (activeUser.avatarColor) avatarCircle.style.background = activeUser.avatarColor;
    }

    // Load survival & time attack records
    loadSurvivalRecord();
    loadTimeAttackRecord();
  }

  // Terapkan pembatasan UI & data berdasarkan Role Level (Pelajar Biasa vs Pelajar Spesial)
  applyLatihanRoleRestrictions();

  // Populate sub-materi selector awal (Default SEMUA / ALL)
  populateSubtopicOptions(normalPilar);
  populateSurvivalSubtopicOptions('ALL');
  populateTimeAttackSubtopicOptions('ALL');
  loadTimeAttackRecord();
});

function loadSurvivalRecord() {
  if (!activeUser) return;
  const key = `cpns_survival_record_${activeUser.username}`;
  const best = parseInt(localStorage.getItem(key)) || 0;
  const label = document.getElementById('survivalRecordLabel');
  if (label) label.innerHTML = `Rekor Terbaik: <b>${best} Soal Beruntun</b>`;
}

function loadTimeAttackRecord() {
  const username = activeUser ? activeUser.username : 'guest';
  const key = `cpns_ta_record_${timeAttackDuration}_${username}`;
  const best = parseInt(localStorage.getItem(key)) || 0;
  const label = document.getElementById('timeAttackRecordLabel');
  const durMinutes = Math.round(timeAttackDuration / 60);
  if (label) label.innerHTML = `Rekor Terbaik (${durMinutes}m): <b>${best} Soal Terjawab</b>`;
}

// 3. Konfigurasi Mode Normal (Sub-Materi Terarah)
function setNormalPilar(pilar, btn) {
  normalPilar = pilar;
  btn.parentElement.querySelectorAll('.btn-sub-pill').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  populateSubtopicOptions(pilar);
}

function setNormalVerification(status, btn) {
  normalVerification = status;
  btn.parentElement.querySelectorAll('.btn-sub-pill').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  populateSubtopicOptions(normalPilar);
}

function setNormalCount(count, btn) {
  normalCount = count;
  btn.parentElement.querySelectorAll('.btn-sub-pill').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  updateSubtopicDescAndPreview();
}

function populateSubtopicOptions(pilar) {
  const select = document.getElementById('normalSubtopicSelect');
  if (!select) return;

  const subtopics = SUBTOPICS_BY_PILAR[pilar] || [];
  select.innerHTML = '';

  subtopics.forEach(sub => {
    const pool = getSubtopicPool(pilar, sub.id, normalVerification);
    const opt = document.createElement('option');
    opt.value = sub.id;
    opt.textContent = `${sub.name} (${pool.length} Soal)`;
    select.appendChild(opt);
  });

  // Nilai default mutlak SEMUA (ALL)
  normalSubtopic = 'ALL';
  select.value = 'ALL';

  updateSubtopicDescAndPreview();
}

function onSubtopicSelectChange() {
  const select = document.getElementById('normalSubtopicSelect');
  if (!select) return;
  normalSubtopic = select.value;
  updateSubtopicDescAndPreview();
}

function updateSubtopicDescAndPreview() {
  const subtopics = SUBTOPICS_BY_PILAR[normalPilar] || [];
  const current = subtopics.find(s => s.id === normalSubtopic) || subtopics[0];
  const descEl = document.getElementById('subtopicChipDesc');
  if (descEl && current) {
    descEl.textContent = current.desc;
  }

  const pool = getSubtopicPool(normalPilar, normalSubtopic, normalVerification);
  const previewEl = document.getElementById('drillSelectionPreviewText');
  if (previewEl && current) {
    const cleanSubName = current.name.replace(/^[^\s]+\s/, '');
    const pilarLabel = normalPilar === 'ALL' ? 'Semua Pilar' : normalPilar;
    if (isLatihanSpecialUser()) {
      const verLabel = normalVerification === 'ALL'
        ? 'Keduanya'
        : (normalVerification === 'VERIFIED' ? 'Verified Resmi' : 'Draft / Unverified');
      previewEl.textContent = `${pilarLabel} • ${cleanSubName} • ${verLabel} • ${normalCount} Nomor (Tersedia ${pool.length} Butir)`;
    } else {
      previewEl.textContent = `${pilarLabel} • ${cleanSubName} • ${normalCount} Nomor (Tersedia ${pool.length} Butir)`;
    }
  }
}

// 4. Konfigurasi Survival Mode (Pilar & Sub-Materi)
function setSurvivalPilar(pilar, btn) {
  survivalPilar = pilar;
  btn.parentElement.querySelectorAll('.btn-sub-pill').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  populateSurvivalSubtopicOptions(pilar);
}

function setSurvivalVerification(status, btn) {
  survivalVerification = status;
  btn.parentElement.querySelectorAll('.btn-sub-pill').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  populateSurvivalSubtopicOptions(survivalPilar);
}

function populateSurvivalSubtopicOptions(pilar) {
  const select = document.getElementById('survivalSubtopicSelect');
  if (!select) return;

  select.innerHTML = '';

  if (pilar === 'ALL') {
    const opt = document.createElement('option');
    opt.value = 'ALL';
    const total = getMasterPool(survivalVerification).length;
    opt.textContent = `🎲 Semua Pilar & Sub-Materi Campuran (${total} Soal)`;
    select.appendChild(opt);
    survivalSubtopic = 'ALL';
  } else {
    // Tambah opsi default "Semua Sub-Materi [Pilar] (Campuran)" di posisi teratas
    const pilarPool = getSubtopicPool(pilar, 'ALL', survivalVerification);
    const optAll = document.createElement('option');
    optAll.value = 'ALL';
    optAll.textContent = `🎲 Semua Sub-Materi ${pilar} Campuran (${pilarPool.length} Soal)`;
    select.appendChild(optAll);

    const subtopics = SUBTOPICS_BY_PILAR[pilar] || [];
    subtopics.filter(s => s.id !== 'ALL').forEach(sub => {
      const pool = getSubtopicPool(pilar, sub.id, survivalVerification);
      const opt = document.createElement('option');
      opt.value = sub.id;
      opt.textContent = `${sub.name} (${pool.length} Soal)`;
      select.appendChild(opt);
    });

    survivalSubtopic = 'ALL';
  }

  select.value = 'ALL';
  updateSurvivalPreview();
}

function onSurvivalSubtopicChange() {
  const select = document.getElementById('survivalSubtopicSelect');
  if (!select) return;
  survivalSubtopic = select.value;
  updateSurvivalPreview();
}

function setSurvivalDuration(seconds, btn) {
  survivalTimePerQuestion = seconds;
  if (btn && btn.parentElement) {
    btn.parentElement.querySelectorAll('.btn-sub-pill').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }

  const badgeHeader = document.getElementById('survivalBadgeHeader');
  let durLabel = seconds < 60 ? `${seconds}s` : `${seconds / 60}m`;
  if (badgeHeader) badgeHeader.innerText = `3 Nyawa • ${durLabel} / Soal`;

  updateSurvivalPreview();
}

function updateSurvivalPreview() {
  const previewEl = document.getElementById('survivalSelectionPreviewText');
  if (!previewEl) return;

  const verLabel = isLatihanSpecialUser()
    ? (survivalVerification === 'ALL' ? ' • Keduanya' : (survivalVerification === 'VERIFIED' ? ' • Verified' : ' • Draft'))
    : '';

  const durText = survivalTimePerQuestion < 60 
    ? `${survivalTimePerQuestion} Detik/Soal` 
    : `${survivalTimePerQuestion / 60} Menit/Soal`;

  if (survivalPilar === 'ALL') {
    const total = getMasterPool(survivalVerification).length;
    previewEl.textContent = `Campuran Semua Pilar (DASAR, TIU, TWK, TKP) • ${durText}${verLabel} • ${total} Soal Tersedia`;
  } else {
    const subtopics = SUBTOPICS_BY_PILAR[survivalPilar] || [];
    const current = subtopics.find(s => s.id === survivalSubtopic);
    const subName = (survivalSubtopic === 'ALL') 
      ? `Semua Sub-Materi ${survivalPilar} (Campuran)` 
      : (current ? current.name.replace(/^[^\s]+\s/, '') : survivalSubtopic);
    const pool = (survivalSubtopic === 'ALL') 
      ? getSubtopicPool(survivalPilar, 'ALL', survivalVerification) 
      : getSubtopicPool(survivalPilar, survivalSubtopic, survivalVerification);
    previewEl.textContent = `${survivalPilar} • ${subName} • ${durText}${verLabel} • ${pool.length} Soal Tersedia`;
  }
}

// 4b. Konfigurasi Mode Time Attack (Durasi, Pilar & Sub-Materi)
function setTimeAttackDuration(seconds, btn) {
  timeAttackDuration = seconds;
  btn.parentElement.querySelectorAll('.btn-sub-pill').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  const durMinutes = Math.round(seconds / 60);
  const durLabel = document.getElementById('taDurationLabel');
  if (durLabel) durLabel.innerText = `${durMinutes} Menit (${seconds} Detik)`;

  loadTimeAttackRecord();
  updateTimeAttackPreview();
}

function setTimeAttackVerification(status, btn) {
  timeAttackVerification = status;
  btn.parentElement.querySelectorAll('.btn-sub-pill').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  populateTimeAttackSubtopicOptions(timeAttackPilar);
}

function setTimeAttackPilar(pilar, btn) {
  timeAttackPilar = pilar;
  btn.parentElement.querySelectorAll('.btn-sub-pill').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  populateTimeAttackSubtopicOptions(pilar);
}

function populateTimeAttackSubtopicOptions(pilar) {
  const select = document.getElementById('timeAttackSubtopicSelect');
  if (!select) return;

  select.innerHTML = '';

  if (pilar === 'ALL') {
    const opt = document.createElement('option');
    opt.value = 'ALL';
    const total = getMasterPool(timeAttackVerification).length;
    opt.textContent = `🎲 Semua Pilar & Sub-Materi Campuran (${total} Soal)`;
    select.appendChild(opt);
    timeAttackSubtopic = 'ALL';
  } else {
    const pilarPool = getSubtopicPool(pilar, 'ALL', timeAttackVerification);
    const optAll = document.createElement('option');
    optAll.value = 'ALL';
    optAll.textContent = `🎲 Semua Sub-Materi ${pilar} Campuran (${pilarPool.length} Soal)`;
    select.appendChild(optAll);

    const subtopics = SUBTOPICS_BY_PILAR[pilar] || [];
    subtopics.filter(s => s.id !== 'ALL').forEach(sub => {
      const pool = getSubtopicPool(pilar, sub.id, timeAttackVerification);
      const opt = document.createElement('option');
      opt.value = sub.id;
      opt.textContent = `${sub.name} (${pool.length} Soal)`;
      select.appendChild(opt);
    });

    timeAttackSubtopic = 'ALL';
  }

  select.value = 'ALL';
  updateTimeAttackPreview();
}

function onTimeAttackSubtopicChange() {
  const select = document.getElementById('timeAttackSubtopicSelect');
  if (!select) return;
  timeAttackSubtopic = select.value;
  updateTimeAttackPreview();
}

function updateTimeAttackPreview() {
  const previewEl = document.getElementById('timeAttackSelectionPreviewText');
  if (!previewEl) return;

  const durMinutes = Math.round(timeAttackDuration / 60);
  const verLabel = isLatihanSpecialUser()
    ? (timeAttackVerification === 'ALL' ? ' • Keduanya' : (timeAttackVerification === 'VERIFIED' ? ' • Verified' : ' • Draft'))
    : '';

  if (timeAttackPilar === 'ALL') {
    const total = getMasterPool(timeAttackVerification).length;
    previewEl.textContent = `${durMinutes} Menit • Campuran Semua Pilar${verLabel} • ${total} Soal Siap`;
  } else {
    const subtopics = SUBTOPICS_BY_PILAR[timeAttackPilar] || [];
    const current = subtopics.find(s => s.id === timeAttackSubtopic);
    const subName = (timeAttackSubtopic === 'ALL') 
      ? `Semua Sub-Materi ${timeAttackPilar} (Campuran)` 
      : (current ? current.name.replace(/^[^\s]+\s/, '') : timeAttackSubtopic);
    const pool = (timeAttackSubtopic === 'ALL') 
      ? getSubtopicPool(timeAttackPilar, 'ALL', timeAttackVerification) 
      : getSubtopicPool(timeAttackPilar, timeAttackSubtopic, timeAttackVerification);
    previewEl.textContent = `${durMinutes} Menit • ${timeAttackPilar} • ${subName}${verLabel} • ${pool.length} Soal Tersedia`;
  }
}

// 4.1 Modal Konfirmasi Mulai Latihan & Estimasi Reward EXP
let pendingLatihanMode = null;

function openConfirmLatihanModal(mode) {
  pendingLatihanMode = mode;
  const modal = document.getElementById('confirmStartLatihanModal');
  const title = document.getElementById('modalLatihanTitle');
  const desc = document.getElementById('modalLatihanDesc');
  const rewardLabel = document.getElementById('latihanRewardExpLabel');
  const capLabel = document.getElementById('latihanDailyCapLabel');
  const modeTag = document.getElementById('latihanModeBelajarTag');

  let baseReward = 25;
  if (mode === 'NORMAL') {
    if (normalCount >= 20) baseReward = 40;
    else if (normalCount >= 10) baseReward = 25;
    else baseReward = 15;
    if (title) title.innerText = 'Mulai Latihan Sub-Materi?';
    if (desc) desc.innerText = `Kamu akan mengerjakan ${normalCount} butir soal latihan terarah.`;
  } else if (mode === 'TIME_ATTACK') {
    baseReward = 15;
    if (title) title.innerText = 'Mulai Time Attack Challenge?';
    if (desc) desc.innerText = `Selesaikan sebanyak mungkin soal dalam waktu ${Math.round(timeAttackDuration / 60)} menit!`;
  } else if (mode === 'SURVIVAL') {
    baseReward = 15;
    if (title) title.innerText = 'Mulai Survival Mode?';
    if (desc) desc.innerText = `Uji ketahanan! Jawab benar tanpa henti dengan 3 nyawa.`;
  }

  if (rewardLabel) rewardLabel.innerText = `+${baseReward} EXP`;

  // Fetch status kuota harian dari server database
  if (activeUser) {
    fetch(`/api/daily-status?username=${encodeURIComponent(activeUser.username)}`)
      .then(r => r.json())
      .then(data => {
        const remaining = data.remainingExpCap !== undefined ? data.remainingExpCap : 400;
        if (capLabel) capLabel.innerText = `Sisa Kuota Harian: ${remaining} / ${data.dailyCap || 400} EXP`;
        if (modeTag) {
          if (remaining <= 0) {
            modeTag.innerText = 'Mode Murni Belajar';
            modeTag.style.background = '#F3F4F6';
            modeTag.style.color = '#4B5563';
          } else {
            modeTag.innerText = `Dapat +${Math.min(baseReward, remaining)} EXP`;
            modeTag.style.background = '#FFEDD5';
            modeTag.style.color = '#C2410C';
          }
        }
      })
      .catch(() => {
        if (capLabel) capLabel.innerText = 'Tersinkronisasi ke server database';
      });
  }

  if (modal) modal.style.display = 'flex';
}
window.openConfirmLatihanModal = openConfirmLatihanModal;

function closeConfirmLatihanModal() {
  const modal = document.getElementById('confirmStartLatihanModal');
  if (modal) modal.style.display = 'none';
  pendingLatihanMode = null;
}
window.closeConfirmLatihanModal = closeConfirmLatihanModal;

function executeConfirmedLatihan() {
  const mode = pendingLatihanMode;
  closeConfirmLatihanModal();
  if (mode === 'NORMAL') startNormalMode();
  else if (mode === 'TIME_ATTACK') startTimeAttackMode();
  else if (mode === 'SURVIVAL') startSurvivalMode();
}
window.executeConfirmedLatihan = executeConfirmedLatihan;

// 5. Start Mode Normal (Latihan Sub-Materi)
function startNormalMode() {
  sessionAttemptsLog = [];
  currentMode = 'NORMAL';
  const pool = getSubtopicPool(normalPilar, normalSubtopic, normalVerification);
  if (pool.length === 0) {
    alert('Tidak ada butir soal tersedia untuk kombinasi filter ini.');
    return;
  }

  // Ambil N butir soal (3, 10, atau 30)
  const targetCount = Math.min(normalCount, pool.length);
  sessionQuestions = shuffleArray(pool).slice(0, targetCount);
  sessionCurrentIndex = 0;
  sessionCorrectCount = 0;
  sessionEarnedExp = 0;

  const subtopics = SUBTOPICS_BY_PILAR[normalPilar] || [];
  const curSub = subtopics.find(s => s.id === normalSubtopic);
  const subName = (normalSubtopic === 'ALL')
    ? 'SEMUA SUB-MATERI'
    : (curSub ? curSub.name.replace(/^[^\s]+\s/, '').toUpperCase() : 'SUB-MATERI');

  const verBadge = (!isLatihanSpecialUser() || normalVerification === 'ALL') ? '' : (normalVerification === 'VERIFIED' ? ' • VERIFIED' : ' • UNVERIFIED');
  const pilarName = normalPilar === 'ALL' ? 'SEMUA PILAR' : normalPilar;

  const badge = document.getElementById('sessionModeBadge');
  badge.className = 'drill-mode-badge';
  badge.style.background = '';
  badge.style.color = '';
  badge.innerText = `LATIHAN: ${pilarName} • ${subName}${verBadge}`;

  document.getElementById('survivalIndicators').style.display = 'none';
  document.getElementById('timeAttackIndicators').style.display = 'none';

  enterDrillView();
  loadDrillQuestion(0);
}

// 6. Start Time Attack Mode (Speed Run: 3m, 5m, 10m)
function startTimeAttackMode() {
  sessionAttemptsLog = [];
  currentMode = 'TIME_ATTACK';

  let pool = [];
  if (timeAttackPilar === 'ALL') {
    pool = getMasterPool(timeAttackVerification);
  } else if (timeAttackSubtopic === 'ALL') {
    pool = getSubtopicPool(timeAttackPilar, 'ALL', timeAttackVerification);
  } else {
    pool = getSubtopicPool(timeAttackPilar, timeAttackSubtopic, timeAttackVerification);
  }

  if (pool.length === 0) {
    alert('Tidak ada butir soal tersedia untuk filter Time Attack ini.');
    return;
  }

  sessionQuestions = shuffleArray(pool); // Endless randomized queue
  sessionCurrentIndex = 0;
  sessionCorrectCount = 0;
  sessionEarnedExp = 0;
  sessionQuestions = shuffleArray(pool); // Endless randomized queue
  sessionCurrentIndex = 0;
  sessionCorrectCount = 0;
  sessionEarnedExp = 0;
  timeAttackQuestionsAnswered = 0;
  timeAttackTimer = timeAttackDuration;

  const durMinutes = Math.round(timeAttackDuration / 60);
  let badgeTitle = `TIME ATTACK ⚡ (${durMinutes} MENIT)`;
  if (timeAttackPilar === 'ALL') {
    badgeTitle += ' • CAMPURAN';
  } else if (timeAttackSubtopic === 'ALL') {
    badgeTitle += ` • ${timeAttackPilar}`;
  } else {
    const subtopics = SUBTOPICS_BY_PILAR[timeAttackPilar] || [];
    const cur = subtopics.find(s => s.id === timeAttackSubtopic);
    const sName = cur ? cur.name.replace(/^[^\s]+\s/, '') : timeAttackSubtopic;
    badgeTitle += ` • ${timeAttackPilar} (${sName.toUpperCase()})`;
  }

  const verBadge = (!isLatihanSpecialUser() || timeAttackVerification === 'ALL') ? '' : (timeAttackVerification === 'VERIFIED' ? ' • VERIFIED' : ' • UNVERIFIED');
  badgeTitle += verBadge;

  const badge = document.getElementById('sessionModeBadge');
  badge.className = 'drill-mode-badge';
  badge.style.background = 'rgba(0, 180, 216, 0.15)';
  badge.style.color = '#0077B6';
  badge.innerText = badgeTitle;

  document.getElementById('survivalIndicators').style.display = 'none';
  document.getElementById('timeAttackIndicators').style.display = 'flex';
  updateTimeAttackCounterDisplay();
  updateTimeAttackTimerDisplay();

  enterDrillView();
  startTimeAttackGlobalTimer();
  loadDrillQuestion(0);
}

function updateTimeAttackCounterDisplay() {
  const el = document.getElementById('taAnsweredCountDisplay');
  if (el) el.innerText = `${timeAttackQuestionsAnswered} Soal`;
}

function updateTimeAttackTimerDisplay() {
  const el = document.getElementById('timeAttackTimerDisplay');
  const timerBox = document.getElementById('taTimerBox');
  if (!el) return;

  const m = Math.floor(timeAttackTimer / 60);
  const s = timeAttackTimer % 60;
  el.innerText = `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;

  if (timerBox) {
    if (timeAttackTimer <= 30 && timeAttackTimer > 0) {
      timerBox.classList.add('urgent');
    } else {
      timerBox.classList.remove('urgent');
    }
  }
}

function startTimeAttackGlobalTimer() {
  clearInterval(timeAttackInterval);
  updateTimeAttackTimerDisplay();

  timeAttackInterval = setInterval(() => {
    timeAttackTimer--;
    updateTimeAttackTimerDisplay();

    if (timeAttackTimer <= 0) {
      clearInterval(timeAttackInterval);
      setTimeout(() => {
        alert('⏰ WAKTU HABIS! Sesi Time Attack kamu telah selesai.');
        finishDrillSession();
      }, 150);
    }
  }, 1000);
}

// 7. Start Survival Mode (Endless Challenge)
function startSurvivalMode() {
  sessionAttemptsLog = [];
  currentMode = 'SURVIVAL';

  let pool = [];
  if (survivalPilar === 'ALL') {
    pool = getMasterPool(survivalVerification);
  } else if (survivalSubtopic === 'ALL') {
    pool = getSubtopicPool(survivalPilar, 'ALL', survivalVerification);
  } else {
    pool = getSubtopicPool(survivalPilar, survivalSubtopic, survivalVerification);
  }

  if (pool.length === 0) {
    alert('Tidak ada butir soal tersedia untuk kombinasi materi survival ini.');
    return;
  }

  sessionQuestions = shuffleArray(pool); // Endless randomized queue
  sessionCurrentIndex = 0;
  sessionCorrectCount = 0;
  sessionEarnedExp = 0;
  survivalHearts = SURVIVAL_MAX_HEARTS;
  survivalStreak = 0;

  const durLabel = survivalTimePerQuestion < 60 ? `${survivalTimePerQuestion}s` : `${survivalTimePerQuestion / 60}m`;
  let badgeTitle = `SURVIVAL MODE 🔥 (${durLabel}/SOAL)`;
  if (survivalPilar === 'ALL') {
    badgeTitle += ' (SEMUA PILAR)';
  } else if (survivalSubtopic === 'ALL') {
    badgeTitle += ` (${survivalPilar} • CAMPURAN)`;
  } else {
    const subtopics = SUBTOPICS_BY_PILAR[survivalPilar] || [];
    const cur = subtopics.find(s => s.id === survivalSubtopic);
    const sName = cur ? cur.name.replace(/^[^\s]+\s/, '') : survivalSubtopic;
    badgeTitle += ` (${survivalPilar} • ${sName.toUpperCase()})`;
  }

  const verBadge = (!isLatihanSpecialUser() || survivalVerification === 'ALL') ? '' : (survivalVerification === 'VERIFIED' ? ' • VERIFIED' : ' • UNVERIFIED');
  badgeTitle += verBadge;

  const badge = document.getElementById('sessionModeBadge');
  badge.className = 'drill-mode-badge';
  badge.style.background = '';
  badge.style.color = '';
  badge.innerText = badgeTitle;

  document.getElementById('survivalIndicators').style.display = 'flex';
  document.getElementById('timeAttackIndicators').style.display = 'none';
  updateHeartsUI();

  enterDrillView();
  loadDrillQuestion(0);
}

// 8. View Switcher
function enterDrillView() {
  document.getElementById('latihanBody').className = 'state-drill-active';
}

function backToModeSelection() {
  clearInterval(survivalInterval);
  clearInterval(timeAttackInterval);
  document.getElementById('drillResultView').style.display = 'none';
  document.getElementById('latihanBody').className = 'state-select-mode';
  loadSurvivalRecord();
  loadTimeAttackRecord();
}

function exitDrillSession() {
  const isTimeAttack = (currentMode === 'TIME_ATTACK');
  const msg = isTimeAttack 
    ? 'Akhiri sesi Time Attack dan lihat hasil rekap perolehan skor?' 
    : 'Keluar dari sesi latihan ini sekarang?';

  if (confirm(msg)) {
    clearInterval(survivalInterval);
    clearInterval(timeAttackInterval);
    if (isTimeAttack || sessionCorrectCount > 0 || (currentMode === 'SURVIVAL' && survivalStreak > 0)) {
      finishDrillSession();
    } else {
      backToModeSelection();
    }
  }
}

// Helper: Pastikan bar tombol "Kunci Jawaban" selalu tersedia di DOM (anti-stuck jika HTML ter-cache)
function ensureDrillConfirmBar() {
  let confirmBar = document.getElementById('drillConfirmBar');
  let btnConfirm = document.getElementById('btnConfirmDrillAnswer');

  if (!confirmBar || !btnConfirm) {
    const optionsList = document.getElementById('drillOptionsList');
    if (optionsList && optionsList.parentNode) {
      if (!confirmBar) {
        confirmBar = document.createElement('div');
        confirmBar.className = 'drill-confirm-bar';
        confirmBar.id = 'drillConfirmBar';
        confirmBar.style.cssText = 'display: flex; justify-content: flex-end; margin-top: 1.25rem;';
        optionsList.parentNode.insertBefore(confirmBar, optionsList.nextSibling);
      }
      if (!btnConfirm) {
        btnConfirm = document.createElement('button');
        btnConfirm.type = 'button';
        btnConfirm.className = 'btn-confirm-drill';
        btnConfirm.id = 'btnConfirmDrillAnswer';
        btnConfirm.disabled = true;
        btnConfirm.style.cssText = 'display: inline-flex; align-items: center; justify-content: center; gap: 0.6rem; padding: 0.85rem 2rem; border-radius: 9999px; border: none; background: #E5E7EB; color: #9CA3AF; font-weight: 800; font-size: 0.95rem; cursor: not-allowed; transition: all 0.2s cubic-bezier(0.2, 0.8, 0.2, 1);';
        btnConfirm.innerHTML = '<span>Pilih Jawaban Dulu</span> <i class="fa-solid fa-check"></i>';
        btnConfirm.addEventListener('click', confirmSelectedDrillChoice);
        confirmBar.innerHTML = '';
        confirmBar.appendChild(btnConfirm);
      }
    }
  }
  return { confirmBar, btnConfirm };
}

// 9. Load & Render Soal Drill
function loadDrillQuestion(index) {
  if (index >= sessionQuestions.length) {
    finishDrillSession();
    return;
  }

  sessionCurrentIndex = index;
  isOptionLocked = false;
  selectedOptionChoice = null;

  // Reset Tombol Kunci Jawaban (buat otomatis jika belum ada di DOM)
  const { confirmBar, btnConfirm } = ensureDrillConfirmBar();
  if (confirmBar) confirmBar.style.display = 'flex';
  if (btnConfirm) {
    btnConfirm.disabled = true;
    btnConfirm.style.background = '#E5E7EB';
    btnConfirm.style.color = '#9CA3AF';
    btnConfirm.style.cursor = 'not-allowed';
    btnConfirm.innerHTML = `<span>Pilih Jawaban Dulu</span> <i class="fa-solid fa-check"></i>`;
  }

  const q = sessionQuestions[index];
  const qNum = index + 1;
  questionRenderedAtMs = Date.now();

  // Header info
  const progressText = document.getElementById('sessionProgressText');
  if (currentMode === 'SURVIVAL') {
    progressText.innerText = `Streak: ${survivalStreak} Soal • No. ${qNum}`;
  } else if (currentMode === 'TIME_ATTACK') {
    progressText.innerText = `Soal No. ${timeAttackQuestionsAnswered + 1} (Terjawab: ${timeAttackQuestionsAnswered})`;
  } else {
    progressText.innerText = `Soal ${qNum} dari ${sessionQuestions.length}`;
  }

  document.getElementById('drillCatTag').innerText = q.kategori;
  const topicLabel = (q.kategori === 'TIU' && q.tiuKelompokNama && q.subKategoriNama)
    ? `TIU • ${q.tiuKelompokNama} › ${q.subKategoriNama}`
    : (q.subKategoriNama ? `${q.kategori} • ${q.subKategoriNama}` : (q.namaKategori || 'Sub-Materi'));
  document.getElementById('drillTopicName').innerText = topicLabel;
  document.getElementById('drillQuestionText').innerHTML = q.pertanyaan;

  // Status badge (Verified vs Unverified) — HANYA ditampilkan untuk Pelajar Spesial / Admin
  const statusBadge = document.getElementById('drillStatusBadge');
  if (statusBadge) {
    if (isLatihanSpecialUser()) {
      const isQVerified = (q.isVerified !== false);
      statusBadge.style.display = '';
      statusBadge.className = `q-status-badge ${isQVerified ? 'badge-verified' : 'badge-unverified'}`;
      statusBadge.innerHTML = isQVerified 
        ? '<i class="fa-solid fa-circle-check"></i> Verified' 
        : '<i class="fa-solid fa-flask-vial"></i> Unverified / Draft';
    } else {
      statusBadge.style.display = 'none';
    }
  }

  // Hide feedback box
  document.getElementById('drillFeedbackBox').style.display = 'none';

  // Render Options
  const optionsList = document.getElementById('drillOptionsList');
  optionsList.innerHTML = '';
  const letters = ['A', 'B', 'C', 'D', 'E'];

  // Deteksi apakah opsi berupa gambar (Soal Figural TIU)
  const hasImageOptions = q.pilihan && q.pilihan.some(p => typeof p === 'string' && p.includes('<img'));
  optionsList.classList.toggle('image-choices-grid', !!hasImageOptions);

  q.pilihan.forEach((choiceHtml, i) => {
    const choiceNum = i + 1;
    const opt = document.createElement('div');
    opt.className = 'drill-option';
    opt.dataset.choice = choiceNum;

    // Bersihkan inline width:100% pada tag img opsi
    let cleanChoiceHtml = choiceHtml;
    if (typeof cleanChoiceHtml === 'string' && cleanChoiceHtml.includes('<img')) {
      cleanChoiceHtml = cleanChoiceHtml.replace(/width:\s*100%/gi, 'width:auto');
    }

    opt.innerHTML = `
      <div class="drill-option-badge">${letters[i]}</div>
      <div class="drill-option-text">${cleanChoiceHtml}</div>
    `;

    opt.addEventListener('click', () => selectDrillChoice(choiceNum, opt));
    optionsList.appendChild(opt);
  });

  // Render Rumus Matematika & Pecahan (KaTeX / Math Formatter)
  renderMathFormulas(document.querySelector('.drill-card'));

  // Survival Timer per soal
  if (currentMode === 'SURVIVAL') {
    startSurvivalTimer();
  }
}

// 9.1 Seleksi Pilihan Opsi (Cegah Misklik & Tombol Kunci Jawaban)
let selectedOptionChoice = null;

function selectDrillChoice(choiceNum, optionElement) {
  if (isOptionLocked) return;
  selectedOptionChoice = choiceNum;

  // Highlight opsi terpilih, hilangkan dari yang lain
  document.querySelectorAll('.drill-option').forEach(el => el.classList.remove('selected'));
  if (optionElement) optionElement.classList.add('selected');

  // Aktifkan Tombol Kunci Jawaban (pastikan elemen selalu ada)
  const { confirmBar, btnConfirm } = ensureDrillConfirmBar();
  if (confirmBar) confirmBar.style.display = 'flex';
  if (btnConfirm) {
    btnConfirm.disabled = false;
    btnConfirm.style.background = 'linear-gradient(135deg, #FF7A45, #EA580C)';
    btnConfirm.style.color = '#FFFFFF';
    btnConfirm.style.cursor = 'pointer';
    const letter = ['A', 'B', 'C', 'D', 'E'][choiceNum - 1];
    btnConfirm.innerHTML = `<span>Kunci Jawaban (${letter})</span> <i class="fa-solid fa-check"></i>`;
  }
}
window.selectDrillChoice = selectDrillChoice;

function confirmSelectedDrillChoice() {
  if (!selectedOptionChoice || isOptionLocked) return;
  const optEl = document.querySelector(`.drill-option[data-choice="${selectedOptionChoice}"]`);
  handleOptionClick(selectedOptionChoice, optEl);
}
window.confirmSelectedDrillChoice = confirmSelectedDrillChoice;

// 10. Handler Klik Opsi Jawaban
function handleOptionClick(selectedChoice, optionElement) {
  if (isOptionLocked) return;
  isOptionLocked = true;
  clearInterval(survivalInterval);

  // Sembunyikan Tombol Kunci setelah dikunci
  const confirmBar = document.getElementById('drillConfirmBar');
  if (confirmBar) confirmBar.style.display = 'none';

  const q = sessionQuestions[sessionCurrentIndex];
  const isTKP = (q.kategori === 'TKP');
  const isCorrect = (selectedChoice === q.kunci);

  // Lock options
  document.querySelectorAll('.drill-option').forEach(el => el.classList.add('locked'));

  if (currentMode === 'TIME_ATTACK') {
    timeAttackQuestionsAnswered++;
    updateTimeAttackCounterDisplay();
  }

  const feedbackBox = document.getElementById('drillFeedbackBox');
  const feedbackBanner = document.getElementById('feedbackBanner');
  const feedbackIcon = document.getElementById('feedbackIcon');
  const feedbackTitle = document.getElementById('feedbackTitle');
  const feedbackDesc = document.getElementById('feedbackDesc');
  const discussionContent = document.getElementById('discussionContent');

  if (isTKP) {
    // Mode TKP: selalu beri poin (skala 1-5)
    const dist = Math.abs(selectedChoice - q.kunci);
    const score = (selectedChoice === q.kunci) ? 5 : Math.max(1, 5 - dist);

    optionElement.classList.add('correct');
    optionElement.innerHTML += `<span class="tkp-score-pill score-${score}">Poin: ${score}</span>`;

    feedbackBanner.className = 'feedback-banner tkp';
    feedbackIcon.innerHTML = `<i class="fa-solid fa-star"></i>`;
    feedbackTitle.innerText = `Poin Diperoleh: +${score}`;
    feedbackDesc.innerText = (score === 5) 
      ? 'Hebat! Anda memilih opsi bernilai 5 poin sempurna.' 
      : `Opsi ini bernilai ${score} poin. Simak pembahasannya di bawah.`;

    sessionCorrectCount++;
    sessionEarnedExp += (score * 2);

    if (currentMode === 'SURVIVAL') {
      if (score >= 4) {
        survivalStreak++;
      } else {
        loseHeart();
      }
    }
  } else {
    // Mode TWK & TIU
    if (isCorrect) {
      optionElement.classList.add('correct');
      feedbackBanner.className = 'feedback-banner correct';
      feedbackIcon.innerHTML = `<i class="fa-solid fa-circle-check"></i>`;
      feedbackTitle.innerText = 'Jawabanmu Benar! 🎯';
      feedbackDesc.innerText = `Mantap! Kunci jawaban adalah Opsi ${getLetter(q.kunci)}.`;

      sessionCorrectCount++;
      sessionEarnedExp += 10;

      // Beri Damage ke Raid Boss Mingguan Grup
      if (typeof attackGroupBoss === 'function' && activeUser && activeUser.username) {
        attackGroupBoss(null, activeUser.username, activeUser.displayName || activeUser.username, 25, `Latihan Soal ${q.kategori || 'SKD'}`);
      }

      if (currentMode === 'SURVIVAL') {
        survivalStreak++;
      }
    } else {
      optionElement.classList.add('wrong');
      
      // Highlight kunci yang benar
      const correctEl = document.querySelector(`.drill-option[data-choice="${q.kunci}"]`);
      if (correctEl) correctEl.classList.add('correct');

      feedbackBanner.className = 'feedback-banner wrong';
      feedbackIcon.innerHTML = `<i class="fa-solid fa-circle-xmark"></i>`;
      feedbackTitle.innerText = 'Kurang Tepat';
      feedbackDesc.innerText = `Kunci jawaban yang tepat adalah Opsi ${getLetter(q.kunci)}.`;

      if (currentMode === 'SURVIVAL') {
        loseHeart();
      }
    }
  }

  // Isi pembahasan
  discussionContent.innerHTML = q.pembahasan || '<p>Tidak ada pembahasan tambahan.</p>';
  renderMathFormulas(discussionContent);
  feedbackBox.style.display = 'block';

  // Catat telemetri butir soal untuk Super Analytics
  try {
    const spentSec = Math.max(1, Math.min(600, Math.round((Date.now() - (questionRenderedAtMs || Date.now())) / 1000)));
    const lettersMap = ['A', 'B', 'C', 'D', 'E'];
    const tkpScore = isTKP
      ? (selectedChoice === q.kunci ? 5 : Math.max(1, 5 - Math.abs(selectedChoice - q.kunci)))
      : (isCorrect ? 5 : 0);
    const srcType = currentMode === 'TIME_ATTACK' ? 'TIME_ATTACK' : (currentMode === 'SURVIVAL' ? 'SURVIVAL' : 'LATIHAN');
    sessionAttemptsLog.push({
      username: (activeUser && activeUser.username) || '',
      source_type: srcType,
      package_id: q.packageId || (q.isVerified === false ? 'unverified_drill' : 'verified_drill'),
      question_id: q.id !== undefined ? String(q.id) : `drill_${Date.now()}_${sessionCurrentIndex}`,
      pillar: q.kategori || 'TIU',
      sub_topic: q.subKategoriNama || q.subKategori || q.namaKategori || q.kategori || 'Umum',
      difficulty: 'MEDIUM',
      is_verified: q.isVerified !== false,
      selected_answer: lettersMap[selectedChoice - 1] || String(selectedChoice),
      correct_answer: q.kunci ? (lettersMap[q.kunci - 1] || String(q.kunci)) : null,
      is_correct: isTKP ? (tkpScore >= 5) : Boolean(isCorrect),
      is_blank: false,
      score_earned: tkpScore,
      max_score: 5,
      time_spent_seconds: spentSec,
      was_doubtful: false,
      answer_changed: false
    });
  } catch (e) {}

  // Update button text jika soal terakhir
  const btnNext = document.getElementById('btnNextDrill');
  if (currentMode === 'TIME_ATTACK') {
    btnNext.innerHTML = `<span>Lanjut ke Soal #${timeAttackQuestionsAnswered + 1} ⚡</span> <i class="fa-solid fa-bolt"></i>`;
  } else if (currentMode !== 'SURVIVAL' && sessionCurrentIndex === sessionQuestions.length - 1) {
    btnNext.innerHTML = `<span>Lihat Hasil Akhir</span> <i class="fa-solid fa-trophy"></i>`;
  } else {
    btnNext.innerHTML = `<span>Lanjut ke Soal Berikutnya</span> <i class="fa-solid fa-arrow-right"></i>`;
  }
}

// 11. Next Drill Question
function nextDrillQuestion() {
  if (currentMode === 'TIME_ATTACK') {
    if (timeAttackTimer <= 0) {
      finishDrillSession();
      return;
    }
    // Jika soal habis di queue, shuffle lagi agar endless nonstop selama waktu masih ada
    if (sessionCurrentIndex + 1 >= sessionQuestions.length) {
      let pool = [];
      if (timeAttackPilar === 'ALL') {
        pool = getMasterPool(timeAttackVerification);
      } else if (timeAttackSubtopic === 'ALL') {
        pool = getSubtopicPool(timeAttackPilar, 'ALL', timeAttackVerification);
      } else {
        pool = getSubtopicPool(timeAttackPilar, timeAttackSubtopic, timeAttackVerification);
      }
      sessionQuestions = shuffleArray(pool);
      loadDrillQuestion(0);
      return;
    }
  } else if (currentMode === 'SURVIVAL') {
    if (survivalHearts <= 0) {
      finishDrillSession();
      return;
    }
    // Jika soal habis, shuffle lagi endless sesuai pilihan pilar & sub-materi survival
    if (sessionCurrentIndex + 1 >= sessionQuestions.length) {
      const pool = (survivalPilar === 'ALL') 
        ? getMasterPool(survivalVerification) 
        : ((survivalSubtopic === 'ALL') ? getSubtopicPool(survivalPilar, 'ALL', survivalVerification) : getSubtopicPool(survivalPilar, survivalSubtopic, survivalVerification));
      sessionQuestions = shuffleArray(pool);
      loadDrillQuestion(0);
      return;
    }
  }

  loadDrillQuestion(sessionCurrentIndex + 1);
}

// Helper format waktu tampilan timer survival
function formatSurvivalTimeDisplay(seconds) {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

// 12. Survival Mode Hearts & Timer
function startSurvivalTimer() {
  clearInterval(survivalInterval);
  survivalTimer = survivalTimePerQuestion;
  const label = document.getElementById('survivalTimerSeconds');
  if (label) label.innerText = formatSurvivalTimeDisplay(survivalTimer);

  survivalInterval = setInterval(() => {
    survivalTimer--;
    if (label) label.innerText = formatSurvivalTimeDisplay(survivalTimer);

    if (survivalTimer <= 0) {
      clearInterval(survivalInterval);
      const durText = survivalTimePerQuestion < 60 ? `${survivalTimePerQuestion} detik` : `${survivalTimePerQuestion / 60} menit`;
      // Highlight kunci benar sebelum lanjut
      const q = sessionQuestions[sessionCurrentIndex];
      const correctEl = q ? document.querySelector(`.drill-option[data-choice="${q.kunci}"]`) : null;
      if (correctEl) correctEl.classList.add('correct');

      const proceedAfterTimeout = () => {
        loseHeart();
        if (survivalHearts > 0) {
          nextDrillQuestion();
        }
      };

      if (typeof window.showInAppAlert === 'function') {
        window.showInAppAlert('Waktu Soal Habis!', `Waktu ${durText} untuk soal ini habis! Anda kehilangan 1 nyawa 💔`, 'warning', proceedAfterTimeout);
      } else {
        alert(`Waktu ${durText} untuk soal ini habis! Anda kehilangan 1 nyawa 💔`);
        proceedAfterTimeout();
      }
    }
  }, 1000);
}

function loseHeart() {
  survivalHearts--;
  updateHeartsUI();

  if (survivalHearts <= 0) {
    clearInterval(survivalInterval);
    setTimeout(() => {
      alert('Semua nyawa habis! Game Over 💔');
      finishDrillSession();
    }, 400);
  }
}

function updateHeartsUI() {
  for (let i = 1; i <= 3; i++) {
    const el = document.getElementById(`heart${i}`);
    if (el) {
      if (i <= survivalHearts) {
        el.className = 'fa-solid fa-heart heart-active';
      } else {
        el.className = 'fa-solid fa-heart heart-lost';
      }
    }
  }
}

// 13. Selesai Sesi Latihan
function finishDrillSession() {
  clearInterval(survivalInterval);
  clearInterval(timeAttackInterval);

  let total = sessionQuestions.length;
  if (currentMode === 'SURVIVAL') {
    total = sessionCurrentIndex + 1;
  } else if (currentMode === 'TIME_ATTACK') {
    total = timeAttackQuestionsAnswered;
  }

  const accuracy = Math.round((sessionCorrectCount / Math.max(1, total)) * 100);

  const speedCard = document.getElementById('metricSpeedCard');
  const metricSpeed = document.getElementById('metricSpeed');
  const scoreLabel = document.getElementById('metricScoreLabel');

  const title = document.getElementById('drillResultTitle');
  const sub = document.getElementById('drillResultSubtitle');
  const resultIcon = document.getElementById('drillResultIcon');

  if (currentMode === 'TIME_ATTACK') {
    const elapsed = Math.max(1, timeAttackDuration - Math.max(0, timeAttackTimer));
    const pace = (elapsed / Math.max(1, timeAttackQuestionsAnswered)).toFixed(1);
    const durMinutes = Math.round(timeAttackDuration / 60);

    if (scoreLabel) scoreLabel.innerText = 'Total Selesai';
    document.getElementById('metricScore').innerText = `${timeAttackQuestionsAnswered} Soal`;
    document.getElementById('metricAccuracy').innerText = `${accuracy}% (${sessionCorrectCount} Benar)`;
    document.getElementById('metricExp').innerText = `+${sessionEarnedExp} EXP`;

    if (speedCard && metricSpeed) {
      speedCard.style.display = 'block';
      metricSpeed.innerText = `~${pace}s / soal`;
    }

    if (resultIcon) {
      resultIcon.innerHTML = `<i class="fa-solid fa-bolt-lightning" style="color: #00B4D8;"></i>`;
    }

    // Check & Save High-score Record
    let isNewRecord = false;
    let prevBest = 0;
    const username = activeUser ? activeUser.username : 'guest';
    const key = `cpns_ta_record_${timeAttackDuration}_${username}`;
    prevBest = parseInt(localStorage.getItem(key)) || 0;
    if (timeAttackQuestionsAnswered > prevBest) {
      localStorage.setItem(key, timeAttackQuestionsAnswered);
      isNewRecord = true;
    }

    if (isNewRecord && timeAttackQuestionsAnswered > 0) {
      title.innerText = '⚡ REKOR BARU TIME ATTACK! 🏆';
      sub.innerHTML = `Luar biasa! Dalam durasi <b>${durMinutes} menit</b> kamu memecahkan rekor kecepatan dengan menyelesaikan <b>${timeAttackQuestionsAnswered} soal</b> (Rekor lalu: ${prevBest} soal)!`;
    } else {
      title.innerText = '⚡ Time Attack Selesai!';
      sub.innerHTML = `Dalam durasi <b>${durMinutes} menit</b> kamu berhasil menyelesaikan <b>${timeAttackQuestionsAnswered} butir soal</b> (${sessionCorrectCount} benar, akurasi ${accuracy}%)!`;
    }
  } else {
    if (speedCard) speedCard.style.display = 'none';
    if (scoreLabel) scoreLabel.innerText = 'Skor Terjawab';
    if (resultIcon) {
      resultIcon.innerHTML = `<i class="fa-solid fa-trophy"></i>`;
    }

    document.getElementById('metricAccuracy').innerText = `${accuracy}%`;
    document.getElementById('metricScore').innerText = `${sessionCorrectCount} / ${total}`;
    document.getElementById('metricExp').innerText = `+${sessionEarnedExp} EXP`;

    if (currentMode === 'SURVIVAL') {
      title.innerText = 'Survival Mode Selesai!';
      sub.innerText = `Kamu berhasil bertahan hingga ${survivalStreak} soal berturut-turut!`;

      // Save record jika lebih tinggi
      if (activeUser) {
        const key = `cpns_survival_record_${activeUser.username}`;
        const prevBest = parseInt(localStorage.getItem(key)) || 0;
        if (survivalStreak > prevBest) {
          localStorage.setItem(key, survivalStreak);
        }
      }
    } else {
      title.innerText = 'Sesi Latihan Selesai!';
      sub.innerText = 'Hebat! Konsistensi latihanmu menambah poin EXP akun.';
    }
  }

  // Tambahkan EXP ke profil & Server Database
  if (activeUser && sessionEarnedExp > 0) {
    let actType = 'LATIHAN_STANDARD';
    if (currentMode === 'TIME_ATTACK' || currentMode === 'SURVIVAL') {
      actType = 'LATIHAN_SPRINT';
    } else if (total >= 15) {
      actType = 'LATIHAN_MARATHON';
    } else if (total >= 10) {
      actType = 'LATIHAN_STANDARD';
    } else {
      actType = 'LATIHAN_SPRINT';
    }

    try {
      fetch('/api/award-exp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: activeUser.username,
          activityType: actType
        })
      }).then(res => res.json()).then(result => {
        if (result && result.success) {
          if (result.awardedExp > 0) {
            console.log(`⚡ [Database Server] Latihan +${result.awardedExp} EXP diberikan! (Total: ${result.totalExp} EXP, Lv. ${result.level})`);
          } else if (result.modeBelajarMurni) {
            console.log(`ℹ️ [Database Server] Batas Daily Cap (400 EXP) hari ini telah tercapai.`);
          }
        }
      }).catch(err => console.warn('EXP award exception:', err));
    } catch (e) {}

    const profileKey = `cpns_profile_${activeUser.username}`;
    let pData = {};
    try { pData = JSON.parse(localStorage.getItem(profileKey) || '{}'); } catch (e) {}
    pData.username = activeUser.username;
    pData.displayName = pData.displayName || activeUser.displayName;
    pData.totalQuestionsSolved = (pData.totalQuestionsSolved || 0) + total;
    pData.totalCorrect = (pData.totalCorrect || 0) + sessionCorrectCount;
    if (currentMode === 'SURVIVAL' && typeof survivalStreak !== 'undefined') {
      pData.survivalBestStreak = Math.max(pData.survivalBestStreak || 0, survivalStreak);
    }
    localStorage.setItem(profileKey, JSON.stringify(pData));

    if (typeof RpgXpEngine !== 'undefined') {
      RpgXpEngine.awardExp({
        username: activeUser.username,
        requestedExp: sessionEarnedExp,
        source: currentMode || 'LATIHAN',
        showOverlay: true
      });
    } else {
      pData.currentExp = (pData.currentExp || 0) + sessionEarnedExp;
      while (pData.currentExp >= (pData.nextLevelExp || 120)) {
        pData.level = (pData.level || 1) + 1;
        pData.nextLevelExp = pData.level * 150;
      }
      localStorage.setItem(profileKey, JSON.stringify(pData));
      if (typeof syncProfileToSupabase === 'function') syncProfileToSupabase(pData);
    }

    if (true) {

      // Simpan riwayat sesi latihan untuk analitik profil multi-source (Local + Supabase Cloud)
      try {
        const histKey = `cpns_latihan_history_${activeUser.username}`;
        let lHist = JSON.parse(localStorage.getItem(histKey) || '[]');
        const modeTitle = currentMode === 'TIME_ATTACK' ? 'Time Attack' : (currentMode === 'SURVIVAL' ? 'Survival Mode' : 'Latihan Soal Adaptif');
        const durSec = currentMode === 'TIME_ATTACK' ? Math.max(1, timeAttackDuration - Math.max(0, timeAttackTimer)) : (total * 45);
        const activePilar = currentMode === 'SURVIVAL'
          ? (survivalPilar || 'ALL')
          : (currentMode === 'TIME_ATTACK' ? (timeAttackPilar || 'ALL') : (typeof selectedPilar !== 'undefined' ? selectedPilar : 'ALL'));
        const activeSubtopic = currentMode === 'SURVIVAL'
          ? (survivalSubtopic || 'ALL')
          : (currentMode === 'TIME_ATTACK' ? (timeAttackSubtopic || 'ALL') : 'ALL');
        const taMinutes = currentMode === 'TIME_ATTACK' ? Math.round((timeAttackDuration || 300) / 60) : null;
        const survStreakFinal = currentMode === 'SURVIVAL' ? Math.max(survivalStreak || 0, sessionCorrectCount || 0) : null;

        const lEntry = {
          id: 'lat_' + Date.now(),
          sourceType: 'LATIHAN_DRILL',
          mode: currentMode,
          category: activePilar === 'ALL' ? 'MIX' : activePilar,
          title: `Drill: ${modeTitle}${activePilar && activePilar !== 'ALL' ? ' (' + activePilar + ')' : ''}`,
          date: new Date().toISOString(),
          totalQuestions: total,
          correctCount: sessionCorrectCount,
          wrongCount: Math.max(0, total - sessionCorrectCount),
          accuracyPercent: accuracy,
          earnedExp: sessionEarnedExp,
          durationSeconds: durSec,
          survivalStreak: survStreakFinal,
          timeAttackDurationMinutes: taMinutes
        };
        lHist.unshift(lEntry);
        if (lHist.length > 50) lHist = lHist.slice(0, 50);
        localStorage.setItem(histKey, JSON.stringify(lHist));

        if (typeof recordPracticeToSupabase === 'function') {
          recordPracticeToSupabase({
            username: activeUser.username,
            mode: currentMode || 'DRILL',
            title: lEntry.title,
            category: activePilar === 'ALL' ? 'MIX' : activePilar,
            score: currentMode === 'SURVIVAL'
              ? survStreakFinal
              : (currentMode === 'TIME_ATTACK' ? sessionCorrectCount : sessionEarnedExp),
            correctCount: sessionCorrectCount,
            totalQuestions: total,
            accuracy: accuracy,
            durationSeconds: durSec,
            meta: {
              clientSessionId: lEntry.id,
              earnedExp: sessionEarnedExp,
              pillar: activePilar,
              subtopic: activeSubtopic,
              survivalStreak: survStreakFinal,
              survivalTimePerQuestion: currentMode === 'SURVIVAL' ? survivalTimePerQuestion : undefined,
              timeAttackDurationMinutes: taMinutes,
              timeAttackAnswered: currentMode === 'TIME_ATTACK' ? timeAttackQuestionsAnswered : undefined
            }
          });
        }

        // Kirim granular question_attempts ke Supabase Super Analytics
        if (typeof recordQuestionAttemptsToSupabase === 'function' && Array.isArray(sessionAttemptsLog) && sessionAttemptsLog.length > 0) {
          const rowsToSend = sessionAttemptsLog.map(item => Object.assign({}, item, {
            username: activeUser.username,
            session_id: lEntry.id
          }));
          recordQuestionAttemptsToSupabase(rowsToSend);
          sessionAttemptsLog = [];
        }
      } catch (e) {}
    }
  }

  // Tampilkan Screen Hasil
  document.getElementById('drillResultView').style.display = 'flex';
}

function repeatCurrentDrill() {
  document.getElementById('drillResultView').style.display = 'none';
  if (currentMode === 'NORMAL') startNormalMode();
  else if (currentMode === 'TIME_ATTACK') startTimeAttackMode();
  else startSurvivalMode();
}

// 14. Helpers & Master Pool (Role-Aware: Pelajar Biasa hanya mendapat Non-Verified + Dasar)
function getMasterPool(verificationFilter = 'ALL') {
  const canAccessVerified = isLatihanSpecialUser();
  let list = [];

  // 1. Soal VERIFIED (drill_bank.js) HANYA boleh masuk jika user adalah Pelajar Spesial / Admin
  if (canAccessVerified) {
    if (typeof ALL_DRILL_QUESTIONS !== 'undefined' && Array.isArray(ALL_DRILL_QUESTIONS) && ALL_DRILL_QUESTIONS.length > 0) {
      ALL_DRILL_QUESTIONS.forEach(q => {
        list.push({ ...q, isVerified: (q.isVerified !== false) });
      });
    } else if (typeof TRYOUT_QUESTIONS !== 'undefined' && Array.isArray(TRYOUT_QUESTIONS)) {
      TRYOUT_QUESTIONS.forEach(q => {
        list.push({ ...q, isVerified: (q.isVerified !== false) });
      });
    }
  }

  // 2. Tambahkan butir soal UNVERIFIED dari unverified_drill_bank.js jika tersedia
  if (typeof ALL_UNVERIFIED_DRILL_QUESTIONS !== 'undefined' && Array.isArray(ALL_UNVERIFIED_DRILL_QUESTIONS)) {
    ALL_UNVERIFIED_DRILL_QUESTIONS.forEach(q => {
      if (!list.some(existing => existing.id === q.id)) {
        list.push({ ...q, isVerified: false });
      }
    });
  }

  // 3. Tambahkan butir soal DASAR (Matematika Dasar buatan sendiri) jika belum tergabung
  if (typeof DASAR_QUESTIONS !== 'undefined' && typeof DASAR_QUESTIONS === 'object') {
    Object.keys(DASAR_QUESTIONS).forEach(k => {
      const arr = DASAR_QUESTIONS[k];
      if (Array.isArray(arr)) {
        arr.forEach(q => {
          if (!list.some(existing => existing.id === q.id)) {
            list.push({ ...q, isVerified: canAccessVerified ? true : false, isDasarLocal: true });
          }
        });
      }
    });
  }

  // 4. Tambahkan butir soal kustom dari Admin / Q-Gen
  try {
    const custom = JSON.parse(localStorage.getItem('cpns_custom_questions') || '[]');
    if (Array.isArray(custom) && custom.length > 0) {
      custom.forEach(q => {
        const isQVer = (q.isVerified === true);
        if (!canAccessVerified && isQVer) return;
        if (!list.some(existing => existing.id === q.id)) {
          list.push({ ...q, isVerified: isQVer });
        }
      });
    }
  } catch (e) {}

  // Filter butir soal yang dihapus oleh Admin
  try {
    const deleted = JSON.parse(localStorage.getItem('cpns_deleted_question_ids') || '[]');
    if (Array.isArray(deleted) && deleted.length > 0) {
      const delSet = new Set(deleted);
      list = list.filter(q => !delSet.has(q.id));
    }
  } catch (e) {}

  // Tandai approval manual admin (hanya relevan untuk Pelajar Spesial / Admin)
  if (canAccessVerified) {
    try {
      const approved = new Set(JSON.parse(localStorage.getItem('cpns_approved_question_ids') || '[]'));
      if (approved.size > 0) {
        list.forEach(q => {
          if (approved.has(q.id)) {
            q.isVerified = true;
          }
        });
      }
    } catch (e) {}
  }

  // Pelajar Biasa: tidak boleh ada soal verified sama sekali
  if (!canAccessVerified) {
    return list.filter(q => q.isVerified === false || q.isDasarLocal === true);
  }

  // Pelajar Spesial / Admin: Filter berdasarkan status Verified / Unverified / Keduanya
  if (verificationFilter === 'VERIFIED') {
    list = list.filter(q => q.isVerified === true);
  } else if (verificationFilter === 'UNVERIFIED') {
    list = list.filter(q => q.isVerified === false);
  }

  return list;
}

function getSubtopicPool(pilar, subtopicId, verificationFilter = 'ALL') {
  const master = getMasterPool(verificationFilter);
  let pool = master;
  if (pilar && pilar !== 'ALL') {
    pool = pool.filter(q => q.kategori === pilar);
  }
  if (subtopicId && subtopicId !== 'ALL') {
    if (subtopicId === 'tiu_penalaran') {
      pool = pool.filter(q => q.tiuKelompok === 'penalaran');
    } else if (subtopicId === 'tiu_perhitungan') {
      pool = pool.filter(q => q.tiuKelompok === 'perhitungan');
    } else {
      pool = pool.filter(q => q.subKategori === subtopicId);
    }
  }
  return pool;
}

function getFilteredPool(filter, verificationFilter = 'ALL') {
  const master = getMasterPool(verificationFilter);
  if (filter === 'ALL') return master;
  return master.filter(q => q.kategori === filter);
}

function shuffleArray(arr) {
  const clone = [...arr];
  for (let i = clone.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [clone[i], clone[j]] = [clone[j], clone[i]];
  }
  return clone;
}

function getLetter(num) {
  return ['A', 'B', 'C', 'D', 'E'][num - 1] || 'A';
}

function openProfileNotice() {
  document.getElementById('noticeModal').style.display = 'flex';
}

function closeNoticeModal() {
  document.getElementById('noticeModal').style.display = 'none';
}

// 15. Formatter Rumus Matematika & Pecahan (KaTeX Direct & Fallback)
function renderMathFormulas(container) {
  if (!container) return;

  // 1. Eksekusi langsung ke semua tag span.math-tex
  const mathSpans = container.querySelectorAll('.math-tex');
  mathSpans.forEach(span => {
    let raw = (span.textContent || span.innerText || '').trim();
    if (!raw) return;

    // Bersihkan delimiter LaTeX jika ada (\( \), \[ \], $$, $)
    if (raw.startsWith('\\(') && raw.endsWith('\\)')) {
      raw = raw.slice(2, -2).trim();
    } else if (raw.startsWith('\\[') && raw.endsWith('\\]')) {
      raw = raw.slice(2, -2).trim();
    } else if (raw.startsWith('$$') && raw.endsWith('$$')) {
      raw = raw.slice(2, -2).trim();
    } else if (raw.startsWith('$') && raw.endsWith('$')) {
      raw = raw.slice(1, -1).trim();
    }

    // Render menggunakan KaTeX jika tersedia
    if (typeof katex !== 'undefined') {
      try {
        // Ganti \frac dengan \dfrac agar pecahan tampil bertumpuk atas-bawah (display style)
        // dan hilangkan titik dua (:) pembagian menjadi simbol pecahan / \div
        let formattedLatex = raw
          .replace(/\\frac/g, '\\dfrac')
          .replace(/:\s*\\dfrac/g, ' \\div \\dfrac')
          .replace(/:\s*\\frac/g, ' \\div \\dfrac');

        span.innerHTML = katex.renderToString(formattedLatex, {
          throwOnError: false,
          displayMode: false
        });
        span.classList.add('katex-rendered');
        return;
      } catch (err) {
        console.warn('KaTeX render error on span:', raw, err);
      }
    }

    // Fallback format jika KaTeX tidak aktif
    span.innerHTML = formatMathStringFallback(raw);
    span.classList.add('html-math-rendered');
  });

  // 2. Scan teks sisa di luar math-tex yang mengandung delimiter math
  if (typeof renderMathInElement === 'function') {
    try {
      renderMathInElement(container, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '\\[', right: '\\]', display: true },
          { left: '\\(', right: '\\)', display: false },
          { left: '$', right: '$', display: false }
        ],
        ignoredClasses: ['katex-rendered', 'html-fraction', 'html-math-rendered'],
        throwOnError: false
      });
    } catch (e) {
      console.warn('KaTeX auto-render error:', e);
    }
  }

  // 3. Fallback traversal untuk teks sisa yang masih memiliki rumus raw
  fallbackMathParser(container);
}

function formatMathStringFallback(text) {
  return text
    .replace(/\\neq/g, '≠')
    .replace(/\\times/g, '×')
    .replace(/\\div/g, '÷')
    .replace(/\\pm/g, '±')
    .replace(/\\le/g, '≤')
    .replace(/\\ge/g, '≥')
    .replace(/\\left\(/g, '(')
    .replace(/\\right\)/g, ')')
    .replace(/\\(?:d)?frac\{([^{}]+)\}\{([^{}]+)\}/g, '<span class="html-fraction"><span class="html-num">$1</span><span class="html-denom">$2</span></span>')
    .replace(/\b(\d+)\s*\/\s*(\d+)\b/g, '<span class="html-fraction"><span class="html-num">$1</span><span class="html-denom">$2</span></span>')
    .replace(/\\\(/g, '')
    .replace(/\\\)/g, '')
    .replace(/\\ /g, ' ');
}

function fallbackMathParser(container) {
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, null, false);
  const textNodes = [];
  while (walker.nextNode()) {
    textNodes.push(walker.currentNode);
  }

  textNodes.forEach(node => {
    let text = node.nodeValue;
    if (text && (text.includes('\\frac') || text.includes('\\dfrac') || text.includes('\\neq') || text.includes('\\times') || text.includes('\\div') || text.includes('\\(') || /\b\d+\/\d+\b/.test(text))) {
      const span = document.createElement('span');
      span.innerHTML = formatMathStringFallback(text);
      if (node.parentNode) {
        node.parentNode.replaceChild(span, node);
      }
    }
  });
}

// 18. Bagikan Pembahasan Soal ke Papan Postingan Grup Belajar
window.shareCurrentQuestionToGroup = async function() {
  const q = sessionQuestions[sessionCurrentIndex];
  if (!q) return;

  if (typeof fetchUserStudyGroup !== 'function') {
    alert('Modul Grup Belajar belum siap.');
    return;
  }

  const group = await fetchUserStudyGroup(currentUser.username);
  if (!group) {
    alert('Kamu belum memiliki atau bergabung dengan grup belajar. Silakan buka menu Grup Belajar untuk bergabung.');
    return;
  }

  const optionsArr = [];
  if (Array.isArray(q.pilihan)) {
    optionsArr.push(...q.pilihan);
  } else if (q.opsi && typeof q.opsi === 'object') {
    ['A', 'B', 'C', 'D', 'E'].forEach(l => { if (q.opsi[l]) optionsArr.push(q.opsi[l]); });
  }

  const postPayload = {
    authorUsername: currentUser.username,
    authorName: currentUser.displayName || currentUser.username,
    authorRole: (group.owner_username === currentUser.username) ? 'owner' : 'member',
    postType: 'question',
    content: `Hai squad! Menurut kalian bagaimana cara tercepat atau trik nalar untuk menyelesaikan soal ini?\n\n"${q.pertanyaan || q.soal}"`,
    attachmentData: {
      pilar: `${q.kategori || 'SKD'} • ${q.sub_kategori || 'Umum'}`,
      options: optionsArr,
      explanation: q.pembahasan || ('Kunci Jawaban: Opsi ' + (q.kunci !== undefined ? String.fromCharCode(65 + Number(q.kunci)) : '-'))
    }
  };

  if (typeof createGroupFeedPost === 'function') {
    await createGroupFeedPost(group.id, postPayload);
    alert(`🎉 Soal ini berhasil dibagikan ke Feed Grup "${group.name}"! Rekan sekelasmu bisa berdiskusi dan melihat pembahasannya.`);
  } else {
    alert('Gagal membagikan ke grup.');
  }
};


