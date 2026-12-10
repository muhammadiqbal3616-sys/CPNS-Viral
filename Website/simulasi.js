/**
 * VIRAL CPNS SQUAD - Simulasi CAT SKD Engine
 * Standard BKN PermenPAN-RB (Pilih Paket -> Ujian Fullscreen Distraction-Free)
 */

// 1. Aturan Passing Grade BKN
const PASSING_GRADE = {
  TWK: 65,
  TIU: 80,
  TKP: 166
};
const TOTAL_EXAM_TIME_SECONDS = 100 * 60; // 100 Menit (6000 detik)

// 2. Global State
let activeUser = null;
let currentPackage = null;
let questions = [];
let currentIndex = 0;
let userAnswers = {}; // { index: choiceNum } (1=A, 2=B, 3=C, 4=D, 5=E)
let doubtStatus = {}; // { index: boolean }
let answerChangedMap = {}; // { index: boolean } - Answer Change Telemetry
let questionTimes = {}; // { index: secondsSpent } (Deteksi waktu pengerjaan per soal)
let questionStartTime = null;
let timeRemaining = TOTAL_EXAM_TIME_SECONDS;
let timerInterval = null;
let isExamSubmitted = false;
let isReviewMode = false;
let currentReviewItem = null;
let allReviewTakes = [];
let activeCompareTakeId = null;
let isCompareModeActive = false;
let activeGridFilter = 'ALL';
let fontSizeLevel = 0;
const EXAM_SESSION_STORAGE_KEY = 'cpns_active_exam_session';
let isExamRunning = false;

// 3. Inisialisasi Saat Halaman Dimuat
document.addEventListener('DOMContentLoaded', () => {
  // Load Auth User
  const rawAuth = localStorage.getItem('cpns_auth_user');
  if (rawAuth) {
    activeUser = JSON.parse(rawAuth);

    // Update avatar & name di Pilih Paket
    const pkgName = document.getElementById('pkgUserNameLabel');
    const pkgAvatar = document.getElementById('pkgAvatarCircle');
    const examName = document.getElementById('examUserName');
    const examAvatar = document.getElementById('examUserAvatar');

    if (pkgName && activeUser.displayName) pkgName.innerText = activeUser.displayName;
    if (examName && activeUser.displayName) examName.innerText = activeUser.displayName;

    if (pkgAvatar && activeUser.displayName) {
      pkgAvatar.innerText = activeUser.displayName.charAt(0).toUpperCase();
      if (activeUser.avatarColor) pkgAvatar.style.background = activeUser.avatarColor;
    }
    if (examAvatar && activeUser.displayName) {
      examAvatar.innerText = activeUser.displayName.charAt(0).toUpperCase();
      if (activeUser.avatarColor) examAvatar.style.background = activeUser.avatarColor;
    }
  }

  // Inisialisasi Mini Scratchpad
  initMiniScratchpad();

  // Cek apakah ada parameter Review dari Riwayat
  const urlParams = new URLSearchParams(window.location.search);
  const reviewHistoryId = urlParams.get('reviewHistoryId');
  const reviewPackageId = urlParams.get('packageId');
  const isReviewParam = urlParams.get('review');

  if (reviewHistoryId || (reviewPackageId && (isReviewParam === '1' || isReviewParam === 'true'))) {
    loadReviewFromHistory(reviewHistoryId, reviewPackageId);
  } else {
    // Render Daftar Paket Tryout
    renderPackageSelection();
    // Cek Pemulihan Sesi Ujian Aktif (Crash / Laptop Mati / Refresh)
    checkActiveExamRecovery();
  }
});

// 4. Render Layar Pilih Paket (Role-Aware: Pelajar Spesial vs Pelajar Biasa)
let currentPackageFilter = 'ALL';

function isSimulasiSpecialUser() {
  if (typeof canCurrentUserAccessVerified === 'function') {
    return canCurrentUserAccessVerified();
  }
  return true;
}

function getDisplayPackageTitle(pkg) {
  if (!pkg) return 'Try Out';
  if (isSimulasiSpecialUser()) return pkg.title;
  const unverifiedList = (typeof TRYOUT_PACKAGES !== 'undefined' && Array.isArray(TRYOUT_PACKAGES))
    ? TRYOUT_PACKAGES.filter(p => p.isVerified === false)
    : [];
  const idx = unverifiedList.findIndex(p => p.id === pkg.id);
  return `Try Out Part ${idx >= 0 ? (idx + 1) : 1}`;
}

function switchPackageFilter(tabKey) {
  if (!isSimulasiSpecialUser()) {
    currentPackageFilter = 'UNVERIFIED';
    renderPackageSelection();
    return;
  }
  currentPackageFilter = tabKey;
  
  const tabAll = document.getElementById('pkgTabAll');
  const tabVer = document.getElementById('pkgTabVerified');
  const tabUnver = document.getElementById('pkgTabUnverified');

  if (tabAll) tabAll.classList.toggle('active', tabKey === 'ALL');
  if (tabVer) tabVer.classList.toggle('active', tabKey === 'VERIFIED');
  if (tabUnver) tabUnver.classList.toggle('active', tabKey === 'UNVERIFIED');

  renderPackageSelection();
}

function renderPackageSelection() {
  // Render Banner Resume jika ada sesi tryout tersimpan
  renderActiveSessionBanner();

  const container = document.getElementById('packagesGrid');
  if (!container) return;
  container.innerHTML = '';

  if (typeof TRYOUT_PACKAGES === 'undefined' || !Array.isArray(TRYOUT_PACKAGES)) {
    container.innerHTML = '<p>Katalog paket soal tidak ditemukan.</p>';
    return;
  }

  const canAccessVerified = isSimulasiSpecialUser();
  const filterBar = document.querySelector('.package-filter-bar');
  if (filterBar) {
    filterBar.style.display = canAccessVerified ? '' : 'none';
  }

  // Pisahkan paket Verified dan Unverified
  const verifiedList = TRYOUT_PACKAGES.filter(p => p.isVerified !== false);
  const unverifiedList = TRYOUT_PACKAGES.filter(p => p.isVerified === false);

  // Update Badge Counts di Tab Filter (untuk Pelajar Spesial / Admin)
  const elAll = document.getElementById('pkgCountAll');
  const elVer = document.getElementById('pkgCountVerified');
  const elUnver = document.getElementById('pkgCountUnverified');
  if (elAll) elAll.innerText = TRYOUT_PACKAGES.length;
  if (elVer) elVer.innerText = verifiedList.length;
  if (elUnver) elUnver.innerText = unverifiedList.length;

  // Ambil data riwayat pengerjaan user aktif
  const recordsKey = activeUser ? `cpns_tryout_records_${activeUser.username}` : 'cpns_tryout_records';
  let userRecords = {};
  try {
    const rawRec = localStorage.getItem(recordsKey);
    if (rawRec) userRecords = JSON.parse(rawRec);
  } catch (e) {}

  // Helper render kartu paket
  const renderCard = (pkg, idx, isVerified, cleanMode = false) => {
    const card = document.createElement('div');
    card.className = `package-card ${cleanMode || isVerified ? 'verified-card' : 'unverified-card'}`;

    const record = userRecords[pkg.id];
    let recordBadge = '<span>Status: <b>Belum Dikerjakan</b></span>';
    if (record) {
      const passTag = record.isPass ? '<b style="color: #2EC4B6;">Lulus PG 🏆</b>' : '<b style="color: #EF4444;">Belum Lulus</b>';
      recordBadge = `<span>Skor: <b>${record.totalScore}</b> (${passTag})</span>`;
    }

    const displayTitle = cleanMode ? `Try Out Part ${idx + 1}` : pkg.title;
    const typeBadge = cleanMode
      ? ''
      : (isVerified
        ? `<span class="pkg-verified-badge"><i class="fa-solid fa-circle-check"></i> Terverifikasi</span>`
        : `<span class="pkg-unverified-badge"><i class="fa-solid fa-flask-vial"></i> Unverified / Draft</span>`);

    const hotsBadge = (pkg.isHots === true || pkg.level === 'HOTS')
      ? `<span class="pkg-hots-badge" style="background: linear-gradient(135deg, #EF4444, #DC2626); color: #fff; font-size: 0.7rem; font-weight: 700; padding: 0.22rem 0.55rem; border-radius: 999px; display: inline-flex; align-items: center; gap: 0.25rem;"><i class="fa-solid fa-fire"></i> HOTS</span>`
      : '';

    const descText = cleanMode
      ? 'Simulasi Try Out SKD CAT BKN lengkap (30 TWK, 35 TIU, 45 TKP) dengan penilaian ambang batas resmi.'
      : (isVerified
        ? (pkg.isHots
          ? 'Simulasi resmi standar CAT BKN kategori HOTS (Higher Order Thinking Skills) dengan tingkat penalaran tinggi.'
          : 'Simulasi resmi standar CAT BKN PermenPAN-RB terbaru hasil scrapping teruji.')
        : 'Paket pengayaan soal baru hasil generate AI / input Admin yang sedang ditinjau.');

    const numberTag = cleanMode
      ? `PART ${idx + 1}`
      : (isVerified ? `PAKET ${String(idx + 1).padStart(2, '0')}` : `DRAFT ${String(idx + 1).padStart(2, '0')}`);

    const iconStyle = (!cleanMode && !isVerified) ? 'background: rgba(245, 158, 11, 0.15); color: #D97706;' : '';
    const iconClass = (!cleanMode && !isVerified) ? 'fa-flask' : 'fa-file-signature';
    const btnStyle = (!cleanMode && !isVerified) ? 'background: linear-gradient(135deg, #F59E0B, #D97706); box-shadow: 0 4px 14px rgba(245, 158, 11, 0.3);' : '';

    card.innerHTML = `
      <div>
        <div class="package-card-header">
          <div class="package-icon" style="${iconStyle}">
            <i class="fa-solid ${iconClass}"></i>
          </div>
          <div style="display: flex; gap: 0.4rem; align-items: center; flex-wrap: wrap; justify-content: flex-end;">
            ${typeBadge}
            ${hotsBadge}
            <span class="package-number-badge">${numberTag}</span>
          </div>
        </div>
        <h3>${displayTitle}</h3>
        <p>${descText}</p>
        
        <div class="package-specs">
          <span class="pkg-spec-tag"><i class="fa-solid fa-list-check"></i> ${pkg.totalSoal} Butir</span>
          <span class="pkg-spec-tag"><i class="fa-regular fa-clock"></i> ${pkg.durationMinutes} Menit</span>
          <span class="pkg-spec-tag"><i class="fa-solid fa-shield-halved"></i> ${(Array.isArray(pkg.availableModes) && pkg.availableModes.length === 1 && pkg.availableModes[0] === 'TIU') ? 'Fokus TIU (TWK & TKP Belum Tersedia)' : 'TWK, TIU, TKP'}</span>
        </div>

        <div class="package-history-status">
          ${recordBadge}
          <small><i class="fa-solid fa-bolt" style="color: #FFB347;"></i> +200 EXP</small>
        </div>
      </div>

      <button type="button" class="btn-start-pkg" style="${btnStyle}" onclick="openStartModal('${pkg.id}')">
        <span>Mulai Tryout</span>
        <i class="fa-solid fa-arrow-right"></i>
      </button>
    `;
    return card;
  };

  // MODE PELAJAR BIASA: Hanya 1 jenis Try Out bersih (Try Out Part 1, Part 2, dst.) tanpa keterangan verified/unverified
  if (!canAccessVerified) {
    const gClean = document.createElement('div');
    gClean.className = 'pkg-group-header verified';
    gClean.innerHTML = `
      <span class="pkg-group-title">
        <i class="fa-solid fa-file-signature"></i> Daftar Paket Try Out SKD CAT
      </span>
      <span class="pkg-group-badge-count" style="color: #065F46;">${unverifiedList.length} Paket Siap Ujian</span>
    `;
    container.appendChild(gClean);
    unverifiedList.forEach((pkg, idx) => container.appendChild(renderCard(pkg, idx, false, true)));
    return;
  }

  // MODE PELAJAR SPESIAL & ADMIN: Render berdasarkan Tab Aktif (Verified & Unverified)
  if (currentPackageFilter === 'ALL') {
    // 1. Group Header Verified
    if (verifiedList.length > 0) {
      const gVer = document.createElement('div');
      gVer.className = 'pkg-group-header verified';
      gVer.innerHTML = `
        <span class="pkg-group-title">
          <i class="fa-solid fa-shield-halved"></i> Paket Resmi Terverifikasi (BKN Scrapped)
        </span>
        <span class="pkg-group-badge-count" style="color: #065F46;">${verifiedList.length} Paket Siap Ujian</span>
      `;
      container.appendChild(gVer);
      verifiedList.forEach((pkg, idx) => container.appendChild(renderCard(pkg, idx, true)));
    }

    // 2. Group Header Unverified
    if (unverifiedList.length > 0) {
      const gUnver = document.createElement('div');
      gUnver.className = 'pkg-group-header unverified';
      gUnver.innerHTML = `
        <span class="pkg-group-title">
          <i class="fa-solid fa-flask-vial"></i> Paket Pengayaan & Latihan (Unverified / AI Draft)
        </span>
        <span class="pkg-group-badge-count" style="color: #92400E;">${unverifiedList.length} Paket Draft</span>
      `;
      container.appendChild(gUnver);
      unverifiedList.forEach((pkg, idx) => container.appendChild(renderCard(pkg, idx, false)));
    }
  } else if (currentPackageFilter === 'VERIFIED') {
    const gVer = document.createElement('div');
    gVer.className = 'pkg-group-header verified';
    gVer.innerHTML = `
      <span class="pkg-group-title"><i class="fa-solid fa-shield-halved"></i> Paket Resmi Terverifikasi BKN</span>
      <span class="pkg-group-badge-count" style="color: #065F46;">${verifiedList.length} Paket</span>
    `;
    container.appendChild(gVer);
    verifiedList.forEach((pkg, idx) => container.appendChild(renderCard(pkg, idx, true)));
  } else if (currentPackageFilter === 'UNVERIFIED') {
    const gUnver = document.createElement('div');
    gUnver.className = 'pkg-group-header unverified';
    gUnver.innerHTML = `
      <span class="pkg-group-title"><i class="fa-solid fa-flask-vial"></i> Paket Latihan Unverified (Draft)</span>
      <span class="pkg-group-badge-count" style="color: #92400E;">${unverifiedList.length} Paket</span>
    `;
    container.appendChild(gUnver);
    if (unverifiedList.length === 0) {
      const emptyNote = document.createElement('div');
      emptyNote.style.gridColumn = '1 / -1';
      emptyNote.style.padding = '2rem';
      emptyNote.style.textAlign = 'center';
      emptyNote.style.background = '#FFFBEB';
      emptyNote.style.borderRadius = '12px';
      emptyNote.style.color = '#92400E';
      emptyNote.innerHTML = '<i class="fa-solid fa-circle-info" style="font-size: 1.5rem; margin-bottom: 0.5rem;"></i><p>Belum ada paket soal unverified. Paket baru yang di-generate via Q-Gen atau Admin akan otomatis tampil di sini.</p>';
      container.appendChild(emptyNote);
    } else {
      unverifiedList.forEach((pkg, idx) => container.appendChild(renderCard(pkg, idx, false)));
    }
  }
}

// 5. Modal Konfirmasi Mulai Tryout & Pemilihan Mode Pilar
let pendingPkgId = null;
let selectedPillarMode = 'FULL'; // 'FULL', 'TWK', 'TIU', 'TKP'
let currentExamTotalSeconds = 100 * 60;

function selectPillarMode(mode) {
  const pendingPkg = pendingPkgId ? TRYOUT_PACKAGES.find(p => p.id === pendingPkgId) : null;
  if (pendingPkg && Array.isArray(pendingPkg.availableModes) && !pendingPkg.availableModes.includes(mode)) {
    return;
  }
  selectedPillarMode = mode;
  ['FULL', 'TWK', 'TIU', 'TKP'].forEach(m => {
    const el = document.getElementById(`modeCard_${m}`);
    if (el) {
      el.classList.toggle('active', m === mode);
      const radio = el.querySelector('.pmo-radio i');
      if (radio) {
        radio.className = (m === mode) ? 'fa-solid fa-circle-check' : 'fa-regular fa-circle';
      }
    }
  });

  refreshSimulasiExpModal();
}

