/**
 * VIRAL CPNS SQUAD - Quiz Interaktif Multiplayer Game Logic
 * Real-time Synchronized Arena with Fullscreen Immersive Sabotage Overlays
 */

// 1. Auth Guard & Identity
let currentUser = null;
try {
  const authData = localStorage.getItem('cpns_auth_user');
  if (authData) {
    currentUser = JSON.parse(authData);
  }
} catch (e) {
  console.error('Auth parse error:', e);
}

if (!currentUser || !currentUser.username) {
  window.location.replace('login.html');
}

// 2. Web Audio Synthesizer (Zero Dependency SFX)
class SoundFx {
  constructor() {
    this.ctx = null;
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.ctx = new AudioContext();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  beep(freq = 440, type = 'sine', duration = 0.15, vol = 0.3) {
    try {
      this.init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      gain.gain.setValueAtTime(vol, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {}
  }

  playCountdownTick() {
    this.beep(520, 'sine', 0.1, 0.2);
  }

  playCountdownGo() {
    this.beep(880, 'triangle', 0.4, 0.4);
  }

  playCorrect() {
    this.beep(587.33, 'sine', 0.1, 0.3);
    setTimeout(() => this.beep(880, 'sine', 0.35, 0.35), 100);
  }

  playWrong() {
    this.beep(220, 'sawtooth', 0.25, 0.35);
    setTimeout(() => this.beep(165, 'sawtooth', 0.4, 0.4), 180);
  }

  playFreeze() {
    this.beep(700, 'square', 0.2, 0.25);
    setTimeout(() => this.beep(350, 'sawtooth', 0.4, 0.3), 150);
  }

  playSplat() {
    this.beep(180, 'sawtooth', 0.15, 0.4);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      setTimeout(() => this.beep(freq, 'triangle', 0.35, 0.3), idx * 150);
    });
  }
}
const sfx = new SoundFx();

// 3. State Management
let currentRoomCode = null;
let isHost = false;
let realtimeChannel = null;
let myJoinedAt = 0;
let hadHostInRoom = false;
let hostMigrationCheckTimer = null;
let roomHistoryGuardPushed = false;
let allowUnloadWithoutPrompt = false;
let revealedQuestionIndex = -1;
let isGameFinished = false;
let playersRoster = []; // Array of { username, displayName, color, bg, isHost, joinedAt, lives, score, isAlive, hasAnswered }
let roomConfig = {
  gameMode: 'survival', // 'survival' or 'speed'
  initialLives: 3,
  kategori: 'CAMPURAN',
  subKategori: 'SEMUA',
  questionSource: 'UNVERIFIED', // 'UNVERIFIED' | 'VERIFIED' | 'ALL' (VERIFIED/ALL hanya untuk Pelajar Spesial & Admin)
  questionCount: 10,
  duration: 30,
  powerUps: true,
  penaltyWrong: false,
  allowNegativeScore: false
};

function isQuizSpecialUser() {
  if (typeof canCurrentUserAccessVerified === 'function') {
    return canCurrentUserAccessVerified();
  }
  return false;
}

function getQuizQuestionPool(kategori, requestedSource = 'UNVERIFIED') {
  if (kategori === 'DASAR' && typeof DASAR_DRILL_QUESTIONS !== 'undefined') {
    return [...DASAR_DRILL_QUESTIONS];
  }

  // Pelajar Biasa selalu dipaksa menggunakan bank soal non-verified
  const effectiveSource = isQuizSpecialUser()
    ? String(requestedSource || 'UNVERIFIED').toUpperCase()
    : 'UNVERIFIED';

  let basePool = [];
  const hasVerified = (typeof ALL_DRILL_QUESTIONS !== 'undefined' && Array.isArray(ALL_DRILL_QUESTIONS));
  const hasUnverified = (typeof ALL_UNVERIFIED_DRILL_QUESTIONS !== 'undefined' && Array.isArray(ALL_UNVERIFIED_DRILL_QUESTIONS));

  if (effectiveSource === 'VERIFIED' && hasVerified) {
    basePool = ALL_DRILL_QUESTIONS.filter(q => q && q.isVerified !== false);
  } else if (effectiveSource === 'ALL') {
    if (hasVerified) basePool = basePool.concat(ALL_DRILL_QUESTIONS);
    if (hasUnverified) basePool = basePool.concat(ALL_UNVERIFIED_DRILL_QUESTIONS);
  } else if (hasUnverified) {
    basePool = ALL_UNVERIFIED_DRILL_QUESTIONS.filter(q => q && q.isVerified !== true);
  }

  if (kategori === 'CAMPURAN') {
    return [...basePool];
  }
  return basePool.filter(q => q.kategori === kategori);
}

let questionsList = [];
let currentQuestionIndex = 0;
let questionTimerInterval = null;
let remainingSeconds = 30;
let myHasAnswered = false;
let mySelectedAnswer = null;
let myPendingResult = null;
let myAnswerTimeSeconds = 0;
let activeSabotages = {
  freeze: false,
  ink: false,
  mirror: false,
  shield: false
};
let pendingNextRoundSabotage = null;
let recapNextTimerInterval = null;

// DOM Elements
const floatingDock = document.getElementById('floatingDock');
const viewHub = document.getElementById('viewHub');
const viewLobby = document.getElementById('viewLobby');
const viewCountdown = document.getElementById('viewCountdown');
const viewArena = document.getElementById('viewArena');
const viewRoundRecap = document.getElementById('viewRoundRecap');
const viewPodium = document.getElementById('viewPodium');

const modalCreate = document.getElementById('modalCreateRoom');
const modalJoin = document.getElementById('modalJoinRoom');
const modalEditSettings = document.getElementById('modalEditRoomSettings');

// Init Header Avatar & Nickname
document.addEventListener('DOMContentLoaded', () => {
  setupUserHeader();
  setupEventListeners();
  setupRoomExitProtection();

  // Tampilkan pilihan Sumber Bank Soal (Verified / Unverified) HANYA untuk Pelajar Spesial & Admin
  const canPickSource = isQuizSpecialUser();
  const createSrcGrp = document.getElementById('createQuestionSourceGroup');
  const editSrcGrp = document.getElementById('editQuestionSourceGroup');
  if (createSrcGrp) createSrcGrp.style.display = canPickSource ? 'block' : 'none';
  if (editSrcGrp) editSrcGrp.style.display = canPickSource ? 'block' : 'none';

  const createSrcSel = document.getElementById('selectQuestionSource');
  const editSrcSel = document.getElementById('editSelectQuestionSource');
  if (createSrcSel) createSrcSel.addEventListener('change', populateSubcategories);
  if (editSrcSel) editSrcSel.addEventListener('change', populateEditSubcategories);

  populateSubcategories();

  // Cek apakah datang dari link undangan feed grup (?join=XXXX)
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const joinCode = urlParams.get('join');
    if (joinCode) {
      const inputCode = document.getElementById('inputRoomCode');
      if (inputCode) inputCode.value = joinCode.toUpperCase();
      setTimeout(() => {
        const formJoin = document.getElementById('formJoinRoom');
        if (formJoin) {
          formJoin.dispatchEvent(new Event('submit', { cancelable: true }));
        }
      }, 500);
    }
  } catch (e) {}
});

function setupUserHeader() {
  const hubAvatar = document.getElementById('hubAvatarCircle');
  const hubName = document.getElementById('hubUserName');
  const joinAvatar = document.getElementById('joinAvatarCircle');
  const joinName = document.getElementById('joinUserName');

  const initial = (currentUser.displayName || currentUser.username || 'U')[0].toUpperCase();
  const bg = currentUser.bg || '#FFE8DF';
  const color = currentUser.color || '#FF7A45';

  if (hubAvatar) {
    hubAvatar.innerText = initial;
    hubAvatar.style.backgroundColor = color;
  }
  if (hubName) {
    hubName.innerText = currentUser.displayName || currentUser.username;
  }
  if (joinAvatar) {
    joinAvatar.innerText = initial;
    joinAvatar.style.backgroundColor = color;
  }
  if (joinName) {
    joinName.innerText = currentUser.displayName || currentUser.username;
  }
}

// 4. Modal Triggers & Subcategory Population
function setupEventListeners() {
  // Hub Buttons
  document.getElementById('btnOpenCreateModal').addEventListener('click', () => {
    sfx.init();
    modalCreate.classList.add('active');
  });
  document.getElementById('btnCloseCreateModal').addEventListener('click', () => {
    modalCreate.classList.remove('active');
  });
  document.getElementById('btnOpenJoinModal').addEventListener('click', () => {
    sfx.init();
    modalJoin.classList.add('active');
    document.getElementById('inputRoomCode').focus();
  });
  document.getElementById('btnCloseJoinModal').addEventListener('click', () => {
    modalJoin.classList.remove('active');
  });

  // Create Room Form
  document.getElementById('formCreateRoom').addEventListener('submit', handleCreateRoom);

  // Join Room Form
  document.getElementById('formJoinRoom').addEventListener('submit', handleJoinRoom);

  // Mode radio change (toggle lives setting visibility)
  document.querySelectorAll('input[name="gameMode"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      const livesGroup = document.getElementById('livesSettingGroup');
      if (e.target.value === 'survival') {
        livesGroup.style.display = 'block';
      } else {
        livesGroup.style.display = 'none';
      }
    });
  });

  // Kategori change (update subcategory options)
  document.getElementById('selectKategori').addEventListener('change', populateSubcategories);

  // Penalti Wrong toggle sub-group (Create Room)
  const checkPenaltyEl = document.getElementById('checkPenaltyWrong');
  if (checkPenaltyEl) {
    checkPenaltyEl.addEventListener('change', (e) => {
      const subGroup = document.getElementById('penaltySubOptionsGroup');
      if (subGroup) subGroup.style.display = e.target.checked ? 'block' : 'none';
    });
  }

  // Penalti Wrong toggle sub-group (Edit Settings)
  const editCheckPenaltyEl = document.getElementById('editCheckPenaltyWrong');
  if (editCheckPenaltyEl) {
    editCheckPenaltyEl.addEventListener('change', (e) => {
      const subGroup = document.getElementById('editPenaltySubOptionsGroup');
      if (subGroup) subGroup.style.display = e.target.checked ? 'block' : 'none';
    });
  }

  // Edit Settings (Host Live Modification in Lobby)
  const openEditModal = () => {
    sfx.init();
    populateEditModalFields();
    modalEditSettings.classList.add('active');
  };

  const btnOpen = document.getElementById('btnOpenEditSettings');
  if (btnOpen) btnOpen.addEventListener('click', openEditModal);

  // Allow clicking on rule chips to open edit settings if Host
  document.querySelectorAll('.rule-chip').forEach(chip => {
    chip.style.cursor = 'pointer';
    chip.addEventListener('click', () => {
      if (isHost) openEditModal();
    });
  });

  document.getElementById('btnCloseEditSettingsModal').addEventListener('click', () => {
    modalEditSettings.classList.remove('active');
  });

  document.querySelectorAll('input[name="editGameMode"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      const livesGroup = document.getElementById('editLivesSettingGroup');
      if (e.target.value === 'survival') {
        livesGroup.style.display = 'block';
      } else {
        livesGroup.style.display = 'none';
      }
    });
  });

  document.getElementById('editSelectKategori').addEventListener('change', populateEditSubcategories);
  document.getElementById('formEditRoomSettings').addEventListener('submit', handleSaveRoomSettings);

  // Lobby Leave & Copy Code
  document.getElementById('btnLeaveLobby').addEventListener('click', leaveCurrentRoom);
  document.getElementById('btnCopyCode').addEventListener('click', copyRoomCode);
  const btnShareGroup = document.getElementById('btnShareRoomToGroup');
  if (btnShareGroup) btnShareGroup.addEventListener('click', shareRoomToGroup);
  document.getElementById('btnStartGame').addEventListener('click', handleHostStartGame);

  // Arena Fullscreen Toggle Button
  document.getElementById('btnToggleFs').addEventListener('click', toggleBrowserFullscreen);

  // Play Again Button (Podium)
  document.getElementById('btnPlayAgain').addEventListener('click', () => {
    if (isHost) {
      if (realtimeChannel) {
        realtimeChannel.send({
          type: 'broadcast',
          event: 'return_to_lobby',
          payload: {}
        });
      }
      returnToLobby();
    } else {
      returnToLobby();
    }
  });

  // Underdog Powerup Choice Buttons
  document.querySelectorAll('.btn-powerup-choice').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.btn-powerup-choice').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  const btnApplyPowerUp = document.getElementById('btnApplyPowerUp');
  if (btnApplyPowerUp) btnApplyPowerUp.addEventListener('click', applyChosenPowerUp);
}

