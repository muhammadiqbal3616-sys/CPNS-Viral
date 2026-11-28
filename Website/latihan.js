/**
 * VIRAL CPNS SQUAD - Latihan Soal Engine
 * 3 Mode: Cepat (Quick Drill), Normal (Topic Practice), Survival Mode
 */

// 1. Global State
let activeUser = null;
let currentMode = 'CEPAT'; // 'CEPAT', 'NORMAL', 'SURVIVAL'

// Subtopics Metadata per Pilar
const SUBTOPICS_BY_PILAR = {
  DASAR: [
    { id: 'pecahan_dasar', name: '🍰 Operasi Pecahan Murni', desc: 'Murni Hitungan Pecahan Biasa, Campuran, KPK Penyebut, dan Bentuk Desimal (30 Soal)' },
    { id: 'penjumlahan', name: '➕ Penjumlahan Bersusun', desc: 'Operasi Penjumlahan Bersusun ke Bawah & Teknik Menyimpan (Carrying)' },
    { id: 'pengurangan', name: '➖ Pengurangan Bersusun', desc: 'Operasi Pengurangan Bersusun ke Bawah & Teknik Meminjam (Borrowing)' },
    { id: 'perkalian', name: '✖️ Perkalian Bersusun', desc: 'Operasi Perkalian Bersusun ke Bawah per Digit & Pergeseran Puluhan' },
    { id: 'pembagian', name: '➗ Pembagian Bersusun (Porogapit)', desc: 'Pembagian Bersusun ke Bawah (Bagi, Kali, Kurang, Turunkan Angka)' },
    { id: 'ALL', name: '🎲 Semua Operasi Dasar (Campuran)', desc: 'Kombinasi acak latihan operasi dasar matematika' }
  ],
  TIU: [
    { id: 'operasi_pecahan', name: '🍰 Operasi Pecahan Murni', desc: 'Murni Operasi Hitung Pecahan Biasa, Campuran, Desimal & Persen (Tanpa Soal Cerita / Tabel)' },
    { id: 'silogisme_kuantor', name: '⚖️ Silogisme & Hukum Kuantor', desc: 'Hukum Kuantor Universal & Eksistensial, Penarikan Kesimpulan, Modus Ponens/Tollens' },
    { id: 'hitung_aljabar', name: '🔢 Aljabar & Perbandingan', desc: 'Operasi Aljabar, Persamaan Linier & Kuadrat, Eksponen, Perbandingan Kuantitatif' },
    { id: 'soal_cerita', name: '📊 Soal Cerita & Aritmetika Sosial', desc: 'Kecepatan-Jarak-Waktu, Perbandingan Senilai & Berbalik Nilai, Laba/Rugi' },
    { id: 'analitis', name: '🧩 Penalaran Analitis & Urutan Posisi', desc: 'Urutan Posisi Duduk, Jadwal, Peringkat & Perbandingan Kuantitatif' },
    { id: 'analogi_kata', name: '🔗 Analogi Kata', desc: 'Hubungan Hubungan Makna Antarkata & Pasangan Logis' },
    { id: 'deret_angka', name: '📈 Deret Angka & Huruf', desc: 'Pola Barisan Bilangan & Deret Aritmetika/Geometri' },
    { id: 'figural', name: '🔲 Kemampuan Figural', desc: 'Analogi Gambar, Serial Gambar & Ketidaksamaan Pola' },
    { id: 'ALL', name: '🎲 Semua Sub-Materi TIU (Campuran)', desc: 'Kombinasi acak butir soal TIU dari seluruh paket bank soal' }
  ],
  TWK: [
    { id: 'pilar_negara', name: '🏛️ Pilar Negara (Pancasila & UUD 1945)', desc: 'Pengamalan 5 Sila Pancasila, Butir Konstitusi, NKRI, Bhinneka Tunggal Ika' },
    { id: 'nasionalisme', name: '🇮🇩 Nasionalisme & Persatuan Bangsa', desc: 'Cinta Tanah Air, Integrasi Nasional, Semangat Kebangsaan' },
    { id: 'bela_negara', name: '🛡️ Bela Negara & Pertahanan', desc: 'Hak & Kewajiban Warga Negara, Sikap Bela Negara, Penanganan Ancaman' },
    { id: 'integritas', name: '⚖️ Integritas & Anti-Korupsi', desc: 'Kejujuran ASN, Kode Etik, Transparansi & Nilai Integritas KPK' },
    { id: 'bahasa_indonesia', name: '📖 Bahasa Indonesia', desc: 'EYD/PUEBI, Kalimat Efektif, Ide Pokok Paragraf & Struktur Makna' },
    { id: 'sejarah_kebangsaan', name: '📜 Sejarah & Tokoh Perjuangan', desc: 'Peristiwa BPUPKI, PPKI, Sumpah Pemuda & Tokoh Kemerdekaan' },
    { id: 'ALL', name: '🎲 Semua Sub-Materi TWK (Campuran)', desc: 'Kombinasi acak butir soal TWK dari seluruh paket bank soal' }
  ],
  TKP: [
    { id: 'pelayanan_publik', name: '🤝 Pelayanan Publik', desc: 'Orientasi Kepuasan Masyarakat, Solutif, Ramah & Bertanggung Jawab' },
    { id: 'jejaring_kerja', name: '🌐 Jejaring Kerja & Kolaborasi', desc: 'Kerja Sama Tim, Komunikasi Efektif, Sinergi & Koordinasi' },
    { id: 'anti_radikalisme', name: '🛡️ Anti Radikalisme', desc: 'Pencegahan Intoleransi, Deteksi Dini Ekstremisme & Moderasi Beragama' },
    { id: 'tik', name: '💻 TIK (Teknologi Informasi & Komunikasi)', desc: 'Adaptasi Teknologi Digital, Efisiensi Kerja & Inovasi Sistem' },
    { id: 'sosial_budaya', name: '👥 Sosial Budaya & Keberagaman', desc: 'Toleransi Multikultural, Adaptasi Lingkungan & Penghormatan Adat' },
    { id: 'profesionalisme', name: '💼 Profesionalisme & Kinerja', desc: 'Integritas Jabatan, Disiplin Kerja & Kinerja Unggul ASN' },
    { id: 'ALL', name: '🎲 Semua Sub-Materi TKP (Campuran)', desc: 'Kombinasi acak butir soal TKP dari seluruh paket bank soal' }
  ]
};