async function refreshSimulasiExpModal() {
  const rewardLabel = document.getElementById('simulasiRewardExpLabel');
  const capLabel = document.getElementById('simulasiDailyCapLabel');
  const modeTag = document.getElementById('simulasiModeBelajarTag');

  const baseReward = (selectedPillarMode === 'FULL') ? 140 : 50;
  if (rewardLabel) rewardLabel.innerText = `+${baseReward} EXP`;

  if (!activeUser) return;
  try {
    const res = await fetch(`/api/daily-status?username=${encodeURIComponent(activeUser.username)}`);
    if (res.ok) {
      const data = await res.json();
      const remaining = data.remainingExpCap !== undefined ? data.remainingExpCap : 400;
      if (capLabel) {
        capLabel.innerText = `Sisa Kuota Harian: ${remaining} / ${data.dailyCap || 400} EXP Hari Ini`;
      }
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
    }
  } catch (e) {
    if (capLabel) capLabel.innerText = 'Tersinkronisasi ke server database';
  }
}

function openStartModal(pkgId) {
  const pkg = TRYOUT_PACKAGES.find(p => p.id === pkgId);
  if (!pkg) return;

  // Proteksi Role Level: Pelajar Biasa tidak dapat membuka paket verified
  if (pkg.isVerified !== false && !isSimulasiSpecialUser()) {
    alert('Paket Try Out ini tidak tersedia untuk akun Anda.');
    return;
  }

  pendingPkgId = pkgId;
  const displayTitle = getDisplayPackageTitle(pkg);
  document.getElementById('modalStartPkgTitle').innerText = `Mulai ${displayTitle}?`;

  // Atur ketersediaan mode (misal paket khusus Fokus TIU: FULL, TWK, TKP ditandai "Belum Tersedia")
  const allowedModes = Array.isArray(pkg.availableModes) && pkg.availableModes.length > 0
    ? pkg.availableModes
    : ['FULL', 'TWK', 'TIU', 'TKP'];

  ['FULL', 'TWK', 'TIU', 'TKP'].forEach(m => {
    const el = document.getElementById(`modeCard_${m}`);
    if (!el) return;
    const isAllowed = allowedModes.includes(m);
    el.style.opacity = isAllowed ? '' : '0.48';
    el.style.pointerEvents = isAllowed ? '' : 'none';
    el.style.filter = isAllowed ? '' : 'grayscale(0.6)';
    let unavailTag = el.querySelector('.pmo-unavail-badge');
    if (!isAllowed) {
      if (!unavailTag) {
        unavailTag = document.createElement('span');
        unavailTag.className = 'pmo-unavail-badge';
        unavailTag.style.cssText = 'display:inline-block;margin-left:6px;padding:2px 7px;border-radius:999px;background:#fee2e2;color:#b91c1c;font-size:10.5px;font-weight:700;';
        unavailTag.innerText = 'Belum Tersedia';
        const titleEl = el.querySelector('strong') || el.querySelector('.pmo-title') || el;
        titleEl.appendChild(unavailTag);
      }
    } else if (unavailTag) {
      unavailTag.remove();
    }
  });

  selectPillarMode(allowedModes[0]);
  document.getElementById('confirmStartModal').style.display = 'flex';
  refreshSimulasiExpModal();
}

function closeStartModal() {
  document.getElementById('confirmStartModal').style.display = 'none';
  pendingPkgId = null;
}

// 6. Eksekusi Mulai Tryout (Mendukung Simulasi Penuh & Fokus 1 Pilar)
async function executeStartExam() {
  if (!pendingPkgId) return;
  const rawPkg = TRYOUT_PACKAGES.find(p => p.id === pendingPkgId);
  if (!rawPkg) return;

  // Proteksi Role Level: Pelajar Biasa tidak dapat menjalankan paket verified
  if (rawPkg.isVerified !== false && !isSimulasiSpecialUser()) {
    alert('Paket Try Out ini tidak tersedia untuk akun Anda.');
    closeStartModal();
    return;
  }

  const pkg = { ...rawPkg, title: getDisplayPackageTitle(rawPkg) };
  currentPackage = pkg;
  closeStartModal();

  // Catat Log Mulai Sesi Try Out
  if (typeof logUserActivity === 'function') {
    logUserActivity('TRYOUT_START', `Memulai sesi Try Out "${pkg.title}" (Mode: ${selectedPillarMode})`, {
      category: 'TRYOUT',
      metadata: { packageId: pkg.id, packageTitle: pkg.title, pillarMode: selectedPillarMode }
    });
  }

  // Tampilkan loading sebentar
  document.getElementById('simulasiBody').className = 'mode-exam-running';
  document.getElementById('activeExamTitle').innerText = pkg.title;

  try {
    const res = await fetch(pkg.file);
    if (!res.ok) throw new Error('Gagal memuat file paket soal');
    questions = await res.json();
  } catch (err) {
    console.warn('Fetch fallback to TRYOUT_QUESTIONS:', err);
    if (typeof TRYOUT_QUESTIONS !== 'undefined') {
      questions = TRYOUT_QUESTIONS;
    } else {
      alert('Maaf, gagal memuat butir soal paket ini.');
      backToPackageSelection();
      return;
    }
  }

  // =========================================================================
  // ALOKASI WAKTU IDEAL & FILTER SOAL SESUAI PILAR:
  // - FULL: 110 Butir (100 Menit)
  // - TWK:  30 Butir (25 Menit ~ 50 detik/soal)
  // - TIU:  35 Butir (35 Menit ~ 60 detik/soal - butuh waktu hitung/cakaran)
  // - TKP:  45 Butir (40 Menit ~ 53 detik/soal - soal cerita panjang)
  // =========================================================================
  if (selectedPillarMode === 'TWK') {
    questions = questions.filter(q => q.kategori === 'TWK');
    currentExamTotalSeconds = 25 * 60; // 25 Menit (1500 detik)
  } else if (selectedPillarMode === 'TIU') {
    questions = questions.filter(q => q.kategori === 'TIU');
    currentExamTotalSeconds = 35 * 60; // 35 Menit (2100 detik)
  } else if (selectedPillarMode === 'TKP') {
    questions = questions.filter(q => q.kategori === 'TKP');
    currentExamTotalSeconds = 40 * 60; // 40 Menit (2400 detik)
  } else {
    currentExamTotalSeconds = 100 * 60; // 100 Menit (6000 detik)
  }

  // Update Judul & Subtitle Ujian dengan Label Mode
  const pillarTag = selectedPillarMode === 'FULL' ? '' : ` • FOKUS ${selectedPillarMode} (${questions.length} SOAL • ${Math.round(currentExamTotalSeconds/60)}M)`;
  document.getElementById('activeExamTitle').innerText = `${pkg.title}${pillarTag}`;

  const subTitleEl = document.getElementById('activeExamSubtitle');
  if (subTitleEl) {
    subTitleEl.innerText = selectedPillarMode === 'FULL'
      ? 'Standar PermenPAN-RB • 110 Butir • 100 Menit'
      : `Drill Fokus ${selectedPillarMode} • ${questions.length} Butir • ${Math.round(currentExamTotalSeconds / 60)} Menit`;
  }

  // Set tampilan timer awal secara instan (Bebas Flicker)
  const timerCountdown = document.getElementById('timerCountdown');
  if (timerCountdown) {
    const initH = Math.floor(currentExamTotalSeconds / 3600);
    const initM = Math.floor((currentExamTotalSeconds % 3600) / 60);
    const initS = currentExamTotalSeconds % 60;
    timerCountdown.innerText = `${String(initH).padStart(2, '0')}:${String(initM).padStart(2, '0')}:${String(initS).padStart(2, '0')}`;
  }

  // Update Total Soal di Header Lembar Soal
  const totalDisplay = document.getElementById('currentQuestionTotal');
  if (totalDisplay) totalDisplay.innerText = `/ ${questions.length}`;

  // Perbarui Filter Kategori di Sidebar Navigasi
  updateSidebarCategoryTabs();

  // Reset State Ujian
  currentIndex = 0;
  userAnswers = {};
  doubtStatus = {};
  questionTimes = {};
  questionStartTime = Date.now();
  timeRemaining = currentExamTotalSeconds;
  isExamSubmitted = false;
  isReviewMode = false;
  currentReviewItem = null;
  allReviewTakes = [];
  activeCompareTakeId = null;
  isCompareModeActive = false;

  // Pastikan elemen komparasi, statistik review, dan PDF disembunyikan saat ujian aktif
  const compBarWrapper = document.getElementById('reviewCompareBarWrapper');
  if (compBarWrapper) compBarWrapper.style.display = 'none';
  const statsWrapper = document.getElementById('reviewStatsPanelWrapper');
  if (statsWrapper) statsWrapper.style.display = 'none';
  const btnPdf = document.getElementById('btnDownloadReviewPdf');
  if (btnPdf) btnPdf.style.display = 'none';
  const compStrip = document.getElementById('questionCompareStrip');
  if (compStrip) compStrip.style.display = 'none';

  const autosave = document.getElementById('autosaveIndicator');
  if (autosave) autosave.style.display = 'inline-flex';
  const btnExit = document.getElementById('btnExitExam');
  if (btnExit) btnExit.style.display = 'inline-flex';
  const btnFinish = document.getElementById('btnFinishExam');
  if (btnFinish) {
    btnFinish.className = 'btn-finish-exam';
    btnFinish.innerHTML = `<i class="fa-solid fa-check"></i> <span>Selesai Ujian</span>`;
    btnFinish.onclick = confirmFinishExam;
  }

  // Render Grid Navigasi Soal
  renderNumbersGrid();

  // Load Soal Pertama (No. 1)
  loadQuestion(0);

  // Mulai Countdown Timer
  startTimer();

  // Aktifkan Status Ujian Berjalan & Auto-Save
  isExamRunning = true;
  saveActiveExamSession();
  pushExamHistoryState();
}

function updateSidebarCategoryTabs() {
  const tabsContainer = document.querySelector('.category-filter-tabs');
  if (!tabsContainer) return;

  if (selectedPillarMode === 'FULL') {
    tabsContainer.innerHTML = `
      <button type="button" class="cat-tab active" onclick="filterGrid('ALL')" id="tabAll">Semua (${questions.length})</button>
      <button type="button" class="cat-tab" onclick="filterGrid('TWK')" id="tabTWK">TWK (1-30)</button>
      <button type="button" class="cat-tab" onclick="filterGrid('TIU')" id="tabTIU">TIU (31-65)</button>
      <button type="button" class="cat-tab" onclick="filterGrid('TKP')" id="tabTKP">TKP (66-110)</button>
    `;
  } else {
    tabsContainer.innerHTML = `
      <button type="button" class="cat-tab active" onclick="filterGrid('ALL')" id="tabAll">Semua (${questions.length})</button>
      <button type="button" class="cat-tab" onclick="filterGrid('${selectedPillarMode}')" id="tab${selectedPillarMode}">${selectedPillarMode} (1-${questions.length})</button>
    `;
  }
}

// 7. Kembali ke Layar Pilih Paket (Navigasi Muncul Kembali)
function backToPackageSelection() {
  clearInterval(timerInterval);
  const compBarWrapper = document.getElementById('reviewCompareBarWrapper');
  if (compBarWrapper) compBarWrapper.style.display = 'none';
  const statsWrapper = document.getElementById('reviewStatsPanelWrapper');
  if (statsWrapper) statsWrapper.style.display = 'none';
  const btnPdf = document.getElementById('btnDownloadReviewPdf');
  if (btnPdf) btnPdf.style.display = 'none';
  const compStrip = document.getElementById('questionCompareStrip');
  if (compStrip) compStrip.style.display = 'none';

  isReviewMode = false;
  isCompareModeActive = false;
  activeCompareTakeId = null;
  currentReviewItem = null;

  const autosave = document.getElementById('autosaveIndicator');
  if (autosave) autosave.style.display = 'inline-flex';
  const btnExit = document.getElementById('btnExitExam');
  if (btnExit) btnExit.style.display = 'inline-flex';

  document.getElementById('resultScreen').style.display = 'none';
  document.getElementById('simulasiBody').className = 'mode-select-pkg';
  renderPackageSelection();
}

// 8. Countdown Timer Engine (100 Menit)
function startTimer() {
  clearInterval(timerInterval);
  const timerCountdown = document.getElementById('timerCountdown');
  const timerBox = document.getElementById('timerBox');
  timerBox.classList.remove('warning');

  timerInterval = setInterval(() => {
    if (timeRemaining <= 0) {
      clearInterval(timerInterval);
      timerCountdown.innerText = '00:00:00';
      alert('Waktu ujian 100 menit telah habis! Jawaban Anda akan dikumpulkan otomatis.');
      submitExamNow();
      return;
    }

    timeRemaining--;

    // Auto-save progres ujian setiap 5 detik ke localStorage
    if (timeRemaining % 5 === 0) {
      saveActiveExamSession();
    }

    const h = Math.floor(timeRemaining / 3600);
    const m = Math.floor((timeRemaining % 3600) / 60);
    const s = timeRemaining % 60;

    timerCountdown.innerText = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;

    if (timeRemaining <= 600) {
      timerBox.classList.add('warning');
    }
  }, 1000);
}

// Rekam waktu pengerjaan butir soal sebelumnya
function recordCurrentQuestionTime() {
  if (questionStartTime && !isExamSubmitted) {
    const elapsed = Math.max(1, Math.round((Date.now() - questionStartTime) / 1000));
    questionTimes[currentIndex] = (questionTimes[currentIndex] || 0) + elapsed;
  }
  questionStartTime = Date.now();
}