function populateSubcategories() {
  const kategori = document.getElementById('selectKategori').value;
  const selectSub = document.getElementById('selectSubKategori');
  selectSub.innerHTML = '<option value="SEMUA" selected>Semua Sub-Materi (Rekomendasi)</option>';

  const srcEl = document.getElementById('selectQuestionSource');
  const qSource = (isQuizSpecialUser() && srcEl) ? srcEl.value : 'UNVERIFIED';
  const source = getQuizQuestionPool(kategori, qSource);
  if (!source || source.length === 0) return;

  const subMap = new Map();
  source.forEach(q => {
    if (q.subKategori && q.subKategoriNama) {
      subMap.set(q.subKategori, q.subKategoriNama);
    }
  });

  subMap.forEach((name, key) => {
    const opt = document.createElement('option');
    opt.value = key;
    opt.textContent = name;
    selectSub.appendChild(opt);
  });
}

function populateEditSubcategories() {
  const kategori = document.getElementById('editSelectKategori').value;
  const selectSub = document.getElementById('editSelectSubKategori');
  selectSub.innerHTML = '<option value="SEMUA" selected>Semua Sub-Materi (Rekomendasi)</option>';

  const srcEl = document.getElementById('editSelectQuestionSource');
  const qSource = (isQuizSpecialUser() && srcEl) ? srcEl.value : 'UNVERIFIED';
  const source = getQuizQuestionPool(kategori, qSource);
  if (!source || source.length === 0) return;

  const subMap = new Map();
  source.forEach(q => {
    if (q.subKategori && q.subKategoriNama) {
      subMap.set(q.subKategori, q.subKategoriNama);
    }
  });

  subMap.forEach((name, key) => {
    const opt = document.createElement('option');
    opt.value = key;
    opt.textContent = name;
    selectSub.appendChild(opt);
  });
}

function populateEditModalFields() {
  // 1. Mode radio
  const modeRadios = document.querySelectorAll('input[name="editGameMode"]');
  modeRadios.forEach(r => {
    r.checked = (r.value === roomConfig.gameMode);
  });

  // 2. Lives group toggle
  const livesGroup = document.getElementById('editLivesSettingGroup');
  if (roomConfig.gameMode === 'survival') {
    livesGroup.style.display = 'block';
  } else {
    livesGroup.style.display = 'none';
  }

  // 3. Lives radio
  const livesRadios = document.querySelectorAll('input[name="editInitialLives"]');
  livesRadios.forEach(r => {
    r.checked = (parseInt(r.value, 10) === roomConfig.initialLives);
  });

  // 4. Sumber Bank Soal (khusus Spesial/Admin), Kategori & Subkategori
  const editSrcSel = document.getElementById('editSelectQuestionSource');
  if (editSrcSel) {
    editSrcSel.value = isQuizSpecialUser() ? (roomConfig.questionSource || 'UNVERIFIED') : 'UNVERIFIED';
  }
  document.getElementById('editSelectKategori').value = roomConfig.kategori || 'CAMPURAN';
  populateEditSubcategories();
  if (roomConfig.subKategori) {
    document.getElementById('editSelectSubKategori').value = roomConfig.subKategori;
  }

  // 5. Question count & Duration
  document.getElementById('editSelectQuestionCount').value = String(roomConfig.questionCount || 10);
  document.getElementById('editSelectDuration').value = String(roomConfig.duration || 30);

  // 6. Powerups
  document.getElementById('editCheckPowerUps').checked = !!roomConfig.powerUps;

  // 7. Penalti Salah
  const editPenalty = document.getElementById('editCheckPenaltyWrong');
  const editSubGroup = document.getElementById('editPenaltySubOptionsGroup');
  if (editPenalty) {
    editPenalty.checked = !!roomConfig.penaltyWrong;
    if (editSubGroup) editSubGroup.style.display = roomConfig.penaltyWrong ? 'block' : 'none';
  }
  const editFloorRadios = document.querySelectorAll('input[name="editPenaltyFloor"]');
  editFloorRadios.forEach(r => {
    r.checked = roomConfig.allowNegativeScore ? (r.value === 'allow_negative') : (r.value === 'zero');
  });
}

function handleSaveRoomSettings(e) {
  e.preventDefault();
  sfx.init();

  const gameMode = document.querySelector('input[name="editGameMode"]:checked').value;
  const initialLives = parseInt(document.querySelector('input[name="editInitialLives"]:checked').value, 10);
  const kategori = document.getElementById('editSelectKategori').value;
  const subKategori = document.getElementById('editSelectSubKategori').value;
  const questionCount = parseInt(document.getElementById('editSelectQuestionCount').value, 10);
  const editSrcSel = document.getElementById('editSelectQuestionSource');
  const questionSource = (isQuizSpecialUser() && editSrcSel) ? editSrcSel.value : 'UNVERIFIED';
  const duration = parseInt(document.getElementById('editSelectDuration').value, 10);
  const powerUps = document.getElementById('editCheckPowerUps').checked;
  const editPenalty = document.getElementById('editCheckPenaltyWrong');
  const penaltyWrong = editPenalty ? editPenalty.checked : false;
  const floorRadio = document.querySelector('input[name="editPenaltyFloor"]:checked');
  const allowNegativeScore = (floorRadio && floorRadio.value === 'allow_negative');

  roomConfig = {
    gameMode,
    initialLives,
    kategori,
    subKategori,
    questionSource,
    questionCount,
    duration,
    powerUps,
    penaltyWrong,
    allowNegativeScore
  };

  // Update lives on roster if survival
  playersRoster.forEach(p => {
    p.lives = roomConfig.initialLives;
  });

  updateLobbyRuleBadges();
  modalEditSettings.classList.remove('active');

  // Broadcast the updated config to all participants in realtime
  if (realtimeChannel) {
    realtimeChannel.send({
      type: 'broadcast',
      event: 'game_event',
      payload: {
        type: 'SYNC_CONFIG',
        config: roomConfig,
        hostName: currentUser.displayName || currentUser.username
      }
    });
  }

  sfx.playCountdownGo();
}

// 5. Room Creation & Joining
function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

async function handleCreateRoom(e) {
  e.preventDefault();
  sfx.init();

  const gameMode = document.querySelector('input[name="gameMode"]:checked').value;
  const initialLives = parseInt(document.querySelector('input[name="initialLives"]:checked').value, 10);
  const createSrcSel = document.getElementById('selectQuestionSource');
  const questionSource = (isQuizSpecialUser() && createSrcSel) ? createSrcSel.value : 'UNVERIFIED';
  const kategori = document.getElementById('selectKategori').value;
  const subKategori = document.getElementById('selectSubKategori').value;
  const questionCount = parseInt(document.getElementById('selectQuestionCount').value, 10);
  const duration = parseInt(document.getElementById('selectDuration').value, 10);
  const powerUps = document.getElementById('checkPowerUps').checked;
  const createPenalty = document.getElementById('checkPenaltyWrong');
  const penaltyWrong = createPenalty ? createPenalty.checked : false;
  const floorRadio = document.querySelector('input[name="penaltyFloor"]:checked');
  const allowNegativeScore = (floorRadio && floorRadio.value === 'allow_negative');

  roomConfig = {
    gameMode,
    initialLives,
    kategori,
    subKategori,
    questionSource,
    questionCount,
    duration,
    powerUps,
    penaltyWrong,
    allowNegativeScore
  };

  currentRoomCode = generateRoomCode();
  isHost = true;
  pushRoomHistoryGuard();

  modalCreate.classList.remove('active');
  if (typeof logUserActivity === 'function') {
    logUserActivity('QUIZ_CREATE', `Membuat Room Quiz #${currentRoomCode} (${kategori}, ${questionCount} soal)`, {
      category: 'QUIZ',
      metadata: { roomCode: currentRoomCode, gameMode, kategori, questionSource, questionCount }
    });
  }
  await connectToRealtimeRoom(currentRoomCode, true);
  showLobbyView();
}

async function handleJoinRoom(e) {
  e.preventDefault();
  sfx.init();
  const inputCode = document.getElementById('inputRoomCode').value.trim().toUpperCase();
  const errEl = document.getElementById('joinErrorMsg');
  errEl.style.display = 'none';

  if (!inputCode || inputCode.length < 4) {
    errEl.innerText = 'Kode room tidak valid. Masukkan minimal 6 karakter.';
    errEl.style.display = 'block';
    return;
  }

  currentRoomCode = inputCode;
  isHost = false;
  pushRoomHistoryGuard();

  modalJoin.classList.remove('active');
  if (typeof logUserActivity === 'function') {
    logUserActivity('QUIZ_JOIN', `Bergabung ke Room Quiz #${currentRoomCode}`, {
      category: 'QUIZ',
      metadata: { roomCode: currentRoomCode }
    });
  }
  await connectToRealtimeRoom(currentRoomCode, false);
  showLobbyView();
}

