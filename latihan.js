/**
 * VIRAL CPNS SQUAD - Latihan Soal Engine
 * 3 Mode: Cepat (Quick Drill), Normal (Topic Practice), Survival Mode
 */

// 1. Global State
let activeUser = null;
let currentMode = 'CEPAT'; // 'CEPAT', 'NORMAL', 'SURVIVAL'

// Subtopics Metadata per Pilar — Standar Resmi Kepmen PANRB No. 674 Tahun 2026 (21 Submateri SKD + 5 Dasar)
const SUBTOPICS_BY_PILAR = {
  TWK: [
    { id: 'twk_nasionalisme', name: 'Nasionalisme', desc: 'Cinta tanah air, persatuan bangsa, dan semangat kebangsaan' },
    { id: 'twk_bela_negara', name: 'Bela Negara', desc: 'Hak & kewajiban warga negara, pertahanan, dan penanganan ancaman' },
    { id: 'twk_integritas', name: 'Integritas', desc: 'Kejujuran ASN, kode etik, transparansi, dan antikorupsi' },
    { id: 'twk_empat_konsensus', name: 'Empat Konsensus Kebangsaan', desc: 'Pancasila, UUD 1945, NKRI, dan Bhinneka Tunggal Ika' },
    { id: 'twk_bahasa_indonesia', name: 'Bahasa Indonesia', desc: 'EYD/PUEBI, kalimat efektif, ide pokok paragraf, dan tata bahasa' }
  ],
  TIU: [
    { id: 'tiu_verbal_silogisme', name: 'Verbal (Silogisme)', kelompok: 'penalaran', desc: 'Penarikan kesimpulan deduktif, kuantor, modus ponens/tollens' },
    { id: 'tiu_verbal_analitis', name: 'Verbal (Analitis)', kelompok: 'penalaran', desc: 'Urutan posisi, jadwal, rute jalur, dan pengelompokan bersyarat' },
    { id: 'tiu_verbal_induktif', name: 'Verbal (Penalaran Induktif)', kelompok: 'penalaran', desc: 'Evaluasi argumen, sebab-akibat, generalisasi, dan penguatan/pelemahan' },
    { id: 'tiu_numerik_berhitung', name: 'Numerik (Berhitung)', kelompok: 'perhitungan', desc: 'Operasi hitung pecahan, desimal, persen, estimasi, dan aljabar cepat' },
    { id: 'tiu_numerik_deret', name: 'Numerik (Deret Angka)', kelompok: 'perhitungan', desc: 'Barisan angka bertingkat, selang-seling, fibonaci, dan pola bilangan' },
    { id: 'tiu_numerik_perbandingan', name: 'Numerik (Perbandingan Kuantitatif)', kelompok: 'perhitungan', desc: 'Hubungan kuantitas X vs Y dan kecukupan data pernyataan' },
    { id: 'tiu_numerik_cerita', name: 'Numerik (Soal Cerita)', kelompok: 'perhitungan', desc: 'Perbandingan senilai/berbalik nilai, JKW, proyek pekerja, dan aritmetika sosial' },
    { id: 'tiu_figural_analogi', name: 'Figural (Analogi)', kelompok: 'penalaran', desc: 'Padanan hubungan perubahan antar gambar (rotasi, cermin, elemen)' },
    { id: 'tiu_figural_serial', name: 'Figural (Serial)', kelompok: 'penalaran', desc: 'Kelanjutan pola urutan gambar berikutnya secara beruntun' },
    { id: 'tiu_figural_matriks', name: 'Figural (Penalaran Matriks)', kelompok: 'penalaran', desc: 'Pola gambar dalam kisi matriks 3x3 (baris, kolom, diagonal)' }
  ],
  TKP: [
    { id: 'tkp_pelayanan_publik', name: 'Pelayanan Publik', desc: 'Orientasi kepuasan masyarakat, ramah, solutif, dan bertanggung jawab' },
    { id: 'tkp_jejaring_kerja', name: 'Jejaring Kerja', desc: 'Kerja sama tim, komunikasi efektif, sinergi, dan koordinasi' },
    { id: 'tkp_profesionalisme', name: 'Profesionalisme', desc: 'Disiplin kerja, tanggung jawab jabatan, dan kinerja unggul ASN' },
    { id: 'tkp_sosial_budaya', name: 'Sosial Budaya', desc: 'Toleransi multikultural, adaptasi lingkungan, dan penghormatan adat' },
    { id: 'tkp_tik', name: 'Teknologi Informasi & Komunikasi (TIK)', desc: 'Adaptasi teknologi digital, efisiensi kerja, dan inovasi sistem' },
    { id: 'tkp_anti_radikalisme', name: 'Anti Radikalisme', desc: 'Pencegahan intoleransi, deteksi dini ekstremisme, dan moderasi beragama' }
  ],
  DASAR: [
    { id: 'pecahan_dasar', name: 'Operasi Pecahan Murni', desc: 'Pecahan biasa, campuran, KPK penyebut, dan desimal' },
    { id: 'penjumlahan', name: 'Penjumlahan Bersusun', desc: 'Penjumlahan bersusun ke bawah & teknik menyimpan' },
    { id: 'pengurangan', name: 'Pengurangan Bersusun', desc: 'Pengurangan bersusun ke bawah & teknik meminjam' },
    { id: 'perkalian', name: 'Perkalian Bersusun', desc: 'Perkalian bersusun ke bawah per digit' },
    { id: 'pembagian', name: 'Pembagian Bersusun (Porogapit)', desc: 'Pembagian bersusun ke bawah (porogapit)' }
  ]
};