// 9. Load & Render Soal Aktif
function loadQuestion(index) {
  if (index < 0 || index >= questions.length) return;
  if (!isExamSubmitted) {
    recordCurrentQuestionTime();
  }
  currentIndex = index;

  const q = questions[index];
  const qNum = index + 1;

  document.getElementById('currentQuestionNumber').innerText = qNum;
  const catPill = document.getElementById('currentCategoryPill');
  const catName = document.getElementById('currentCategoryName');
  const scoringRule = document.getElementById('currentScoringRule');

  catPill.innerText = q.kategori;
  catPill.className = `category-pill ${q.kategori.toLowerCase()}`;
  catName.innerText = q.namaKategori;

  if (q.kategori === 'TKP') {
    scoringRule.innerText = 'Skala 1 s.d. 5 (Tidak ada nilai salah)';
  } else {
    scoringRule.innerText = 'Benar +5 • Salah / Kosong 0';
  }

  // Tampilkan waktu pengerjaan per soal di mode review (contoh: 40s / 1m 12s)
  const timeBadge = document.getElementById('questionTimeSpentBadge');
  if (timeBadge) {
    if (isReviewMode) {
      const secs = (questionTimes && questionTimes[index] !== undefined) ? Math.max(0, Math.round(questionTimes[index])) : 0;
      const mins = Math.floor(secs / 60);
      const remSecs = secs % 60;
      const formatted = mins > 0 ? `${mins}m ${remSecs}s` : `${secs}s`;
      timeBadge.style.display = 'inline-flex';
      if (secs > 75) {
        timeBadge.style.background = '#FEF2F2';
        timeBadge.style.color = '#B91C1C';
        timeBadge.style.border = '1px solid rgba(239, 68, 68, 0.35)';
      } else if (secs > 45) {
        timeBadge.style.background = '#FEF3C7';
        timeBadge.style.color = '#92400E';
        timeBadge.style.border = '1px solid rgba(217, 119, 6, 0.35)';
      } else {
        timeBadge.style.background = '#ECFDF5';
        timeBadge.style.color = '#065F46';
        timeBadge.style.border = '1px solid rgba(16, 185, 129, 0.35)';
      }
      timeBadge.innerHTML = `<i class="fa-regular fa-clock"></i> <span>Durasi: <b>${formatted}</b></span>`;
    } else {
      timeBadge.style.display = 'none';
    }
  }

  // Tampilkan Indikator Status Jawaban (BENAR / SALAH) di Header Soal
  const resultBadge = document.getElementById('questionResultBadge');
  if (resultBadge) {
    if (isReviewMode) {
      resultBadge.style.display = 'inline-flex';
      const ans = userAnswers[index];
      if (q.kategori === 'TWK' || q.kategori === 'TIU') {
        if (ans !== undefined && ans === q.kunci) {
          resultBadge.style.background = '#ECFDF5';
          resultBadge.style.color = '#065F46';
          resultBadge.style.border = '1px solid #10B981';
          resultBadge.innerHTML = `<i class="fa-solid fa-check"></i> <span>JAWABAN BENAR (+5)</span>`;
        } else if (ans === undefined) {
          resultBadge.style.background = '#F1F5F9';
          resultBadge.style.color = '#475569';
          resultBadge.style.border = '1px solid #94A3B8';
          resultBadge.innerHTML = `<i class="fa-solid fa-minus"></i> <span>TIDAK DIJAWAB (0)</span>`;
        } else {
          resultBadge.style.background = '#FEF2F2';
          resultBadge.style.color = '#991B1B';
          resultBadge.style.border = '1px solid #EF4444';
          resultBadge.innerHTML = `<i class="fa-solid fa-xmark"></i> <span>JAWABAN SALAH (0)</span>`;
        }
      } else if (q.kategori === 'TKP') {
        if (ans === undefined) {
          resultBadge.style.background = '#F1F5F9';
          resultBadge.style.color = '#475569';
          resultBadge.style.border = '1px solid #94A3B8';
          resultBadge.innerHTML = `<i class="fa-solid fa-minus"></i> <span>TIDAK DIJAWAB (0)</span>`;
        } else if (ans === q.kunci) {
          resultBadge.style.background = '#ECFDF5';
          resultBadge.style.color = '#065F46';
          resultBadge.style.border = '1px solid #10B981';
          resultBadge.innerHTML = `<i class="fa-solid fa-star"></i> <span>SEMPURNA (+5)</span>`;
        } else {
          const dist = Math.abs(ans - q.kunci);
          const pts = Math.max(1, 5 - dist);
          resultBadge.style.background = pts >= 4 ? '#FFFBEB' : '#FEF2F2';
          resultBadge.style.color = pts >= 4 ? '#92400E' : '#991B1B';
          resultBadge.style.border = `1px solid ${pts >= 4 ? '#F59E0B' : '#EF4444'}`;
          resultBadge.innerHTML = `<i class="fa-solid fa-circle-info"></i> <span>SKOR TKP: +${pts}/5</span>`;
        }
      }
    } else {
      resultBadge.style.display = 'none';
    }
  }

  // Strip Komparasi Per-Butir Soal (Take 1 vs Take 2)
  const compStrip = document.getElementById('questionCompareStrip');
  if (compStrip) {
    if (isReviewMode && isCompareModeActive && activeCompareTakeId) {
      const compareTake = allReviewTakes.find(t => t.id === activeCompareTakeId);
      if (compareTake) {
        compStrip.style.display = 'flex';
        const letters = ['A', 'B', 'C', 'D', 'E'];
        const currAns = userAnswers[index];
        const compAns = compareTake.userAnswers ? compareTake.userAnswers[index] : undefined;

        const isCurrCorrect = (q.kategori === 'TKP') ? (currAns === q.kunci) : (currAns !== undefined && currAns === q.kunci);
        const isCompCorrect = (q.kategori === 'TKP') ? (compAns === q.kunci) : (compAns !== undefined && compAns === q.kunci);

        const currTakeIdx = allReviewTakes.findIndex(t => t.id === currentReviewItem.id) + 1;
        const compTakeIdx = allReviewTakes.findIndex(t => t.id === compareTake.id) + 1;

        const currAnsLabel = currAns ? `Opsi ${letters[currAns - 1]}` : 'Kosong';
        const compAnsLabel = compAns ? `Opsi ${letters[compAns - 1]}` : 'Kosong';
        const kunciLabel = `Opsi ${letters[q.kunci - 1]}`;

        let statusClass = 'status-still_wrong';
        let badgeHtml = '';
        let detailMsg = '';

        if (!isCompCorrect && isCurrCorrect) {
          statusClass = 'status-improved';
          badgeHtml = `<i class="fa-solid fa-arrow-trend-up"></i> <span>Meningkat! (Take ${compTakeIdx} ➔ Take ${currTakeIdx})</span>`;
          detailMsg = `Di Take ${compTakeIdx} sebelumnya Anda belum tepat (${compAnsLabel}), sekarang di Take ${currTakeIdx} <b>Benar (${currAnsLabel})</b>!`;
        } else if (isCompCorrect && isCurrCorrect) {
          statusClass = 'status-consistent';
          badgeHtml = `<i class="fa-solid fa-circle-check"></i> <span>Konsisten Benar</span>`;
          detailMsg = `Luar biasa! Pilihan Anda konsisten benar di Take ${compTakeIdx} maupun Take ${currTakeIdx} (${currAnsLabel}).`;
        } else if (isCompCorrect && !isCurrCorrect) {
          statusClass = 'status-regressed';
          badgeHtml = `<i class="fa-solid fa-arrow-trend-down"></i> <span>Perhatian: Menurun</span>`;
          detailMsg = `Di Take ${compTakeIdx} Anda sudah benar (${compAnsLabel}), namun di Take ${currTakeIdx} Anda memilih ${currAnsLabel}. Kunci: ${kunciLabel}.`;
        } else {
          statusClass = 'status-still_wrong';
          badgeHtml = `<i class="fa-solid fa-circle-info"></i> <span>Perlu Penguatan</span>`;
          detailMsg = `Take ${compTakeIdx}: ${compAnsLabel} ➔ Take ${currTakeIdx}: ${currAnsLabel}. Kunci Resmi: <b>${kunciLabel}</b>.`;
        }

        compStrip.className = `question-compare-strip ${statusClass}`;
        compStrip.innerHTML = `
          <div class="q-comp-badge">${badgeHtml}</div>
          <div class="q-comp-detail">
            <span>${detailMsg}</span>
          </div>
        `;
      } else {
        compStrip.style.display = 'none';
      }
    } else {
      compStrip.style.display = 'none';
    }
  }

  document.getElementById('questionText').innerHTML = q.pertanyaan;

  // Options A, B, C, D, E
  const optionsContainer = document.getElementById('optionsContainer');
  optionsContainer.innerHTML = '';

  // Deteksi apakah opsi berupa gambar (Soal Figural TIU Standar CAT BKN)
  const hasImageOptions = q.pilihan && q.pilihan.some(p => typeof p === 'string' && p.includes('<img'));
  optionsContainer.classList.toggle('image-choices-grid', !!hasImageOptions);

  const letters = ['A', 'B', 'C', 'D', 'E'];
  const currentSelectedChoice = userAnswers[index];
  const isDoubt = !!doubtStatus[index];

  q.pilihan.forEach((choiceHtml, i) => {
    const choiceNum = i + 1;
    const card = document.createElement('div');
    card.className = 'option-card';
    card.dataset.choice = choiceNum;

    let tagHtml = '';

    // Highlighting di mode Review (Kontras Tinggi & Badge Penjelas)
    if (isReviewMode) {
      if (choiceNum === q.kunci) {
        card.classList.add('correct-answer');
        if (currentSelectedChoice === choiceNum) {
          tagHtml = `<span class="review-choice-tag correct"><i class="fa-solid fa-check-double"></i> Pilihan Anda (Benar)</span>`;
        } else {
          tagHtml = `<span class="review-choice-tag correct"><i class="fa-solid fa-check"></i> Kunci Benar</span>`;
        }
      } else if (currentSelectedChoice === choiceNum) {
        card.classList.add('wrong-answer');
        tagHtml = `<span class="review-choice-tag wrong"><i class="fa-solid fa-xmark"></i> Pilihan Anda (Salah)</span>`;
      }

      // Tag Komparasi Antar-Take (Take 1 vs Take 2) jika mode komparasi aktif
      if (isCompareModeActive && activeCompareTakeId) {
        const compareTake = allReviewTakes.find(t => t.id === activeCompareTakeId);
        if (compareTake) {
          const compAns = compareTake.userAnswers ? compareTake.userAnswers[index] : undefined;
          const currTakeIdx = allReviewTakes.findIndex(t => t.id === currentReviewItem.id) + 1;
          const compTakeIdx = allReviewTakes.findIndex(t => t.id === compareTake.id) + 1;

          if (compAns === choiceNum && currentSelectedChoice === choiceNum) {
            tagHtml += `<span class="take-compare-tag take-both" title="Dipilih di kedua take"><i class="fa-solid fa-arrows-to-dot"></i> Pilihan Take ${compTakeIdx} & ${currTakeIdx}</span>`;
          } else if (compAns === choiceNum) {
            tagHtml += `<span class="take-compare-tag take-prev" title="Dipilih di Take ${compTakeIdx}"><i class="fa-solid fa-clock-rotate-left"></i> Pilihan Take ${compTakeIdx}</span>`;
          } else if (currentSelectedChoice === choiceNum) {
            tagHtml += `<span class="take-compare-tag take-curr" title="Dipilih di Take ${currTakeIdx}"><i class="fa-solid fa-crosshairs"></i> Pilihan Take ${currTakeIdx}</span>`;
          }
        }
      }
    } else {
      if (currentSelectedChoice === choiceNum) {
        card.classList.add('selected');
        if (isDoubt) card.classList.add('doubt-selected');
      }
    }

    // Bersihkan inline width:100% pada tag img opsi agar tidak melar raksasa
    let cleanChoiceHtml = choiceHtml;
    if (typeof cleanChoiceHtml === 'string' && cleanChoiceHtml.includes('<img')) {
      cleanChoiceHtml = cleanChoiceHtml.replace(/width:\s*100%/gi, 'width:auto');
    }

    card.innerHTML = `
      <div class="option-letter-badge">${letters[i]}</div>
      <div class="option-text">${cleanChoiceHtml} ${tagHtml}</div>
    `;

    if (!isExamSubmitted) {
      card.addEventListener('click', () => selectChoice(choiceNum));
    }

    optionsContainer.appendChild(card);
  });

  // Checkbox Ragu-ragu
  const doubtCheckbox = document.getElementById('doubtCheckbox');
  const doubtToggleLabel = document.getElementById('doubtToggleLabel');
  doubtCheckbox.checked = isDoubt;
  doubtToggleLabel.classList.toggle('active', isDoubt);

  // Prev & Next Buttons
  document.getElementById('btnPrev').disabled = (index === 0);
  const btnNext = document.getElementById('btnNext');
  if (index === questions.length - 1) {
    btnNext.innerHTML = `<span>Selesai Ujian</span> <i class="fa-solid fa-flag-checkered"></i>`;
  } else {
    btnNext.innerHTML = `<span>Simpan & Lanjutkan</span> <i class="fa-solid fa-chevron-right"></i>`;
  }

  // Pembahasan di Mode Review
  const pembahasanBox = document.getElementById('pembahasanBox');
  const pembahasanContent = document.getElementById('pembahasanContent');
  if (isReviewMode && q.pembahasan) {
    pembahasanBox.style.display = 'block';
    pembahasanContent.innerHTML = q.pembahasan;
  } else {
    pembahasanBox.style.display = 'none';
  }

  // Render Rumus Matematika & Pecahan
  renderMathFormulas(document.getElementById('questionBodyContainer'));

  // Pasang click-to-zoom pada gambar soal & pembahasan
  setupImageZoomHandlers();

  updateGridActiveState();
  if (!isExamSubmitted && !isReviewMode) {
    saveActiveExamSession();
  }
}

// Handler Zoom Gambar Soal & Pembahasan
function setupImageZoomHandlers() {
  const container = document.getElementById('questionBodyContainer');
  if (!container) return;
  const imgs = container.querySelectorAll('.question-text img, .pembahasan-content img');
  imgs.forEach(img => {
    img.style.cursor = 'zoom-in';
    img.onclick = (e) => {
      e.stopPropagation();
      openImageZoomModal(img.src);
    };
  });
}

function openImageZoomModal(src) {
  const modal = document.getElementById('imageZoomModal');
  const imgEl = document.getElementById('imageZoomImg');
  if (modal && imgEl) {
    imgEl.src = src;
    modal.style.display = 'flex';
  }
}

function closeImageZoomModal() {
  const modal = document.getElementById('imageZoomModal');
  if (modal) modal.style.display = 'none';
}

// 10. Handler Opsi Jawaban
function selectChoice(choiceNum) {
  if (isExamSubmitted) return;

  if (userAnswers[currentIndex] === choiceNum) {
    delete userAnswers[currentIndex];
  } else {
    if (userAnswers[currentIndex] !== undefined && userAnswers[currentIndex] !== choiceNum) {
      answerChangedMap[currentIndex] = true;
    }
    userAnswers[currentIndex] = choiceNum;
  }

  loadQuestion(currentIndex);
  updateGridStats();
  saveActiveExamSession();
}

// 11. Handler Ragu-ragu
function toggleDoubt() {
  if (isExamSubmitted) return;
  const isChecked = document.getElementById('doubtCheckbox').checked;
  doubtStatus[currentIndex] = isChecked;

  const doubtToggleLabel = document.getElementById('doubtToggleLabel');
  doubtToggleLabel.classList.toggle('active', isChecked);

  loadQuestion(currentIndex);
  updateGridStats();
  saveActiveExamSession();
}

// 12. Navigasi Soal
function navNext() {
  if (currentIndex < questions.length - 1) {
    loadQuestion(currentIndex + 1);
  } else {
    confirmFinishExam();
  }
}

function navPrev() {
  if (currentIndex > 0) {
    loadQuestion(currentIndex - 1);
  }
}

// 13. Grid Nomor Soal (1 s.d. 110)
function renderNumbersGrid() {
  const gridContainer = document.getElementById('questionNumbersGrid');
  gridContainer.innerHTML = '';

  questions.forEach((q, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'grid-num-btn empty';
    btn.id = `gridBtn_${i}`;
    btn.innerText = i + 1;
    btn.dataset.index = i;
    btn.dataset.category = q.kategori;

    btn.addEventListener('click', () => {
      loadQuestion(i);
      const sidebar = document.getElementById('sidebarGridPane');
      sidebar.classList.remove('mobile-open');
    });

    gridContainer.appendChild(btn);
  });

  updateGridStats();
}

function updateGridStats() {
  let countAnswered = 0;
  let countDoubt = 0;
  let countEmpty = 0;

  let countReviewCorrect = 0;
  let countReviewWrong = 0;
  let countReviewEmpty = 0;

  questions.forEach((q, i) => {
    const btn = document.getElementById(`gridBtn_${i}`);
    if (!btn) return;

    const hasAnswer = (userAnswers[i] !== undefined);
    const ans = userAnswers[i];
    const isDoubt = !!doubtStatus[i];

    btn.className = 'grid-num-btn';

    if (isReviewMode) {
      // ===================================================================
      // MODE PEMBAHASAN: TANDAI WARNA BERBEDA UNTUK SOAL SALAH & BENAR
      // ===================================================================
      let isCorrect = false;

      if (q.kategori === 'TWK' || q.kategori === 'TIU') {
        if (ans !== undefined && ans === q.kunci) {
          isCorrect = true;
        }
      } else if (q.kategori === 'TKP') {
        // Pada TKP, opsi dengan skor maksimal 5 adalah q.kunci
        if (ans !== undefined && ans === q.kunci) {
          isCorrect = true;
        }
      }

      if (isCorrect) {
        btn.classList.add('review-correct');
        btn.title = `No. ${i + 1} (${q.kategori}): BENAR`;
        countReviewCorrect++;
      } else if (ans === undefined) {
        btn.classList.add('review-empty');
        btn.title = `No. ${i + 1} (${q.kategori}): KOSONG (Belum Dijawab)`;
        countReviewEmpty++;
      } else {
        // Jawaban SALAH (Merah Nyata)
        btn.classList.add('review-wrong');
        btn.title = `No. ${i + 1} (${q.kategori}): SALAH (Jawaban Anda: Opsi ${ans}, Kunci: Opsi ${q.kunci})`;
        countReviewWrong++;
      }

      // Indikator Trend Komparasi (▲ Meningkat, ▼ Menurun, ✓ Konsisten)
      btn.classList.remove('trend-improved', 'trend-regressed', 'trend-consistent');
      const existingTrend = btn.querySelector('.trend-indicator');
      if (existingTrend) existingTrend.remove();

      if (isCompareModeActive && activeCompareTakeId) {
        const compareTake = allReviewTakes.find(t => t.id === activeCompareTakeId);
        if (compareTake) {
          const compAns = compareTake.userAnswers ? compareTake.userAnswers[i] : undefined;
          const isCompCorrect = (q.kategori === 'TKP') ? (compAns === q.kunci) : (compAns !== undefined && compAns === q.kunci);

          if (!isCompCorrect && isCorrect) {
            btn.classList.add('trend-improved');
            btn.insertAdjacentHTML('beforeend', '<span class="trend-indicator" title="Meningkat dari take sebelumnya">▲</span>');
          } else if (isCompCorrect && !isCorrect) {
            btn.classList.add('trend-regressed');
            btn.insertAdjacentHTML('beforeend', '<span class="trend-indicator" title="Menurun dari take sebelumnya">▼</span>');
          } else if (isCompCorrect && isCorrect) {
            btn.classList.add('trend-consistent');
            btn.insertAdjacentHTML('beforeend', '<span class="trend-indicator" title="Konsisten benar">✓</span>');
          }
        }
      }
    } else {
      // MODE SIMULASI PENGERJAAN
      if (isDoubt) {
        btn.classList.add('doubt');
        countDoubt++;
      } else if (hasAnswer) {
        btn.classList.add('answered');
        countAnswered++;
      } else {
        btn.classList.add('empty');
        countEmpty++;
      }
    }

    if (i === currentIndex) {
      btn.classList.add('active-view');
    }
  });

  // Perbarui Elemen Legenda di Atas Navigasi Soal
  const box1 = document.getElementById('legendBox1');
  const box2 = document.getElementById('legendBox2');
  const box3 = document.getElementById('legendBox3');
  const label1 = document.getElementById('legendLabel1');
  const label2 = document.getElementById('legendLabel2');
  const label3 = document.getElementById('legendLabel3');

  if (isReviewMode) {
    if (box1) box1.className = 'legend-box review-correct';
    if (box2) box2.className = 'legend-box review-wrong';
    if (box3) box3.className = 'legend-box review-empty';

    if (label1) label1.innerHTML = `Benar (<b id="countAnswered">${countReviewCorrect}</b>)`;
    if (label2) label2.innerHTML = `Salah (<b id="countDoubt">${countReviewWrong}</b>)`;
    if (label3) label3.innerHTML = `Kosong (<b id="countEmpty">${countReviewEmpty}</b>)`;

    const mobileBadge = document.getElementById('mobileAnsweredBadge');
    if (mobileBadge) mobileBadge.innerText = `${countReviewCorrect} Benar • ${countReviewWrong} Salah`;
  } else {
    if (box1) box1.className = 'legend-box answered';
    if (box2) box2.className = 'legend-box doubt';
    if (box3) box3.className = 'legend-box empty';

    if (label1) label1.innerHTML = `Dijawab (<b id="countAnswered">${countAnswered}</b>)`;
    if (label2) label2.innerHTML = `Ragu (<b id="countDoubt">${countDoubt}</b>)`;
    if (label3) label3.innerHTML = `Belum (<b id="countEmpty">${countEmpty}</b>)`;

    const mobileBadge = document.getElementById('mobileAnsweredBadge');
    if (mobileBadge) mobileBadge.innerText = `${countAnswered}/${questions.length}`;
  }
}