// Normal Mode (Sub-Materi) Config
let normalPilar = 'TIU';
let normalSubtopic = 'silogisme_kuantor';
let normalCount = 10;

// Survival Mode Config
let survivalPilar = 'ALL'; // 'ALL', 'TIU', 'TWK', 'TKP'
let survivalSubtopic = 'ALL';
const SURVIVAL_MAX_HEARTS = 3;
const SURVIVAL_TIME_PER_Q = 45;
let survivalHearts = SURVIVAL_MAX_HEARTS;
let survivalTimer = SURVIVAL_TIME_PER_Q;
let survivalInterval = null;
let survivalStreak = 0;

// Active Drill Session State
let sessionQuestions = [];
let sessionCurrentIndex = 0;
let sessionCorrectCount = 0;
let sessionEarnedExp = 0;
let isOptionLocked = false;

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

    // Load survival record
    loadSurvivalRecord();
  }

  // Populate sub-materi selector awal (TIU untuk Latihan, ALL untuk Survival)
  populateSubtopicOptions('TIU');
  populateSurvivalSubtopicOptions('ALL');
});

function loadSurvivalRecord() {
  if (!activeUser) return;
  const key = `cpns_survival_record_${activeUser.username}`;
  const best = parseInt(localStorage.getItem(key)) || 0;
  const label = document.getElementById('survivalRecordLabel');
  if (label) label.innerHTML = `Rekor Terbaik: <b>${best} Soal Beruntun</b>`;
}