const TIU_ARCHIVE_2024_IDS = ['tiu_arsip_analogi', 'tiu_arsip_ketaksamaan'];
const ALL_OFFICIAL_SKD_IDS = [
  ...SUBTOPICS_BY_PILAR.TWK.map(s => s.id),
  ...SUBTOPICS_BY_PILAR.TIU.map(s => s.id),
  ...SUBTOPICS_BY_PILAR.TKP.map(s => s.id)
];

// State Hub 3-Step Drilling Soal
let hubMode = 'NORMAL'; // 'NORMAL', 'TIME_ATTACK', 'SURVIVAL'
let hubAllMateri = true;
let hubSelectedSubtopics = new Set(ALL_OFFICIAL_SKD_IDS);
let hubIncludeArchive2024 = false;
let hubVerification = 'ALL'; // 'ALL', 'VERIFIED', 'UNVERIFIED'
let hubCount = 10;
let hubTimerMode = 'NONE'; // 'NONE', 'GLOBAL', 'PER_QUESTION'
let hubDurationMin = 10; // menit (Normal GLOBAL atau Time Attack)
let hubPerQuestionSec = 45; // detik (Normal PER_QUESTION atau Survival)
let hubSurvivalLives = 3; // 1, 2, atau 3 nyawa

// Legacy compatibility variables
let normalPilar = 'ALL';
let normalSubtopic = 'ALL';
let normalVerification = 'ALL';
let normalCount = 10;
let survivalPilar = 'ALL';
let survivalSubtopic = 'ALL';
let survivalVerification = 'ALL';
let SURVIVAL_MAX_HEARTS = 3;
let survivalTimePerQuestion = 45;
let survivalHearts = 3;
let survivalTimer = 45;
let survivalInterval = null;
let survivalStreak = 0;
let timeAttackDuration = 300;
let timeAttackPilar = 'ALL';
let timeAttackSubtopic = 'ALL';
let timeAttackVerification = 'ALL';
let timeAttackTimer = 300;
let timeAttackInterval = null;
let timeAttackQuestionsAnswered = 0;
let timeAttackReviewLog = [];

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
  hubVerification = 'UNVERIFIED';
  normalVerification = 'UNVERIFIED';
  survivalVerification = 'UNVERIFIED';
  timeAttackVerification = 'UNVERIFIED';

  const sourceCard = document.getElementById('hubSourceCard');
  if (sourceCard) sourceCard.style.display = 'none';

  const statusBadge = document.getElementById('drillStatusBadge');
  if (statusBadge) statusBadge.style.display = 'none';
}

// 2. Inisialisasi DOM
document.addEventListener('DOMContentLoaded', () => {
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
    loadSurvivalRecord();
    loadTimeAttackRecord();
  }

  applyLatihanRoleRestrictions();
  initDrillHub();
});

// =========================================================================
// 3. HUB DRILLING SOAL 3-STEP (MODE -> MATERI MULTI-SELECT -> PENGATURAN)
// =========================================================================
function initDrillHub() {
  const chkAll = document.getElementById('chkAllMateri');
  if (chkAll) chkAll.checked = hubAllMateri;
  renderMateriGrids();
  selectDrillHubMode('NORMAL');
  loadSurvivalRecord();
  loadTimeAttackRecord();
}