function updateGridActiveState() {
  document.querySelectorAll('.grid-num-btn').forEach((btn, i) => {
    btn.classList.toggle('active-view', i === currentIndex);
  });
}

function filterGrid(category) {
  activeGridFilter = category;

  document.querySelectorAll('.cat-tab').forEach(t => t.classList.remove('active'));
  if (category === 'ALL') document.getElementById('tabAll').classList.add('active');
  if (category === 'TWK') document.getElementById('tabTWK').classList.add('active');
  if (category === 'TIU') document.getElementById('tabTIU').classList.add('active');
  if (category === 'TKP') document.getElementById('tabTKP').classList.add('active');

  document.querySelectorAll('.grid-num-btn').forEach(btn => {
    const btnCat = btn.dataset.category;
    if (category === 'ALL' || btnCat === category) {
      btn.style.display = 'flex';
    } else {
      btn.style.display = 'none';
    }
  });
}

function toggleMobileGrid() {
  const sidebar = document.getElementById('sidebarGridPane');
  sidebar.classList.toggle('mobile-open');
}

// 14. Konfirmasi Selesai Ujian
function confirmFinishExam() {
  if (isExamSubmitted) return;

  const countAnswered = Object.keys(userAnswers).length;
  const countDoubt = Object.values(doubtStatus).filter(Boolean).length;
  const countEmpty = questions.length - countAnswered;

  document.getElementById('modalAnsCount').innerText = countAnswered;
  document.getElementById('modalDoubtCount').innerText = countDoubt;
  document.getElementById('modalEmptyCount').innerText = countEmpty;

  document.getElementById('confirmFinishModal').style.display = 'flex';
}

function closeFinishModal() {
  document.getElementById('confirmFinishModal').style.display = 'none';
}

// 15. Hitung Statistik Waktu Pengerjaan Soal (Rata-rata, pilar terlama, top soal terlama)
function calculateTimeAnalytics(qTimes, qList) {
  let totalSecs = 0;
  let twkSecs = 0, twkCount = 0;
  let tiuSecs = 0, tiuCount = 0;
  let tkpSecs = 0, tkpCount = 0;
  const breakdown = [];

  qList.forEach((q, idx) => {
    const t = qTimes[idx] || 0;
    totalSecs += t;

    if (q.kategori === 'TWK') {
      twkSecs += t;
      twkCount++;
    } else if (q.kategori === 'TIU') {
      tiuSecs += t;
      tiuCount++;
    } else if (q.kategori === 'TKP') {
      tkpSecs += t;
      tkpCount++;
    }

    if (t > 0) {
      breakdown.push({
        index: idx,
        number: idx + 1,
        kategori: q.kategori,
        seconds: t
      });
    }
  });

  const avgPace = qList.length > 0 ? Math.round(totalSecs / qList.length) : 0;
  const avgTwk = twkCount > 0 ? Math.round(twkSecs / twkCount) : 0;
  const avgTiu = tiuCount > 0 ? Math.round(tiuSecs / tiuCount) : 0;
  const avgTkp = tkpCount > 0 ? Math.round(tkpSecs / tkpCount) : 0;

  let slowestPillar = 'TIU';
  let slowestPillarAvg = avgTiu;
  if (avgTwk > slowestPillarAvg) {
    slowestPillar = 'TWK';
    slowestPillarAvg = avgTwk;
  }
  if (avgTkp > slowestPillarAvg) {
    slowestPillar = 'TKP';
    slowestPillarAvg = avgTkp;
  }

  const topSlowest = [...breakdown].sort((a, b) => b.seconds - a.seconds).slice(0, 3);

  return {
    totalSeconds: totalSecs,
    avgSecondsPerQuestion: avgPace,
    twk: { totalSeconds: twkSecs, avgSeconds: avgTwk, count: twkCount },
    tiu: { totalSeconds: tiuSecs, avgSeconds: avgTiu, count: tiuCount },
    tkp: { totalSeconds: tkpSecs, avgSeconds: avgTkp, count: tkpCount },
    slowestPillar: slowestPillar,
    slowestPillarAvg: slowestPillarAvg,
    topSlowestQuestions: topSlowest
  };
}

// 16. Submit Ujian & Evaluasi Passing Grade BKN
function submitExamNow() {
  closeFinishModal();
  isExamSubmitted = true;
  isExamRunning = false;
  clearActiveExamSession();
  clearInterval(timerInterval);
  recordCurrentQuestionTime();
  questionStartTime = null;

  let twkScore = 0, tiuScore = 0, tkpScore = 0;
  let twkCorrect = 0, twkWrong = 0;
  let tiuCorrect = 0, tiuWrong = 0;
  let tkpPerfectFives = 0;

  questions.forEach((q, i) => {
    const ans = userAnswers[i];

    if (q.kategori === 'TWK') {
      if (ans === q.kunci) {
        twkScore += 5;
        twkCorrect++;
      } else {
        twkWrong++;
      }
    } else if (q.kategori === 'TIU') {
      if (ans === q.kunci) {
        tiuScore += 5;
        tiuCorrect++;
      } else {
        tiuWrong++;
      }
    } else if (q.kategori === 'TKP') {
      if (ans !== undefined) {
        if (ans === q.kunci) {
          tkpScore += 5;
          tkpPerfectFives++;
        } else {
          const dist = Math.abs(ans - q.kunci);
          const points = Math.max(1, 5 - dist);
          tkpScore += points;
        }
      }
    }
  });

  const totalScore = twkScore + tiuScore + tkpScore;

  // Passing Grade Check Sesuai Mode (Full vs Single Pillar)
  const isTwkPass = twkScore >= PASSING_GRADE.TWK;
  const isTiuPass = tiuScore >= PASSING_GRADE.TIU;
  const isTkpPass = tkpScore >= PASSING_GRADE.TKP;

  let isAllPass = false;
  if (selectedPillarMode === 'TWK') {
    isAllPass = isTwkPass;
  } else if (selectedPillarMode === 'TIU') {
    isAllPass = isTiuPass;
  } else if (selectedPillarMode === 'TKP') {
    isAllPass = isTkpPass;
  } else {
    isAllPass = isTwkPass && isTiuPass && isTkpPass;
  }

  // Render Scorecard
  document.getElementById('scoreTWK').innerText = twkScore;
  document.getElementById('statsTWK').innerText = `Benar: ${twkCorrect} • Salah: ${twkWrong}`;
  const tagTWK = document.getElementById('tagPassTWK');
  tagTWK.innerText = isTwkPass ? 'LULUS' : 'GAGAL';
  tagTWK.className = `pass-tag ${isTwkPass ? 'pass' : 'fail'}`;

  document.getElementById('scoreTIU').innerText = tiuScore;
  document.getElementById('statsTIU').innerText = `Benar: ${tiuCorrect} • Salah: ${tiuWrong}`;
  const tagTIU = document.getElementById('tagPassTIU');
  tagTIU.innerText = isTiuPass ? 'LULUS' : 'GAGAL';
  tagTIU.className = `pass-tag ${isTiuPass ? 'pass' : 'fail'}`;

  document.getElementById('scoreTKP').innerText = tkpScore;
  const tkpCountTotal = questions.filter(q => q.kategori === 'TKP').length || 45;
  const tkpAvg = (tkpScore / tkpCountTotal).toFixed(2);
  document.getElementById('statsTKP').innerText = `Rata-rata: ${tkpAvg}/5.0 • Skor 5: ${tkpPerfectFives}`;
  const tagTKP = document.getElementById('tagPassTKP');
  tagTKP.innerText = isTkpPass ? 'LULUS' : 'GAGAL';
  tagTKP.className = `pass-tag ${isTkpPass ? 'pass' : 'fail'}`;

  // Grand Total Score Display
  document.getElementById('grandTotalScore').innerText = (selectedPillarMode === 'FULL')
    ? totalScore
    : (selectedPillarMode === 'TWK' ? twkScore : (selectedPillarMode === 'TIU' ? tiuScore : tkpScore));

  // Status Banner & Dynamic Text
  const statusBanner = document.getElementById('statusBanner');
  const passStatusTitle = document.getElementById('passStatusTitle');
  const passStatusDesc = document.getElementById('passStatusDesc');

  if (selectedPillarMode !== 'FULL') {
    document.getElementById('resultTitle').innerText = `HASIL DRILL FOKUS ${selectedPillarMode}`;
    document.getElementById('resultSubtitle').innerText = `Simulasi khusus bagian ${selectedPillarMode} (${questions.length} Butir • Alokasi Waktu ${Math.round(currentExamTotalSeconds/60)} Menit)`;

    const myScore = selectedPillarMode === 'TWK' ? twkScore : (selectedPillarMode === 'TIU' ? tiuScore : tkpScore);
    const pgTarget = PASSING_GRADE[selectedPillarMode];

    if (isAllPass) {
      statusBanner.className = 'status-banner pass';
      passStatusTitle.innerText = `LULUS PASSING GRADE ${selectedPillarMode} 🏆`;
      passStatusDesc.innerText = `Luar biasa! Nilai Anda (${myScore} Poin) melampaui Passing Grade BKN (Minimal ${pgTarget} Poin).`;
    } else {
      statusBanner.className = 'status-banner fail';
      passStatusTitle.innerText = `BELUM MEMENUHI AMBANG BATAS ${selectedPillarMode} ⚠️`;
      passStatusDesc.innerText = `Nilai Anda (${myScore} Poin) belum mencapai ambang batas resmi BKN (Minimal ${pgTarget} Poin). Terus tingkatkan latihan pada pilar ini!`;
    }
  } else {
    document.getElementById('resultTitle').innerText = 'HASIL SIMULASI CAT SKD';
    document.getElementById('resultSubtitle').innerText = 'Evaluasi kelulusan resmi sesuai regulasi PermenPAN-RB';

    if (isAllPass) {
      statusBanner.className = 'status-banner pass';
      passStatusTitle.innerText = 'MEMENUHI AMBANG BATAS (LULUS PG) 🏆';
      passStatusDesc.innerText = `Selamat! Anda berhasil melampaui seluruh nilai passing grade resmi PermenPAN-RB dengan Total Nilai ${totalScore} Poin!`;
    } else {
      statusBanner.className = 'status-banner fail';
      passStatusTitle.innerText = 'BELUM MEMENUHI AMBANG BATAS ⚠️';
      const failedSectors = [];
      if (!isTwkPass) failedSectors.push('TWK');
      if (!isTiuPass) failedSectors.push('TIU');
      if (!isTkpPass) failedSectors.push('TKP');
      passStatusDesc.innerText = `Anda belum memenuhi passing grade pada sektor: ${failedSectors.join(', ')}. Terus drill kelemahan ini untuk meraih tiket perankingan!`;
    }
  }

  // Simpan record & riwayat tryout lengkap ke localStorage
  saveTryoutRecord(totalScore, twkScore, tiuScore, tkpScore, isAllPass, twkCorrect, twkWrong, tiuCorrect, tiuWrong, tkpPerfectFives);

  // Tampilkan layar hasil
  document.getElementById('resultScreen').style.display = 'flex';
}