// 6. Supabase Realtime Connection & Channel Handlers
async function connectToRealtimeRoom(code, amIHost) {
  const sb = typeof getSupabase === 'function' ? getSupabase() : null;
  const channelName = `quiz_room_${code}`;

  myJoinedAt = Date.now();
  hadHostInRoom = !!amIHost;
  clearTimeout(hostMigrationCheckTimer);

  playersRoster = [
    {
      username: currentUser.username,
      displayName: currentUser.displayName || currentUser.username,
      color: currentUser.color || '#FF7A45',
      bg: currentUser.bg || '#FFE8DF',
      isHost: amIHost,
      joinedAt: myJoinedAt,
      lives: roomConfig.initialLives,
      score: 0,
      isAlive: true,
      hasAnswered: false
    }
  ];

  if (!sb) {
    console.warn('Supabase client tidak tersedia, berjalan dalam mode lokal.');
    renderRoster();
    return;
  }

  try {
    if (realtimeChannel) {
      sb.removeChannel(realtimeChannel);
    }

    realtimeChannel = sb.channel(channelName, {
      config: {
        broadcast: { self: true },
        presence: { key: currentUser.username }
      }
    });

    // Handle Presence (Who is in the room)
    realtimeChannel.on('presence', { event: 'sync' }, () => {
      if (!realtimeChannel) return;
      const state = realtimeChannel.presenceState();
      const updatedList = [];
      Object.keys(state).forEach(key => {
        const presenceItems = state[key];
        if (presenceItems && presenceItems.length > 0) {
          const userMeta = presenceItems[0];
          updatedList.push(userMeta);
        }
      });

      // Merge with current roster data if exists
      if (updatedList.length > 0) {
        playersRoster = updatedList.map(u => {
          const existing = playersRoster.find(p => p.username === u.username);
          return {
            username: u.username,
            displayName: u.displayName || u.username,
            color: u.color || '#FF7A45',
            bg: u.bg || '#FFE8DF',
            isHost: !!u.isHost,
            joinedAt: u.joinedAt || (existing ? existing.joinedAt : Date.now()),
            lives: existing ? existing.lives : (roomConfig.initialLives || 3),
            score: existing ? existing.score : 0,
            isAlive: existing ? existing.isAlive : true,
            hasAnswered: existing ? existing.hasAnswered : false,
            pendingPoints: existing ? existing.pendingPoints : 0,
            pendingIsCorrect: existing ? existing.pendingIsCorrect : undefined
          };
        });
      }

      // Cek apakah Host masih ada di dalam room; jika keluar, migrasikan otomatis ke peserta terlama
      const activeHost = playersRoster.find(p => p.isHost);
      if (activeHost) {
        hadHostInRoom = true;
        clearTimeout(hostMigrationCheckTimer);
        const hostDisp = document.getElementById('hostNameDisplay');
        if (hostDisp) hostDisp.innerText = activeHost.displayName || activeHost.username;
      } else if (playersRoster.length > 0) {
        if (hadHostInRoom) {
          electNewHost();
        } else {
          clearTimeout(hostMigrationCheckTimer);
          hostMigrationCheckTimer = setTimeout(() => {
            if (currentRoomCode && playersRoster.length > 0 && !playersRoster.some(p => p.isHost)) {
              electNewHost();
            }
          }, 1200);
        }
      }

      renderRoster();

      // Jika sedang di tengah pertandingan (Arena), perbarui indikator & cek apakah semua pemain tersisa sudah menjawab
      if (viewArena && viewArena.style.display === 'flex') {
        updateLiveSubmissionIndicator();
        checkIfAllActivePlayersAnswered();
      }
    });

    // Handle Broadcast Events
    realtimeChannel.on('broadcast', { event: 'game_event' }, ({ payload }) => {
      handleBroadcastGameEvent(payload);
    });

    realtimeChannel.on('broadcast', { event: 'next_question' }, ({ payload }) => {
      advanceToNextQuestion(payload.nextIndex);
    });

    realtimeChannel.on('broadcast', { event: 'apply_sabotage' }, ({ payload }) => {
      handleIncomingSabotage(payload);
    });

    realtimeChannel.on('broadcast', { event: 'return_to_lobby' }, () => {
      returnToLobby();
    });

    await realtimeChannel.subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        await realtimeChannel.track({
          username: currentUser.username,
          displayName: currentUser.displayName || currentUser.username,
          color: currentUser.color || '#FF7A45',
          bg: currentUser.bg || '#FFE8DF',
          isHost: amIHost,
          joinedAt: myJoinedAt
        });

        // Jika bukan host, tanyakan konfigurasi room ke host
        if (!amIHost) {
          realtimeChannel.send({
            type: 'broadcast',
            event: 'game_event',
            payload: { type: 'REQUEST_CONFIG', requester: currentUser.username }
          });
        }
      }
    });

  } catch (err) {
    console.error('Error connecting to Supabase realtime:', err);
  }
}

async function electNewHost() {
  if (!currentRoomCode || playersRoster.length === 0) return;
  if (playersRoster.some(p => p.isHost)) return;

  // Urutkan berdasarkan waktu bergabung paling awal (peserta terlama di dalam room)
  const sortedByJoin = [...playersRoster].sort((a, b) => {
    const ta = a.joinedAt || Number.MAX_SAFE_INTEGER;
    const tb = b.joinedAt || Number.MAX_SAFE_INTEGER;
    if (ta !== tb) return ta - tb;
    return (a.username || '').localeCompare(b.username || '');
  });

  const nextHost = sortedByJoin[0];
  if (!nextHost) return;

  playersRoster.forEach(p => {
    p.isHost = (p.username === nextHost.username);
  });
  hadHostInRoom = true;

  const nextHostName = nextHost.displayName || nextHost.username;
  const hostDisp = document.getElementById('hostNameDisplay');
  if (hostDisp) hostDisp.innerText = nextHostName;

  if (nextHost.username === currentUser.username) {
    isHost = true;
    updateHostLobbyUI();
    showRoomToast('👑 Host sebelumnya telah keluar. Kamu sekarang menjadi Host Room!', 5000);

    if (realtimeChannel) {
      try {
        await realtimeChannel.track({
          username: currentUser.username,
          displayName: currentUser.displayName || currentUser.username,
          color: currentUser.color || '#FF7A45',
          bg: currentUser.bg || '#FFE8DF',
          isHost: true,
          joinedAt: myJoinedAt
        });
        realtimeChannel.send({
          type: 'broadcast',
          event: 'game_event',
          payload: {
            type: 'HOST_MIGRATED',
            newHostUsername: currentUser.username,
            newHostName: nextHostName,
            config: roomConfig
          }
        });
      } catch (e) {
        console.warn('Host migration track error:', e);
      }
    }
  } else {
    isHost = false;
    updateHostLobbyUI();
    showRoomToast(`👑 Host sebelumnya keluar. ${nextHostName} sekarang menjadi Host Room!`, 4500);
  }

  renderRoster();
}