function selectDrillHubMode(mode) {
  hubMode = mode;
  ['dmsNormal', 'dmsTimeAttack', 'dmsSurvival'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.remove('active');
  });
  const activeId = mode === 'NORMAL' ? 'dmsNormal' : (mode === 'TIME_ATTACK' ? 'dmsTimeAttack' : 'dmsSurvival');
  const activeEl = document.getElementById(activeId);
  if (activeEl) activeEl.classList.add('active');

  const step3Title = document.getElementById('step3TitleText');
  const step3Hint = document.getElementById('step3HintText');
  const countCard = document.getElementById('hubCountCard');
  const timerModeCard = document.getElementById('hubTimerModeCard');
  const durationCard = document.getElementById('hubDurationCard');
  const perQCard = document.getElementById('hubPerQuestionCard');
  const livesCard = document.getElementById('hubLivesCard');
  const taRecord = document.getElementById('timeAttackRecordLabel');
  const durLabel = document.getElementById('hubDurationLabel');
  const btnStartText = document.getElementById('btnHubStartText');

  if (mode === 'NORMAL') {
    if (step3Title) step3Title.textContent = 'Jumlah soal dan waktu';
    if (step3Hint) step3Hint.textContent = 'Atur jumlah soal dan jenis batas waktu untuk Drill Soal Biasa.';
    if (countCard) countCard.style.display = 'block';
    if (timerModeCard) timerModeCard.style.display = 'block';
    if (livesCard) livesCard.style.display = 'none';
    if (taRecord) taRecord.style.display = 'none';
    if (durLabel) durLabel.textContent = 'Mau berapa menit?';
    if (btnStartText) btnStartText.textContent = 'Mulai Drill Soal Biasa';
    renderDurationPills([10, 20, 30, 60]);
    if (durationCard) durationCard.style.display = (hubTimerMode === 'GLOBAL') ? 'block' : 'none';
    if (perQCard) perQCard.style.display = (hubTimerMode === 'PER_QUESTION') ? 'block' : 'none';
  } else if (mode === 'TIME_ATTACK') {
    if (step3Title) step3Title.textContent = 'Durasi Time Attack';
    if (step3Hint) step3Hint.textContent = 'Pilih durasi waktu untuk menjawab soal sebanyak mungkin!';
    if (countCard) countCard.style.display = 'none';
    if (timerModeCard) timerModeCard.style.display = 'none';
    if (durationCard) durationCard.style.display = 'block';
    if (perQCard) perQCard.style.display = 'none';
    if (livesCard) livesCard.style.display = 'none';
    if (taRecord) taRecord.style.display = 'block';
    if (durLabel) durLabel.textContent = 'Mau berapa menit? (Time Attack)';
    if (btnStartText) btnStartText.textContent = 'Mulai Time Attack ⚡';
    if (![1, 3, 5, 10].includes(hubDurationMin)) hubDurationMin = 5;
    timeAttackDuration = hubDurationMin * 60;
    renderDurationPills([1, 3, 5, 10]);
    loadTimeAttackRecord();
  } else if (mode === 'SURVIVAL') {
    if (step3Title) step3Title.textContent = 'Batas nyawa & waktu tiap soal';
    if (step3Hint) step3Hint.textContent = 'Pilih batas nyawa (1–3) dan durasi waktu per soal untuk Survival Mode.';
    if (countCard) countCard.style.display = 'none';
    if (timerModeCard) timerModeCard.style.display = 'none';
    if (durationCard) durationCard.style.display = 'none';
    if (perQCard) perQCard.style.display = 'block';
    if (livesCard) livesCard.style.display = 'block';
    if (taRecord) taRecord.style.display = 'none';
    if (btnStartText) btnStartText.textContent = 'Mulai Survival Mode 🔥';
    loadSurvivalRecord();
  }
  updateHubPreview();
}
window.selectDrillHubMode = selectDrillHubMode;

function renderDurationPills(presets) {
  const row = document.getElementById('hubDurationPills');
  if (!row) return;
  row.innerHTML = presets.map(m =>
    `<button type="button" class="ssc-pill ${hubDurationMin === m ? 'active' : ''}" onclick="setHubDuration(${m})">${m} menit</button>`
  ).join('');
  const inp = document.getElementById('inputHubDuration');
  if (inp) inp.value = hubDurationMin;
}

function renderMateriGrids() {
  const master = getMasterPool(hubVerification);
  const countMap = {};
  master.forEach(q => {
    const sk = q.subKategori || '';
    countMap[sk] = (countMap[sk] || 0) + 1;
  });

  ['TWK', 'TIU', 'TKP', 'DASAR'].forEach(pilar => {
    const grid = document.getElementById(`gridMateri${pilar}`);
    if (!grid) return;
    const list = SUBTOPICS_BY_PILAR[pilar] || [];
    grid.innerHTML = list.map(sub => {
      const checked = hubSelectedSubtopics.has(sub.id);
      const cnt = countMap[sub.id] || 0;
      return `
        <label class="submateri-item ${checked ? 'checked' : ''}">
          <div class="submateri-text">
            <span class="submateri-name">${sub.name}</span>
            <span class="submateri-meta">${cnt} soal</span>
          </div>
          <input type="checkbox" class="drill-checkbox" ${checked ? 'checked' : ''} onchange="onToggleSubtopic('${sub.id}', this.checked)">
        </label>
      `;
    }).join('');
  });

  syncGroupCheckboxesUI();
  updateHubPreview();
}