// 3. Konfigurasi Mode Normal (Sub-Materi Terarah)
function setNormalPilar(pilar, btn) {
  normalPilar = pilar;
  btn.parentElement.querySelectorAll('.btn-sub-pill').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  populateSubtopicOptions(pilar);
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
    const pool = getSubtopicPool(pilar, sub.id);
    const opt = document.createElement('option');
    opt.value = sub.id;
    opt.textContent = `${sub.name} (${pool.length} Soal)`;
    select.appendChild(opt);
  });

  // Default selection jika TIU: silogisme_kuantor
  if (pilar === 'TIU') {
    normalSubtopic = 'silogisme_kuantor';
  } else {
    normalSubtopic = subtopics[0]?.id || 'ALL';
  }
  select.value = normalSubtopic;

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

  const pool = getSubtopicPool(normalPilar, normalSubtopic);
  const previewEl = document.getElementById('drillSelectionPreviewText');
  if (previewEl && current) {
    const cleanSubName = current.name.replace(/^[^\s]+\s/, '');
    previewEl.textContent = `${normalPilar} • ${cleanSubName} • ${normalCount} Nomor (Tersedia ${pool.length} Butir)`;
  }
}

// 4. Konfigurasi Survival Mode (Pilar & Sub-Materi)
function setSurvivalPilar(pilar, btn) {
  survivalPilar = pilar;
  btn.parentElement.querySelectorAll('.btn-sub-pill').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  populateSurvivalSubtopicOptions(pilar);
}

function populateSurvivalSubtopicOptions(pilar) {
  const select = document.getElementById('survivalSubtopicSelect');
  if (!select) return;

  select.innerHTML = '';

  if (pilar === 'ALL') {
    const opt = document.createElement('option');
    opt.value = 'ALL';
    const total = getMasterPool().length;
    opt.textContent = `🎲 Semua Pilar & Sub-Materi Campuran (${total} Soal)`;
    select.appendChild(opt);
    survivalSubtopic = 'ALL';
  } else {
    // Tambah opsi "Semua Sub-Materi [Pilar] (Campuran)"
    const pilarPool = getSubtopicPool(pilar, 'ALL');
    const optAll = document.createElement('option');
    optAll.value = 'ALL';
    optAll.textContent = `🎲 Semua Sub-Materi ${pilar} Campuran (${pilarPool.length} Soal)`;
    select.appendChild(optAll);

    const subtopics = SUBTOPICS_BY_PILAR[pilar] || [];
    subtopics.filter(s => s.id !== 'ALL').forEach(sub => {
      const pool = getSubtopicPool(pilar, sub.id);
      const opt = document.createElement('option');
      opt.value = sub.id;
      opt.textContent = `${sub.name} (${pool.length} Soal)`;
      select.appendChild(opt);
    });

    survivalSubtopic = 'ALL';
  }

  select.value = survivalSubtopic;
  updateSurvivalPreview();
}

function onSurvivalSubtopicChange() {
  const select = document.getElementById('survivalSubtopicSelect');
  if (!select) return;
  survivalSubtopic = select.value;
  updateSurvivalPreview();
}

function updateSurvivalPreview() {
  const previewEl = document.getElementById('survivalSelectionPreviewText');
  if (!previewEl) return;

  if (survivalPilar === 'ALL') {
    const total = getMasterPool().length;
    previewEl.textContent = `Campuran Semua Pilar (DASAR, TIU, TWK, TKP) • ${total} Soal Tersedia`;
  } else {
    const subtopics = SUBTOPICS_BY_PILAR[survivalPilar] || [];
    const current = subtopics.find(s => s.id === survivalSubtopic);
    const subName = (survivalSubtopic === 'ALL') 
      ? `Semua Sub-Materi ${survivalPilar} (Campuran)` 
      : (current ? current.name.replace(/^[^\s]+\s/, '') : survivalSubtopic);
    const pool = (survivalSubtopic === 'ALL') ? getSubtopicPool(survivalPilar, 'ALL') : getSubtopicPool(survivalPilar, survivalSubtopic);
    previewEl.textContent = `${survivalPilar} • ${subName} • ${pool.length} Soal Tersedia`;
  }
}