function showRoomToast(message, durationMs = 4500) {
  let toastEl = document.getElementById('quizGlobalToast');
  if (!toastEl) {
    toastEl = document.createElement('div');
    toastEl.id = 'quizGlobalToast';
    toastEl.style.cssText = [
      'position: fixed',
      'top: 1.25rem',
      'left: 50%',
      'transform: translateX(-50%)',
      'background: rgba(45, 36, 36, 0.94)',
      'color: #FFFFFF',
      'padding: 0.75rem 1.4rem',
      'border-radius: 9999px',
      'font-size: 0.9rem',
      'font-weight: 700',
      'box-shadow: 0 10px 28px rgba(0, 0, 0, 0.25)',
      'z-index: 9999',
      'display: flex',
      'align-items: center',
      'gap: 0.5rem',
      'transition: opacity 0.25s ease',
      'max-width: 90vw',
      'text-align: center'
    ].join(';');
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = message;
  toastEl.style.display = 'flex';
  toastEl.style.opacity = '1';

  clearTimeout(toastEl._hideTimer);
  toastEl._hideTimer = setTimeout(() => {
    toastEl.style.opacity = '0';
    setTimeout(() => {
      toastEl.style.display = 'none';
    }, 260);
  }, durationMs);
}

function handleBroadcastGameEvent(payload) {
  if (!payload) return;

  switch (payload.type) {
    case 'REQUEST_CONFIG':
      if (isHost && realtimeChannel) {
        realtimeChannel.send({
          type: 'broadcast',
          event: 'game_event',
          payload: {
            type: 'SYNC_CONFIG',
            config: roomConfig,
            hostName: currentUser.displayName || currentUser.username
          }
        });
      }
      break;

    case 'SYNC_CONFIG':
      if (!isHost) {
        roomConfig = payload.config;
        updateLobbyRuleBadges();
        const hostDisp = document.getElementById('hostNameDisplay');
        if (hostDisp) hostDisp.innerText = payload.hostName || 'Host';
      }
      break;

    case 'HOST_MIGRATED':
      if (payload.newHostUsername) {
        hadHostInRoom = true;
        playersRoster.forEach(p => {
          p.isHost = (p.username === payload.newHostUsername);
        });
        isHost = (payload.newHostUsername === currentUser.username);
        if (payload.config && !isHost) {
          roomConfig = payload.config;
          updateLobbyRuleBadges();
        }
        const hostDisp = document.getElementById('hostNameDisplay');
        if (hostDisp) hostDisp.innerText = payload.newHostName || payload.newHostUsername;
        updateHostLobbyUI();
        renderRoster();
      }
      break;

    case 'START_COUNTDOWN':
      questionsList = payload.questions;
      roomConfig = payload.config;
      initGamePlayers(payload.initialPlayers);
      startSynchronizedCountdown();
      break;

    case 'PLAYER_ANSWER_SUBMIT':
      handleRemotePlayerAnswer(payload);
      break;

    case 'SYNCHRONIZED_REVEAL':
    case 'REVEAL_ROUND_RECAP':
      executeSynchronizedReveal(payload);
      break;

    case 'GAME_OVER_VICTORY':
      showFinalPodium(payload);
      break;

    case 'AUTO_TOP30_SABOTAGE':
      handleAutoTop30Sabotage(payload);
      break;
  }
}

// 7. Lobby UI & Rules Summary
function updateHostLobbyUI() {
  const hostHint = document.getElementById('hostHintBadge');
  const hostControls = document.getElementById('hostControls');
  const participantWaiting = document.getElementById('participantWaitingBox');
  const hostEditBox = document.getElementById('hostEditSettingsBox');

  if (isHost) {
    if (hostHint) hostHint.style.display = 'inline-block';
    if (hostControls) hostControls.style.display = 'block';
    if (hostEditBox) hostEditBox.style.display = 'flex';
    if (participantWaiting) participantWaiting.style.display = 'none';
  } else {
    if (hostHint) hostHint.style.display = 'none';
    if (hostControls) hostControls.style.display = 'none';
    if (hostEditBox) hostEditBox.style.display = 'none';
    if (participantWaiting) participantWaiting.style.display = 'inline-flex';
  }
}

function showLobbyView() {
  viewHub.style.display = 'none';
  viewArena.style.display = 'none';
  viewRoundRecap.style.display = 'none';
  viewPodium.style.display = 'none';
  viewLobby.style.display = 'block';

  document.getElementById('roomCodeText').innerText = currentRoomCode;
  updateLobbyRuleBadges();
  updateHostLobbyUI();
  renderRoster();
}

function updateLobbyRuleBadges() {
  const modeChip = document.getElementById('lobbyRuleMode');
  const catChip = document.getElementById('lobbyRuleCategory');
  const qCountChip = document.getElementById('lobbyRuleQuestions');
  const timerChip = document.getElementById('lobbyRuleTimer');
  const powerChip = document.getElementById('lobbyRulePowerUps');

  if (roomConfig.gameMode === 'survival') {
    modeChip.innerHTML = `<i class="fa-solid fa-heart-pulse"></i> <span>Battle Royale (${roomConfig.initialLives} Nyawa)</span>`;
  } else {
    modeChip.innerHTML = `<i class="fa-solid fa-stopwatch-20"></i> <span>Speed Rush (Poin)</span>`;
  }

  const srcTag = (isQuizSpecialUser() && roomConfig.questionSource)
    ? (roomConfig.questionSource === 'VERIFIED' ? ' • Verified' : (roomConfig.questionSource === 'ALL' ? ' • Campuran' : ' • Unverified'))
    : '';
  catChip.innerHTML = `<i class="fa-solid fa-book"></i> <span>${roomConfig.kategori}${srcTag}</span>`;
  qCountChip.innerHTML = `<i class="fa-solid fa-list-ol"></i> <span>${roomConfig.questionCount} Soal</span>`;
  const durLabel = (roomConfig.duration >= 60 && roomConfig.duration % 60 === 0)
    ? `${roomConfig.duration / 60} Menit / Soal`
    : `${roomConfig.duration}s / Soal`;
  timerChip.innerHTML = `<i class="fa-solid fa-clock"></i> <span>${durLabel}</span>`;
  powerChip.innerHTML = `<i class="fa-solid fa-wand-magic-sparkles"></i> <span>Power-Up ${roomConfig.powerUps ? 'Aktif' : 'Nonaktif'}</span>`;

  const penaltyChip = document.getElementById('lobbyRulePenalty');
  if (penaltyChip) {
    if (roomConfig.penaltyWrong) {
      if (roomConfig.allowNegativeScore) {
        penaltyChip.innerHTML = `<i class="fa-solid fa-circle-minus" style="color: #EF4444;"></i> <span>Penalti: Aktif (Bisa Minus 🔥)</span>`;
      } else {
        penaltyChip.innerHTML = `<i class="fa-solid fa-circle-minus" style="color: #F59E0B;"></i> <span>Penalti: Aktif (Min 0 Pts)</span>`;
      }
    } else {
      penaltyChip.innerHTML = `<i class="fa-solid fa-circle-minus" style="color: var(--text-light);"></i> <span>Penalti: Nonaktif</span>`;
    }
  }
}

function renderRoster() {
  const rosterGrid = document.getElementById('rosterList');
  const countEl = document.getElementById('playerCount');
  if (!rosterGrid) return;

  countEl.innerText = playersRoster.length;
  rosterGrid.innerHTML = '';

  playersRoster.forEach(player => {
    const card = document.createElement('div');
    card.className = `roster-player-card ${player.isHost ? 'is-host' : ''}`;

    const initial = (player.displayName || player.username || 'P')[0].toUpperCase();
    let titleTag = player.isHost ? '👑 Penyelenggara Room' : 'Peserta Siap Tempur';
    try {
      const pData = JSON.parse(localStorage.getItem(`cpns_profile_${player.username}`) || '{}');
      if (pData.equippedTitle) {
        titleTag = `<span style="color: #F59E0B; font-weight: 700;">🎖️ ${pData.equippedTitle}</span>`;
      }
    } catch (e) {}

    card.innerHTML = `
      ${player.isHost ? '<span class="host-crown-badge">👑 HOST</span>' : ''}
      <div class="player-avatar-circle" style="background-color: ${player.color};">
        ${initial}
      </div>
      <div class="roster-player-info">
        <strong>${player.displayName || player.username}</strong>
        <span class="roster-role-tag">${titleTag}</span>
      </div>
    `;
    rosterGrid.appendChild(card);
  });
}

function copyRoomCode() {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(currentRoomCode).then(() => {
      alert(`Kode Room ${currentRoomCode} berhasil disalin ke clipboard! Bagikan ke temanmu.`);
    });
  } else {
    prompt('Salin Kode Room:', currentRoomCode);
  }
}

async function shareRoomToGroup() {
  if (!currentRoomCode) return;
  if (typeof fetchUserStudyGroup !== 'function') {
    alert('Modul Grup Belajar belum siap.');
    return;
  }

  const group = await fetchUserStudyGroup(currentUser.username);
  if (!group) {
    alert('Kamu belum memiliki atau bergabung dengan grup belajar. Silakan buka menu Grup Belajar untuk bergabung.');
    return;
  }

  const modeName = roomConfig.gameMode === 'survival' ? 'Survival (3 Nyawa)' : 'Standar CAT';
  const postPayload = {
    authorUsername: currentUser.username,
    authorName: currentUser.displayName || currentUser.username,
    authorRole: (group.owner_username === currentUser.username) ? 'owner' : 'member',
    postType: 'quiz_invite',
    content: `Ayo mabar kuis sekarang di Quiz Arena! Room #${currentRoomCode} sudah dibuka (Mode: ${modeName}, ${roomConfig.questionCount} Soal). Langsung klik tombol di bawah untuk join!`,
    attachmentData: {
      roomCode: currentRoomCode,
      mode: modeName,
      totalQuestions: roomConfig.questionCount
    }
  };

  if (typeof createGroupFeedPost === 'function') {
    await createGroupFeedPost(group.id, postPayload);
    alert(`🎉 Undangan Room #${currentRoomCode} berhasil diposting ke Feed Grup "${group.name}"! Rekan sekelasmu bisa langsung klik gabung.`);
  } else {
    alert('Gagal memposting ke feed grup.');
  }
}

function pushRoomHistoryGuard() {
  if (!roomHistoryGuardPushed) {
    try {
      history.pushState({ inQuizRoom: true, roomCode: currentRoomCode }, '', window.location.href);
      roomHistoryGuardPushed = true;
    } catch (e) {}
  }
}

function setupRoomExitProtection() {
  // 1. Cegah refresh / tutup tab tanpa konfirmasi saat berada di dalam room
  window.addEventListener('beforeunload', (e) => {
    if (currentRoomCode && !allowUnloadWithoutPrompt) {
      e.preventDefault();
      e.returnValue = 'Kamu sedang berada di dalam Room Kuis. Yakin ingin keluar atau memuat ulang halaman?';
      return e.returnValue;
    }
  });

  // 2. Cegah tombol Back browser melempar keluar tanpa konfirmasi
  window.addEventListener('popstate', () => {
    if (currentRoomCode) {
      const confirmExit = confirm('Kamu sedang berada di dalam Room Kuis. Apakah kamu benar-benar ingin keluar dari room?');
      if (confirmExit) {
        forceLeaveCurrentRoom();
      } else {
        // Batalkan back: dorong kembali state history agar tetap berada di dalam room
        try {
          history.pushState({ inQuizRoom: true, roomCode: currentRoomCode }, '', window.location.href);
          roomHistoryGuardPushed = true;
        } catch (e) {}
      }
    }
  });

  // 3. Konfirmasi juga jika klik ikon navigasi Floating Dock saat berada di dalam room
  document.querySelectorAll('#floatingDock a.dock-item').forEach(link => {
    link.addEventListener('click', (e) => {
      if (currentRoomCode) {
        e.preventDefault();
        if (confirm('Kamu sedang berada di dalam Room Kuis. Apakah kamu benar-benar ingin keluar dari room?')) {
          allowUnloadWithoutPrompt = true;
          forceLeaveCurrentRoom();
          window.location.href = link.href;
        }
      }
    });
  });
}

async function forceLeaveCurrentRoom() {
  clearInterval(questionTimerInterval);
  clearInterval(recapNextTimerInterval);
  clearTimeout(hostMigrationCheckTimer);

  if (realtimeChannel) {
    try {
      await realtimeChannel.untrack();
    } catch (e) {}
    if (typeof getSupabase === 'function') {
      try {
        getSupabase().removeChannel(realtimeChannel);
      } catch (e) {}
    }
  }

  realtimeChannel = null;
  currentRoomCode = null;
  isHost = false;
  hadHostInRoom = false;
  roomHistoryGuardPushed = false;
  revealedQuestionIndex = -1;
  isGameFinished = false;
  pendingNextRoundSabotage = null;
  playersRoster = [];

  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  }

  clearActiveSabotages();
  if (floatingDock) floatingDock.style.display = 'flex';
  if (viewLobby) viewLobby.style.display = 'none';
  if (viewCountdown) viewCountdown.style.display = 'none';
  if (viewArena) viewArena.style.display = 'none';
  if (viewRoundRecap) viewRoundRecap.style.display = 'none';
  if (viewPodium) viewPodium.style.display = 'none';
  if (viewHub) viewHub.style.display = 'block';
}

function leaveCurrentRoom() {
  if (confirm('Apakah kamu benar-benar ingin keluar dari Room Kuis ini?')) {
    forceLeaveCurrentRoom();
  }
}