function syncGroupCheckboxesUI() {
  ['TWK', 'TIU', 'TKP', 'DASAR'].forEach(pilar => {
    const ids = (SUBTOPICS_BY_PILAR[pilar] || []).map(s => s.id);
    const allChecked = ids.length > 0 && ids.every(id => hubSelectedSubtopics.has(id));
    const chk = document.getElementById(`chkGroup${pilar}`);
    if (chk) chk.checked = allChecked;
  });

  // Sync TIU Rumpun buttons
  const penIds = SUBTOPICS_BY_PILAR.TIU.filter(s => s.kelompok === 'penalaran').map(s => s.id);
  const hitIds = SUBTOPICS_BY_PILAR.TIU.filter(s => s.kelompok === 'perhitungan').map(s => s.id);
  const btnPen = document.getElementById('btnRumpunPenalaran');
  const btnHit = document.getElementById('btnRumpunPerhitungan');
  if (btnPen) btnPen.classList.toggle('active', penIds.every(id => hubSelectedSubtopics.has(id)));
  if (btnHit) btnHit.classList.toggle('active', hitIds.every(id => hubSelectedSubtopics.has(id)));

  // Sync Semua Materi
  const allSkdChecked = ALL_OFFICIAL_SKD_IDS.every(id => hubSelectedSubtopics.has(id));
  hubAllMateri = allSkdChecked;
  const chkAll = document.getElementById('chkAllMateri');
  const lblAll = document.getElementById('lblAllMateri');
  if (chkAll) chkAll.checked = allSkdChecked;
  if (lblAll) lblAll.classList.toggle('checked', allSkdChecked);
}

function onToggleAllMateri(checked) {
  hubAllMateri = checked;
  if (checked) {
    ALL_OFFICIAL_SKD_IDS.forEach(id => hubSelectedSubtopics.add(id));
  } else {
    ALL_OFFICIAL_SKD_IDS.forEach(id => hubSelectedSubtopics.delete(id));
  }
  renderMateriGrids();
}
window.onToggleAllMateri = onToggleAllMateri;

function onToggleGroup(pilar, checked) {
  const ids = (SUBTOPICS_BY_PILAR[pilar] || []).map(s => s.id);
  ids.forEach(id => {
    if (checked) hubSelectedSubtopics.add(id);
    else hubSelectedSubtopics.delete(id);
  });
  renderMateriGrids();
}
window.onToggleGroup = onToggleGroup;

function onToggleSubtopic(subId, checked) {
  if (checked) hubSelectedSubtopics.add(subId);
  else hubSelectedSubtopics.delete(subId);
  renderMateriGrids();
}
window.onToggleSubtopic = onToggleSubtopic;

function onToggleTiuRumpun(kelompok) {
  const ids = SUBTOPICS_BY_PILAR.TIU.filter(s => s.kelompok === kelompok).map(s => s.id);
  const allOn = ids.every(id => hubSelectedSubtopics.has(id));
  ids.forEach(id => {
    if (allOn) hubSelectedSubtopics.delete(id);
    else hubSelectedSubtopics.add(id);
  });
  renderMateriGrids();
}
window.onToggleTiuRumpun = onToggleTiuRumpun;

function onToggleArchive2024(checked) {
  hubIncludeArchive2024 = checked;
  updateHubPreview();
}
window.onToggleArchive2024 = onToggleArchive2024;

function setHubVerification(status) {
  if (!isLatihanSpecialUser()) status = 'UNVERIFIED';
  hubVerification = status;
  normalVerification = status;
  survivalVerification = status;
  timeAttackVerification = status;
  ['btnSrcALL', 'btnSrcVERIFIED', 'btnSrcUNVERIFIED'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.remove('active');
  });
  const active = document.getElementById(`btnSrc${status}`);
  if (active) active.classList.add('active');
  renderMateriGrids();
}
window.setHubVerification = setHubVerification;

function setHubCount(n) {
  hubCount = Math.max(1, Math.min(110, parseInt(n, 10) || 10));
  normalCount = hubCount;
  [5, 10, 20, 30].forEach(v => {
    const b = document.getElementById(`btnHubCount${v}`);
    if (b) b.classList.toggle('active', hubCount === v);
  });
  const inp = document.getElementById('inputHubCount');
  if (inp) inp.value = hubCount;
  updateHubPreview();
}
window.setHubCount = setHubCount;