// 16. Simpan Record & Riwayat Lengkap Tryout
function saveTryoutRecord(total, twk, tiu, tkp, isPass, twkCorrect, twkWrong, tiuCorrect, tiuWrong, tkpPerfectFives) {
  if (!activeUser || !currentPackage) return;

  const username = activeUser.username;
  const durationUsed = Math.max(0, currentExamTotalSeconds - timeRemaining);

  const titleWithPillar = selectedPillarMode === 'FULL'
    ? currentPackage.title
    : `${currentPackage.title} (Fokus ${selectedPillarMode})`;

  // 1. Simpan ke cpns_tryout_records_${username} (Kompatibilitas kartu pilih paket)
  const recordsKey = `cpns_tryout_records_${username}`;
  let userRecords = {};
  try {
    const raw = localStorage.getItem(recordsKey);
    if (raw) userRecords = JSON.parse(raw);
  } catch (e) {}

  userRecords[currentPackage.id] = {
    packageId: currentPackage.id,
    packageTitle: titleWithPillar,
    pillarMode: selectedPillarMode,
    date: new Date().toISOString(),
    totalScore: (selectedPillarMode === 'FULL') ? total : (selectedPillarMode === 'TWK' ? twk : (selectedPillarMode === 'TIU' ? tiu : tkp)),
    twkScore: twk,
    tiuScore: tiu,
    tkpScore: tkp,
    isPass: isPass,
    durationSeconds: durationUsed
  };

  localStorage.setItem(recordsKey, JSON.stringify(userRecords));

  // 2. Simpan ke Riwayat Terperinci cpns_tryout_history_${username}
  const historyKey = `cpns_tryout_history_${username}`;
  let historyList = [];
  try {
    const rawH = localStorage.getItem(historyKey);
    if (rawH) historyList = JSON.parse(rawH);
  } catch (e) {}

  const timeAnalytics = calculateTimeAnalytics(questionTimes, questions);

  const nowStamp = Date.now();
  const dateCompact = new Date(nowStamp).toISOString().slice(0, 10).replace(/-/g, '');
  const randCode = String(nowStamp).slice(-4);
  const receiptCode = `STRUK-TO-${dateCompact}-${randCode}`;

  const historyItem = {
    id: 'to_' + nowStamp,
    receiptCode: receiptCode,
    packageId: currentPackage.id,
    packageTitle: titleWithPillar,
    packageFile: currentPackage.file,
    pillarMode: selectedPillarMode,
    date: new Date(nowStamp).toISOString(),
    totalScore: (selectedPillarMode === 'FULL') ? total : (selectedPillarMode === 'TWK' ? twk : (selectedPillarMode === 'TIU' ? tiu : tkp)),
    twkScore: twk,
    tiuScore: tiu,
    tkpScore: tkp,
    twkCorrect: twkCorrect || 0,
    twkWrong: twkWrong || 0,
    tiuCorrect: tiuCorrect || 0,
    tiuWrong: tiuWrong || 0,
    tkpPerfectFives: tkpPerfectFives || 0,
    totalQuestions: questions.length,
    totalAnswered: Object.keys(userAnswers).length,
    isPass: isPass,
    durationSeconds: durationUsed,
    questionTimes: { ...questionTimes },
    timeAnalytics: Object.assign({}, timeAnalytics || {}, { pillarMode: selectedPillarMode, receiptCode: receiptCode }),
    userAnswers: { ...userAnswers },
    doubtStatus: { ...doubtStatus }
  };

  historyList.unshift(historyItem);
  localStorage.setItem(historyKey, JSON.stringify(historyList));
  currentReviewItem = historyItem;

  // 3. Update Profil Pengguna (Membaca aktivitas Try Out!)
  const profileKey = `cpns_profile_${username}`;
  let profile = localStorage.getItem(profileKey);
  let pData = profile ? JSON.parse(profile) : {
    username: username,
    displayName: activeUser.displayName,
    level: 1,
    currentExp: 0,
    nextLevelExp: 150,
    streakDays: 1,
    totalQuestionsSolved: 0,
    totalCorrect: 0
  };

  // Tambahkan soal selesai dan benar ke akumulasi profil
  const solvedCount = Object.keys(userAnswers).length || questions.length;
  pData.totalQuestionsSolved = (pData.totalQuestionsSolved || 0) + solvedCount;
  const correctCount = (twkCorrect || 0) + (tiuCorrect || 0) + (tkpPerfectFives || 0);
  pData.totalCorrect = (pData.totalCorrect || 0) + correctCount;

  // Catat tryout terakhir ke profil
  pData.lastTryout = {
    packageId: currentPackage.id,
    packageTitle: titleWithPillar,
    date: new Date().toISOString(),
    totalScore: (selectedPillarMode === 'FULL') ? total : (selectedPillarMode === 'TWK' ? twk : (selectedPillarMode === 'TIU' ? tiu : tkp)),
    twkScore: twk,
    tiuScore: tiu,
    tkpScore: tkp,
    isPass: isPass
  };

  // Berikan EXP terpusat via Unified RPG XP Engine (Kurva Lv 1-20 MAX = 6.000 EXP, Daily Cap 400 EXP + Full-Screen Level Up Overlay)
  const baseExp = (selectedPillarMode === 'FULL') ? 200 : 80;
  const bonusExp = isPass ? ((selectedPillarMode === 'FULL') ? 100 : 50) : 0;
  const requestedToExp = baseExp + bonusExp;
  pData.lastActiveDate = new Date().toISOString().split('T')[0];
  localStorage.setItem(profileKey, JSON.stringify(pData));

  if (typeof RpgXpEngine !== 'undefined' && activeUser) {
    RpgXpEngine.awardExp({
      username: activeUser.username,
      requestedExp: requestedToExp,
      source: 'TRYOUT',
      showOverlay: true
    });
  } else {
    pData.currentExp = (pData.currentExp || 0) + requestedToExp;
    while (pData.currentExp >= (pData.nextLevelExp || 150)) {
      pData.level = (pData.level || 1) + 1;
      pData.nextLevelExp = pData.level * 150;
    }
    localStorage.setItem(profileKey, JSON.stringify(pData));
    if (typeof syncProfileToSupabase === 'function') syncProfileToSupabase(pData);
  }

  if (typeof logUserActivity === 'function') {
    const finalScore = (selectedPillarMode === 'FULL') ? total : (selectedPillarMode === 'TWK' ? twk : (selectedPillarMode === 'TIU' ? tiu : tkp));
    logUserActivity('TRYOUT_FINISH', `Menyelesaikan Try Out "${titleWithPillar}" • Skor: ${finalScore} (${isPass ? 'Lulus PG' : 'Belum Lulus'})`, {
      category: 'TRYOUT',
      metadata: { packageId: currentPackage.id, packageTitle: titleWithPillar, pillarMode: selectedPillarMode, twk, tiu, tkp, total: finalScore, isPass, durationSeconds: durationUsed }
    });
  }

  if (typeof recordTryoutToSupabase === 'function') {
    recordTryoutToSupabase({
      id: historyItem.id,
      receiptCode: historyItem.receiptCode,
      username: activeUser.username,
      packageId: currentPackage.id,
      packageTitle: titleWithPillar,
      pillarMode: selectedPillarMode,
      twkScore: twk,
      tiuScore: tiu,
      tkpScore: tkp,
      totalScore: (selectedPillarMode === 'FULL') ? total : (selectedPillarMode === 'TWK' ? twk : (selectedPillarMode === 'TIU' ? tiu : tkp)),
      isPass: isPass,
      durationSeconds: durationUsed,
      questionTimes: { ...questionTimes },
      timeAnalytics: historyItem.timeAnalytics,
      userAnswers: { ...userAnswers },
      doubtStatus: { ...doubtStatus },
      twkCorrect: twkCorrect,
      tiuCorrect: tiuCorrect,
      tkpPerfectFives: tkpPerfectFives,
      totalQuestions: questions.length,
      totalAnswered: Object.keys(userAnswers).length
    }).then(cloudId => {
      if (cloudId && typeof cloudId === 'string') {
        try {
          const list = JSON.parse(localStorage.getItem(historyKey) || '[]');
          const target = list.find(x => x.id === historyItem.id || x.receiptCode === historyItem.receiptCode);
          if (target) {
            target.id = cloudId;
            localStorage.setItem(historyKey, JSON.stringify(list));
            if (currentReviewItem && currentReviewItem.receiptCode === historyItem.receiptCode) {
              currentReviewItem.id = cloudId;
            }
          }
        } catch (e) {}
      }
    });
  }

  // Serang Raid Boss Mingguan Grup dari Hasil Tryout
  if (typeof attackGroupBoss === 'function' && activeUser) {
    const bossDmg = Math.round((total || 0) / 4);
    attackGroupBoss(null, activeUser.username, activeUser.displayName, bossDmg, `Simulasi CAT (${titleWithPillar})`);
  }

  // Rekam Granular Question Attempts ke Supabase Super Analytics
  if (typeof recordQuestionAttemptsToSupabase === 'function' && activeUser && Array.isArray(questions) && questions.length > 0) {
    try {
      const lettersMap = ['A', 'B', 'C', 'D', 'E'];
      const isHotsPkg = /HOTS/i.test(String(currentPackage.id || '') + ' ' + String(currentPackage.title || ''));
      const isVerPkg = Boolean(currentPackage.isVerified);
      const sessRef = historyItem.receiptCode || historyItem.id;
      const attemptRows = questions.map((q, idx) => {
        const ans = userAnswers[idx];
        const isBlank = (ans === undefined || ans === null);
        const cat = String(q.kategori || 'TIU').toUpperCase();
        const isTkp = cat === 'TKP';
        let scoreEarned = 0;
        let isCorrect = false;
        if (!isBlank) {
          if (isTkp) {
            if (Array.isArray(q.bobot) && q.bobot[ans - 1] !== undefined) {
              scoreEarned = Number(q.bobot[ans - 1]) || 1;
            } else {
              const dist = Math.abs(Number(ans) - Number(q.kunci || 1));
              scoreEarned = Number(ans) === Number(q.kunci) ? 5 : Math.max(1, 5 - dist);
            }
            isCorrect = (scoreEarned >= 5);
          } else {
            isCorrect = (Number(ans) === Number(q.kunci));
            scoreEarned = isCorrect ? 5 : 0;
          }
        }
        return {
          username: activeUser.username,
          source_type: 'TO',
          session_id: sessRef,
          package_id: currentPackage.id,
          question_id: q.id !== undefined ? String(q.id) : `${currentPackage.id}_Q${idx + 1}`,
          pillar: cat,
          sub_topic: q.subKategoriNama || q.subKategori || q.topik || q.namaKategori || (isTkp ? 'Karakteristik Pribadi' : (cat === 'TWK' ? 'Wawasan Kebangsaan' : 'Intelegensia Umum')),
          difficulty: isHotsPkg ? 'HOTS' : 'MEDIUM',
          is_verified: isVerPkg,
          selected_answer: isBlank ? null : (lettersMap[Number(ans) - 1] || String(ans)),
          correct_answer: q.kunci ? (lettersMap[Number(q.kunci) - 1] || String(q.kunci)) : null,
          is_correct: isCorrect,
          is_blank: isBlank,
          score_earned: scoreEarned,
          max_score: 5,
          time_spent_seconds: Math.round(Number(questionTimes[idx]) || 0),
          was_doubtful: Boolean(doubtStatus[idx]),
          answer_changed: Boolean(answerChangedMap[idx])
        };
      });
      recordQuestionAttemptsToSupabase(attemptRows);
    } catch (e) {
      console.warn('[TO Granular Telemetry Warning]:', e);
    }
  }
}

// 17. Review Mode & Akses Pembahasan dari Riwayat
async function loadReviewFromHistory(historyId, packageId) {
  if (!activeUser) {
    const rawAuth = localStorage.getItem('cpns_auth_user');
    if (rawAuth) activeUser = JSON.parse(rawAuth);
  }
  const username = activeUser ? activeUser.username : 'pejuang';

  const historyKey = `cpns_tryout_history_${username}`;
  let historyList = [];
  try {
    const raw = localStorage.getItem(historyKey);
    if (raw) historyList = JSON.parse(raw);
  } catch (e) {}

  let item = null;
  if (historyId) {
    item = historyList.find(h => h.id === historyId || h.receiptCode === historyId);
  }
  if (!item && packageId) {
    item = historyList.find(h => h.packageId === packageId);
  }

  // Jika tidak ada di localStorage atau userAnswers kosong, tarik langsung struk dari Supabase Cloud!
  if ((!item || !item.userAnswers || Object.keys(item.userAnswers).length === 0) && historyId && typeof fetchSingleTryoutFromSupabase === 'function') {
    const cloudItem = await fetchSingleTryoutFromSupabase(historyId);
    if (cloudItem) {
      item = cloudItem;
      if (!historyList.some(h => h.id === cloudItem.id)) {
        historyList.unshift(cloudItem);
        localStorage.setItem(historyKey, JSON.stringify(historyList));
      }
    }
  }

  // Fallback ke cpns_tryout_records jika belum di history
  if (!item && packageId) {
    const recKey = `cpns_tryout_records_${username}`;
    try {
      const recs = JSON.parse(localStorage.getItem(recKey) || '{}');
      if (recs && recs[packageId]) item = recs[packageId];
    } catch (e) {}
  }

  // Tentukan package
  const targetPkgId = (item && item.packageId) ? item.packageId : (packageId || 'TO_SKD_CASN_2027_PART_1');
  let pkg = null;
  if (typeof TRYOUT_PACKAGES !== 'undefined') {
    pkg = TRYOUT_PACKAGES.find(p => p.id === targetPkgId);
  }
  if (!pkg) {
    pkg = {
      id: targetPkgId,
      title: (item && item.packageTitle) ? item.packageTitle : 'TRY OUT SKD CASN 2027 - PART 1',
      file: `data/${targetPkgId}.json`
    };
  }

  currentPackage = pkg;
  selectedPillarMode = (item && item.pillarMode) ? item.pillarMode : 'FULL';

  // Ubah UI ke tampilan exam
  document.getElementById('simulasiBody').className = 'mode-exam-running';

  // Sembunyikan indikator autosave dan tombol keluar; tampilkan tombol Download PDF
  const autosave = document.getElementById('autosaveIndicator');
  if (autosave) autosave.style.display = 'none';
  const btnExit = document.getElementById('btnExitExam');
  if (btnExit) btnExit.style.display = 'none';
  const btnPdf = document.getElementById('btnDownloadReviewPdf');
  if (btnPdf) btnPdf.style.display = 'inline-flex';

  // Ubah tombol "Selesai Ujian" jadi "Kembali ke Riwayat"
  const btnFinish = document.getElementById('btnFinishExam');
  if (btnFinish) {
    btnFinish.className = 'btn-finish-exam btn-back-history';
    btnFinish.innerHTML = `<i class="fa-solid fa-arrow-left"></i> <span>Kembali ke Riwayat</span>`;
    btnFinish.onclick = () => { window.location.href = 'profil.html#riwayatSection'; };
  }

  // Countdown diubah jadi mode label
  clearInterval(timerInterval);
  const timerCountdown = document.getElementById('timerCountdown');
  if (timerCountdown) timerCountdown.innerText = 'MODE PEMBAHASAN';
  const timerBox = document.getElementById('timerBox');
  if (timerBox) timerBox.classList.remove('warning');

  // Load file butir soal
  try {
    const res = await fetch(pkg.file);
    if (!res.ok) throw new Error('Fetch failed');
    questions = await res.json();
  } catch (err) {
    if (typeof TRYOUT_QUESTIONS !== 'undefined') {
      questions = TRYOUT_QUESTIONS;
    } else {
      alert('Maaf, tidak dapat memuat file butir soal untuk pembahasan.');
      backToPackageSelection();
      return;
    }
  }

  // Filter butir soal sesuai mode pilar (FULL, TWK, TIU, TKP)
  if (selectedPillarMode === 'TWK') {
    questions = questions.filter(q => q.kategori === 'TWK');
  } else if (selectedPillarMode === 'TIU') {
    questions = questions.filter(q => q.kategori === 'TIU');
  } else if (selectedPillarMode === 'TKP') {
    questions = questions.filter(q => q.kategori === 'TKP');
  }

  // Update Judul & Subtitle Ujian dengan Label Mode Pembahasan
  const examTitle = document.getElementById('activeExamTitle');
  const pillarTag = selectedPillarMode === 'FULL' ? '' : ` • FOKUS ${selectedPillarMode} (${questions.length} SOAL)`;
  if (examTitle) {
    examTitle.innerHTML = `${pkg.title}${pillarTag} <span style="background: #2EC4B6; color: white; padding: 3px 10px; border-radius: 8px; font-size: 0.78rem; font-weight: 700; margin-left: 8px;">PEMBAHASAN RESMI</span>`;
  }

  const subTitleEl = document.getElementById('activeExamSubtitle');
  if (subTitleEl) {
    subTitleEl.innerText = selectedPillarMode === 'FULL'
      ? 'Standar PermenPAN-RB • 110 Butir • Pembahasan Resmi'
      : `Drill Fokus ${selectedPillarMode} • ${questions.length} Butir • Pembahasan Resmi`;
  }

  const totalDisplay = document.getElementById('currentQuestionTotal');
  if (totalDisplay) totalDisplay.innerText = `/ ${questions.length}`;

  // Restore user answers, doubt & question times dengan normalisasi index pilar
  let rawAnswers = (item && item.userAnswers) ? { ...item.userAnswers } : {};
  if (selectedPillarMode === 'TIU' && rawAnswers[30] !== undefined && rawAnswers[0] === undefined) {
    const normalized = {};
    Object.keys(rawAnswers).forEach(k => {
      const numKey = parseInt(k, 10);
      if (numKey >= 30 && numKey < 65) normalized[numKey - 30] = rawAnswers[k];
      else normalized[k] = rawAnswers[k];
    });
    rawAnswers = normalized;
  } else if (selectedPillarMode === 'TKP' && rawAnswers[65] !== undefined && rawAnswers[0] === undefined) {
    const normalized = {};
    Object.keys(rawAnswers).forEach(k => {
      const numKey = parseInt(k, 10);
      if (numKey >= 65 && numKey < 110) normalized[numKey - 65] = rawAnswers[k];
      else normalized[k] = rawAnswers[k];
    });
    rawAnswers = normalized;
  }
  userAnswers = rawAnswers;
  doubtStatus = (item && item.doubtStatus) ? { ...item.doubtStatus } : {};
  questionTimes = (item && item.questionTimes) ? { ...item.questionTimes } : {};
  isExamSubmitted = true;
  isReviewMode = true;
  currentReviewItem = item;

  // Perbarui Tab Kategori di Sidebar
  updateSidebarCategoryTabs();

  // Inisialisasi Fitur Komparasi Antar-Take pada Paket yang Sama
  initReviewComparison(historyList, pkg.id, selectedPillarMode, item ? item.id : null);

  // Render Panel Statistik Khusus Sesi TO Ini (Struk Evaluasi)
  renderReviewSessionStats();

  // Render navigasi soal & buka nomor 1
  renderNumbersGrid();
  loadQuestion(0);
}

function enterReviewMode() {
  isReviewMode = true;
  isExamSubmitted = true;
  document.getElementById('resultScreen').style.display = 'none';

  // Bersihkan interval & set label timer ke Mode Pembahasan
  clearInterval(timerInterval);
  const timerCountdown = document.getElementById('timerCountdown');
  if (timerCountdown) timerCountdown.innerText = 'MODE PEMBAHASAN';
  const timerBox = document.getElementById('timerBox');
  if (timerBox) timerBox.classList.remove('warning');

  // Sembunyikan indikator autosave dan tombol keluar; tampilkan tombol Download PDF
  const autosave = document.getElementById('autosaveIndicator');
  if (autosave) autosave.style.display = 'none';
  const btnExit = document.getElementById('btnExitExam');
  if (btnExit) btnExit.style.display = 'none';
  const btnPdf = document.getElementById('btnDownloadReviewPdf');
  if (btnPdf) btnPdf.style.display = 'inline-flex';

  const btnFinish = document.getElementById('btnFinishExam');
  if (btnFinish) {
    btnFinish.className = 'btn-finish-exam btn-back-history';
    btnFinish.innerHTML = `<i class="fa-solid fa-arrow-left"></i> <span>Kembali ke Riwayat</span>`;
    btnFinish.onclick = () => { window.location.href = 'profil.html#riwayatSection'; };
  }

  // Load history list untuk komparasi
  const username = activeUser ? activeUser.username : 'pejuang';
  let historyList = [];
  try {
    historyList = JSON.parse(localStorage.getItem(`cpns_tryout_history_${username}`) || '[]');
  } catch(e) {}

  if (!currentReviewItem && historyList[0]) {
    currentReviewItem = historyList[0];
  }

  initReviewComparison(historyList, currentPackage.id, selectedPillarMode, currentReviewItem ? currentReviewItem.id : null);
  renderReviewSessionStats();

  updateGridStats();
  loadQuestion(0);
}