// 8. Question Selection Engine
function shuffleQuestionArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function prepareGameQuestions() {
  const { kategori, subKategori } = roomConfig;
  const targetCount = Math.max(1, parseInt(roomConfig.questionCount, 10) || 10);

  const qSource = isQuizSpecialUser() ? (roomConfig.questionSource || 'UNVERIFIED') : 'UNVERIFIED';
  const fullCategoryPool = getQuizQuestionPool(kategori, qSource);

  const picked = [];
  const usedKeys = new Set();

  const addFromPool = (candidatePool) => {
    const shuffled = shuffleQuestionArray(candidatePool);
    for (const q of shuffled) {
      if (picked.length >= targetCount) break;
      const key = q.id !== undefined ? String(q.id) : q.pertanyaan;
      if (!usedKeys.has(key)) {
        usedKeys.add(key);
        picked.push(q);
      }
    }
  };

  // 1. Prioritaskan soal dari sub-materi yang dipilih
  if (subKategori && subKategori !== 'SEMUA') {
    const subFiltered = fullCategoryPool.filter(q => q.subKategori === subKategori);
    addFromPool(subFiltered);
  }

  // 2. Jika jumlah soal sub-materi kurang dari targetCount (misal hanya 3 padahal minta 5),
  // lengkapi otomatis dari kategori yang sama agar jumlah soal SELALU sesuai pilihan
  if (picked.length < targetCount) {
    addFromPool(fullCategoryPool);
  }

  // 3. Fallback terakhir jika kategori tersebut punya soal lebih sedikit dari targetCount
  if (picked.length < targetCount) {
    const fallbackPool = getQuizQuestionPool('CAMPURAN', qSource);
    addFromPool(fallbackPool);
  }

  return picked.slice(0, targetCount).map((q, idx) => ({
    index: idx,
    id: q.id,
    kategori: q.kategori,
    pertanyaan: q.pertanyaan,
    pilihan: q.pilihan,
    kunci: q.kunci,
    pembahasan: q.pembahasan
  }));
}

// 9. Start Game & Immersive Fullscreen Entry
function handleHostStartGame() {
  if (!isHost) return;
  const questions = prepareGameQuestions();

  if (questions.length === 0) {
    alert('Bank soal tidak ditemukan atau kosong. Pastikan unverified_drill_bank.js termuat dengan benar.');
    return;
  }

  // Broadcast to all participants
  if (realtimeChannel) {
    realtimeChannel.send({
      type: 'broadcast',
      event: 'game_event',
      payload: {
        type: 'START_COUNTDOWN',
        questions,
        config: roomConfig,
        initialPlayers: playersRoster.map(p => ({
          ...p,
          lives: roomConfig.initialLives,
          score: 0,
          isAlive: true,
          hasAnswered: false
        }))
      }
    });
  } else {
    // Solo / Local fallback
    questionsList = questions;
    initGamePlayers(playersRoster);
    startSynchronizedCountdown();
  }
}

function isSurvivalAllEliminated() {
  if (roomConfig.gameMode !== 'survival') return false;
  const alivePlayers = playersRoster.filter(p => p.isAlive && p.lives > 0);
  return alivePlayers.length === 0;
}

function initGamePlayers(list) {
  revealedQuestionIndex = -1;
  isGameFinished = false;
  pendingNextRoundSabotage = null;
  playersRoster = list.map(p => ({
    ...p,
    lives: roomConfig.initialLives,
    score: 0,
    isAlive: true,
    hasAnswered: false,
    pendingPoints: 0,
    pendingIsCorrect: undefined
  }));
}

function toggleBrowserFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen().catch(() => {});
  }
}

function startSynchronizedCountdown() {
  // REQUIREMENT 3: MASUK MODE FULLSCREEN & SEMUA NAVIGASI HILANG TOTAL
  toggleBrowserFullscreen();
  floatingDock.style.display = 'none';

  viewLobby.style.display = 'none';
  viewRoundRecap.style.display = 'none';
  viewCountdown.style.display = 'flex';

  let count = 3;
  const digitEl = document.getElementById('countdownDigit');
  digitEl.innerText = count;
  sfx.playCountdownTick();

  const interval = setInterval(() => {
    count--;
    if (count > 0) {
      digitEl.innerText = count;
      sfx.playCountdownTick();
    } else if (count === 0) {
      digitEl.innerText = 'GO!';
      sfx.playCountdownGo();
    } else {
      clearInterval(interval);
      viewCountdown.style.display = 'none';
      currentQuestionIndex = 0;
      launchArenaQuestion(currentQuestionIndex);
    }
  }, 900);
}

// 10. Live Battle Arena Flow
function launchArenaQuestion(idx) {
  currentQuestionIndex = idx;
  const qData = questionsList[idx];
  if (!qData || isSurvivalAllEliminated()) {
    handleFinishGame();
    return;
  }

  // Reset state untuk soal ini
  myHasAnswered = false;
  mySelectedAnswer = null;
  myPendingResult = null;
  myAnswerTimeSeconds = 0;
  remainingSeconds = roomConfig.duration;

  // Reset status menjawab & pending hasil untuk semua pemain di roster
  playersRoster.forEach(p => {
    p.hasAnswered = false;
    p.pendingPoints = 0;
    p.pendingIsCorrect = undefined;
  });

  // Sembunyikan view recap & tampilkan view arena
  viewRoundRecap.style.display = 'none';
  viewArena.style.display = 'flex';
  document.getElementById('arenaFeedbackToast').style.display = 'none';

  // HUD Elements
  document.getElementById('arenaQuestionNumber').innerText = `${idx + 1} / ${questionsList.length}`;
  document.getElementById('arenaCategoryBadge').innerText = qData.kategori;
  updateArenaStatsHUD();
  updateLiveSubmissionIndicator();

  // Stem Soal
  const stemEl = document.getElementById('arenaQuestionStem');
  stemEl.innerHTML = qData.pertanyaan;

  // Opsi Jawaban
  const grid = document.getElementById('arenaOptionsGrid');
  grid.innerHTML = '';
  const letters = ['A', 'B', 'C', 'D', 'E'];

  qData.pilihan.forEach((pText, pIdx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'arena-option-btn';
    btn.dataset.index = pIdx;

    btn.innerHTML = `
      <div class="option-key-badge">${letters[pIdx]}</div>
      <div class="option-text">${pText}</div>
    `;

    btn.addEventListener('click', () => handleSelectOption(pIdx, btn));
    grid.appendChild(btn);
  });

  // Render Rumus Matematika & Pecahan (KaTeX + Fallback) pada soal & pilihan jawaban
  renderMathFormulas(document.getElementById('arenaQuestionWrapper'));

  // Handle Sabotase Status on Player Screen
  applyActiveSabotages();

  // Jalankan Timer
  startQuestionTimer();
}

function updateArenaStatsHUD() {
  const me = playersRoster.find(p => p.username === currentUser.username);
  const scoreEl = document.getElementById('arenaScoreDisplay');
  const livesContainer = document.getElementById('arenaLivesIcons');
  const spectatorBanner = document.getElementById('spectatorBanner');

  if (me) {
    scoreEl.innerText = me.score.toLocaleString();

    if (roomConfig.gameMode === 'survival') {
      document.getElementById('hudLivesBox').style.display = 'flex';
      livesContainer.innerHTML = '';
      for (let i = 0; i < roomConfig.initialLives; i++) {
        const heart = document.createElement('i');
        heart.className = `fa-solid fa-heart ${i < me.lives ? 'active' : 'lost'}`;
        livesContainer.appendChild(heart);
      }

      if (!me.isAlive) {
        spectatorBanner.style.display = 'flex';
        // Disable answering
        document.querySelectorAll('.arena-option-btn').forEach(b => b.disabled = true);
      } else {
        spectatorBanner.style.display = 'none';
      }
    } else {
      document.getElementById('hudLivesBox').style.display = 'none';
      spectatorBanner.style.display = 'none';
    }
  }
}

function updateLiveSubmissionIndicator() {
  const activePlayers = playersRoster.filter(p => p.isAlive);
  const answeredCount = activePlayers.filter(p => p.hasAnswered).length;

  document.getElementById('submittedCount').innerText = answeredCount;
  document.getElementById('totalActiveCount').innerText = activePlayers.length;

  const dotsContainer = document.getElementById('livePlayerDots');
  dotsContainer.innerHTML = '';
  activePlayers.forEach(p => {
    const dot = document.createElement('span');
    dot.className = `player-dot ${p.hasAnswered ? 'submitted' : ''}`;
    dot.title = p.displayName || p.username;
    dotsContainer.appendChild(dot);
  });
}

// 11. Timer & Answer Processing
function startQuestionTimer() {
  clearInterval(questionTimerInterval);
  const timerDisplay = document.getElementById('arenaTimerDisplay');
  const timerBar = document.getElementById('arenaTimerBar');

  timerDisplay.innerText = remainingSeconds;
  timerDisplay.classList.remove('danger');
  timerBar.style.width = '100%';

  questionTimerInterval = setInterval(() => {
    remainingSeconds--;
    myAnswerTimeSeconds++;

    timerDisplay.innerText = remainingSeconds;
    const pct = Math.max(0, (remainingSeconds / roomConfig.duration) * 100);
    timerBar.style.width = `${pct}%`;

    if (remainingSeconds <= 5) {
      timerDisplay.classList.add('danger');
      sfx.playCountdownTick();
    }

    if (remainingSeconds <= 0) {
      clearInterval(questionTimerInterval);
      handleQuestionTimeout();
    }
  }, 1000);
}

function handleSelectOption(choiceIndex, btnElement) {
  if (myHasAnswered) return;
  const me = playersRoster.find(p => p.username === currentUser.username);
  if (me && !me.isAlive) return;

  myHasAnswered = true;
  mySelectedAnswer = choiceIndex;

  // Visual selection: Hanya tandai tombol terpilih (TIDAK bocorkan benar/salah sekarang)
  document.querySelectorAll('.arena-option-btn').forEach(b => {
    b.classList.remove('selected');
    b.disabled = true;
  });
  btnElement.classList.add('selected');

  // Suara klik lembut netral (bukan suara benar/salah)
  sfx.beep(460, 'sine', 0.08, 0.15);

  // Tampilkan toast menunggu pemain lain
  const toast = document.getElementById('arenaFeedbackToast');
  toast.innerHTML = '<i class="fa-solid fa-hourglass-half fa-spin"></i> <span>Jawaban Terkunci! Menunggu semua pemain selesai / waktu habis...</span>';
  toast.style.display = 'flex';

  // Hitung evaluasi disimpan secara pending
  const q = questionsList[currentQuestionIndex];
  const isCorrect = (choiceIndex + 1) === q.kunci;

  let pointsEarned = 0;
  if (isCorrect) {
    const speedRatio = Math.max(0.2, (remainingSeconds / roomConfig.duration));
    pointsEarned = Math.round(1000 * speedRatio);
  } else if (roomConfig.penaltyWrong) {
    pointsEarned = -200; // Penalti jawaban salah
  }

  myPendingResult = { choiceIndex, isCorrect, pointsEarned };

  // Tandai status sudah menjawab untuk local player (skor & nyawa belum diubah sekarang)
  if (me) {
    me.hasAnswered = true;
  }

  // Broadcast ke pemain lain bahwa kita sudah menjawab
  if (realtimeChannel) {
    realtimeChannel.send({
      type: 'broadcast',
      event: 'game_event',
      payload: {
        type: 'PLAYER_ANSWER_SUBMIT',
        username: currentUser.username,
        questionIndex: currentQuestionIndex,
        isCorrect,
        pointsEarned,
        choiceIndex
      }
    });
  }

  updateLiveSubmissionIndicator();
  checkIfAllActivePlayersAnswered();
}