function onCustomCountInput(val) {
  const n = parseInt(val, 10);
  if (!isNaN(n) && n >= 1) {
    hubCount = Math.min(110, n);
    normalCount = hubCount;
    [5, 10, 20, 30].forEach(v => {
      const b = document.getElementById(`btnHubCount${v}`);
      if (b) b.classList.toggle('active', hubCount === v);
    });
    updateHubPreview();
  }
}
window.onCustomCountInput = onCustomCountInput;

function setHubTimerMode(tMode) {
  hubTimerMode = tMode;
  ['btnTimerNONE', 'btnTimerGLOBAL', 'btnTimerPERQ'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.remove('active');
  });
  const idMap = { NONE: 'btnTimerNONE', GLOBAL: 'btnTimerGLOBAL', PER_QUESTION: 'btnTimerPERQ' };
  const activeEl = document.getElementById(idMap[tMode]);
  if (activeEl) activeEl.classList.add('active');

  const durationCard = document.getElementById('hubDurationCard');
  const perQCard = document.getElementById('hubPerQuestionCard');
  if (durationCard) durationCard.style.display = (tMode === 'GLOBAL') ? 'block' : 'none';
  if (perQCard) perQCard.style.display = (tMode === 'PER_QUESTION') ? 'block' : 'none';
  updateHubPreview();
}
window.setHubTimerMode = setHubTimerMode;

function setHubDuration(minutes) {
  hubDurationMin = Math.max(1, Math.min(180, parseInt(minutes, 10) || 10));
  timeAttackDuration = hubDurationMin * 60;
  const presets = hubMode === 'TIME_ATTACK' ? [1, 3, 5, 10] : [10, 20, 30, 60];
  renderDurationPills(presets);
  if (hubMode === 'TIME_ATTACK') loadTimeAttackRecord();
  updateHubPreview();
}
window.setHubDuration = setHubDuration;

function onCustomDurationInput(val) {
  const m = parseInt(val, 10);
  if (!isNaN(m) && m >= 1) {
    hubDurationMin = Math.min(180, m);
    timeAttackDuration = hubDurationMin * 60;
    const presets = hubMode === 'TIME_ATTACK' ? [1, 3, 5, 10] : [10, 20, 30, 60];
    document.querySelectorAll('#hubDurationPills .ssc-pill').forEach((btn, idx) => {
      btn.classList.toggle('active', presets[idx] === hubDurationMin);
    });
    if (hubMode === 'TIME_ATTACK') loadTimeAttackRecord();
    updateHubPreview();
  }
}
window.onCustomDurationInput = onCustomDurationInput;

function setHubPerQuestionSec(sec) {
  hubPerQuestionSec = sec;
  survivalTimePerQuestion = sec;
  [15, 30, 45, 60, 120, 180].forEach(v => {
    const b = document.getElementById(`btnPerQ${v}`);
    if (b) b.classList.toggle('active', sec === v);
  });
  updateHubPreview();
}
window.setHubPerQuestionSec = setHubPerQuestionSec;

function setHubSurvivalLives(lives) {
  hubSurvivalLives = Math.max(1, Math.min(3, parseInt(lives, 10) || 3));
  SURVIVAL_MAX_HEARTS = hubSurvivalLives;
  [1, 2, 3].forEach(v => {
    const b = document.getElementById(`btnLives${v}`);
    if (b) b.classList.toggle('active', hubSurvivalLives === v);
  });
  updateHubPreview();
}
window.setHubSurvivalLives = setHubSurvivalLives;

function getHubSelectedPool() {
  const master = getMasterPool(hubVerification);
  const selected = new Set(hubSelectedSubtopics);
  if (hubIncludeArchive2024) {
    TIU_ARCHIVE_2024_IDS.forEach(id => selected.add(id));
  }
  if (selected.size === 0) return [];
  return master.filter(q => selected.has(q.subKategori));
}