// =========================================================================
// ENGINE KOMPARASI ANTAR-TAKE PADA PAKET YANG SAMA (EKSKLUSIF DI PEMBAHASAN)
// =========================================================================
function initReviewComparison(historyList, packageId, pillarMode, currentTakeId) {
  const compBarWrapper = document.getElementById('reviewCompareBarWrapper');
  const compStrip = document.getElementById('questionCompareStrip');
  if (!compBarWrapper) return;

  const targetPillar = pillarMode || 'FULL';
  // Filter seluruh take yang cocok dengan paket dan pilar ini
  const matchingTakes = (historyList || []).filter(h => 
    h.packageId === packageId && ((h.pillarMode || 'FULL') === targetPillar)
  );

  // Urutkan kronologis dari tertua ke terbaru (Take 1, Take 2, dst.)
  matchingTakes.sort((a, b) => new Date(a.date) - new Date(b.date));
  allReviewTakes = matchingTakes;

  if (allReviewTakes.length >= 2) {
    isCompareModeActive = true;
    compBarWrapper.style.display = 'block';

    // Tentukan sesi aktif saat ini
    if (currentTakeId) {
      currentReviewItem = allReviewTakes.find(t => t.id === currentTakeId) || allReviewTakes[allReviewTakes.length - 1];
    } else {
      currentReviewItem = allReviewTakes[allReviewTakes.length - 1];
    }

    // Default sesi pembanding: Jika sesi aktif adalah take terakhir, bandingkan dengan take sebelumnya
    const currIdx = allReviewTakes.findIndex(t => t.id === currentReviewItem.id);
    if (currIdx > 0) {
      activeCompareTakeId = allReviewTakes[currIdx - 1].id;
    } else {
      activeCompareTakeId = allReviewTakes[1].id;
    }

    renderCompareBar();
  } else if (allReviewTakes.length === 1) {
    isCompareModeActive = false;
    activeCompareTakeId = null;
    compBarWrapper.style.display = 'block';
    if (compStrip) compStrip.style.display = 'none';

    const compBar = document.getElementById('reviewCompareBar');
    if (compBar) {
      compBar.innerHTML = `
        <div class="single-take-notice">
          <i class="fa-solid fa-lightbulb"></i>
          <div>
            <b>Fitur Komparasi Otomatis (Take 1 vs Take 2):</b> Anda baru mengerjakan paket ini <b>1 kali</b> (Take 1). Kerjakan paket ini sekali lagi nanti untuk langsung membandingkan peningkatan skor, akurasi, dan progres jawaban per butir soal secara berdampingan di sini!
          </div>
        </div>
      `;
    }
  } else {
    isCompareModeActive = false;
    activeCompareTakeId = null;
    compBarWrapper.style.display = 'none';
    if (compStrip) compStrip.style.display = 'none';
  }
}