function handleQuestionTimeout() {
  if (myHasAnswered) return;
  const me = playersRoster.find(p => p.username === currentUser.username);
  if (me && !me.isAlive) return;

  myHasAnswered = true;
  mySelectedAnswer = -1; // timed out (tidak menjawab)
  const timeoutPenalty = 0; // Tidak menjawab tidak terkena penalti minus poin
  myPendingResult = { choiceIndex: -1, isCorrect: false, pointsEarned: timeoutPenalty };

  document.querySelectorAll('.arena-option-btn').forEach(b => b.disabled = true);

  const toast = document.getElementById('arenaFeedbackToast');
  toast.innerHTML = '<i class="fa-solid fa-clock-rotate-left"></i> <span>Waktu Habis! Mengunci jawaban...</span>';
  toast.style.display = 'flex';

  if (me) {
    me.hasAnswered = true;
  }

  if (realtimeChannel) {
    realtimeChannel.send({
      type: 'broadcast',
      event: 'game_event',
      payload: {
        type: 'PLAYER_ANSWER_SUBMIT',
        username: currentUser.username,
        questionIndex: currentQuestionIndex,
        isCorrect: false,
        pointsEarned: timeoutPenalty,
        choiceIndex: -1
      }
    });
  }

  updateLiveSubmissionIndicator();
  checkIfAllActivePlayersAnswered();
}

function handleRemotePlayerAnswer(payload) {
  const player = playersRoster.find(p => p.username === payload.username);
  if (player) {
    player.hasAnswered = true;
    player.pendingPoints = payload.pointsEarned;
    player.pendingIsCorrect = payload.isCorrect;
  }
  updateLiveSubmissionIndicator();
  checkIfAllActivePlayersAnswered();
}

function checkIfAllActivePlayersAnswered() {
  if (isSurvivalAllEliminated()) {
    clearInterval(questionTimerInterval);
    handleFinishGame();
    return;
  }

  const activePlayers = playersRoster.filter(p => p.isAlive);
  const allAnswered = activePlayers.length > 0 && activePlayers.every(p => p.hasAnswered);

  if (allAnswered || remainingSeconds <= 0) {
    clearInterval(questionTimerInterval);

    // Host mentrigger reveal serentak untuk seluruh pemain
    if (isHost && revealedQuestionIndex !== currentQuestionIndex) {
      setTimeout(() => {
        if (revealedQuestionIndex === currentQuestionIndex) return;
        const revealPayload = {
          type: 'SYNCHRONIZED_REVEAL',
          questionIndex: currentQuestionIndex
        };

        if (realtimeChannel) {
          realtimeChannel.send({
            type: 'broadcast',
            event: 'game_event',
            payload: revealPayload
          });
        }
        executeSynchronizedReveal(revealPayload);
      }, 500);
    }
  }
}

// EKSEKUSI REVEAL JAWABAN BENAR SERENTAK DI SELURUH LAYAR PEMAIN
function executeSynchronizedReveal(payload) {
  const qIdx = (payload && typeof payload.questionIndex === 'number') ? payload.questionIndex : currentQuestionIndex;
  if (revealedQuestionIndex === qIdx) return;
  revealedQuestionIndex = qIdx;

  clearInterval(questionTimerInterval);
  const q = questionsList[currentQuestionIndex];
  if (!q) return;

  const correctIndex = q.kunci - 1;

  // 1. Serentak nyalakan kunci jawaban benar (HIJAU) dan jawaban salah yang dipilih (MERAH)
  const allOptionBtns = document.querySelectorAll('.arena-option-btn');
  allOptionBtns.forEach(btn => {
    const idx = parseInt(btn.dataset.index, 10);
    btn.disabled = true;

    if (idx === correctIndex) {
      btn.classList.add('correct');
      const badge = btn.querySelector('.option-key-badge');
      if (badge) badge.innerHTML = '<i class="fa-solid fa-check"></i>';
    } else if (idx === mySelectedAnswer) {
      btn.classList.add('wrong');
      const badge = btn.querySelector('.option-key-badge');
      if (badge) badge.innerHTML = '<i class="fa-solid fa-xmark"></i>';
    }
  });

  // 2. Commit nilai skor dan nyawa seluruh pemain di roster
  playersRoster.forEach(p => {
    if (p.username === currentUser.username) {
      if (p.isAlive) {
        if (myPendingResult) {
          if (roomConfig.allowNegativeScore) {
            p.score += myPendingResult.pointsEarned;
          } else {
            p.score = Math.max(0, p.score + myPendingResult.pointsEarned);
          }
          if (!myPendingResult.isCorrect && roomConfig.gameMode === 'survival') {
            p.lives = Math.max(0, p.lives - 1);
            if (p.lives === 0) p.isAlive = false;
          }
        } else if (roomConfig.gameMode === 'survival') {
          p.lives = Math.max(0, p.lives - 1);
          if (p.lives === 0) p.isAlive = false;
        }
      }
    } else if (p.isAlive) {
      if (roomConfig.allowNegativeScore) {
        p.score += (p.pendingPoints || 0);
      } else {
        p.score = Math.max(0, p.score + (p.pendingPoints || 0));
      }
      if (p.pendingIsCorrect !== true && roomConfig.gameMode === 'survival') {
        p.lives = Math.max(0, p.lives - 1);
        if (p.lives === 0) p.isAlive = false;
      }
    }
  });

  // 3. Audio & Toast Reveal Feedback
  const toast = document.getElementById('arenaFeedbackToast');
  const allEliminated = isSurvivalAllEliminated();
  if (allEliminated) {
    sfx.playWrong();
    toast.innerHTML = `<i class="fa-solid fa-skull" style="color: #EF4444;"></i> <span>Semua pemain telah kehabisan nyawa! Pertandingan otomatis berakhir...</span>`;
  } else if (myPendingResult && myPendingResult.isCorrect) {
    sfx.playCorrect();
    toast.innerHTML = `<i class="fa-solid fa-circle-check" style="color: #10B981;"></i> <span>Jawabanmu Tepat! +${myPendingResult.pointsEarned} Poin 🏆</span>`;
  } else {
    sfx.playWrong();
    const penaltyMsg = (roomConfig.penaltyWrong && myPendingResult && myPendingResult.pointsEarned < 0) ? ` (${myPendingResult.pointsEarned} Pts)` : '';
    if (mySelectedAnswer === -1) {
      const lifeNote = roomConfig.gameMode === 'survival' ? ', -1 Nyawa' : '';
      toast.innerHTML = `<i class="fa-solid fa-clock" style="color: #F59E0B;"></i> <span>Waktu Habis! Tidak menjawab (0 Poin${lifeNote}) ⚠️</span>`;
    } else {
      toast.innerHTML = `<i class="fa-solid fa-circle-xmark" style="color: #EF4444;"></i> <span>Jawaban Kurang Tepat!${penaltyMsg} ❌</span>`;
    }
  }
  toast.style.display = 'flex';
  updateArenaStatsHUD();

  // 4. Jika Mode Survival dan semua nyawa pemain sudah habis, langsung akhiri pertandingan!
  if (allEliminated) {
    setTimeout(() => {
      if (isHost || !realtimeChannel) {
        handleFinishGame();
      } else {
        setTimeout(() => {
          if (!isGameFinished) handleFinishGame();
        }, 1500);
      }
    }, 2500);
    return;
  }

  // 5. Jeda 2.5 detik agar seluruh player melihat kunci jawaban bersamaan di arena,
  // lalu serentak beralih ke layar Round Recap & Leaderboard!
  setTimeout(() => {
    showRoundRecapScreen();
  }, 2500);
}

// 12. Round Recap & Live Leaderboard (Countdown Serentak)
function showRoundRecapScreen() {
  clearInterval(questionTimerInterval);
  viewArena.style.display = 'none';
  viewRoundRecap.style.display = 'block';

  // Hapus efek sabotase aktif setelah soal selesai
  clearActiveSabotages();

  const q = questionsList[currentQuestionIndex];
  document.getElementById('recapRoundNum').innerText = currentQuestionIndex + 1;
  const letters = ['A', 'B', 'C', 'D', 'E'];
  document.getElementById('recapCorrectKey').innerText = `${letters[q.kunci - 1]}`;
  const recapExpEl = document.getElementById('recapExplanation');
  recapExpEl.innerHTML = q.pembahasan || 'Tidak ada pembahasan khusus untuk soal ini.';
  renderMathFormulas(recapExpEl);

  // Render Leaderboard
  renderRecapLeaderboard();

  // Auto Power-Up Acak untuk 30% Peringkat Teratas
  triggerAutoTop30PowerUps();

  // HITUNG MUNDUR SERENTAK KE SOAL BERIKUTNYA (6 DETIK)
  let recapCountdown = 6;
  const timerText = document.getElementById('recapTimerCount');
  if (timerText) timerText.innerText = `${recapCountdown}s`;

  clearInterval(recapNextTimerInterval);
  recapNextTimerInterval = setInterval(() => {
    recapCountdown--;
    if (timerText) timerText.innerText = `${recapCountdown}s`;
    sfx.playCountdownTick();

    if (recapCountdown <= 0) {
      clearInterval(recapNextTimerInterval);
      sfx.playCountdownGo();

      if (isHost) {
        const nextIdx = currentQuestionIndex + 1;
        if (nextIdx >= questionsList.length || isSurvivalAllEliminated()) {
          handleFinishGame();
        } else {
          if (realtimeChannel) {
            realtimeChannel.send({
              type: 'broadcast',
              event: 'next_question',
              payload: { nextIndex: nextIdx }
            });
          }
          advanceToNextQuestion(nextIdx);
        }
      }
    }
  }, 1000);
}