function updateHubPreview() {
  const pool = getHubSelectedPool();
  const modeBadge = document.getElementById('hubSummaryModeBadge');
  const summaryEl = document.getElementById('hubSummaryText');
  const selectedCount = hubSelectedSubtopics.size;

  const materiText = selectedCount === 0
    ? 'Belum ada materi dipilih'
    : (hubAllMateri && selectedCount === ALL_OFFICIAL_SKD_IDS.length
      ? 'Semua 21 Submateri Resmi SKD'
      : `${selectedCount} submateri dipilih`);

  if (hubMode === 'NORMAL') {
    if (modeBadge) modeBadge.textContent = 'Drill Soal Biasa';
    const timeText = hubTimerMode === 'NONE'
      ? 'Tanpa batas waktu'
      : (hubTimerMode === 'GLOBAL' ? `Batas total ${hubDurationMin} menit` : `${hubPerQuestionSec} detik/soal`);
    if (summaryEl) summaryEl.textContent = `${materiText} • ${hubCount} Soal • ${timeText} (Tersedia ${pool.length} soal)`;
  } else if (hubMode === 'TIME_ATTACK') {
    if (modeBadge) modeBadge.textContent = 'Time Attack ⚡';
    if (summaryEl) summaryEl.textContent = `${materiText} • Durasi ${hubDurationMin} Menit (Tersedia ${pool.length} soal)`;
  } else if (hubMode === 'SURVIVAL') {
    if (modeBadge) modeBadge.textContent = 'Survival Mode 🔥';
    const durLabel = hubPerQuestionSec < 60 ? `${hubPerQuestionSec}s` : `${hubPerQuestionSec / 60}m`;
    if (summaryEl) summaryEl.textContent = `${materiText} • ${hubSurvivalLives} Nyawa ❤️ • ${durLabel}/soal (Tersedia ${pool.length} soal)`;
  }
}