function renderCompareBar() {
  const compBar = document.getElementById('reviewCompareBar');
  if (!compBar || !isCompareModeActive || allReviewTakes.length < 2) return;

  const activeTake = currentReviewItem || allReviewTakes[allReviewTakes.length - 1];
  const compareTake = allReviewTakes.find(t => t.id === activeCompareTakeId) || allReviewTakes[0];

  // Render opsi dropdown sesi aktif
  const activeOptions = allReviewTakes.map((take, idx) => {
    const takeNum = idx + 1;
    const dateStr = new Date(take.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    const isSelected = (take.id === activeTake.id) ? 'selected' : '';
    return `<option value="${take.id}" ${isSelected}>Take ${takeNum} (${dateStr} • Skor: ${take.totalScore})</option>`;
  }).join('');

  // Render opsi dropdown sesi pembanding
  const compareOptions = allReviewTakes.map((take, idx) => {
    const takeNum = idx + 1;
    const dateStr = new Date(take.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    const isSelected = (take.id === compareTake.id) ? 'selected' : '';
    const isDisabled = (take.id === activeTake.id) ? 'disabled' : '';
    return `<option value="${take.id}" ${isSelected} ${isDisabled}>Take ${takeNum} (${dateStr} • Skor: ${take.totalScore})</option>`;
  }).join('');

  // Delta Skor
  const scoreDiff = (activeTake.totalScore || 0) - (compareTake.totalScore || 0);
  const scoreSign = scoreDiff > 0 ? `+${scoreDiff}` : `${scoreDiff}`;
  const scoreClass = scoreDiff > 0 ? 'positive' : (scoreDiff < 0 ? 'negative' : '');
  const scoreIcon = scoreDiff > 0 ? '▲' : (scoreDiff < 0 ? '▼' : '•');

  // Delta Soal Benar / Akurasi
  let correctActive = 0;
  let correctCompare = 0;
  questions.forEach((q, i) => {
    const ans1 = activeTake.userAnswers ? activeTake.userAnswers[i] : undefined;
    const ans2 = compareTake.userAnswers ? compareTake.userAnswers[i] : undefined;
    if (q.kategori === 'TKP') {
      if (ans1 === q.kunci) correctActive++;
      if (ans2 === q.kunci) correctCompare++;
    } else {
      if (ans1 !== undefined && ans1 === q.kunci) correctActive++;
      if (ans2 !== undefined && ans2 === q.kunci) correctCompare++;
    }
  });

  const correctDiff = correctActive - correctCompare;
  const correctSign = correctDiff > 0 ? `+${correctDiff}` : `${correctDiff}`;
  const correctClass = correctDiff > 0 ? 'positive' : (correctDiff < 0 ? 'negative' : '');
  const correctIcon = correctDiff > 0 ? '▲' : (correctDiff < 0 ? '▼' : '•');

  // Delta Durasi Pengerjaan
  const durActive = activeTake.durationSeconds || 0;
  const durCompare = compareTake.durationSeconds || 0;
  const durDiff = durActive - durCompare;
  let durText = '0s';
  let durClass = '';
  if (durDiff < 0) {
    const abs = Math.abs(durDiff);
    const m = Math.floor(abs / 60);
    const s = abs % 60;
    durText = `-${m > 0 ? `${m}m ` : ''}${s}s (Lebih Cepat)`;
    durClass = 'positive';
  } else if (durDiff > 0) {
    const m = Math.floor(durDiff / 60);
    const s = durDiff % 60;
    durText = `+${m > 0 ? `${m}m ` : ''}${s}s (Lebih Lama)`;
    durClass = 'negative';
  } else {
    durText = 'Durasi Sama';
  }

  compBar.innerHTML = `
    <div class="compare-bar-left">
      <span class="compare-tag"><i class="fa-solid fa-code-compare"></i> Komparasi TO</span>
      <div class="take-select-group">
        <div class="take-select-box">
          <label for="selectActiveTake"><i class="fa-solid fa-bullseye"></i> Sesi Aktif:</label>
          <select id="selectActiveTake" onchange="switchReviewActiveTake(this.value)">
            ${activeOptions}
          </select>
        </div>
        <span class="compare-vs">VS</span>
        <div class="take-select-box">
          <label for="selectCompareTake"><i class="fa-solid fa-clock-rotate-left"></i> Pembanding:</label>
          <select id="selectCompareTake" onchange="switchReviewCompareTake(this.value)">
            ${compareOptions}
          </select>
        </div>
      </div>
    </div>
    <div class="compare-bar-right">
      <div class="compare-metrics-row">
        <div class="c-metric">
          <span class="c-label">Delta Skor</span>
          <span class="c-delta ${scoreClass}">${scoreIcon} ${scoreSign} Poin</span>
        </div>
        <div class="c-metric">
          <span class="c-label">Soal Benar</span>
          <span class="c-delta ${correctClass}">${correctIcon} ${correctSign} Soal</span>
        </div>
        <div class="c-metric">
          <span class="c-label">Efisiensi Waktu</span>
          <span class="c-delta ${durClass}">${durText}</span>
        </div>
      </div>
    </div>
  `;
}

function switchReviewActiveTake(takeId) {
  const take = allReviewTakes.find(t => t.id === takeId);
  if (!take) return;

  currentReviewItem = take;
  userAnswers = take.userAnswers ? { ...take.userAnswers } : {};
  doubtStatus = take.doubtStatus ? { ...take.doubtStatus } : {};
  questionTimes = take.questionTimes ? { ...take.questionTimes } : {};

  // Jika sesi aktif sama dengan pembanding, alihkan pembanding ke take lain
  if (activeCompareTakeId === takeId) {
    const other = allReviewTakes.find(t => t.id !== takeId);
    if (other) activeCompareTakeId = other.id;
  }

  renderCompareBar();
  renderReviewSessionStats();
  updateGridStats();
  loadQuestion(currentIndex);
}

function switchReviewCompareTake(takeId) {
  if (takeId === currentReviewItem.id) return;
  activeCompareTakeId = takeId;
  renderCompareBar();
  updateGridStats();
  loadQuestion(currentIndex);
}

// =========================================================================
// PANEL STATISTIK KHUSUS PER RIWAYAT TO (STRUK EVALUASI SESI INI)
// =========================================================================
let isReviewStatsExpanded = true;

function formatDurationShort(sec) {
  const s = Math.max(0, Math.round(sec || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  if (m === 0) return `${r}s`;
  return `${m}m ${r}s`;
}

function toggleReviewStatsBody() {
  isReviewStatsExpanded = !isReviewStatsExpanded;
  const bodyEl = document.getElementById('rspBodyContent');
  const btnEl = document.getElementById('rspToggleBtn');
  if (bodyEl) bodyEl.style.display = isReviewStatsExpanded ? 'block' : 'none';
  if (btnEl) {
    btnEl.innerHTML = isReviewStatsExpanded
      ? '<i class="fa-solid fa-chevron-up"></i> Sembunyikan'
      : '<i class="fa-solid fa-chevron-down"></i> Tampilkan Statistik';
  }
}

function renderReviewSessionStats() {
  const wrapper = document.getElementById('reviewStatsPanelWrapper');
  const panel = document.getElementById('reviewStatsPanel');
  if (!wrapper || !panel || !isReviewMode || !questions.length) {
    if (wrapper) wrapper.style.display = 'none';
    return;
  }

  wrapper.style.display = 'block';

  let correctCount = 0;
  let wrongCount = 0;
  let emptyCount = 0;
  let totalSecMeasured = 0;
  let timedCount = 0;

  let slowest = { idx: -1, sec: -1, cat: '' };
  let fastest = { idx: -1, sec: Infinity, cat: '' };

  const pillarStats = {
    TWK: { count: 0, correct: 0, sec: 0, score: 0 },
    TIU: { count: 0, correct: 0, sec: 0, score: 0 },
    TKP: { count: 0, correct: 0, sec: 0, score: 0 }
  };

  questions.forEach((q, i) => {
    const cat = (q.kategori || 'TWK').toUpperCase();
    const ans = userAnswers[i];
    const sec = (questionTimes && questionTimes[i] !== undefined) ? Math.max(0, Math.round(questionTimes[i])) : 0;

    if (pillarStats[cat]) {
      pillarStats[cat].count++;
      pillarStats[cat].sec += sec;
    }

    if (ans === undefined) {
      emptyCount++;
    } else if (cat === 'TKP') {
      const pts = (ans === q.kunci) ? 5 : Math.max(1, 5 - Math.abs(ans - q.kunci));
      if (pillarStats[cat]) pillarStats[cat].score += pts;
      if (ans === q.kunci) {
        correctCount++;
        if (pillarStats[cat]) pillarStats[cat].correct++;
      } else {
        wrongCount++;
      }
    } else {
      if (ans === q.kunci) {
        correctCount++;
        if (pillarStats[cat]) {
          pillarStats[cat].correct++;
          pillarStats[cat].score += 5;
        }
      } else {
        wrongCount++;
      }
    }

    if (sec > 0) {
      totalSecMeasured += sec;
      timedCount++;
      if (sec > slowest.sec) slowest = { idx: i, sec: sec, cat: cat };
      if (sec < fastest.sec) fastest = { idx: i, sec: sec, cat: cat };
    }
  });

  const totalQ = questions.length;
  const accuracyPct = totalQ > 0 ? Math.round((correctCount / totalQ) * 100) : 0;
  const sessionDuration = (currentReviewItem && currentReviewItem.durationSeconds) ? currentReviewItem.durationSeconds : totalSecMeasured;
  const avgSec = timedCount > 0 ? Math.round(totalSecMeasured / timedCount) : (totalQ > 0 ? Math.round(sessionDuration / totalQ) : 0);
  const receiptLabel = (currentReviewItem && (currentReviewItem.receiptCode || currentReviewItem.id))
    ? (currentReviewItem.receiptCode || String(currentReviewItem.id).slice(0, 14).toUpperCase())
    : 'STRUK-LOKAL';
  const sessionDateStr = (currentReviewItem && currentReviewItem.date)
    ? new Date(currentReviewItem.date).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : 'Baru saja';
  const totalScoreDisplay = (currentReviewItem && currentReviewItem.totalScore !== undefined)
    ? currentReviewItem.totalScore
    : (pillarStats.TWK.score + pillarStats.TIU.score + pillarStats.TKP.score);

  const slowestHtml = slowest.idx >= 0
    ? `<div class="rsp-card clickable" onclick="loadQuestion(${slowest.idx})" title="Klik untuk lompat ke soal terlama">
         <span class="rsp-card-label"><i class="fa-solid fa-hourglass-end" style="color:#EF4444;"></i> Soal Terlama</span>
         <span class="rsp-card-value" style="color:#DC2626;">No. ${slowest.idx + 1} (${formatDurationShort(slowest.sec)})</span>
         <span class="rsp-card-sub">Kategori ${slowest.cat} • Klik untuk tinjau</span>
       </div>`
    : `<div class="rsp-card">
         <span class="rsp-card-label"><i class="fa-solid fa-hourglass-end"></i> Soal Terlama</span>
         <span class="rsp-card-value">-</span>
         <span class="rsp-card-sub">Belum ada rekaman waktu per soal</span>
       </div>`;

  const fastestHtml = (fastest.idx >= 0 && fastest.sec < Infinity)
    ? `<div class="rsp-card clickable" onclick="loadQuestion(${fastest.idx})" title="Klik untuk lompat ke soal tercepat">
         <span class="rsp-card-label"><i class="fa-solid fa-bolt" style="color:#10B981;"></i> Soal Tercepat</span>
         <span class="rsp-card-value" style="color:#059669;">No. ${fastest.idx + 1} (${formatDurationShort(fastest.sec)})</span>
         <span class="rsp-card-sub">Kategori ${fastest.cat} • Klik untuk tinjau</span>
       </div>`
    : `<div class="rsp-card">
         <span class="rsp-card-label"><i class="fa-solid fa-bolt"></i> Soal Tercepat</span>
         <span class="rsp-card-value">-</span>
         <span class="rsp-card-sub">Belum ada rekaman waktu per soal</span>
       </div>`;

  let pillarChipsHtml = '';
  ['TWK', 'TIU', 'TKP'].forEach(cat => {
    const ps = pillarStats[cat];
    if (ps.count > 0) {
      const pAvg = Math.round(ps.sec / ps.count);
      const pAcc = Math.round((ps.correct / ps.count) * 100);
      pillarChipsHtml += `
        <div class="rsp-pillar-chip ${cat.toLowerCase()}">
          <div>
            <span class="p-tag">${cat}</span>
            <span style="margin-left:6px; font-weight:700; color:#2D2424;">Skor ${ps.score}</span>
          </div>
          <div style="color:#6B5E5E; font-weight:600;">
            ⏱️ ${formatDurationShort(ps.sec)} <span style="opacity:0.7;">(~${pAvg}s/soal)</span> • ${pAcc}%
          </div>
        </div>
      `;
    }
  });

  panel.innerHTML = `
    <div class="rsp-top-bar">
      <div class="rsp-title-group">
        <span class="rsp-title"><i class="fa-solid fa-receipt"></i> Struk Evaluasi & Statistik Sesi TO Ini</span>
        <span class="rsp-receipt-badge">ID: ${receiptLabel}</span>
        <span style="font-size:0.75rem; color:#7A6F6E; font-weight:600;"><i class="fa-regular fa-calendar"></i> ${sessionDateStr}</span>
      </div>
      <button type="button" class="rsp-toggle-btn" id="rspToggleBtn" onclick="toggleReviewStatsBody()">
        <i class="fa-solid fa-chevron-${isReviewStatsExpanded ? 'up' : 'down'}"></i> ${isReviewStatsExpanded ? 'Sembunyikan' : 'Tampilkan Statistik'}
      </button>
    </div>
    <div id="rspBodyContent" style="display: ${isReviewStatsExpanded ? 'block' : 'none'};">
      <div class="rsp-grid">
        <div class="rsp-card">
          <span class="rsp-card-label"><i class="fa-solid fa-award" style="color:#FF7A45;"></i> Skor & Akurasi</span>
          <span class="rsp-card-value">${totalScoreDisplay} Poin (${accuracyPct}%)</span>
          <span class="rsp-card-sub">✅ ${correctCount} Benar • ❌ ${wrongCount} Salah • ⚪ ${emptyCount} Kosong</span>
        </div>
        <div class="rsp-card">
          <span class="rsp-card-label"><i class="fa-solid fa-stopwatch" style="color:#3B82F6;"></i> Durasi & Kecepatan</span>
          <span class="rsp-card-value">${formatDurationShort(sessionDuration)}</span>
          <span class="rsp-card-sub">Rata-rata ~${avgSec} detik / soal</span>
        </div>
        ${slowestHtml}
        ${fastestHtml}
      </div>
      ${pillarChipsHtml ? `<div class="rsp-pillar-strip">${pillarChipsHtml}</div>` : ''}
      ${buildReviewAnalyticsChartsHtml(pillarStats, questions, userAnswers, questionTimes)}
    </div>
  `;
}

function buildReviewAnalyticsChartsHtml(pillarStats, qList, ansMap, timeMap) {
  // 1. Grafik Bar Waktu Pengerjaan per Pilar (TWK, TIU, TKP)
  const colors = { TWK: '#2563EB', TIU: '#10B981', TKP: '#7C3AED' };
  const activePillars = ['TWK', 'TIU', 'TKP'].filter(c => pillarStats[c] && (pillarStats[c].count > 0 || pillarStats[c].total > 0));
  const totalPillarSec = activePillars.reduce((acc, c) => acc + (pillarStats[c].sec || 0), 0) || 1;
  const maxPillarSec = Math.max(1, ...activePillars.map(c => pillarStats[c].sec || 0));

  const barRowsHtml = activePillars.map(cat => {
    const ps = pillarStats[cat];
    const pCount = ps.count || ps.total || 0;
    const pctTime = Math.round(((ps.sec || 0) / totalPillarSec) * 100);
    const barWidth = Math.max(6, Math.round(((ps.sec || 0) / maxPillarSec) * 100));
    const avgP = pCount > 0 ? Math.round((ps.sec || 0) / pCount) : 0;
    const accP = pCount > 0 ? Math.round((ps.correct / pCount) * 100) : 0;
    return `
      <div style="display:flex;flex-direction:column;gap:4px;margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.78rem;font-weight:700;color:#2D2424;">
          <span><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${colors[cat]};margin-right:6px;"></span>${cat} (${pCount} Soal • Skor ${ps.score} • Akurasi ${accP}%)</span>
          <span style="color:#5C4F4E;">⏱️ ${formatDurationShort(ps.sec || 0)} (${pctTime}% • ~${avgP}s/soal)</span>
        </div>
        <div style="width:100%;height:14px;background:#F1EAE3;border-radius:999px;overflow:hidden;">
          <div style="width:${barWidth}%;height:100%;background:${colors[cat]};border-radius:999px;transition:width 0.4s ease;"></div>
        </div>
      </div>
    `;
  }).join('');

  // 2. Grafik Timeline Durasi per Nomor Soal (Klik batang untuk loncat ke soal)
  const timesArr = (qList || []).map((q, idx) => {
    const sec = (timeMap && timeMap[idx] !== undefined) ? Math.max(0, Math.round(timeMap[idx])) : 0;
    const ans = ansMap ? ansMap[idx] : undefined;
    const status = ans === undefined ? 'empty' : (ans === q.kunci ? 'correct' : 'wrong');
    return { idx, no: idx + 1, cat: q.kategori || 'SKD', sec, status };
  });
  const maxQSec = Math.max(10, ...timesArr.map(t => t.sec));
  const timelineBarsHtml = timesArr.map(t => {
    const hPct = Math.max(8, Math.round((t.sec / maxQSec) * 100));
    const bg = t.status === 'correct' ? '#10B981' : (t.status === 'wrong' ? '#EF4444' : '#CBD5E1');
    return `
      <div onclick="jumpToReviewQuestion(${t.idx})" title="No. ${t.no} (${t.cat}) • ${formatDurationShort(t.sec)} • ${t.status === 'correct' ? 'Benar' : t.status === 'wrong' ? 'Salah' : 'Kosong'}" style="flex:1;min-width:10px;max-width:24px;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;cursor:pointer;gap:2px;">
        <div style="width:100%;height:${hPct}%;background:${bg};border-radius:4px 4px 0 0;transition:opacity 0.15s;" onmouseover="this.style.opacity='0.75'" onmouseout="this.style.opacity='1'"></div>
        ${timesArr.length <= 45 || t.no % 5 === 0 || t.no === 1 ? `<span style="font-size:0.62rem;color:#7A6F6E;font-weight:700;">${t.no}</span>` : `<span style="font-size:0.62rem;color:transparent;">.</span>`}
      </div>
    `;
  }).join('');

  return `
    <div id="reviewChartsContainer" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:1rem;margin-top:1rem;">
      <div id="reviewPillarBarChart" style="background:#FFFFFF;border:1.5px solid #EFE7DF;border-radius:16px;padding:1rem 1.15rem;">
        <div style="font-size:0.84rem;font-weight:800;color:#2D2424;margin-bottom:0.75rem;display:flex;align-items:center;gap:0.4rem;">
          <i class="fa-solid fa-chart-bar" style="color:#2563EB;"></i> Grafik Bar Waktu Pengerjaan per Pilar (TWK / TIU / TKP)
        </div>
        ${barRowsHtml || '<div style="font-size:0.8rem;color:#8C7A75;">Belum ada data waktu per pilar.</div>'}
      </div>
      <div id="reviewTimelineChart" style="background:#FFFFFF;border:1.5px solid #EFE7DF;border-radius:16px;padding:1rem 1.15rem;display:flex;flex-direction:column;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;flex-wrap:wrap;margin-bottom:0.65rem;">
          <div style="font-size:0.84rem;font-weight:800;color:#2D2424;display:flex;align-items:center;gap:0.4rem;">
            <i class="fa-solid fa-chart-column" style="color:#EA580C;"></i> Grafik Timeline Durasi per Nomor Soal
          </div>
          <div style="font-size:0.7rem;font-weight:700;color:#6B5E5D;display:flex;gap:0.55rem;">
            <span><span style="color:#10B981;">●</span> Benar</span>
            <span><span style="color:#EF4444;">●</span> Salah</span>
            <span><span style="color:#94A3B8;">●</span> Kosong</span>
          </div>
        </div>
        <div style="height:125px;display:flex;align-items:flex-end;gap:3px;overflow-x:auto;padding:6px 4px 2px;border-bottom:1.5px solid #EFE7DF;background:#FCFAF8;border-radius:10px;">
          ${timelineBarsHtml}
        </div>
        <div style="font-size:0.7rem;color:#8C7A75;margin-top:0.4rem;">Klik batang grafik untuk langsung melompat ke pembahasan nomor soal tersebut (Maks: ${formatDurationShort(maxQSec)}).</div>
      </div>
    </div>
  `;
}

// =========================================================================
// EXPORT PEMBAHASAN TO KE PDF (DOKUMEN A4 VERTIKAL SIAP PRINT)
// =========================================================================
function exportReviewToPDF() {
  if (!questions || questions.length === 0) {
    alert('Tidak ada soal untuk diekspor ke PDF.');
    return;
  }

  const letters = ['A', 'B', 'C', 'D', 'E'];
  const pkgTitle = (currentPackage && currentPackage.title) ? currentPackage.title : 'Try Out SKD CPNS';
  const modeLabel = selectedPillarMode === 'FULL' ? 'Full 110 Soal' : `Fokus ${selectedPillarMode} (${questions.length} Soal)`;
  const userName = activeUser ? (activeUser.displayName || activeUser.username) : 'Pelajar CPNS';
  const receiptId = (currentReviewItem && (currentReviewItem.receiptCode || currentReviewItem.id)) || `STRUK-${Date.now()}`;
  const dateStr = (currentReviewItem && currentReviewItem.date)
    ? new Date(currentReviewItem.date).toLocaleString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
    : new Date().toLocaleString('id-ID');

  let correctCount = 0;
  let wrongCount = 0;
  let emptyCount = 0;
  let totalScore = (currentReviewItem && currentReviewItem.totalScore !== undefined) ? currentReviewItem.totalScore : 0;

  const baseUrl = window.location.href.substring(0, window.location.href.lastIndexOf('/') + 1);

  const itemsHtml = questions.map((q, idx) => {
    const ans = userAnswers[idx];
    const sec = (questionTimes && questionTimes[idx] !== undefined) ? Math.max(0, Math.round(questionTimes[idx])) : 0;
    const isCorrect = (ans !== undefined && ans === q.kunci);
    if (ans === undefined) emptyCount++;
    else if (isCorrect) correctCount++;
    else wrongCount++;

    const statusLabel = ans === undefined
      ? '<span class="pdf-badge empty">TIDAK DIJAWAB</span>'
      : (isCorrect
        ? '<span class="pdf-badge correct">BENAR</span>'
        : (q.kategori === 'TKP'
          ? `<span class="pdf-badge partial">SKOR TKP +${Math.max(1, 5 - Math.abs(ans - q.kunci))}</span>`
          : '<span class="pdf-badge wrong">SALAH</span>'));

    const optionsHtml = (q.pilihan || []).map((optHtml, oi) => {
      const cNum = oi + 1;
      const isKey = cNum === q.kunci;
      const isUser = cNum === ans;
      let cls = 'pdf-opt';
      let tags = '';
      if (isKey) {
        cls += ' is-key';
        tags += ' <span class="opt-tag key">✓ Kunci Benar</span>';
      }
      if (isUser) {
        cls += isKey ? ' is-user-correct' : ' is-user-wrong';
        tags += isKey
          ? ' <span class="opt-tag user-ok">Pilihan Anda</span>'
          : ' <span class="opt-tag user-err">✕ Pilihan Anda</span>';
      }
      const cleanOpt = String(optHtml).replace(/width:\s*100%/gi, 'width:auto');
      return `<div class="${cls}"><strong>${letters[oi]}.</strong> <span class="opt-body">${cleanOpt}</span>${tags}</div>`;
    }).join('');

    return `
      <section class="pdf-q-block">
        <div class="pdf-q-head">
          <div><strong>Soal No. ${idx + 1}</strong> <span class="pdf-cat">[${q.kategori || 'SKD'}]</span> ${statusLabel}</div>
          <div class="pdf-time">⏱️ Waktu: ${formatDurationShort(sec)}</div>
        </div>
        <div class="pdf-q-text">${q.pertanyaan || ''}</div>
        <div class="pdf-opts">${optionsHtml}</div>
        <div class="pdf-exp">
          <div class="pdf-exp-title">Pembahasan Resmi:</div>
          <div>${q.pembahasan || 'Pembahasan tidak tersedia.'}</div>
        </div>
      </section>
    `;
  }).join('');

  const accuracy = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
  const durStr = formatDurationShort((currentReviewItem && currentReviewItem.durationSeconds) || 0);

  const printHtml = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <base href="${baseUrl}">
  <title>Pembahasan ${pkgTitle} - ${userName}</title>
  <style>
    @page { size: A4 portrait; margin: 14mm 14mm 16mm 14mm; }
    * { box-sizing: border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #1E293B; font-size: 10.5pt; line-height: 1.5; margin: 0; padding: 0; background: #fff; }
    .doc-header { border-bottom: 2px solid #0F172A; padding-bottom: 10px; margin-bottom: 14px; }
    .doc-brand { font-size: 9pt; font-weight: 700; color: #EA580C; letter-spacing: 0.06em; text-transform: uppercase; }
    .doc-title { font-size: 15pt; font-weight: 800; margin: 2px 0 6px; color: #0F172A; }
    .doc-meta-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 4px 16px; font-size: 9.2pt; color: #475569; }
    .doc-summary { display: flex; gap: 10px; margin: 10px 0 16px; padding: 8px 12px; background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 6px; font-size: 9.5pt; flex-wrap: wrap; }
    .doc-summary span { margin-right: 12px; }
    .pdf-q-block { border: 1px solid #E2E8F0; border-radius: 8px; padding: 10px 12px; margin-bottom: 12px; page-break-inside: avoid; break-inside: avoid; }
    .pdf-q-head { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #F1F5F9; padding-bottom: 5px; margin-bottom: 8px; font-size: 9.5pt; }
    .pdf-cat { font-weight: 700; color: #475569; margin-left: 4px; }
    .pdf-time { font-size: 8.8pt; color: #64748B; font-weight: 600; }
    .pdf-badge { display: inline-block; padding: 1px 7px; border-radius: 4px; font-size: 7.8pt; font-weight: 800; margin-left: 6px; }
    .pdf-badge.correct { background: #DCFCE7; color: #166534; }
    .pdf-badge.wrong { background: #FEE2E2; color: #991B1B; }
    .pdf-badge.partial { background: #FEF3C7; color: #92400E; }
    .pdf-badge.empty { background: #F1F5F9; color: #475569; }
    .pdf-q-text { margin-bottom: 8px; }
    .pdf-q-text img { max-width: 340px; max-height: 180px; height: auto; display: block; margin: 6px 0; }
    .pdf-opts { display: flex; flex-direction: column; gap: 4px; margin-bottom: 8px; }
    .pdf-opt { padding: 4px 8px; border-radius: 5px; border: 1px solid transparent; font-size: 9.8pt; }
    .pdf-opt img { max-width: 90px; max-height: 90px; vertical-align: middle; }
    .pdf-opt.is-key { background: #ECFDF5; border-color: #10B981; }
    .pdf-opt.is-user-wrong { background: #FEF2F2; border-color: #EF4444; }
    .opt-tag { display: inline-block; font-size: 7.5pt; font-weight: 800; padding: 1px 5px; border-radius: 4px; margin-left: 6px; }
    .opt-tag.key { background: #10B981; color: #fff; }
    .opt-tag.user-ok { background: #059669; color: #fff; }
    .opt-tag.user-err { background: #EF4444; color: #fff; }
    .pdf-exp { background: #FFFBEB; border-left: 3px solid #F59E0B; padding: 7px 10px; font-size: 9.3pt; color: #334155; border-radius: 0 5px 5px 0; }
    .pdf-exp-title { font-weight: 800; color: #92400E; margin-bottom: 2px; }
    .print-toolbar { position: sticky; top: 0; background: #0F172A; color: #fff; padding: 10px 16px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
    .print-toolbar button { background: #FF7A45; color: #fff; border: none; padding: 7px 14px; border-radius: 6px; font-weight: 700; cursor: pointer; }
    @media print { .print-toolbar { display: none !important; } }
  </style>
</head>
<body>
  <div class="print-toolbar">
    <span>📄 Pratinjau Dokumen PDF (A4 Vertikal) — Pilih "Save as PDF" pada dialog print</span>
    <button onclick="window.print()">🖨️ Cetak / Simpan PDF</button>
  </div>
  <div class="doc-header">
    <div class="doc-brand">VIRAL CPNS SQUAD • LEMBAR EVALUASI & PEMBAHASAN RESMI</div>
    <div class="doc-title">${pkgTitle} — ${modeLabel}</div>
    <div class="doc-meta-grid">
      <div><strong>Peserta:</strong> ${userName}</div>
      <div><strong>No. Struk:</strong> ${receiptId}</div>
      <div><strong>Tanggal:</strong> ${dateStr}</div>
      <div><strong>Durasi Total:</strong> ${durStr}</div>
    </div>
  </div>
  <div class="doc-summary">
    <span><strong>Total Skor:</strong> ${totalScore}</span>
    <span><strong>Akurasi:</strong> ${accuracy}%</span>
    <span><strong>Benar:</strong> ${correctCount}</span>
    <span><strong>Salah:</strong> ${wrongCount}</span>
    <span><strong>Kosong:</strong> ${emptyCount}</span>
  </div>
  ${itemsHtml}
  <script>
    window.addEventListener('load', function() {
      setTimeout(function() { window.print(); }, 450);
    });
  </script>
</body>
</html>`;

  const w = window.open('', '_blank', 'width=900,height=1000');
  if (w) {
    w.document.open();
    w.document.write(printHtml);
    w.document.close();
    return;
  }

  // Fallback aman jika popup diblokir browser: cetak melalui hidden iframe
  try {
    let iframe = document.getElementById('pdfPrintFallbackFrame');
    if (iframe) iframe.remove();
    iframe = document.createElement('iframe');
    iframe.id = 'pdfPrintFallbackFrame';
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);
    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(printHtml);
    doc.close();
  } catch (err) {
    if (typeof window.showInAppAlert === 'function') {
      window.showInAppAlert('PDF Pembahasan Siap', 'Izinkan popup atau gunakan Ctrl+P untuk menyimpan pembahasan sebagai PDF.', 'info');
    } else {
      alert('Popup diblokir browser. Izinkan popup untuk mengunduh PDF pembahasan.');
    }
  }
}

// 18. Adjust Font Size
function adjustFontSize(delta) {
  fontSizeLevel = Math.max(-1, Math.min(2, fontSizeLevel + delta));
  const sizes = ['0.92rem', '1.05rem', '1.2rem', '1.35rem'];
  const textEl = document.getElementById('questionText');
  if (textEl) {
    textEl.style.fontSize = sizes[fontSizeLevel + 1];
  }
}

// 19. Mini Scratchpad
let miniCtx = null;
let isDrawingScratch = false;

function initMiniScratchpad() {
  const canvas = document.getElementById('miniScratchCanvas');
  if (!canvas) return;
  miniCtx = canvas.getContext('2d');

  function resizeCanvas() {
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = canvas.parentElement.clientHeight;
    miniCtx.strokeStyle = '#2D2424';
    miniCtx.lineWidth = 2.5;
    miniCtx.lineCap = 'round';
  }

  window.addEventListener('resize', resizeCanvas);
  setTimeout(resizeCanvas, 300);

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
  }

  function startDraw(e) {
    isDrawingScratch = true;
    const pos = getPos(e);
    miniCtx.beginPath();
    miniCtx.moveTo(pos.x, pos.y);
  }

  function draw(e) {
    if (!isDrawingScratch) return;
    const pos = getPos(e);
    miniCtx.lineTo(pos.x, pos.y);
    miniCtx.stroke();
  }

  function stopDraw() {
    isDrawingScratch = false;
  }

  canvas.addEventListener('mousedown', startDraw);
  canvas.addEventListener('mousemove', draw);
  window.addEventListener('mouseup', stopDraw);

  canvas.addEventListener('touchstart', (e) => { e.preventDefault(); startDraw(e); }, { passive: false });
  canvas.addEventListener('touchmove', (e) => { e.preventDefault(); draw(e); }, { passive: false });
  canvas.addEventListener('touchend', stopDraw);

  document.getElementById('btnClearMiniScratch').addEventListener('click', () => {
    miniCtx.clearRect(0, 0, canvas.width, canvas.height);
  });

  document.getElementById('btnOpenMiniScratch').addEventListener('click', toggleMiniScratch);
}

function toggleMiniScratch() {
  const overlay = document.getElementById('miniScratchOverlay');
  const isHidden = overlay.style.display === 'none';
  overlay.style.display = isHidden ? 'flex' : 'none';

  if (isHidden) {
    const canvas = document.getElementById('miniScratchCanvas');
    if (canvas) {
      canvas.width = canvas.parentElement.clientWidth;
      canvas.height = canvas.parentElement.clientHeight;
      miniCtx.strokeStyle = '#2D2424';
      miniCtx.lineWidth = 2.5;
      miniCtx.lineCap = 'round';
    }
  }
}

// 20. Formatter Rumus Matematika & Pecahan (KaTeX Direct & Fallback)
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

// =========================================================================
// 21. ENGINE AUTO-SAVE REAL-TIME & PEMULIHAN SESI (ANTI CRASH / LAPTOP MATI)
// =========================================================================

// Helper Key Sesi Try Out Per-Username (Mencegah kebocoran sesi Verified lintas akun!)
function getExamSessionStorageKey() {
  const u = (activeUser && activeUser.username) ? String(activeUser.username).toLowerCase() : 'guest';
  return `${EXAM_SESSION_STORAGE_KEY}_${u}`;
}

function isSessionAllowedForCurrentUser(session) {
  if (!session || !session.questions || session.questions.length === 0) return false;
  const curU = (activeUser && activeUser.username) ? String(activeUser.username).toLowerCase() : '';
  if (session.username && String(session.username).toLowerCase() !== curU) return false;
  if (!isSimulasiSpecialUser()) {
    const pkgStr = `${session.packageId || ''} ${session.packageTitle || ''}`.toUpperCase();
    const isVerifiedPkg = session.isVerified === true || (!pkgStr.includes('UNVERIFIED'));
    if (isVerifiedPkg) return false;
  }
  return true;
}

function saveActiveExamSession() {
  if (!currentPackage || isExamSubmitted || isReviewMode || questions.length === 0) return;

  // Akumulasikan waktu soal aktif saat ini
  let currentElapsed = 0;
  if (questionStartTime) {
    currentElapsed = Math.max(0, Math.round((Date.now() - questionStartTime) / 1000));
  }
  const updatedQuestionTimes = { ...questionTimes };
  if (currentElapsed > 0) {
    updatedQuestionTimes[currentIndex] = (updatedQuestionTimes[currentIndex] || 0) + currentElapsed;
  }

  const sessionData = {
    username: (activeUser && activeUser.username) ? String(activeUser.username).toLowerCase() : 'guest',
    packageId: currentPackage.id,
    packageTitle: currentPackage.title,
    packageFile: currentPackage.file,
    isVerified: currentPackage.isVerified !== false,
    selectedPillarMode: selectedPillarMode,
    currentExamTotalSeconds: currentExamTotalSeconds,
    timeRemaining: timeRemaining,
    currentIndex: currentIndex,
    userAnswers: userAnswers,
    doubtStatus: doubtStatus,
    questionTimes: updatedQuestionTimes,
    questions: questions,
    lastSavedTimestamp: Date.now()
  };

  try {
    localStorage.removeItem(EXAM_SESSION_STORAGE_KEY); // bersihkan legacy global key
    localStorage.setItem(getExamSessionStorageKey(), JSON.stringify(sessionData));
    flashAutosaveIndicator();
  } catch (e) {
    console.warn('Gagal menyimpan sesi tryout ke localStorage:', e);
  }
}

function clearActiveExamSession() {
  try {
    localStorage.removeItem(EXAM_SESSION_STORAGE_KEY);
    localStorage.removeItem(getExamSessionStorageKey());
    renderActiveSessionBanner();
  } catch (e) {}
}

let autosaveTimeout = null;
function flashAutosaveIndicator() {
  const pill = document.getElementById('autosaveIndicator');
  const label = document.getElementById('autosaveLabel');
  if (!pill) return;

  pill.classList.add('saving');
  if (label) label.innerText = 'Menyimpan...';

  clearTimeout(autosaveTimeout);
  autosaveTimeout = setTimeout(() => {
    pill.classList.remove('saving');
    if (label) label.innerText = 'Tersimpan';
  }, 600);
}

// Cek dan tampilkan modal pemulihan sesi jika ada data pengerjaan yang belum selesai
function checkActiveExamRecovery() {
  // Hapus legacy global key agar tidak pernah bocor lintas akun
  try { localStorage.removeItem(EXAM_SESSION_STORAGE_KEY); } catch (e) {}
  const raw = localStorage.getItem(getExamSessionStorageKey());
  if (!raw) return;

  try {
    const session = JSON.parse(raw);
    if (!isSessionAllowedForCurrentUser(session)) {
      clearActiveExamSession();
      return;
    }

    const pkgTitleEl = document.getElementById('recovPkgTitle');
    const modeEl = document.getElementById('recovPillarMode');
    const progEl = document.getElementById('recovProgressText');
    const timeEl = document.getElementById('recovTimeLeftText');
    const savedEl = document.getElementById('recovSavedTimeText');

    if (pkgTitleEl) pkgTitleEl.innerText = session.packageTitle || 'Simulasi SKD';
    if (modeEl) {
      modeEl.innerText = session.selectedPillarMode === 'FULL'
        ? 'Simulasi Standar (110 Soal)'
        : `Drill Fokus ${session.selectedPillarMode}`;
    }

    const answeredCount = Object.keys(session.userAnswers || {}).length;
    if (progEl) progEl.innerText = `${answeredCount} dari ${session.questions.length} Soal Terjawab`;

    const tRem = session.timeRemaining || 0;
    const h = Math.floor(tRem / 3600);
    const m = Math.floor((tRem % 3600) / 60);
    const s = tRem % 60;
    if (timeEl) {
      timeEl.innerText = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }

    if (savedEl && session.lastSavedTimestamp) {
      const diffSecs = Math.floor((Date.now() - session.lastSavedTimestamp) / 1000);
      if (diffSecs < 60) {
        savedEl.innerText = 'Baru saja';
      } else if (diffSecs < 3600) {
        savedEl.innerText = `${Math.floor(diffSecs / 60)} menit yang lalu`;
      } else {
        const d = new Date(session.lastSavedTimestamp);
        savedEl.innerText = `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')} WIB`;
      }
    }

    const modal = document.getElementById('sessionRecoveryModal');
    if (modal) modal.style.display = 'flex';
  } catch (err) {
    console.warn('Gagal membaca sesi tryout tersimpan:', err);
    clearActiveExamSession();
  }
}

function closeRecoveryModal() {
  const modal = document.getElementById('sessionRecoveryModal');
  if (modal) modal.style.display = 'none';
}

function resumeActiveExamSession() {
  const rawSession = localStorage.getItem(getExamSessionStorageKey());
  if (!rawSession) {
    closeRecoveryModal();
    return;
  }

  try {
    const session = JSON.parse(rawSession);
    if (!isSessionAllowedForCurrentUser(session)) {
      clearActiveExamSession();
      closeRecoveryModal();
      return;
    }

    currentPackage = {
      id: session.packageId,
      title: session.packageTitle,
      file: session.packageFile
    };
    selectedPillarMode = session.selectedPillarMode || 'FULL';
    questions = session.questions || [];
    currentExamTotalSeconds = session.currentExamTotalSeconds || (100 * 60);

    currentIndex = session.currentIndex || 0;
    userAnswers = session.userAnswers || {};
    doubtStatus = session.doubtStatus || {};
    questionTimes = session.questionTimes || {};
    questionStartTime = Date.now();
    isExamSubmitted = false;
    isReviewMode = false;
    isExamRunning = true;

    timeRemaining = session.timeRemaining || currentExamTotalSeconds;

    closeRecoveryModal();

    // Masuk ke mode fullscreen ujian
    document.getElementById('simulasiBody').className = 'mode-exam-running';

    const pillarTag = selectedPillarMode === 'FULL' ? '' : ` • FOKUS ${selectedPillarMode} (${questions.length} SOAL • ${Math.round(currentExamTotalSeconds / 60)}M)`;
    document.getElementById('activeExamTitle').innerText = `${currentPackage.title}${pillarTag}`;

    const subTitleEl = document.getElementById('activeExamSubtitle');
    if (subTitleEl) {
      subTitleEl.innerText = selectedPillarMode === 'FULL'
        ? 'Standar PermenPAN-RB • 110 Butir • 100 Menit (Sesi Dipulihkan)'
        : `Drill Fokus ${selectedPillarMode} • ${questions.length} Butir • ${Math.round(currentExamTotalSeconds / 60)} Menit (Sesi Dipulihkan)`;
    }

    const totalDisplay = document.getElementById('currentQuestionTotal');
    if (totalDisplay) totalDisplay.innerText = `/ ${questions.length}`;

    updateSidebarCategoryTabs();
    renderNumbersGrid();
    loadQuestion(currentIndex);
    startTimer();
    pushExamHistoryState();

    saveActiveExamSession();
  } catch (err) {
    console.error('Gagal memulihkan sesi ujian:', err);
    alert('Maaf, file sesi tryout rusak. Sesi akan direset.');
    clearActiveExamSession();
    closeRecoveryModal();
    renderPackageSelection();
  }
}

function promptDiscardSession() {
  const modal = document.getElementById('confirmDiscardModal');
  if (modal) modal.style.display = 'flex';
}

function closeDiscardModal() {
  const modal = document.getElementById('confirmDiscardModal');
  if (modal) modal.style.display = 'none';
}

function confirmDiscardSession() {
  clearActiveExamSession();
  closeDiscardModal();
  closeRecoveryModal();
  renderPackageSelection();
}

function renderActiveSessionBanner() {
  const container = document.getElementById('activeSessionBannerContainer');
  if (!container) return;

  const raw = localStorage.getItem(getExamSessionStorageKey());
  if (!raw) {
    container.innerHTML = '';
    return;
  }

  try {
    const session = JSON.parse(raw);
    if (!isSessionAllowedForCurrentUser(session)) {
      clearActiveExamSession();
      container.innerHTML = '';
      return;
    }

    const answeredCount = Object.keys(session.userAnswers || {}).length;
    const tRem = session.timeRemaining || 0;
    const m = Math.floor(tRem / 60);
    const s = tRem % 60;

    container.innerHTML = `
      <div class="active-session-banner">
        <div class="active-session-info">
          <div class="active-session-icon">
            <i class="fa-solid fa-clock-rotate-left"></i>
          </div>
          <div class="active-session-text">
            <h4>Simulasi Sedang Berjalan: ${session.packageTitle}</h4>
            <div class="active-session-meta">
              <span><i class="fa-solid fa-circle-check" style="color: #34D399;"></i> Terjawab: <b>${answeredCount}/${session.questions.length}</b></span>
              <span><i class="fa-solid fa-stopwatch" style="color: #FBBF24;"></i> Sisa Waktu: <b>${m}m ${s}s</b></span>
              <span><i class="fa-solid fa-shield-halved" style="color: #60A5FA;"></i> Progres Tersimpan Aman</span>
            </div>
          </div>
        </div>
        <div class="active-session-actions">
          <button type="button" class="btn-resume-session" onclick="resumeActiveExamSession()">
            <i class="fa-solid fa-play"></i> Lanjutkan Ujian →
          </button>
          <button type="button" class="btn-discard-session-mini" onclick="promptDiscardSession()" title="Hapus sesi ini">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
      </div>
    `;
  } catch (e) {
    container.innerHTML = '';
  }
}

// =========================================================================
// 22. PROTEKSI TOMBOL BACK, MISS-KLIK & UNLOAD BROWSER
// =========================================================================

function pushExamHistoryState() {
  try {
    window.history.pushState({ cpnsExamRunning: true }, '', window.location.href);
  } catch (e) {}
}

function promptExitExam() {
  if (isExamSubmitted || isReviewMode) {
    backToPackageSelection();
    return;
  }

  saveActiveExamSession();

  const countAnswered = Object.keys(userAnswers).length;
  const countDoubt = Object.values(doubtStatus).filter(Boolean).length;

  const elAns = document.getElementById('exitAnsCount');
  const elDoubt = document.getElementById('exitDoubtCount');
  const elTime = document.getElementById('exitTimeLeft');

  if (elAns) elAns.innerText = countAnswered;
  if (elDoubt) elDoubt.innerText = countDoubt;
  if (elTime) {
    const m = Math.floor(timeRemaining / 60);
    const s = timeRemaining % 60;
    elTime.innerText = `${m}m ${s}s`;
  }

  document.getElementById('confirmExitModal').style.display = 'flex';
}

function closeExitModal() {
  document.getElementById('confirmExitModal').style.display = 'none';
}

function exitExamToMenu() {
  saveActiveExamSession();
  closeExitModal();
  clearInterval(timerInterval);
  isExamRunning = false;
  document.getElementById('simulasiBody').className = 'mode-select-pkg';
  renderPackageSelection();
}

// Tangkap tombol Back di Browser atau Gesture Swipe Back di Mobile
window.addEventListener('popstate', (e) => {
  const isRunning = document.getElementById('simulasiBody') &&
                    document.getElementById('simulasiBody').classList.contains('mode-exam-running') &&
                    !isExamSubmitted && !isReviewMode;

  if (isRunning) {
    // Segera dorong kembali state history agar pengguna tetap di halaman ini
    try {
      window.history.pushState({ cpnsExamRunning: true }, '', window.location.href);
    } catch (err) {}

    // Buka modal konfirmasi keluar dengan opsi simpan
    promptExitExam();
  }
});

// Peringatan saat browser di-refresh atau tab ditutup
window.addEventListener('beforeunload', (e) => {
  const isRunning = document.getElementById('simulasiBody') &&
                    document.getElementById('simulasiBody').classList.contains('mode-exam-running') &&
                    !isExamSubmitted && !isReviewMode;

  if (isRunning) {
    saveActiveExamSession();
    e.preventDefault();
    e.returnValue = 'Simulasi tryout sedang berlangsung! Seluruh progres Anda otomatis tersimpan.';
    return e.returnValue;
  }
});

// Cadangan simpan saat tab berganti / disembunyikan
window.addEventListener('pagehide', () => {
  const isRunning = document.getElementById('simulasiBody') &&
                    document.getElementById('simulasiBody').classList.contains('mode-exam-running') &&
                    !isExamSubmitted && !isReviewMode;
  if (isRunning) {
    saveActiveExamSession();
  }
});