function renderRecapLeaderboard() {
  const container = document.getElementById('recapLeaderboardList');
  container.innerHTML = '';

  // Sort descending by score, then by lives
  const sorted = [...playersRoster].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return b.lives - a.lives;
  });

  sorted.forEach((p, idx) => {
    const row = document.createElement('div');
    row.className = `recap-lb-row ${idx === 0 ? 'rank-1' : ''} ${p.username === currentUser.username ? 'is-current-user' : ''}`;

    const initial = (p.displayName || p.username || 'P')[0].toUpperCase();

    let livesHtml = '';
    if (roomConfig.gameMode === 'survival') {
      livesHtml = '<div class="lb-lives-left">';
      for (let i = 0; i < roomConfig.initialLives; i++) {
        livesHtml += `<i class="fa-solid fa-heart ${i < p.lives ? 'active' : 'lost'}"></i>`;
      }
      livesHtml += '</div>';
    }

    row.innerHTML = `
      <div class="lb-player-left">
        <span class="lb-rank-num">#${idx + 1}</span>
        <div class="player-avatar-circle" style="background-color: ${p.color};">
          ${initial}
        </div>
        <span class="lb-player-name">${p.displayName || p.username} ${p.username === currentUser.username ? '(Kamu)' : ''}</span>
      </div>
      <div class="lb-player-right">
        ${livesHtml}
        <span class="lb-score-pts">${p.score.toLocaleString()} Pts</span>
      </div>
    `;
    container.appendChild(row);
  });
}

function triggerAutoTop30PowerUps() {
  const powerSection = document.getElementById('powerupTriggerSection');
  pendingNextRoundSabotage = null;

  // Jangan aktifkan jika Power-Up nonaktif atau ini sudah soal terakhir
  if (!roomConfig.powerUps || currentQuestionIndex + 1 >= questionsList.length) {
    if (powerSection) powerSection.style.display = 'none';
    return;
  }

  // Host menentukan 30% peringkat teratas dan menyebarkan power-up acak serentak
  if (isHost || !realtimeChannel) {
    const eligiblePlayers = playersRoster
      .filter(p => p.isAlive)
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return b.lives - a.lives;
      });

    if (eligiblePlayers.length === 0) {
      if (powerSection) powerSection.style.display = 'none';
      return;
    }

    const topCount = Math.max(1, Math.ceil(eligiblePlayers.length * 0.3));
    const topPlayers = eligiblePlayers.slice(0, topCount);
    const powerPool = ['freeze', 'ink', 'mirror'];

    const assignments = topPlayers.map(p => ({
      username: p.username,
      displayName: p.displayName || p.username,
      powerType: powerPool[Math.floor(Math.random() * powerPool.length)]
    }));

    const payload = {
      type: 'AUTO_TOP30_SABOTAGE',
      roundIndex: currentQuestionIndex,
      assignments
    };

    if (realtimeChannel) {
      realtimeChannel.send({
        type: 'broadcast',
        event: 'game_event',
        payload
      });
    } else {
      handleAutoTop30Sabotage(payload);
    }
  }
}

function handleAutoTop30Sabotage(payload) {
  const powerSection = document.getElementById('powerupTriggerSection');
  const listContainer = document.getElementById('autoPowerupList');
  if (!payload || !Array.isArray(payload.assignments) || payload.assignments.length === 0) {
    if (powerSection) powerSection.style.display = 'none';
    return;
  }

  const powerLabels = {
    freeze: '❄️ Ice Freeze (Beku 5d)',
    ink: '🖋️ Ink Splash (Tinta Layar)',
    mirror: '🪞 Mirror Text (Teks Terbalik)'
  };

  if (listContainer) {
    listContainer.innerHTML = '';
    payload.assignments.forEach(item => {
      const isMe = item.username === currentUser.username;
      const pill = document.createElement('div');
      pill.className = `target-pill-btn ${isMe ? 'active' : ''}`;
      pill.style.cursor = 'default';
      pill.innerHTML = `<strong>${item.displayName}${isMe ? ' (Kamu!)' : ''}</strong> &rarr; ${powerLabels[item.powerType] || item.powerType}`;
      listContainer.appendChild(pill);
    });
  }

  if (powerSection) powerSection.style.display = 'block';

  // Simpan sabotase untuk dieksekusi tepat saat soal berikutnya dimulai
  const myHit = payload.assignments.find(item => item.username === currentUser.username);
  if (myHit) {
    pendingNextRoundSabotage = myHit.powerType;
    sfx.playFreeze();
  }
}

function applyChosenPowerUp() {
  // Tidak digunakan lagi karena Power-Up otomatis menghantam 30% pemain teratas
}

function handleIncomingSabotage(payload) {
  if (payload.target === currentUser.username) {
    // Check if I have shield
    if (activeSabotages.shield) {
      triggerShieldGlowFx();
      return;
    }

    activeSabotages[payload.powerType] = true;

    if (payload.powerType === 'freeze') {
      triggerIceFreezeFx(payload.sender);
    } else if (payload.powerType === 'ink') {
      triggerInkSplashFx();
    } else if (payload.powerType === 'mirror') {
      triggerMirrorGlitchFx();
    }
  }
}

function advanceToNextQuestion(nextIndex) {
  clearInterval(recapNextTimerInterval);
  if (nextIndex >= questionsList.length) {
    handleFinishGame();
  } else {
    launchArenaQuestion(nextIndex);
  }
}

// 13. FULLSCREEN POWER-UP OVERLAYS TRIGGER
function triggerIceFreezeFx(senderName) {
  sfx.playFreeze();
  const overlay = document.getElementById('overlayIceFreeze');
  const senderText = document.getElementById('freezeSenderText');
  const countdownEl = document.getElementById('freezeCountdownSec');

  senderText.innerText = senderName === 'Sistem Top 30%'
    ? 'Kamu masuk Top 30% Teratas! Layar dibekukan otomatis 5 detik.'
    : `Kamu dibekukan oleh ${senderName}! Tombol terkunci 5 detik.`;
  overlay.style.display = 'flex';

  let sec = 5;
  countdownEl.innerText = sec;

  // Kunci semua tombol jawaban
  document.querySelectorAll('.arena-option-btn').forEach(b => b.disabled = true);

  const freezeInterval = setInterval(() => {
    sec--;
    countdownEl.innerText = sec;
    if (sec <= 0) {
      clearInterval(freezeInterval);
      overlay.style.display = 'none';
      activeSabotages.freeze = false;
      if (!myHasAnswered) {
        document.querySelectorAll('.arena-option-btn').forEach(b => b.disabled = false);
      }
    }
  }, 1000);
}

function triggerInkSplashFx() {
  sfx.playSplat();
  const overlay = document.getElementById('overlayInkSplash');
  const layer = document.getElementById('inkSplatsLayer');
  const remainingEl = document.getElementById('inkRemainingCount');

  layer.innerHTML = '';
  overlay.style.display = 'flex';

  let remainingSplats = 6;
  remainingEl.innerText = remainingSplats;

  for (let i = 0; i < remainingSplats; i++) {
    const blob = document.createElement('div');
    blob.className = 'ink-splat-blob';
    const size = Math.floor(Math.random() * 120) + 160;
    const top = Math.floor(Math.random() * 65) + 15;
    const left = Math.floor(Math.random() * 70) + 10;

    blob.style.width = `${size}px`;
    blob.style.height = `${size}px`;
    blob.style.top = `${top}%`;
    blob.style.left = `${left}%`;

    blob.addEventListener('click', () => {
      sfx.playSplat();
      blob.classList.add('popped');
      setTimeout(() => blob.remove(), 200);

      remainingSplats--;
      remainingEl.innerText = remainingSplats;
      if (remainingSplats <= 0) {
        overlay.style.display = 'none';
        activeSabotages.ink = false;
      }
    });

    layer.appendChild(blob);
  }
}

function triggerMirrorGlitchFx() {
  const overlay = document.getElementById('overlayMirrorGlitch');
  const wrapper = document.getElementById('arenaQuestionWrapper');

  overlay.style.display = 'flex';
  wrapper.classList.add('mirror-flipped');

  setTimeout(() => {
    overlay.style.display = 'none';
  }, 2500);
}

function triggerShieldGlowFx() {
  const overlay = document.getElementById('overlayShield');
  overlay.style.display = 'flex';
  setTimeout(() => {
    overlay.style.display = 'none';
  }, 3000);
}

function applyActiveSabotages() {
  const wrapper = document.getElementById('arenaQuestionWrapper');
  if (wrapper) wrapper.classList.remove('mirror-flipped');

  // Eksekusi Power-Up acak Top 30% yang dijadwalkan dari ronde sebelumnya tepat saat soal muncul
  const me = playersRoster.find(p => p.username === currentUser.username);
  if (pendingNextRoundSabotage && (!me || me.isAlive)) {
    const powerType = pendingNextRoundSabotage;
    pendingNextRoundSabotage = null;

    activeSabotages[powerType] = true;
    if (powerType === 'freeze') {
      triggerIceFreezeFx('Sistem Top 30%');
    } else if (powerType === 'ink') {
      triggerInkSplashFx();
    } else if (powerType === 'mirror') {
      triggerMirrorGlitchFx();
    }
    return;
  }

  if (activeSabotages.mirror && wrapper) {
    wrapper.classList.add('mirror-flipped');
  }
}

function clearActiveSabotages() {
  activeSabotages = {
    freeze: false,
    ink: false,
    mirror: false,
    shield: false
  };
  const wrapper = document.getElementById('arenaQuestionWrapper');
  if (wrapper) wrapper.classList.remove('mirror-flipped');
  document.getElementById('overlayIceFreeze').style.display = 'none';
  document.getElementById('overlayInkSplash').style.display = 'none';
  document.getElementById('overlayMirrorGlitch').style.display = 'none';
  document.getElementById('overlayShield').style.display = 'none';
}

// 14. Final Podium & RPG EXP Reward
function handleFinishGame() {
  clearInterval(questionTimerInterval);
  clearInterval(recapNextTimerInterval);

  const sorted = [...playersRoster].sort((a, b) => b.score - a.score);

  const payload = {
    type: 'GAME_OVER_VICTORY',
    finalRoster: sorted
  };

  if (isHost && realtimeChannel) {
    realtimeChannel.send({
      type: 'broadcast',
      event: 'game_event',
      payload
    });
  }

  showFinalPodium(payload);
}