// 5. Start Mode Normal (Latihan Sub-Materi)
function startNormalMode() {
  currentMode = 'NORMAL';
  const pool = getSubtopicPool(normalPilar, normalSubtopic);
  if (pool.length === 0) {
    alert('Tidak ada butir soal tersedia untuk sub-materi ini.');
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
  const subName = curSub ? curSub.name.replace(/^[^\s]+\s/, '') : 'SUB-MATERI';

  document.getElementById('sessionModeBadge').innerText = `LATIHAN SUB-MATERI: ${normalPilar} • ${subName.toUpperCase()}`;
  document.getElementById('survivalIndicators').style.display = 'none';

  enterDrillView();
  loadDrillQuestion(0);
}

// 6. Start Survival Mode (Endless Challenge)
function startSurvivalMode() {
  currentMode = 'SURVIVAL';

  let pool = [];
  if (survivalPilar === 'ALL') {
    pool = getMasterPool();
  } else {
    pool = (survivalSubtopic === 'ALL') ? getSubtopicPool(survivalPilar, 'ALL') : getSubtopicPool(survivalPilar, survivalSubtopic);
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

  let badgeTitle = 'SURVIVAL MODE 🔥';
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

  document.getElementById('sessionModeBadge').innerText = badgeTitle;
  document.getElementById('survivalIndicators').style.display = 'flex';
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
  document.getElementById('drillResultView').style.display = 'none';
  document.getElementById('latihanBody').className = 'state-select-mode';
  loadSurvivalRecord();
}

function exitDrillSession() {
  if (confirm('Keluar dari sesi latihan ini sekarang?')) {
    backToModeSelection();
  }
}

// 9. Load & Render Soal Drill
function loadDrillQuestion(index) {
  if (index >= sessionQuestions.length) {
    finishDrillSession();
    return;
  }

  sessionCurrentIndex = index;
  isOptionLocked = false;

  const q = sessionQuestions[index];
  const qNum = index + 1;

  // Header info
  const progressText = document.getElementById('sessionProgressText');
  if (currentMode === 'SURVIVAL') {
    progressText.innerText = `Streak: ${survivalStreak} Soal • No. ${qNum}`;
  } else {
    progressText.innerText = `Soal ${qNum} dari ${sessionQuestions.length}`;
  }

  document.getElementById('drillCatTag').innerText = q.kategori;
  const topicLabel = q.subKategoriNama ? `${q.kategori} • ${q.subKategoriNama}` : (q.namaKategori || 'Sub-Materi');
  document.getElementById('drillTopicName').innerText = topicLabel;
  document.getElementById('drillQuestionText').innerHTML = q.pertanyaan;

  // Hide feedback box
  document.getElementById('drillFeedbackBox').style.display = 'none';

  // Render Options
  const optionsList = document.getElementById('drillOptionsList');
  optionsList.innerHTML = '';
  const letters = ['A', 'B', 'C', 'D', 'E'];

  q.pilihan.forEach((choiceHtml, i) => {
    const choiceNum = i + 1;
    const opt = document.createElement('div');
    opt.className = 'drill-option';
    opt.dataset.choice = choiceNum;

    opt.innerHTML = `
      <div class="drill-option-badge">${letters[i]}</div>
      <div class="drill-option-text">${choiceHtml}</div>
    `;

    opt.addEventListener('click', () => handleOptionClick(choiceNum, opt));
    optionsList.appendChild(opt);
  });

  // Render Rumus Matematika & Pecahan (KaTeX / Math Formatter)
  renderMathFormulas(document.querySelector('.drill-card'));

  // Survival Timer per soal
  if (currentMode === 'SURVIVAL') {
    startSurvivalTimer();
  }
}

// 10. Handler Klik Opsi Jawaban
function handleOptionClick(selectedChoice, optionElement) {
  if (isOptionLocked) return;
  isOptionLocked = true;
  clearInterval(survivalInterval);

  const q = sessionQuestions[sessionCurrentIndex];
  const isTKP = (q.kategori === 'TKP');
  const isCorrect = (selectedChoice === q.kunci);

  // Lock options
  document.querySelectorAll('.drill-option').forEach(el => el.classList.add('locked'));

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

  // Update button text jika soal terakhir
  const btnNext = document.getElementById('btnNextDrill');
  if (currentMode !== 'SURVIVAL' && sessionCurrentIndex === sessionQuestions.length - 1) {
    btnNext.innerHTML = `<span>Lihat Hasil Akhir</span> <i class="fa-solid fa-trophy"></i>`;
  } else {
    btnNext.innerHTML = `<span>Lanjut ke Soal Berikutnya</span> <i class="fa-solid fa-arrow-right"></i>`;
  }
}

// 11. Next Drill Question
function nextDrillQuestion() {
  if (currentMode === 'SURVIVAL') {
    if (survivalHearts <= 0) {
      finishDrillSession();
      return;
    }
    // Jika soal habis, shuffle lagi endless sesuai pilihan pilar & sub-materi survival
    if (sessionCurrentIndex + 1 >= sessionQuestions.length) {
      const pool = (survivalPilar === 'ALL') ? getMasterPool() : ((survivalSubtopic === 'ALL') ? getSubtopicPool(survivalPilar, 'ALL') : getSubtopicPool(survivalPilar, survivalSubtopic));
      sessionQuestions = shuffleArray(pool);
      loadDrillQuestion(0);
      return;
    }
  }

  loadDrillQuestion(sessionCurrentIndex + 1);
}

// 12. Survival Mode Hearts & Timer
function startSurvivalTimer() {
  clearInterval(survivalInterval);
  survivalTimer = SURVIVAL_TIME_PER_Q;
  const label = document.getElementById('survivalTimerSeconds');
  if (label) label.innerText = `${survivalTimer}s`;

  survivalInterval = setInterval(() => {
    survivalTimer--;
    if (label) label.innerText = `${survivalTimer}s`;

    if (survivalTimer <= 0) {
      clearInterval(survivalInterval);
      alert('Waktu 45 detik untuk soal ini habis! Anda kehilangan 1 nyawa 💔');
      loseHeart();
      // Auto highlight & buka pembahasan
      const q = sessionQuestions[sessionCurrentIndex];
      const correctEl = document.querySelector(`.drill-option[data-choice="${q.kunci}"]`);
      if (correctEl) correctEl.classList.add('correct');
      nextDrillQuestion();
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

  const total = (currentMode === 'SURVIVAL') ? (sessionCurrentIndex + 1) : sessionQuestions.length;
  const accuracy = Math.round((sessionCorrectCount / Math.max(1, total)) * 100);

  document.getElementById('metricAccuracy').innerText = `${accuracy}%`;
  document.getElementById('metricScore').innerText = `${sessionCorrectCount} / ${total}`;
  document.getElementById('metricExp').innerText = `+${sessionEarnedExp} EXP`;

  const title = document.getElementById('drillResultTitle');
  const sub = document.getElementById('drillResultSubtitle');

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

  // Tambahkan EXP ke profil
  if (activeUser && sessionEarnedExp > 0) {
    const profileKey = `cpns_profile_${activeUser.username}`;
    let profile = localStorage.getItem(profileKey);
    if (profile) {
      let pData = JSON.parse(profile);
      pData.currentExp = (pData.currentExp || 0) + sessionEarnedExp;
      pData.totalQuestionsSolved = (pData.totalQuestionsSolved || 0) + total;
      pData.totalCorrect = (pData.totalCorrect || 0) + sessionCorrectCount;

      while (pData.currentExp >= (pData.nextLevelExp || 100)) {
        pData.level = (pData.level || 1) + 1;
        pData.nextLevelExp = pData.level * 150;
      }
      localStorage.setItem(profileKey, JSON.stringify(pData));
      if (typeof syncProfileToSupabase === 'function') {
        syncProfileToSupabase(pData);
      }
    }
  }

  // Tampilkan Screen Hasil
  document.getElementById('drillResultView').style.display = 'flex';
}

function repeatCurrentDrill() {
  document.getElementById('drillResultView').style.display = 'none';
  if (currentMode === 'NORMAL') startNormalMode();
  else startSurvivalMode();
}

// 14. Helpers & Master Pool (990 Soal)
function getMasterPool() {
  if (typeof ALL_DRILL_QUESTIONS !== 'undefined' && Array.isArray(ALL_DRILL_QUESTIONS) && ALL_DRILL_QUESTIONS.length > 0) {
    return ALL_DRILL_QUESTIONS;
  }
  if (typeof TRYOUT_QUESTIONS !== 'undefined' && Array.isArray(TRYOUT_QUESTIONS)) {
    return TRYOUT_QUESTIONS;
  }
  return [];
}

function getSubtopicPool(pilar, subtopicId) {
  const master = getMasterPool();
  let pool = master.filter(q => q.kategori === pilar);
  if (subtopicId && subtopicId !== 'ALL') {
    pool = pool.filter(q => q.subKategori === subtopicId);
  }
  return pool;
}

function getFilteredPool(filter) {
  const master = getMasterPool();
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