function launchDrillFromHub() {
  if (hubSelectedSubtopics.size === 0) {
    alert('Silakan centang minimal 1 submateri di Langkah 2 terlebih dahulu.');
    return;
  }
  const pool = getHubSelectedPool();
  if (pool.length === 0) {
    alert('Tidak ada butir soal tersedia untuk kombinasi submateri dan sumber bank soal yang dipilih.');
    return;
  }
  openConfirmLatihanModal(hubMode);
}
window.launchDrillFromHub = launchDrillFromHub;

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
    if (hubCount >= 20) baseReward = 40;
    else if (hubCount >= 10) baseReward = 25;
    else baseReward = 15;
    if (title) title.innerText = 'Mulai Drill Soal Biasa?';
    if (desc) desc.innerText = `Kamu akan mengerjakan ${hubCount} butir soal dari ${hubSelectedSubtopics.size} submateri pilihan.`;
  } else if (mode === 'TIME_ATTACK') {
    baseReward = 15;
    if (title) title.innerText = 'Mulai Time Attack Challenge?';
    if (desc) desc.innerText = `Selesaikan sebanyak mungkin soal dalam waktu ${hubDurationMin} menit!`;
  } else if (mode === 'SURVIVAL') {
    baseReward = 15;
    if (title) title.innerText = 'Mulai Survival Mode?';
    if (desc) desc.innerText = `Uji ketahanan! Jawab benar tanpa henti dengan ${hubSurvivalLives} nyawa ❤️ (${hubPerQuestionSec}s/soal).`;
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

// 5. Start Mode Normal (Drill Soal Biasa — Multi-Select & Timer Opsional)
function startNormalMode() {
  sessionAttemptsLog = [];
  currentMode = 'NORMAL';
  const pool = getHubSelectedPool();
  if (pool.length === 0) {
    alert('Tidak ada butir soal tersedia untuk kombinasi submateri ini.');
    return;
  }

  const targetCount = Math.min(hubCount, pool.length);
  sessionQuestions = shuffleArray(pool).slice(0, targetCount);
  sessionCurrentIndex = 0;
  sessionCorrectCount = 0;
  sessionEarnedExp = 0;

  const materiTag = (hubAllMateri && hubSelectedSubtopics.size === ALL_OFFICIAL_SKD_IDS.length)
    ? 'SEMUA 21 SUBMATERI'
    : `${hubSelectedSubtopics.size} SUBMATERI`;
  const verBadge = (!isLatihanSpecialUser() || hubVerification === 'ALL') ? '' : (hubVerification === 'VERIFIED' ? ' • VERIFIED' : ' • UNVERIFIED');

  const badge = document.getElementById('sessionModeBadge');
  badge.className = 'drill-mode-badge';
  badge.style.background = '';
  badge.style.color = '';
  badge.innerText = `DRILL BIASA: ${materiTag}${verBadge}`;

  document.getElementById('survivalIndicators').style.display = 'none';
  if (hubTimerMode === 'GLOBAL') {
    timeAttackTimer = hubDurationMin * 60;
    document.getElementById('timeAttackIndicators').style.display = 'flex';
    const counterEl = document.getElementById('taAnsweredCountDisplay');
    if (counterEl) counterEl.innerText = `${targetCount} Soal`;
    updateTimeAttackTimerDisplay();
    enterDrillView();
    startTimeAttackGlobalTimer();
  } else {
    document.getElementById('timeAttackIndicators').style.display = 'none';
    enterDrillView();
  }
  if (typeof logUserActivity === 'function') {
    logUserActivity('LATIHAN_START', `Memulai Latihan Soal (${targetCount} soal)`, {
      category: 'LATIHAN',
      metadata: { mode: 'NORMAL', count: targetCount, timerMode: hubTimerMode }
    });
  }
  loadDrillQuestion(0);
}

// 6. Start Time Attack Mode (Speed Run — Multi-Select)
function startTimeAttackMode() {
  sessionAttemptsLog = [];
  currentMode = 'TIME_ATTACK';

  const pool = getHubSelectedPool();
  if (pool.length === 0) {
    alert('Tidak ada butir soal tersedia untuk filter Time Attack ini.');
    return;
  }

  sessionQuestions = shuffleArray(pool);
  sessionCurrentIndex = 0;
  sessionCorrectCount = 0;
  sessionEarnedExp = 0;
  timeAttackQuestionsAnswered = 0;
  timeAttackReviewLog = [];
  timeAttackDuration = hubDurationMin * 60;
  timeAttackTimer = timeAttackDuration;

  const materiTag = (hubAllMateri && hubSelectedSubtopics.size === ALL_OFFICIAL_SKD_IDS.length)
    ? 'CAMPURAN'
    : `${hubSelectedSubtopics.size} SUBMATERI`;
  const verBadge = (!isLatihanSpecialUser() || hubVerification === 'ALL') ? '' : (hubVerification === 'VERIFIED' ? ' • VERIFIED' : ' • UNVERIFIED');

  const badge = document.getElementById('sessionModeBadge');
  badge.className = 'drill-mode-badge';
  badge.style.background = 'rgba(0, 180, 216, 0.15)';
  badge.style.color = '#0077B6';
  badge.innerText = `TIME ATTACK ⚡ (${hubDurationMin} MENIT) • ${materiTag}${verBadge}`;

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

// 7. Start Survival Mode (Endless Challenge — 1–3 Nyawa Pilihan)
function startSurvivalMode() {
  sessionAttemptsLog = [];
  currentMode = 'SURVIVAL';

  const pool = getHubSelectedPool();
  if (pool.length === 0) {
    alert('Tidak ada butir soal tersedia untuk kombinasi materi survival ini.');
    return;
  }

  sessionQuestions = shuffleArray(pool);
  sessionCurrentIndex = 0;
  sessionCorrectCount = 0;
  sessionEarnedExp = 0;
  SURVIVAL_MAX_HEARTS = hubSurvivalLives;
  survivalHearts = hubSurvivalLives;
  survivalTimePerQuestion = hubPerQuestionSec;
  survivalStreak = 0;

  const durLabel = survivalTimePerQuestion < 60 ? `${survivalTimePerQuestion}s` : `${survivalTimePerQuestion / 60}m`;
  const materiTag = (hubAllMateri && hubSelectedSubtopics.size === ALL_OFFICIAL_SKD_IDS.length)
    ? 'SEMUA SUBMATERI'
    : `${hubSelectedSubtopics.size} SUBMATERI`;
  const verBadge = (!isLatihanSpecialUser() || hubVerification === 'ALL') ? '' : (hubVerification === 'VERIFIED' ? ' • VERIFIED' : ' • UNVERIFIED');

  const badge = document.getElementById('sessionModeBadge');
  badge.className = 'drill-mode-badge';
  badge.style.background = '';
  badge.style.color = '';
  badge.innerText = `SURVIVAL 🔥 (${hubSurvivalLives} NYAWA • ${durLabel}/SOAL) • ${materiTag}${verBadge}`;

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

    // Hitung skor & simpan ke rekap review (tanpa menampilkan pembahasan saat waktu berjalan)
    let taScore = 0;
    if (isTKP) {
      const dist = Math.abs(selectedChoice - q.kunci);
      taScore = (selectedChoice === q.kunci) ? 5 : Math.max(1, 5 - dist);
      sessionCorrectCount++;
      sessionEarnedExp += (taScore * 2);
    } else if (isCorrect) {
      taScore = 5;
      sessionCorrectCount++;
      sessionEarnedExp += 10;
      if (typeof attackGroupBoss === 'function' && activeUser && activeUser.username) {
        attackGroupBoss(null, activeUser.username, activeUser.displayName || activeUser.username, 25, `Time Attack ${q.kategori || 'SKD'}`);
      }
    }

    timeAttackReviewLog.push({
      num: timeAttackQuestionsAnswered,
      q: q,
      selectedChoice: selectedChoice,
      isTKP: isTKP,
      isCorrect: isCorrect,
      score: taScore
    });

    // Catat telemetri butir soal
    try {
      const spentSec = Math.max(1, Math.min(600, Math.round((Date.now() - (questionRenderedAtMs || Date.now())) / 1000)));
      const lettersMap = ['A', 'B', 'C', 'D', 'E'];
      sessionAttemptsLog.push({
        username: (activeUser && activeUser.username) || '',
        source_type: 'TIME_ATTACK',
        package_id: q.packageId || (q.isVerified === false ? 'unverified_drill' : 'verified_drill'),
        question_id: q.id !== undefined ? String(q.id) : `drill_${Date.now()}_${sessionCurrentIndex}`,
        pillar: q.kategori || 'TIU',
        sub_topic: q.subKategoriNama || q.subKategori || q.namaKategori || q.kategori || 'Umum',
        difficulty: 'MEDIUM',
        is_verified: q.isVerified !== false,
        selected_answer: lettersMap[selectedChoice - 1] || String(selectedChoice),
        correct_answer: q.kunci ? (lettersMap[q.kunci - 1] || String(q.kunci)) : null,
        is_correct: isTKP ? (taScore >= 5) : Boolean(isCorrect),
        is_blank: false,
        score_earned: taScore,
        max_score: 5,
        time_spent_seconds: spentSec,
        was_doubtful: false,
        answer_changed: false
      });
    } catch (e) {}

    // Langsung lanjut ke soal berikutnya tanpa jeda pembahasan!
    nextDrillQuestion();
    return;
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
      if (i > SURVIVAL_MAX_HEARTS) {
        el.style.display = 'none';
      } else {
        el.style.display = 'inline-block';
        if (i <= survivalHearts) {
          el.className = 'fa-solid fa-heart heart-active';
        } else {
          el.className = 'fa-solid fa-heart heart-lost';
        }
      }
    }
  }
}