function showFinalPodium(payload) {
  if (isGameFinished) return;
  isGameFinished = true;

  clearInterval(questionTimerInterval);
  clearInterval(recapNextTimerInterval);
  clearActiveSabotages();

  viewArena.style.display = 'none';
  viewRoundRecap.style.display = 'none';
  viewPodium.style.display = 'block';

  sfx.playVictory();
  triggerConfetti();

  const sorted = payload.finalRoster || playersRoster;

  // 1st Place
  const p1 = sorted[0];
  if (p1) {
    document.getElementById('podiumAvatar1').innerText = (p1.displayName || p1.username)[0].toUpperCase();
    document.getElementById('podiumAvatar1').style.backgroundColor = p1.color || '#FF7A45';
    document.getElementById('podiumName1').innerText = p1.displayName || p1.username;
    document.getElementById('podiumScore1').innerText = `${p1.score.toLocaleString()} Pts`;
  }

  // 2nd Place
  const p2 = sorted[1];
  if (p2) {
    document.getElementById('podiumAvatar2').innerText = (p2.displayName || p2.username)[0].toUpperCase();
    document.getElementById('podiumAvatar2').style.backgroundColor = p2.color || '#9B8BE8';
    document.getElementById('podiumName2').innerText = p2.displayName || p2.username;
    document.getElementById('podiumScore2').innerText = `${p2.score.toLocaleString()} Pts`;
  }

  // 3rd Place
  const p3 = sorted[2];
  if (p3) {
    document.getElementById('podiumAvatar3').innerText = (p3.displayName || p3.username)[0].toUpperCase();
    document.getElementById('podiumAvatar3').style.backgroundColor = p3.color || '#059669';
    document.getElementById('podiumName3').innerText = p3.displayName || p3.username;
    document.getElementById('podiumScore3').innerText = `${p3.score.toLocaleString()} Pts`;
  }

  // Render EXP Reward Table
  const tableContainer = document.getElementById('finalTableList');
  tableContainer.innerHTML = '';

  sorted.forEach((p, idx) => {
    // Reward EXP berdasarkan rank
    let expEarned = 50;
    if (idx === 0) expEarned = 250;
    else if (idx === 1) expEarned = 180;
    else if (idx === 2) expEarned = 120;
    else expEarned = 75;

    // Simpan ke local user jika akun kita
    if (p.username === currentUser.username) {
      awardExpToProfile(expEarned);
      try {
        const qHistKey = `cpns_quiz_history_${currentUser.username}`;
        let qHist = JSON.parse(localStorage.getItem(qHistKey) || '[]');
        const qEntry = {
          id: 'quiz_' + Date.now(),
          sourceType: 'QUIZ_ARENA',
          mode: 'QUIZ_ARENA',
          title: `Quiz Arena: Room #${currentRoomCode || 'SQUAD'}`,
          date: new Date().toISOString(),
          rank: idx + 1,
          isPodium: idx < 3,
          isWinner: idx === 0,
          score: p.score || 0,
          totalQuestions: (roomConfig && (roomConfig.questionCount || roomConfig.totalQuestions)) ? (roomConfig.questionCount || roomConfig.totalQuestions) : 10,
          earnedExp: expEarned,
          durationSeconds: ((roomConfig && (roomConfig.questionCount || roomConfig.totalQuestions)) ? (roomConfig.questionCount || roomConfig.totalQuestions) : 10) * 25
        };
        qHist.unshift(qEntry);
        if (qHist.length > 50) qHist = qHist.slice(0, 50);
        localStorage.setItem(qHistKey, JSON.stringify(qHist));

        if (typeof recordPracticeToSupabase === 'function') {
          recordPracticeToSupabase({
            username: currentUser.username,
            mode: 'QUIZ_ARENA',
            title: qEntry.title,
            category: 'MIX',
            score: qEntry.score,
            correctCount: Math.round((qEntry.score || 0) / 100),
            totalQuestions: qEntry.totalQuestions,
            accuracy: Math.min(100, Math.round((Math.round((qEntry.score || 0) / 100) / Math.max(1, qEntry.totalQuestions)) * 100)),
            durationSeconds: qEntry.durationSeconds,
            meta: { clientSessionId: qEntry.id, rank: qEntry.rank, isWinner: qEntry.isWinner, earnedExp: expEarned }
          });
        }

        // Rekam Granular Question Attempts untuk Quiz Arena
        if (typeof recordQuestionAttemptsToSupabase === 'function') {
          try {
            const totalQ = Math.max(1, Number(qEntry.totalQuestions) || 10);
            const estCorrect = Math.min(totalQ, Math.max(0, Math.round((qEntry.score || 0) / 100)));
            const avgSec = Math.max(5, Math.round((qEntry.durationSeconds || (totalQ * 20)) / totalQ));
            const pillarsCycle = ['TWK', 'TIU', 'TKP'];
            const quizRows = Array.from({ length: totalQ }, (_, i) => {
              const qObj = (typeof quizQuestions !== 'undefined' && Array.isArray(quizQuestions) && quizQuestions[i]) ? quizQuestions[i] : null;
              const isOk = i < estCorrect;
              return {
                username: currentUser.username,
                source_type: 'QUIZ',
                session_id: qEntry.id,
                package_id: 'quiz_arena',
                question_id: qObj && qObj.id !== undefined ? String(qObj.id) : `${qEntry.id}_Q${i + 1}`,
                pillar: (qObj && qObj.kategori) ? qObj.kategori : pillarsCycle[i % 3],
                sub_topic: (qObj && (qObj.subKategoriNama || qObj.subKategori)) ? (qObj.subKategoriNama || qObj.subKategori) : 'Quiz Arena',
                difficulty: 'MEDIUM',
                is_verified: false,
                selected_answer: null,
                correct_answer: null,
                is_correct: isOk,
                is_blank: false,
                score_earned: isOk ? 5 : 0,
                max_score: 5,
                time_spent_seconds: avgSec,
                was_doubtful: false,
                answer_changed: false
              };
            });
            recordQuestionAttemptsToSupabase(quizRows);
          } catch (e) {}
        }
      } catch (e) {}
    }

    const row = document.createElement('div');
    row.className = 'final-table-row';
    row.innerHTML = `
      <div style="display: flex; align-items: center; gap: 0.85rem;">
        <strong>#${idx + 1}</strong>
        <span>${p.displayName || p.username}</span>
      </div>
      <div style="display: flex; align-items: center; gap: 1rem;">
        <span style="font-family: 'Bungee', cursive; color: var(--peach-500);">${p.score.toLocaleString()} Pts</span>
        <span class="final-exp-badge">+${expEarned} EXP RPG</span>
      </div>
    `;
    tableContainer.appendChild(row);
  });
}

function awardExpToProfile(exp) {
  try {
    if (typeof RpgXpEngine !== 'undefined' && currentUser && currentUser.username) {
      RpgXpEngine.awardExp({
        username: currentUser.username,
        requestedExp: exp,
        source: 'QUIZ',
        showOverlay: true
      });
      return;
    }
    const raw = localStorage.getItem('cpns_player_stats');
    let stats = raw ? JSON.parse(raw) : {};
    stats.currentExp = (stats.currentExp || 0) + exp;
    localStorage.setItem('cpns_player_stats', JSON.stringify(stats));

    if (typeof syncProfileToSupabase === 'function') {
      syncProfileToSupabase({
        username: currentUser.username,
        displayName: currentUser.displayName,
        currentExp: stats.currentExp
      });
    }
  } catch (e) {}
}

function returnToLobby() {
  isGameFinished = false;
  revealedQuestionIndex = -1;
  pendingNextRoundSabotage = null;

  viewPodium.style.display = 'none';
  viewArena.style.display = 'none';
  viewRoundRecap.style.display = 'none';
  viewLobby.style.display = 'block';

  // Kembalikan floating dock
  floatingDock.style.display = 'flex';

  playersRoster.forEach(p => {
    p.lives = roomConfig.initialLives;
    p.score = 0;
    p.isAlive = true;
    p.hasAnswered = false;
    p.pendingPoints = 0;
    p.pendingIsCorrect = undefined;
  });
  updateHostLobbyUI();
  renderRoster();
}

// Simple Particle Confetti
function triggerConfetti() {
  const canvas = document.getElementById('confettiCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const particles = [];
  const colors = ['#FF7A45', '#9B8BE8', '#10B981', '#F59E0B', '#EF4444', '#3B82F6'];

  for (let i = 0; i < 120; i++) {
    particles.push({
      x: canvas.width / 2,
      y: canvas.height / 2,
      vx: (Math.random() - 0.5) * 14,
      vy: (Math.random() - 0.7) * 14,
      size: Math.random() * 8 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1
    });
  }

  function frame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let active = false;
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.25; // gravity
      p.alpha -= 0.008;

      if (p.alpha > 0) {
        active = true;
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
    });

    if (active) {
      requestAnimationFrame(frame);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
  frame();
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
        const formattedLatex = raw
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

  // 3. Fallback traversal untuk teks sisa yang masih memiliki rumus raw (\frac, \times, dll)
  fallbackMathParser(container);
}

function formatMathStringFallback(text) {
  return text
    .replace(/\\neq/g, '≠')
    .replace(/\\times/g, '×')
    .replace(/\\cdot/g, '·')
    .replace(/\\div/g, '÷')
    .replace(/\\pm/g, '±')
    .replace(/\\le/g, '≤')
    .replace(/\\ge/g, '≥')
    .replace(/\\sqrt\{([^{}]+)\}/g, '√($1)')
    .replace(/\\left\(/g, '(')
    .replace(/\\right\)/g, ')')
    .replace(/\\(?:d)?frac\{([^{}]+)\}\{([^{}]+)\}/g, '<span class="html-fraction"><span class="html-num">$1</span><span class="html-denom">$2</span></span>')
    .replace(/\\\(/g, '')
    .replace(/\\\)/g, '')
    .replace(/\\ /g, ' ');
}

function fallbackMathParser(container) {
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, null, false);
  const textNodes = [];
  while (walker.nextNode()) {
    const parent = walker.currentNode.parentElement;
    if (parent && parent.closest('.katex, .katex-rendered, .html-math-rendered')) continue;
    textNodes.push(walker.currentNode);
  }

  textNodes.forEach(node => {
    const text = node.nodeValue;
    if (text && (text.includes('\\frac') || text.includes('\\dfrac') || text.includes('\\neq') || text.includes('\\times') || text.includes('\\div') || text.includes('\\sqrt') || text.includes('\\('))) {
      const span = document.createElement('span');
      span.className = 'html-math-rendered';
      span.innerHTML = formatMathStringFallback(text);
      if (node.parentNode) {
        node.parentNode.replaceChild(span, node);
      }
    }
  });
}