// 13. Selesai Sesi Latihan
function renderTimeAttackReview() {
  const section = document.getElementById('timeAttackReviewSection');
  const listEl = document.getElementById('timeAttackReviewList');
  const countBadge = document.getElementById('taReviewCountBadge');
  if (!section || !listEl) return;

  if (!timeAttackReviewLog || timeAttackReviewLog.length === 0) {
    section.style.display = 'none';
    return;
  }

  section.style.display = 'block';
  if (countBadge) countBadge.textContent = `${timeAttackReviewLog.length} Soal Dijawab`;

  const getOptionText = (q, idx) => {
    const letter = getLetter(idx);
    if (q.opsi && q.opsi[letter]) return `${letter}. ${q.opsi[letter]}`;
    if (Array.isArray(q.pilihan) && q.pilihan[idx - 1]) return `${letter}. ${q.pilihan[idx - 1]}`;
    if (q[`opsi_${letter.toLowerCase()}`]) return `${letter}. ${q[`opsi_${letter.toLowerCase()}`]}`;
    return `Opsi ${letter}`;
  };

  listEl.innerHTML = timeAttackReviewLog.map(item => {
    const q = item.q;
    const cardCls = item.isTKP ? 'rev-tkp' : (item.isCorrect ? 'rev-correct' : 'rev-wrong');
    const statusCls = item.isTKP ? 'tkp' : (item.isCorrect ? 'ok' : 'bad');
    const statusText = item.isTKP
      ? `Poin TKP: ${item.score}/5`
      : (item.isCorrect ? 'Benar ✓' : 'Salah ✗');
    const subLabel = q.subKategoriNama || q.subKategori || q.kategori || 'SKD';
    const userAnsText = getOptionText(q, item.selectedChoice);
    const keyAnsText = getOptionText(q, q.kunci);
    const qHtml = q.soal || q.pertanyaan || '';
    const discHtml = q.pembahasan || '<p>Tidak ada pembahasan tambahan.</p>';

    return `
      <div class="ta-rev-card ${cardCls}">
        <div class="ta-rev-top">
          <div class="ta-rev-meta">
            <span class="ta-rev-num">#${item.num}</span>
            <span class="ta-rev-cat">${q.kategori || 'SKD'} • ${subLabel}</span>
          </div>
          <span class="ta-rev-status ${statusCls}">${statusText}</span>
        </div>
        <div class="ta-rev-question">${qHtml}</div>
        <div class="ta-rev-answers">
          <div class="ta-rev-ans-pill"><b>Jawabanmu:</b> ${userAnsText}</div>
          <div class="ta-rev-ans-pill"><b>Kunci:</b> ${keyAnsText}</div>
        </div>
        <div class="ta-rev-discussion">
          <strong class="disc-lbl">Pembahasan</strong>
          ${discHtml}
        </div>
      </div>
    `;
  }).join('');

  renderMathFormulas(listEl);
}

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

    // Render Rekap Jawaban & Pembahasan Time Attack (seperti Try Out)
    renderTimeAttackReview();
  } else {
    const revSection = document.getElementById('timeAttackReviewSection');
    if (revSection) revSection.style.display = 'none';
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


