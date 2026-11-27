/**
 * Buku Cakaran HVS - Belajar Kelompok CPNS
 * Full Touch & Mouse Support, Smoothing, Multi-page, IndexedDB Storage, HD A4 Ratio.
 */

(() => {
  // --- Konfigurasi Standar Kertas HVS (A4 HD) ---
  const CANVAS_WIDTH = 1240;
  const CANVAS_HEIGHT = 1754; // Rasio 1 : 1.4145 (A4 Portrait)

  // --- Grid Kertas Berpetak Kotak-Kotak Matematika (Snap-to-Grid) ---
  const GRID_SIZE = 76; // Ukuran petak seragam per kotak (16 kolom x 22 baris kotak)
  const NUM_COLS = 16;
  const NUM_ROWS = 22;
  const GRID_ORIGIN_X = 12; // Margin simetris kiri-kanan (12 + 16*76 + 12 = 1240)
  const GRID_ORIGIN_Y = 41; // Margin simetris atas-bawah (41 + 22*76 + 41 = 1754)

  // --- State Aplikasi ---
  const state = {
    currentTool: 'pen', // 'pen', 'highlighter', 'eraser', 'text'
    textMode: 'grid', // 'grid' (mengikuti kotak canvas) atau 'free' (teks bebas bisa di-pinch)
    eraserMode: 'grid', // 'grid' (hapus per-kotak penuh) atau 'free' (hapus coretan bebas)
    currentColor: '#1e293b',
    currentSize: 2, // Base thickness
    paperStyle: 'grid', // Default kertas berpetak matematika
    activePageIndex: 0,
    pages: [], // [{ id, dataUrl, paperStyle }]
    undoStack: [],
    redoStack: [],
    isDrawing: false,
    lastX: 0,
    lastY: 0,
    midX: 0,
    midY: 0,
    points: [],
    autoShapeEnabled: true,
    isSnapped: false
  };

  let activeTextBox = null;
  let snapTimer = null;
  let strokeBaseSnapshot = null;
  let clearedGridCells = new Set(); // Melacak sel yang sudah dihapus saat drag penghapus petak

  // --- Elemen DOM ---
  const gridCanvas = document.getElementById('gridCanvas');
  const gridCtx = gridCanvas ? gridCanvas.getContext('2d') : null;
  const canvas = document.getElementById('scratchCanvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const hvsSheet = document.getElementById('hvsSheet');
  const saveStatus = document.getElementById('saveStatus');
  const pageIndicatorText = document.getElementById('pageIndicatorText');
  const pageNumberDisplay = document.getElementById('pageNumberDisplay');
  const btnPrevPage = document.getElementById('btnPrevPage');
  const btnNextPage = document.getElementById('btnNextPage');
  const btnNewPage = document.getElementById('btnNewPage');
  const btnSaveCanvas = document.getElementById('btnSaveCanvas');
  const btnUndo = document.getElementById('btnUndo');
  const btnRedo = document.getElementById('btnRedo');
  const btnClearPage = document.getElementById('btnClearPage');
  const btnPaperStyle = document.getElementById('btnPaperStyle');
  const customColorPicker = document.getElementById('customColorPicker');
  const clearModal = document.getElementById('clearModal');
  const btnCancelClear = document.getElementById('btnCancelClear');
  const btnConfirmClear = document.getElementById('btnConfirmClear');
  const sidebar = document.getElementById('sidebar');
  const btnToggleSidebar = document.getElementById('btnToggleSidebar');
  const btnCloseSidebar = document.getElementById('btnCloseSidebar');
  const paperViewport = document.getElementById('paperViewport');

  // Zoom Controls
  const btnZoomIn = document.getElementById('btnZoomIn');
  const btnZoomOut = document.getElementById('btnZoomOut');
  const btnZoomReset = document.getElementById('btnZoomReset');

  // Fitur Cerdas: Auto-Shape (Koreksi Bentuk)
  const btnAutoShape = document.getElementById('btnAutoShape');

  // Tool buttons
  const toolGrab = document.getElementById('toolGrab');
  const toolPen = document.getElementById('toolPen');
  const toolHighlighter = document.getElementById('toolHighlighter');
  const toolEraser = document.getElementById('toolEraser');
  const toolText = document.getElementById('toolText');

  // Sub-mode elements
  const eraserSubmodePill = document.getElementById('eraserSubmodePill');
  const btnEraserGrid = document.getElementById('btnEraserGrid');
  const btnEraserFree = document.getElementById('btnEraserFree');
  const eraserModeIndicator = document.getElementById('eraserModeIndicator');

  const textSubmodePill = document.getElementById('textSubmodePill');
  const btnSubmodeGrid = document.getElementById('btnSubmodeGrid');
  const btnSubmodeFree = document.getElementById('btnSubmodeFree');
  const textModeIndicator = document.getElementById('textModeIndicator');

  const toolButtons = [toolGrab, toolPen, toolHighlighter, toolEraser, toolText];

  // Inisialisasi Ukuran Buffer Canvas
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  if (gridCanvas) {
    gridCanvas.width = CANVAS_WIDTH;
    gridCanvas.height = CANVAS_HEIGHT;
  }

  // --- IndexedDB Storage Helper ---
  const DB_NAME = 'CPNS_BukuCakaran_DB';
  const DB_VERSION = 1;
  const STORE_NAME = 'cakaran_pages';

  function openDB() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async function savePagesToDB() {
    try {
      const db = await openDB();
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      
      // Simpan seluruh data pages
      await new Promise((resolve, reject) => {
        const clearReq = store.clear();
        clearReq.onsuccess = () => {
          let count = 0;
          if (state.pages.length === 0) return resolve();
          state.pages.forEach(p => {
            const addReq = store.add(p);
            addReq.onsuccess = () => {
              count++;
              if (count === state.pages.length) resolve();
            };
            addReq.onerror = () => reject(addReq.error);
          });
        };
        clearReq.onerror = () => reject(clearReq.error);
      });

      // Simpan index terakhir ke localStorage
      localStorage.setItem('cpns_active_page', state.activePageIndex);
      showSaveStatus('Tersimpan di browser');
    } catch (err) {
      console.warn('Gagal menyimpan ke IndexedDB:', err);
      showSaveStatus('Penyimpanan lokal aktif');
    }
  }

  async function loadPagesFromDB() {
    try {
      const db = await openDB();
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      
      return new Promise((resolve) => {
        const req = store.getAll();
        req.onsuccess = () => {
          const list = req.result;
          if (list && list.length > 0) {
            resolve(list);
          } else {
            resolve(null);
          }
        };
        req.onerror = () => resolve(null);
      });
    } catch (e) {
      return null;
    }
  }

  function showSaveStatus(text) {
    if (!saveStatus) return;
    saveStatus.textContent = text;
    saveStatus.style.opacity = '1';
  }

  // --- Sistem Navigasi & Halaman Buku ---
  async function initBook() {
    const savedPages = await loadPagesFromDB();
    if (savedPages && savedPages.length > 0) {
      state.pages = savedPages;
      // Pastikan semua halaman aktif memakai tampilan berpetak kotak-kotak matematika
      for (const p of state.pages) {
        if (!p.paperStyle || p.paperStyle === 'ruled' || p.paperStyle === 'plain') {
          p.paperStyle = 'grid';
        }
      }
      const savedIndex = parseInt(localStorage.getItem('cpns_active_page'), 10);
      state.activePageIndex = (!isNaN(savedIndex) && savedIndex < state.pages.length) ? savedIndex : 0;
    } else {
      // Halaman pertama baru
      state.pages = [
        {
          id: 'page_' + Date.now(),
          dataUrl: null,
          paperStyle: 'grid'
        }
      ];
      state.activePageIndex = 0;
    }

    state.paperStyle = 'grid';
    renderCurrentPage();
    updatePagerUI();
  }

  function renderCurrentPage() {
    const page = state.pages[state.activePageIndex];
    if (!page) return;

    // Reset stacks untuk halaman baru
    state.undoStack = [];
    state.redoStack = [];
    updateUndoRedoButtons();

    // Atur gaya kertas HVS (default: petak matematika)
    setPaperStyle(page.paperStyle || 'grid', false);

    // Bersihkan canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Load gambar jika ada
    if (page.dataUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0);
        pushUndoState(); // Base state
      };
      img.src = page.dataUrl;
    } else {
      pushUndoState(); // Base state kosong
    }
  }

  function updatePagerUI() {
    const total = state.pages.length;
    const current = state.activePageIndex + 1;

    pageIndicatorText.textContent = `Halaman ${current} dari ${total}`;
    pageNumberDisplay.textContent = `Hal ${current} / ${total}`;

    btnPrevPage.disabled = (state.activePageIndex === 0);
    btnNextPage.disabled = (state.activePageIndex === total - 1);
  }

  function saveCurrentPageData() {
    const page = state.pages[state.activePageIndex];
    if (page) {
      page.dataUrl = canvas.toDataURL('image/png');
      page.paperStyle = state.paperStyle;
      savePagesToDB();

      // Siarkan update canvas secara real-time ke penonton jika bertindak sebagai Host
      if (typeof liveManager !== 'undefined' && liveManager.role === 'host') {
        liveManager.broadcastCanvasUpdate();
      }
    }
  }

  // --- Gambar & Undo/Redo Engine ---
  function pushUndoState() {
    // Simpan snapshot canvas saat ini
    const snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
    state.undoStack.push(snapshot);
    if (state.undoStack.length > 25) {
      state.undoStack.shift(); // Batasi memory
    }
    state.redoStack = []; // Reset redo
    updateUndoRedoButtons();
  }

  function updateUndoRedoButtons() {
    btnUndo.disabled = (state.undoStack.length <= 1);
    btnRedo.disabled = (state.redoStack.length === 0);
  }

  function undo() {
    if (activeTextBox) commitActiveTextBox();
    if (state.undoStack.length > 1) {
      const current = state.undoStack.pop();
      state.redoStack.push(current);
      const prev = state.undoStack[state.undoStack.length - 1];
      ctx.putImageData(prev, 0, 0);
      updateUndoRedoButtons();
      saveCurrentPageData();
    }
  }

  function redo() {
    if (activeTextBox) commitActiveTextBox();
    if (state.redoStack.length > 0) {
      const next = state.redoStack.pop();
      state.undoStack.push(next);
      ctx.putImageData(next, 0, 0);
      updateUndoRedoButtons();
      saveCurrentPageData();
    }
  }

  // --- Koordinat & Smoothing (Bezier Curves) ---
  function getCanvasCoords(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const clientX = e.clientX ?? (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
    const clientY = e.clientY ?? (e.touches && e.touches[0] ? e.touches[0].clientY : 0);

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  }

  function hexToRgba(hex, alpha) {
    const r = parseInt(hex.slice(1, 3), 16) || 0;
    const g = parseInt(hex.slice(3, 5), 16) || 0;
    const b = parseInt(hex.slice(5, 7), 16) || 0;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  // --- Fitur Text & Penghapus Sub-mode Switcher ---
  function setTextMode(mode) {
    state.textMode = mode;
    if (btnSubmodeGrid) btnSubmodeGrid.classList.toggle('active', mode === 'grid');
    if (btnSubmodeFree) btnSubmodeFree.classList.toggle('active', mode === 'free');
    if (textModeIndicator) {
      textModeIndicator.textContent = (mode === 'grid') ? '#' : '~';
      textModeIndicator.title = (mode === 'grid') ? 'Mode: Petak Canvas' : 'Mode: Teks Bebas (Bisa Pinch)';
    }
    showSaveStatus(mode === 'grid' ? 'Mode Teks: Terkunci Petak' : 'Mode Teks: Bebas (Bisa Pinch)');
  }

  function setEraserMode(mode) {
    state.eraserMode = mode;
    if (btnEraserGrid) btnEraserGrid.classList.toggle('active', mode === 'grid');
    if (btnEraserFree) btnEraserFree.classList.toggle('active', mode === 'free');
    if (eraserModeIndicator) {
      eraserModeIndicator.textContent = (mode === 'grid') ? '#' : '🧹';
      eraserModeIndicator.title = (mode === 'grid') ? 'Penghapus: Petak (Hapus 1 Kotak Penuh)' : 'Penghapus: Bebas';
    }
    showSaveStatus(mode === 'grid' ? 'Penghapus: Petak (Hapus 1 Kotak Penuh)' : 'Penghapus: Bebas');
  }

  function getCanvasFontSize() {
    if (state.currentSize <= 2) return 36;
    if (state.currentSize <= 4) return 48; // pas & proporsional untuk petak 76px
    return 60;
  }

  function commitActiveTextBox() {
    if (activeGridCaret) closeGridCaret();
    if (!activeTextBox) return;
    const { element, mode, startCanvasX, startCanvasY, curStyle, cellHeight, fontSize, color } = activeTextBox;
    const textarea = element.querySelector('textarea') || element;
    const rawText = textarea.value;

    if (rawText && rawText.length > 0 && rawText.trim().length > 0) {
      const lines = rawText.split('\n');

      ctx.save();
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = color;
      ctx.font = `600 ${fontSize}px 'Plus Jakarta Sans', -apple-system, sans-serif`;

      if (mode === 'free') {
        // Mode 2: Teks Bebas (langsung pada kanvas)
        ctx.textBaseline = 'top';
        ctx.textAlign = 'left';
        const lineHeight = fontSize * 1.25;
        lines.forEach((line, idx) => {
          ctx.fillText(line, startCanvasX, startCanvasY + (idx * lineHeight));
        });
      }

      ctx.restore();
      pushUndoState();
      saveCurrentPageData();
    }

    if (element && element.parentNode) {
      element.remove();
    }
    activeTextBox = null;
  }

  function cancelActiveTextBox() {
    if (activeGridCaret) closeGridCaret();
    if (!activeTextBox) return;
    if (activeTextBox.element && activeTextBox.element.parentNode) {
      activeTextBox.element.remove();
    }
    activeTextBox = null;
  }

  // --- Mode 1: Teks Petak (1 Petak per 1 Huruf/Angka, Ukuran & Posisi Seragam dengan Auto-Correction) ---
  let activeGridCaret = null;

  function closeGridCaret() {
    if (activeGridCaret) {
      if (activeGridCaret.element && activeGridCaret.element.parentNode) {
        activeGridCaret.element.remove();
      }
      activeGridCaret = null;
    }
  }

  function clearGridCellAtColRow(col, row) {
    if (col < 0 || col >= NUM_COLS || row < 0 || row >= NUM_ROWS) return;
    const cellX = GRID_ORIGIN_X + col * GRID_SIZE;
    const cellY = GRID_ORIGIN_Y + row * GRID_SIZE;
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.clearRect(cellX, cellY, GRID_SIZE, GRID_SIZE);
    ctx.fillRect(cellX - 1, cellY - 1, GRID_SIZE + 2, GRID_SIZE + 2);
    ctx.restore();
    pushUndoState();
    saveCurrentPageData();
  }

  function writeCharToGrid(char, col, row) {
    if (col < 0 || col >= NUM_COLS || row < 0 || row >= NUM_ROWS) return;
    if (!char || char.length === 0) return;

    // Ukuran font 52px tebal (700), sama persis dengan angka yang ter-koreksi otomatis
    const UNIFORM_DIGIT_SIZE = 52;
    const targetX = GRID_ORIGIN_X + (col + 0.5) * GRID_SIZE;
    const targetY = GRID_ORIGIN_Y + (row + 0.5) * GRID_SIZE;

    // Bersihkan sel petak sebelum mencetak agar tidak bertumpuk jika sebelumnya ada isi
    const cellX = GRID_ORIGIN_X + col * GRID_SIZE;
    const cellY = GRID_ORIGIN_Y + row * GRID_SIZE;
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.clearRect(cellX, cellY, GRID_SIZE, GRID_SIZE);
    ctx.fillRect(cellX - 1, cellY - 1, GRID_SIZE + 2, GRID_SIZE + 2);
    ctx.restore();

    // Cetak karakter digital presisi di tengah kotak petak
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = state.currentColor;
    ctx.font = `700 ${UNIFORM_DIGIT_SIZE}px 'Plus Jakarta Sans', -apple-system, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(char, targetX, targetY);
    ctx.restore();

    pushUndoState();
    saveCurrentPageData();
  }

  function spawnGridCaretAt(canvasX, canvasY) {
    closeGridCaret();
    commitActiveTextBox();

    let col = Math.max(0, Math.min(NUM_COLS - 1, Math.floor((canvasX - GRID_ORIGIN_X) / GRID_SIZE)));
    let row = Math.max(0, Math.min(NUM_ROWS - 1, Math.floor((canvasY - GRID_ORIGIN_Y) / GRID_SIZE)));

    const caretBox = document.createElement('div');
    caretBox.className = 'canvas-grid-caret';

    const input = document.createElement('input');
    input.type = 'text';
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('autocorrect', 'off');
    input.setAttribute('autocapitalize', 'off');
    input.setAttribute('spellcheck', 'false');
    input.maxLength = 2; // Buffer aman untuk typing cepat / virtual keyboard
    input.style.color = state.currentColor;

    caretBox.appendChild(input);
    hvsSheet.appendChild(caretBox);

    function updateCaretPosition() {
      const snappedCanvasX = GRID_ORIGIN_X + col * GRID_SIZE;
      const snappedCanvasY = GRID_ORIGIN_Y + row * GRID_SIZE;

      caretBox.style.left = `${(snappedCanvasX / CANVAS_WIDTH) * 100}%`;
      caretBox.style.top = `${(snappedCanvasY / CANVAS_HEIGHT) * 100}%`;
      caretBox.style.width = `${(GRID_SIZE / CANVAS_WIDTH) * 100}%`;
      caretBox.style.height = `${(GRID_SIZE / CANVAS_HEIGHT) * 100}%`;

      const rect = hvsSheet.getBoundingClientRect();
      const scaleX = rect.width / CANVAS_WIDTH;
      input.style.fontSize = `${Math.max(14, Math.round(52 * scaleX))}px`;
    }

    updateCaretPosition();

    function moveTo(newCol, newRow) {
      if (newCol >= NUM_COLS) {
        newCol = 0;
        newRow = Math.min(NUM_ROWS - 1, newRow + 1);
      } else if (newCol < 0) {
        newCol = NUM_COLS - 1;
        newRow = Math.max(0, newRow - 1);
      }
      col = Math.max(0, Math.min(NUM_COLS - 1, newCol));
      row = Math.max(0, Math.min(NUM_ROWS - 1, newRow));
      updateCaretPosition();
      input.value = '';
      input.focus();
    }

    // Tangani input karakter (Huruf, Angka, Simbol Matematika +, -, *, /, =)
    input.addEventListener('input', () => {
      const val = input.value;
      if (!val || val.length === 0) return;
      const char = val.slice(-1);
      input.value = '';
      writeCharToGrid(char, col, row);
      moveTo(col + 1, row);
    });

    // Tangani tombol Backspace, Spasi, Enter, Panah Arah, Escape
    input.addEventListener('keydown', (ev) => {
      if (ev.key === 'Backspace') {
        ev.preventDefault();
        clearGridCellAtColRow(col, row);
        moveTo(col - 1, row);
      } else if (ev.key === 'ArrowRight') {
        ev.preventDefault();
        moveTo(col + 1, row);
      } else if (ev.key === 'ArrowLeft') {
        ev.preventDefault();
        moveTo(col - 1, row);
      } else if (ev.key === 'ArrowDown' || ev.key === 'Enter') {
        ev.preventDefault();
        moveTo(col, row + 1);
      } else if (ev.key === 'ArrowUp') {
        ev.preventDefault();
        moveTo(col, row - 1);
      } else if (ev.key === ' ' || ev.code === 'Space') {
        ev.preventDefault();
        moveTo(col + 1, row); // Spasi: lompat ke kotak berikutnya
      } else if (ev.key === 'Tab') {
        ev.preventDefault();
        moveTo(ev.shiftKey ? col - 1 : col + 1, row);
      } else if (ev.key === 'Escape') {
        ev.preventDefault();
        closeGridCaret();
      }
    });

    // Tangani Paste teks multi-karakter (misal paste "1234") -> sebarkan 1 petak per karakter
    input.addEventListener('paste', (ev) => {
      ev.preventDefault();
      const pasted = (ev.clipboardData || window.clipboardData).getData('text');
      if (!pasted) return;
      let curC = col;
      let curR = row;
      for (const ch of pasted) {
        if (ch === '\r') continue;
        if (ch === '\n') {
          curC = col;
          curR++;
          if (curR >= NUM_ROWS) break;
          continue;
        }
        if (curC >= NUM_COLS) {
          curC = 0;
          curR++;
          if (curR >= NUM_ROWS) break;
        }
        if (ch !== ' ') {
          writeCharToGrid(ch, curC, curR);
        }
        curC++;
      }
      moveTo(curC, curR);
    });

    caretBox.addEventListener('pointerdown', (ev) => ev.stopPropagation());
    caretBox.addEventListener('mousedown', (ev) => ev.stopPropagation());
    caretBox.addEventListener('touchstart', (ev) => ev.stopPropagation());

    activeGridCaret = {
      element: caretBox,
      input,
      moveTo,
      get col() { return col; },
      get row() { return row; }
    };

    setTimeout(() => input.focus(), 30);
  }

  // --- Mode 2: Teks Bebas (Langsung di Canvas, Tanpa Pop-up, Bisa di-Pinch) ---
  function spawnFreeTextBox(canvasX, canvasY) {
    commitActiveTextBox();

    const rect = hvsSheet.getBoundingClientRect();
    const scaleX = rect.width / CANVAS_WIDTH;
    const scaleY = rect.height / CANVAS_HEIGHT;

    let visualLeft = canvasX * scaleX;
    let visualTop = canvasY * scaleY;

    visualLeft = Math.max(4, Math.min(rect.width - 60, visualLeft));
    visualTop = Math.max(4, Math.min(rect.height - 40, visualTop));

    const initialCanvasX = visualLeft / scaleX;
    const initialCanvasY = visualTop / scaleY;

    let currentFontSize = 48; // Base font size
    let visualFontSize = Math.max(12, Math.round(currentFontSize * scaleX));

    const boxEl = document.createElement('div');
    boxEl.className = 'canvas-text-box free-mode';
    boxEl.style.left = `${visualLeft}px`;
    boxEl.style.top = `${visualTop}px`;
    boxEl.style.minWidth = '40px';
    boxEl.style.minHeight = '30px';

    const textarea = document.createElement('textarea');
    textarea.setAttribute('placeholder', '');
    textarea.setAttribute('autocomplete', 'off');
    textarea.setAttribute('autocorrect', 'off');
    textarea.setAttribute('autocapitalize', 'off');
    textarea.setAttribute('spellcheck', 'false');
    textarea.style.fontSize = `${visualFontSize}px`;
    textarea.style.color = state.currentColor;
    textarea.style.lineHeight = `${Math.round(visualFontSize * 1.25)}px`;

    boxEl.appendChild(textarea);

    boxEl.addEventListener('pointerdown', (ev) => ev.stopPropagation());
    boxEl.addEventListener('mousedown', (ev) => ev.stopPropagation());
    boxEl.addEventListener('touchstart', (ev) => ev.stopPropagation());

    function updateFontSize(newSize) {
      currentFontSize = Math.max(14, Math.min(180, Math.round(newSize)));
      if (activeTextBox) activeTextBox.fontSize = currentFontSize;
      const vSize = Math.max(10, Math.round(currentFontSize * scaleX));
      textarea.style.fontSize = `${vSize}px`;
      textarea.style.lineHeight = `${Math.round(vSize * 1.25)}px`;

      textarea.style.width = 'auto';
      textarea.style.height = 'auto';
      const w = Math.max(60, textarea.scrollWidth + 14);
      const h = Math.max(30, textarea.scrollHeight + 14);
      boxEl.style.width = `${w}px`;
      boxEl.style.height = `${h}px`;
    }

    textarea.addEventListener('input', () => {
      textarea.style.width = 'auto';
      textarea.style.height = 'auto';
      const w = Math.max(60, textarea.scrollWidth + 14);
      const h = Math.max(30, textarea.scrollHeight + 14);
      boxEl.style.width = `${w}px`;
      boxEl.style.height = `${h}px`;
    });

    textarea.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        commitActiveTextBox();
      }
    });

    // 1. Gesture Pinch In / Out pada Layar HP / Tablet (Dua Jari untuk Mengatur Ukuran Huruf)
    let pinchStartDist = 0;
    let pinchStartFontSize = currentFontSize;

    boxEl.addEventListener('touchstart', (ev) => {
      if (ev.touches.length === 2) {
        ev.preventDefault();
        ev.stopPropagation();
        const t1 = ev.touches[0];
        const t2 = ev.touches[1];
        pinchStartDist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
        pinchStartFontSize = currentFontSize;
      }
    }, { passive: false });

    boxEl.addEventListener('touchmove', (ev) => {
      if (ev.touches.length === 2 && pinchStartDist > 0) {
        ev.preventDefault();
        ev.stopPropagation();
        const t1 = ev.touches[0];
        const t2 = ev.touches[1];
        const curDist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
        const factor = curDist / pinchStartDist;
        updateFontSize(pinchStartFontSize * factor);
      }
    }, { passive: false });

    const endTouchPinch = (ev) => {
      if (ev.touches.length < 2) {
        pinchStartDist = 0;
      }
    };
    boxEl.addEventListener('touchend', endTouchPinch);
    boxEl.addEventListener('touchcancel', endTouchPinch);

    // 2. Mouse Wheel untuk Zoom Font di Desktop/Laptop
    boxEl.addEventListener('wheel', (ev) => {
      if (ev.ctrlKey || ev.altKey || Math.abs(ev.deltaY) > 0) {
        ev.preventDefault();
        ev.stopPropagation();
        const delta = Math.sign(ev.deltaY) * -3;
        updateFontSize(currentFontSize + delta);
      }
    }, { passive: false });

    hvsSheet.appendChild(boxEl);

    activeTextBox = {
      element: boxEl,
      mode: 'free',
      startCanvasX: initialCanvasX,
      startCanvasY: initialCanvasY,
      fontSize: currentFontSize,
      color: state.currentColor
    };

    setTimeout(() => {
      textarea.focus();
    }, 40);
  }

  // Router spawnTextBox: memilih Mode Petak atau Mode Bebas
  function spawnTextBox(e) {
    const coords = getCanvasCoords(e);
    if (state.textMode === 'free') {
      spawnFreeTextBox(coords.x, coords.y);
    } else {
      spawnGridCaretAt(coords.x, coords.y);
    }
  }

  // ==========================================================================
  // Shape Recognition & Digit Auto-Correction Engine
  // ==========================================================================
  function dist(p1, p2) {
    return Math.hypot(p1.x - p2.x, p1.y - p2.y);
  }

  function pathLength(pts) {
    let len = 0;
    for (let i = 1; i < pts.length; i++) len += dist(pts[i - 1], pts[i]);
    return len;
  }

  function resample(pts, n) {
    const totalLen = pathLength(pts);
    if (totalLen <= 0) return pts;
    const I = totalLen / (n - 1);
    let D = 0;
    const newPts = [{ x: pts[0].x, y: pts[0].y }];
    const copy = pts.map(p => ({ x: p.x, y: p.y }));

    for (let i = 1; i < copy.length; i++) {
      const d = dist(copy[i - 1], copy[i]);
      if (D + d >= I) {
        const qx = copy[i - 1].x + ((I - D) / d) * (copy[i].x - copy[i - 1].x);
        const qy = copy[i - 1].y + ((I - D) / d) * (copy[i].y - copy[i - 1].y);
        const q = { x: qx, y: qy };
        newPts.push(q);
        copy.splice(i, 0, q);
        D = 0;
      } else {
        D += d;
      }
    }
    while (newPts.length < n) newPts.push(copy[copy.length - 1]);
    return newPts.slice(0, n);
  }

  function getBoundingBox(pts) {
    let minX = pts[0].x, maxX = pts[0].x, minY = pts[0].y, maxY = pts[0].y;
    for (const p of pts) {
      minX = Math.min(minX, p.x);
      maxX = Math.max(maxX, p.x);
      minY = Math.min(minY, p.y);
      maxY = Math.max(maxY, p.y);
    }
    return { minX, maxX, minY, maxY, w: maxX - minX, h: maxY - minY };
  }

  function scaleToSquare(pts, size = 100) {
    const bb = getBoundingBox(pts);
    const w = Math.max(1, bb.w);
    const h = Math.max(1, bb.h);
    return pts.map(p => ({
      x: ((p.x - bb.minX) / w) * size,
      y: ((p.y - bb.minY) / h) * size
    }));
  }

  // --- Neural Network MNIST Digit Classifier (Option A) ---
  function rasterizeStrokeTo784(pts, box) {
    const w = box.w || 1;
    const h = box.h || 1;
    const maxDim = Math.max(w, h);
    // Masukkan ke bounding box ideal MNIST (~18x18 dalam grid 28x28)
    const s = 18 / maxDim;
    const cx = (box.minX + box.maxX) / 2;
    const cy = (box.minY + box.maxY) / 2;

    const pixels = new Float32Array(784);
    const brushSize = 1.8;

    function paint(px, py) {
      const r = brushSize;
      const x0 = Math.floor(px - r), x1 = Math.ceil(px + r);
      const y0 = Math.floor(py - r), y1 = Math.ceil(py + r);
      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          if (x < 0 || x >= 28 || y < 0 || y >= 28) continue;
          const d = Math.hypot(x + 0.5 - px, y + 0.5 - py);
          if (d < r) {
            const intensity = Math.max(0, 1 - d / r);
            const idx = y * 28 + x;
            pixels[idx] = Math.min(1, pixels[idx] + intensity * 0.85);
          }
        }
      }
    }

    // Interpolasi goresan kurva ke grid 28x28
    for (let i = 0; i < pts.length - 1; i++) {
      const pA = { x: 14 + (pts[i].x - cx) * s, y: 14 + (pts[i].y - cy) * s };
      const pB = { x: 14 + (pts[i + 1].x - cx) * s, y: 14 + (pts[i + 1].y - cy) * s };
      const distVal = Math.hypot(pB.x - pA.x, pB.y - pA.y);
      const steps = Math.max(1, Math.ceil(distVal * 2.5));
      for (let t = 0; t <= steps; t++) {
        const u = t / steps;
        paint(pA.x + (pB.x - pA.x) * u, pA.y + (pB.y - pA.y) * u);
      }
    }

    // Center of Mass (Pusat Massa) alignment persis dataset MNIST (13.5, 13.5)
    let totalMass = 0, comX = 0, comY = 0;
    for (let y = 0; y < 28; y++) {
      for (let x = 0; x < 28; x++) {
        const v = pixels[y * 28 + x];
        totalMass += v;
        comX += x * v;
        comY += y * v;
      }
    }

    const centered = new Float32Array(784);
    if (totalMass > 0) {
      const shiftX = Math.round(13.5 - comX / totalMass);
      const shiftY = Math.round(13.5 - comY / totalMass);
      for (let y = 0; y < 28; y++) {
        for (let x = 0; x < 28; x++) {
          const sx = x - shiftX, sy = y - shiftY;
          if (sx >= 0 && sx < 28 && sy >= 0 && sy < 28) {
            centered[y * 28 + x] = pixels[sy * 28 + sx];
          }
        }
      }
    }

    // Gaussian Blur 3x3 filter untuk anti-aliasing feedforward
    const blurred = new Float32Array(784);
    const kernel = [
      [1, 2, 1],
      [2, 4, 2],
      [1, 2, 1]
    ];
    for (let y = 0; y < 28; y++) {
      for (let x = 0; x < 28; x++) {
        let sum = 0;
        for (let ky = -1; ky <= 1; ky++) {
          for (let kx = -1; kx <= 1; kx++) {
            const py = Math.min(27, Math.max(0, y + ky));
            const px = Math.min(27, Math.max(0, x + kx));
            sum += centered[py * 28 + px] * kernel[ky + 1][kx + 1];
          }
        }
        blurred[y * 28 + x] = sum / 16;
      }
    }

    return blurred;
  }

  function predictDigit(input784) {
    const weights = (typeof window !== 'undefined' && window.PRETRAINED_WEIGHTS) || (typeof PRETRAINED_WEIGHTS !== 'undefined' ? PRETRAINED_WEIGHTS : null);
    if (!weights) return null;
    const { W1, b1, W2, b2 } = weights;
    if (!W1 || !b1 || !W2 || !b2) return null;

    // Layer 1: Dense 784 -> 64 with ReLU
    const h = new Float32Array(64);
    for (let j = 0; j < 64; j++) {
      let sum = b1[j];
      for (let i = 0; i < 784; i++) {
        if (input784[i] > 0) sum += input784[i] * W1[i][j];
      }
      h[j] = sum > 0 ? sum : 0;
    }

    // Layer 2: Dense 64 -> 10 with Softmax
    const out = new Float32Array(10);
    let maxLogit = -Infinity;
    for (let k = 0; k < 10; k++) {
      let sum = b2[k];
      for (let j = 0; j < 64; j++) {
        sum += h[j] * W2[j][k];
      }
      out[k] = sum;
      if (sum > maxLogit) maxLogit = sum;
    }

    let expSum = 0;
    const probs = new Float32Array(10);
    for (let k = 0; k < 10; k++) {
      probs[k] = Math.exp(out[k] - maxLogit);
      expSum += probs[k];
    }

    const sorted = [];
    for (let k = 0; k < 10; k++) {
      probs[k] /= expSum;
      sorted.push({ digit: k, prob: probs[k] });
    }
    sorted.sort((a, b) => b.prob - a.prob);

    return {
      digit: sorted[0].digit,
      confidence: sorted[0].prob,
      top1: sorted[0],
      top2: sorted[1],
      probs: probs
    };
  }

  // --- Filter Khusus Pemisah Ambiguitas Angka 4 dan 9 ---
  function disambiguate4and9(pts, box, prediction) {
    const w = box.w || 1;
    const h = box.h || 1;

    // 1. Cek Apakah Cabang Atas Terbuka (Open-top 4)
    // Pada angka 4 terbuka, ada 2 puncak terpisah dengan lembah di tengah atas
    const topCutoff = box.minY + h * 0.28;
    const topPts = pts.filter(p => p.y <= topCutoff);
    let isOpenTop4 = false;
    if (topPts.length >= 2) {
      let minTopX = Math.min(...topPts.map(p => p.x));
      let maxTopX = Math.max(...topPts.map(p => p.x));
      const midTopX = box.minX + w * 0.5;
      const hasPointsInTopCenter = topPts.some(p => Math.abs(p.x - midTopX) < w * 0.14 && p.y < box.minY + h * 0.14);
      const topSpread = (maxTopX - minTopX) / w;
      if (topSpread > 0.30 && !hasPointsInTopCenter) {
        isOpenTop4 = true;
      }
    }

    // 2. Cek Palang Horizontal di Tengah (Horizontal Crossbar khas Angka 4)
    let minMidX = Infinity, maxMidX = -Infinity;
    for (const p of pts) {
      const ny = (p.y - box.minY) / h;
      if (ny >= 0.38 && ny <= 0.74) {
        if (p.x < minMidX) minMidX = p.x;
        if (p.x > maxMidX) maxMidX = p.x;
      }
    }
    const midSpan = (maxMidX - minMidX) / w;

    let maxHorizDx = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const ny = (pts[i].y - box.minY) / h;
      if (ny >= 0.36 && ny <= 0.76) {
        const dx = Math.abs(pts[i+1].x - pts[i].x) / w;
        const dy = Math.abs(pts[i+1].y - pts[i].y) / h;
        if (dx > maxHorizDx && dx > dy * 1.15) {
          maxHorizDx = dx;
        }
      }
    }

    // Batang vertikal angka 4 menembus ke bawah (y > 0.80)
    const hasStemBelow = pts.some(p => (p.y - box.minY) / h > 0.80);
    const hasCrossbar = (midSpan > 0.50 || maxHorizDx > 0.26) && hasStemBelow;

    // 3. Cek Lingkaran Kepala di Atas vs Kaki di Bawah (Khas Angka 9)
    const pN = pts[pts.length - 1];
    const endsAtBottom = pN.y > box.maxY - h * 0.25;
    const hasLowerLeftStroke = pts.some(p => ((p.x - box.minX) / w < 0.38) && ((p.y - box.minY) / h > 0.55));

    if (isOpenTop4 || hasCrossbar) {
      return 4;
    }
    if (endsAtBottom && !hasLowerLeftStroke && !isOpenTop4) {
      return 9;
    }

    return prediction.digit;
  }

  // --- Detektor Akurat Angka 6 Tulisan Tangan ---
  function isDigit6(pts, box) {
    const w = box.w || 1;
    const h = box.h || 1;
    if (h < 22 || w < 14) return false;
    const aspect = h / w;
    if (aspect < 0.80 || aspect > 3.0) return false;

    const p0 = pts[0];
    const pN = pts[pts.length - 1];

    // Coretan 6 dimulai dari bagian atas (y < 45% tinggi)
    if (p0.y > box.minY + h * 0.45) return false;

    // Menjangkau dasar (y > 75% tinggi)
    let reachedBottom = false;
    let reachedLeft = false;
    for (let i = 0; i < pts.length; i++) {
      if (pts[i].y > box.maxY - h * 0.25) reachedBottom = true;
      if (pts[i].x < box.minX + w * 0.30) reachedLeft = true;
    }
    if (!reachedBottom || !reachedLeft) return false;

    // Titik akhir pN harus berada di area tengah atau bawah (lingkaran bawah perut angka 6)
    if (pN.y < box.minY + h * 0.30) return false;

    // Ujung atas (p0) dan ujung akhir (pN) terpisah secara vertikal (tidak menutup di atas)
    if (Math.abs(p0.y - pN.y) < h * 0.20 && Math.abs(p0.x - pN.x) < w * 0.25) {
      return false; // Ini lingkaran penuh / 0
    }

    // Ada loop tertutup di bagian perut bawah: jarak pN ke bagian batang tengah kurva < 45% lebar
    let minLoopDist = Infinity;
    const searchEnd = Math.floor(pts.length * 0.70);
    for (let i = Math.floor(pts.length * 0.15); i < searchEnd; i++) {
      const d = Math.hypot(pts[i].x - pN.x, pts[i].y - pN.y);
      if (d < minLoopDist) minLoopDist = d;
    }

    return minLoopDist < Math.max(32, w * 0.45);
  }

  function recognizeShape(pts) {
    if (!pts || pts.length < 4) return null;

    const p0 = pts[0];
    const pN = pts[pts.length - 1];
    const totalLen = pathLength(pts);
    if (totalLen < 16) return null;

    const box = getBoundingBox(pts);
    const endToEndDist = dist(p0, pN);
    const straightness = endToEndDist / totalLen;

    // 1. Cek Pola Porogapit Khusus (Kurung Pembagian Bersusun)
    // Ciri: w >= 35, h >= 35, sudut siku di kiri-atas (minX, minY)
    if (box.w >= 35 && box.h >= 35) {
      let minCornerDist = Infinity;
      let cornerIdx = -1;
      for (let i = 0; i < pts.length; i++) {
        const d = Math.hypot(pts[i].x - box.minX, pts[i].y - box.minY);
        if (d < minCornerDist) {
          minCornerDist = d;
          cornerIdx = i;
        }
      }
      const cornerTolerance = Math.max(32, Math.min(box.w, box.h) * 0.42);
      if (minCornerDist <= cornerTolerance && cornerIdx > pts.length * 0.08 && cornerIdx < pts.length * 0.92) {
        const d0_bottom = Math.hypot(p0.x - box.minX, p0.y - box.maxY);
        const dN_right = Math.hypot(pN.x - box.maxX, pN.y - box.minY);
        const d0_right = Math.hypot(p0.x - box.maxX, p0.y - box.minY);
        const dN_bottom = Math.hypot(pN.x - box.minX, pN.y - box.maxY);

        const isPorogapitCase = 
          (d0_bottom < Math.max(38, box.h * 0.44) && dN_right < Math.max(38, box.w * 0.44)) ||
          (d0_right < Math.max(38, box.w * 0.44) && dN_bottom < Math.max(38, box.h * 0.44));

        if (isPorogapitCase) {
          return {
            type: 'porogapit',
            xCorner: box.minX,
            yCorner: box.minY,
            yBottom: box.maxY,
            xRight: box.maxX
          };
        }
      }
    }

    // 2. Garis Tunggal Lurus: Garis Pecahan (Per), Tanda Minus (-), Angka 1, atau Slash (/)
    if (straightness >= 0.76 && totalLen >= 18) {
      const angleRad = Math.atan2(Math.abs(pN.y - p0.y), Math.abs(pN.x - p0.x));
      const angleDeg = angleRad * (180 / Math.PI);

      // --- Garis Horizontal (Pecahan / Per vs Tanda Minus) ---
      if (angleDeg < 25) {
        const avgY = (p0.y + pN.y) / 2;
        const nearestGridY = Math.round((avgY - GRID_ORIGIN_Y) / GRID_SIZE) * GRID_SIZE + GRID_ORIGIN_Y;
        const distToGridLine = Math.abs(avgY - nearestGridY);
        const cellCenterY = (Math.floor((avgY - GRID_ORIGIN_Y) / GRID_SIZE) + 0.5) * GRID_SIZE + GRID_ORIGIN_Y;
        const distToCenterY = Math.abs(avgY - cellCenterY);

        // Tanda Minus '-' HANYA jika berupa coretan pendek (lebar < 40px) tepat di tengah kotak petak
        const isTrueMinusSign = (box.w >= 14 && box.w < 40 && distToCenterY <= 16 && distToGridLine > 22);

        if (isTrueMinusSign) {
          return { type: 'digit', digit: '-', box: box, confidence: 0.95 };
        } else {
          // Garis Pecahan (Per): Digambar di garis petak, atau membentang selebar petak
          return { type: 'line', isFraction: true, x1: p0.x, y1: p0.y, x2: pN.x, y2: pN.y };
        }
      }

      // Angka '1' (garis vertikal tegak dalam petak)
      if (angleDeg > 70 && box.h >= 28 && (box.h / Math.max(1, box.w)) >= 2.0 && box.h <= 130) {
        return { type: 'digit', digit: '1', box: box, confidence: 0.95 };
      }

      // Tanda Garis Miring '/' (pembagian / slash)
      if (angleDeg >= 32 && angleDeg <= 68 && box.w >= 20 && box.h >= 24 && box.w <= 130 && box.h <= 130) {
        return { type: 'digit', digit: '/', box: box, confidence: 0.92 };
      }

      // Garis lurus umum vertikal/panjang
      if (totalLen >= 40) {
        let x1 = p0.x, y1 = p0.y, x2 = pN.x, y2 = pN.y;
        if (angleDeg > 68) {
          const avgX = (x1 + x2) / 2;
          x1 = avgX; x2 = avgX;
        }
        return { type: 'line', x1, y1, x2, y2 };
      }
    }

    // 3. Detektor Akurat Angka 6 Tulisan Tangan
    if (isDigit6(pts, box)) {
      return {
        type: 'digit',
        digit: '6',
        box: box,
        confidence: 0.97
      };
    }

    // 4. Pengenalan Angka Tulisan Tangan Menggunakan AI Neural Network (MNIST)
    if (box.w >= 12 && box.h >= 14 && box.w <= 300 && box.h <= 350) {
      const input784 = rasterizeStrokeTo784(pts, box);
      const prediction = predictDigit(input784);
      if (prediction) {
        let finalDigit = prediction.digit;
        let finalConfidence = prediction.confidence;

        // Cek jika ada ambiguitas antara 4 dan 9
        const is4or9 = (prediction.digit === 4 || prediction.digit === 9) ||
          (prediction.top1 && (prediction.top1.digit === 4 || prediction.top1.digit === 9) &&
           prediction.top2 && (prediction.top2.digit === 4 || prediction.top2.digit === 9));

        if (is4or9) {
          finalDigit = disambiguate4and9(pts, box, prediction);
          finalConfidence = Math.max(0.85, (prediction.probs[4] + prediction.probs[9]));
        }

        if (finalConfidence >= 0.65) {
          return {
            type: 'digit',
            digit: String(finalDigit),
            box: box,
            confidence: finalConfidence
          };
        }
      }
    }

    // 5. Bentuk Geometris Tertutup Besar (Lingkaran / Persegi / Venn)
    const isClosed = (endToEndDist / totalLen) < 0.28;
    if (isClosed && box.w >= 170 && box.h >= 170) {
      const cx = box.minX + box.w / 2;
      const cy = box.minY + box.h / 2;
      const aspect = box.w / box.h;

      let avgDist = 0;
      for (let i = 0; i < pts.length; i++) avgDist += Math.hypot(pts[i].x - cx, pts[i].y - cy);
      avgDist /= pts.length;

      let variance = 0;
      for (let i = 0; i < pts.length; i++) {
        variance += Math.pow(Math.hypot(pts[i].x - cx, pts[i].y - cy) - avgDist, 2);
      }
      const roundness = Math.sqrt(variance / pts.length) / avgDist;

      if (aspect >= 0.70 && aspect <= 1.42 && roundness < 0.28) {
        return { type: 'circle', cx, cy, r: (box.w + box.h) / 4 };
      } else if (roundness < 0.35) {
        return { type: 'ellipse', cx, cy, rx: box.w / 2, ry: box.h / 2 };
      } else {
        return { type: 'rect', x: box.minX, y: box.minY, w: box.w, h: box.h };
      }
    }

    return null;
  }

  function renderSnappedShape(shape) {
    if (!shape || !strokeBaseSnapshot) return;

    ctx.putImageData(strokeBaseSnapshot, 0, 0);
    setupContextStyle();

    if (shape.type === 'porogapit') {
      let xCorner = shape.xCorner;
      let yCorner = shape.yCorner;
      let yBottom = shape.yBottom;
      let xRight = shape.xRight;

      if (state.paperStyle === 'grid') {
        xCorner = Math.round((xCorner - GRID_ORIGIN_X) / GRID_SIZE) * GRID_SIZE + GRID_ORIGIN_X;
        yCorner = Math.round((yCorner - GRID_ORIGIN_Y) / GRID_SIZE) * GRID_SIZE + GRID_ORIGIN_Y;
        yBottom = Math.round((yBottom - GRID_ORIGIN_Y) / GRID_SIZE) * GRID_SIZE + GRID_ORIGIN_Y;
        xRight = Math.round((xRight - GRID_ORIGIN_X) / GRID_SIZE) * GRID_SIZE + GRID_ORIGIN_X;
      }

      ctx.beginPath();
      // Garis vertikal kurung pembagi
      ctx.moveTo(xCorner, yBottom);
      ctx.lineTo(xCorner, yCorner);
      // Garis horizontal atap porogapit
      ctx.lineTo(xRight, yCorner);
      ctx.stroke();
    } else if (shape.type === 'line') {
      let x1 = shape.x1, y1 = shape.y1, x2 = shape.x2, y2 = shape.y2;
      if (state.paperStyle === 'grid') {
        const angleRad = Math.atan2(Math.abs(y2 - y1), Math.abs(x2 - x1));
        const angleDeg = angleRad * (180 / Math.PI);
        if (angleDeg < 28) {
          // Garis horizontal pecahan (per): Snap presisi membentang sepanjang batas petak
          const avgY = (y1 + y2) / 2;
          const ySnap = Math.round((avgY - GRID_ORIGIN_Y) / GRID_SIZE) * GRID_SIZE + GRID_ORIGIN_Y;
          const minX = Math.min(x1, x2);
          const maxX = Math.max(x1, x2);
          const colStart = Math.max(0, Math.floor((minX - GRID_ORIGIN_X + 16) / GRID_SIZE));
          const colEnd = Math.min(NUM_COLS, Math.ceil((maxX - GRID_ORIGIN_X - 16) / GRID_SIZE));
          const numColsSpanned = Math.max(1, colEnd - colStart);

          x1 = GRID_ORIGIN_X + colStart * GRID_SIZE;
          x2 = GRID_ORIGIN_X + (colStart + numColsSpanned) * GRID_SIZE;
          y1 = ySnap;
          y2 = ySnap;
        } else if (angleDeg > 65) {
          // Snap vertikal ke garis petak terdekat
          const avgX = (x1 + x2) / 2;
          const xSnap = Math.round((avgX - GRID_ORIGIN_X) / GRID_SIZE) * GRID_SIZE + GRID_ORIGIN_X;
          const minY = Math.min(y1, y2);
          const maxY = Math.max(y1, y2);
          const rowStart = Math.max(0, Math.floor((minY - GRID_ORIGIN_Y + 16) / GRID_SIZE));
          const rowEnd = Math.min(NUM_ROWS, Math.ceil((maxY - GRID_ORIGIN_Y - 16) / GRID_SIZE));
          const numRowsSpanned = Math.max(1, rowEnd - rowStart);

          x1 = xSnap;
          x2 = xSnap;
          y1 = GRID_ORIGIN_Y + rowStart * GRID_SIZE;
          y2 = GRID_ORIGIN_Y + (rowStart + numRowsSpanned) * GRID_SIZE;
        }
      } else if (state.paperStyle === 'ruled') {
        const LINE_ORIGIN_Y = 117;
        const LINE_HEIGHT = 76;
        const angleRad = Math.atan2(Math.abs(y2 - y1), Math.abs(x2 - x1));
        const angleDeg = angleRad * (180 / Math.PI);
        if (angleDeg < 28) {
          const avgY = (y1 + y2) / 2;
          const ySnap = Math.round((avgY - LINE_ORIGIN_Y) / LINE_HEIGHT) * LINE_HEIGHT + LINE_ORIGIN_Y;
          y1 = ySnap;
          y2 = ySnap;
        }
      }
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    } else if (shape.type === 'circle') {
      let cx = shape.cx, cy = shape.cy, r = shape.r;
      if (state.paperStyle === 'grid') {
        const col = Math.round((cx - (GRID_ORIGIN_X + GRID_SIZE * 0.5)) / GRID_SIZE);
        const row = Math.round((cy - (GRID_ORIGIN_Y + GRID_SIZE * 0.5)) / GRID_SIZE);
        cx = GRID_ORIGIN_X + (col + 0.5) * GRID_SIZE;
        cy = GRID_ORIGIN_Y + (row + 0.5) * GRID_SIZE;
        r = Math.max(GRID_SIZE / 2, Math.round(r / (GRID_SIZE / 2)) * (GRID_SIZE / 2));
      }
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    } else if (shape.type === 'ellipse') {
      let cx = shape.cx, cy = shape.cy, rx = shape.rx, ry = shape.ry;
      if (state.paperStyle === 'grid') {
        const col = Math.round((cx - (GRID_ORIGIN_X + GRID_SIZE * 0.5)) / GRID_SIZE);
        const row = Math.round((cy - (GRID_ORIGIN_Y + GRID_SIZE * 0.5)) / GRID_SIZE);
        cx = GRID_ORIGIN_X + (col + 0.5) * GRID_SIZE;
        cy = GRID_ORIGIN_Y + (row + 0.5) * GRID_SIZE;
      }
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (shape.type === 'rect') {
      let rx = shape.x, ry = shape.y, rw = shape.w, rh = shape.h;
      if (state.paperStyle === 'grid') {
        const col1 = Math.round((rx - GRID_ORIGIN_X) / GRID_SIZE);
        const row1 = Math.round((ry - GRID_ORIGIN_Y) / GRID_SIZE);
        const col2 = Math.round((rx + rw - GRID_ORIGIN_X) / GRID_SIZE);
        const row2 = Math.round((ry + rh - GRID_ORIGIN_Y) / GRID_SIZE);
        rx = GRID_ORIGIN_X + col1 * GRID_SIZE;
        ry = GRID_ORIGIN_Y + row1 * GRID_SIZE;
        rw = Math.max(GRID_SIZE, (col2 - col1) * GRID_SIZE);
        rh = Math.max(GRID_SIZE, (row2 - row1) * GRID_SIZE);
      }
      ctx.beginPath();
      ctx.strokeRect(rx, ry, rw, rh);
    } else if (shape.type === 'digit') {
      // Cetak angka rapi tepat di posisi tengah petak kotak matematika (Buku Berpetak)
      ctx.save();
      const UNIFORM_DIGIT_SIZE = 52; // Ukuran seragam proporsional di dalam petak 76px
      let targetX = shape.box.minX + shape.box.w / 2;
      let targetY = shape.box.minY + shape.box.h / 2;

      // Snap ke tengah petak kotak matematika
      if (state.paperStyle === 'grid') {
        const col = Math.floor((targetX - GRID_ORIGIN_X) / GRID_SIZE);
        const row = Math.floor((targetY - GRID_ORIGIN_Y) / GRID_SIZE);
        const clampedCol = Math.max(0, Math.min(NUM_COLS - 1, col));
        const clampedRow = Math.max(0, Math.min(NUM_ROWS - 1, row));
        targetX = GRID_ORIGIN_X + (clampedCol + 0.5) * GRID_SIZE;
        targetY = GRID_ORIGIN_Y + (clampedRow + 0.5) * GRID_SIZE;
      }

      ctx.font = `700 ${UNIFORM_DIGIT_SIZE}px 'Plus Jakarta Sans', -apple-system, sans-serif`;
      ctx.fillStyle = state.currentColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(shape.digit, targetX, targetY);
      ctx.restore();
    }

    hvsSheet.classList.add('snap-active');
    setTimeout(() => hvsSheet.classList.remove('snap-active'), 250);
    if (navigator.vibrate) {
      try { navigator.vibrate(25); } catch (err) {}
    }

    state.isSnapped = true;
  }

  function checkAndTriggerSnap() {
    if (!state.isDrawing || state.isSnapped || !state.autoShapeEnabled) return;
    if (state.currentTool !== 'pen' && state.currentTool !== 'highlighter') return;

    const shape = recognizeShape(state.points);
    if (shape) {
      renderSnappedShape(shape);
    }
  }

  // --- Smoothing & Beautification untuk Tulisan Tangan ---
  function beautifyStroke(pts) {
    if (!pts || pts.length < 3 || !strokeBaseSnapshot) return;
    if (state.currentTool !== 'pen' && state.currentTool !== 'highlighter') return;

    ctx.putImageData(strokeBaseSnapshot, 0, 0);
    setupContextStyle();

    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);

    for (let i = 1; i < pts.length - 1; i++) {
      const xc = (pts[i].x + pts[i + 1].x) / 2;
      const yc = (pts[i].y + pts[i + 1].y) / 2;
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, xc, yc);
    }
    ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
    ctx.stroke();
  }

  function getBaseLineWidth() {
    if (state.currentTool === 'highlighter') {
      return state.currentSize * 16;
    }
    if (state.currentTool === 'eraser') {
      return state.currentSize * 20;
    }
    // Ketebalan pena disesuaikan agar mantap di layar HP (tidak kurus bergerigi)
    if (state.currentSize <= 2) return 6.5;
    if (state.currentSize <= 4) return 11;
    return 18;
  }

  let strokeVelocity = 0;
  let lastTimestamp = 0;

  // --- Penghapus Mode Petak: Hapus 1 Kotak Grid Bersih Seketika ---
  function clearGridCellAt(canvasX, canvasY) {
    const curPage = (state.pages && state.pages[state.activePageIndex]) ? state.pages[state.activePageIndex] : null;
    const curStyle = (curPage && curPage.paperStyle) ? curPage.paperStyle : (state.paperStyle || 'grid');

    if (curStyle === 'grid') {
      const col = Math.floor((canvasX - GRID_ORIGIN_X) / GRID_SIZE);
      const row = Math.floor((canvasY - GRID_ORIGIN_Y) / GRID_SIZE);
      if (col < 0 || col >= NUM_COLS || row < 0 || row >= NUM_ROWS) return;

      const cellKey = `${col}_${row}`;
      if (clearedGridCells.has(cellKey)) return;
      clearedGridCells.add(cellKey);

      const cellX = GRID_ORIGIN_X + col * GRID_SIZE;
      const cellY = GRID_ORIGIN_Y + row * GRID_SIZE;

      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.clearRect(cellX, cellY, GRID_SIZE, GRID_SIZE);
      ctx.fillRect(cellX - 1, cellY - 1, GRID_SIZE + 2, GRID_SIZE + 2);
      ctx.restore();
    } else if (curStyle === 'ruled') {
      const LINE_ORIGIN_Y = 117;
      const LINE_HEIGHT = 76;
      const row = Math.round((canvasY - LINE_ORIGIN_Y) / LINE_HEIGHT);
      const cellKey = `ruled_${row}_${Math.floor(canvasX / 80)}`;
      if (clearedGridCells.has(cellKey)) return;
      clearedGridCells.add(cellKey);

      const cellY = LINE_ORIGIN_Y + (row - 1) * LINE_HEIGHT;
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.clearRect(Math.max(0, canvasX - 45), cellY, 90, LINE_HEIGHT);
      ctx.fillRect(Math.max(0, canvasX - 45), cellY, 90, LINE_HEIGHT);
      ctx.restore();
    } else {
      const clearSize = state.currentSize * 40;
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.clearRect(canvasX - clearSize / 2, canvasY - clearSize / 2, clearSize, clearSize);
      ctx.fillRect(canvasX - clearSize / 2, canvasY - clearSize / 2, clearSize, clearSize);
      ctx.restore();
    }
  }

  function startDrawing(e) {
    // Mode Penonton: Hanya melihat penjelasan host, tidak dapat mencoret
    if (typeof liveManager !== 'undefined' && liveManager.role === 'spectator') return;
    if (state.currentTool === 'grab') return;
    if (zoomState.isPinching || (e.touches && e.touches.length > 1)) return;

    if (state.currentTool === 'text') {
      e.preventDefault();
      spawnTextBox(e);
      return;
    }

    if (activeTextBox) commitActiveTextBox();

    // Mode Penghapus Petak: langsung bersihkan kotak begitu disentuh
    if (state.currentTool === 'eraser' && state.eraserMode === 'grid') {
      e.preventDefault();
      state.isDrawing = true;
      clearedGridCells.clear();
      const { x, y } = getCanvasCoords(e);
      clearGridCellAt(x, y);
      return;
    }

    if (snapTimer) clearTimeout(snapTimer);
    state.isSnapped = false;
    strokeBaseSnapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);

    e.preventDefault();
    state.isDrawing = true;
    const { x, y } = getCanvasCoords(e);

    state.lastX = x;
    state.lastY = y;
    state.points = [{ x, y }];
    lastTimestamp = performance.now();
    strokeVelocity = 0;

    setupContextStyle();

    // Gambar titik awal bulat sempurna
    const baseW = getBaseLineWidth();
    ctx.beginPath();
    ctx.arc(x, y, baseW / 2, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawMove(e) {
    if (!state.isDrawing) return;
    e.preventDefault();

    // Mode Penghapus Petak: hapus setiap sel yang dilewati kursor/jari
    if (state.currentTool === 'eraser' && state.eraserMode === 'grid') {
      const { x, y } = getCanvasCoords(e);
      clearGridCellAt(x, y);
      return;
    }

    const raw = getCanvasCoords(e);
    const lastP = state.points[state.points.length - 1];
    const distFromLast = Math.hypot(raw.x - lastP.x, raw.y - lastP.y);

    // Filter jitter sensor touchscreen: abaikan getaran mikro < 2.5px
    if (distFromLast < 2.5) return;

    const now = performance.now();
    const dt = Math.max(1, now - lastTimestamp);
    lastTimestamp = now;

    // Hitung kecepatan goresan
    const currentSpeed = distFromLast / dt;
    strokeVelocity = strokeVelocity * 0.6 + currentSpeed * 0.4;

    // Filter moving average agar kurva angka (3, 7, dll.) halus tidak bergetar
    const smoothX = lastP.x + (raw.x - lastP.x) * 0.6;
    const smoothY = lastP.y + (raw.y - lastP.y) * 0.6;
    const currentPoint = { x: smoothX, y: smoothY };
    state.points.push(currentPoint);

    // Hold-to-Snap: tahan sejenak untuk meluruskan bangun / garis
    if (state.autoShapeEnabled && !state.isSnapped && (state.currentTool === 'pen' || state.currentTool === 'highlighter')) {
      if (snapTimer) clearTimeout(snapTimer);
      snapTimer = setTimeout(() => {
        checkAndTriggerSnap();
      }, 340);
    }

    if (state.points.length < 3) {
      ctx.beginPath();
      ctx.moveTo(lastP.x, lastP.y);
      ctx.lineTo(currentPoint.x, currentPoint.y);
      ctx.stroke();
      return;
    }

    const p1 = state.points[state.points.length - 2];
    const p2 = state.points[state.points.length - 3];

    const mid1X = (p2.x + p1.x) / 2;
    const mid1Y = (p2.y + p1.y) / 2;
    const mid2X = (p1.x + currentPoint.x) / 2;
    const mid2Y = (p1.y + currentPoint.y) / 2;

    // Dynamic width saat menulis angka
    if (state.currentTool === 'pen') {
      const baseW = getBaseLineWidth();
      ctx.lineWidth = baseW * Math.max(0.82, Math.min(1.18, 1.1 - strokeVelocity * 0.06));
    }

    ctx.beginPath();
    ctx.moveTo(mid1X, mid1Y);
    ctx.quadraticCurveTo(p1.x, p1.y, mid2X, mid2Y);
    ctx.stroke();
  }

  let lastRecentStroke = null;

  function stopDrawing(e) {
    if (!state.isDrawing) return;

    // Selesaikan Penghapus Petak
    if (state.currentTool === 'eraser' && state.eraserMode === 'grid') {
      state.isDrawing = false;
      if (clearedGridCells.size > 0) {
        pushUndoState();
        saveCurrentPageData();
      }
      clearedGridCells.clear();
      return;
    }

    state.isDrawing = false;
    if (snapTimer) clearTimeout(snapTimer);

    if (state.autoShapeEnabled && !state.isSnapped && (state.currentTool === 'pen' || state.currentTool === 'highlighter')) {
      const now = Date.now();
      const currentBox = getBoundingBox(state.points);

      // Cek apakah ini goresan kedua untuk angka / simbol multi-stroke (misal '=', '+', angka 4, 7 dua coretan)
      let multiStrokeHandled = false;
      if (lastRecentStroke && (now - lastRecentStroke.time < 800)) {
        const prevBox = lastRecentStroke.box;
        const isOverlapping = (
          currentBox.minX - 35 <= prevBox.maxX &&
          currentBox.maxX + 35 >= prevBox.minX &&
          currentBox.minY - 35 <= prevBox.maxY &&
          currentBox.maxY + 35 >= prevBox.minY
        );

        if (isOverlapping) {
          const prevStraight = lastRecentStroke.pts.length >= 2 && (dist(lastRecentStroke.pts[0], lastRecentStroke.pts[lastRecentStroke.pts.length - 1]) / pathLength(lastRecentStroke.pts)) >= 0.72;
          const curStraight = state.points.length >= 2 && (dist(state.points[0], state.points[state.points.length - 1]) / pathLength(state.points)) >= 0.72;
          const prevAspect = prevBox.w / Math.max(1, prevBox.h);
          const curAspect = currentBox.w / Math.max(1, currentBox.h);

          // 1. Tanda sama dengan '=' (dua garis horizontal paralel bertumpuk vertikal)
          if (prevStraight && curStraight && prevAspect > 1.6 && curAspect > 1.6) {
            const combinedBox = {
              minX: Math.min(prevBox.minX, currentBox.minX),
              maxX: Math.max(prevBox.maxX, currentBox.maxX),
              minY: Math.min(prevBox.minY, currentBox.minY),
              maxY: Math.max(prevBox.maxY, currentBox.maxY),
              w: Math.max(prevBox.maxX, currentBox.maxX) - Math.min(prevBox.minX, currentBox.minX),
              h: Math.max(prevBox.maxY, currentBox.maxY) - Math.min(prevBox.minY, currentBox.minY)
            };
            strokeBaseSnapshot = lastRecentStroke.snapshotBefore;
            renderSnappedShape({ type: 'digit', digit: '=', box: combinedBox, confidence: 0.98 });
            lastRecentStroke = null;
            multiStrokeHandled = true;
          }
          // 2. Tanda tambah '+' (satu horizontal, satu vertikal berpotongan)
          else if (prevStraight && curStraight && ((prevAspect > 1.6 && curAspect < 0.65) || (prevAspect < 0.65 && curAspect > 1.6))) {
            const combinedBox = {
              minX: Math.min(prevBox.minX, currentBox.minX),
              maxX: Math.max(prevBox.maxX, currentBox.maxX),
              minY: Math.min(prevBox.minY, currentBox.minY),
              maxY: Math.max(prevBox.maxY, currentBox.maxY),
              w: Math.max(prevBox.maxX, currentBox.maxX) - Math.min(prevBox.minX, currentBox.minX),
              h: Math.max(prevBox.maxY, currentBox.maxY) - Math.min(prevBox.minY, currentBox.minY)
            };
            strokeBaseSnapshot = lastRecentStroke.snapshotBefore;
            renderSnappedShape({ type: 'digit', digit: '+', box: combinedBox, confidence: 0.98 });
            lastRecentStroke = null;
            multiStrokeHandled = true;
          }
          // 3. Gabungan multi-stroke angka (4, 7, dll.)
          else {
            const combinedPts = [...lastRecentStroke.pts, ...state.points];
            const combinedShape = recognizeShape(combinedPts);
            if (combinedShape && combinedShape.type === 'digit') {
              strokeBaseSnapshot = lastRecentStroke.snapshotBefore;
              renderSnappedShape(combinedShape);
              lastRecentStroke = null;
              multiStrokeHandled = true;
            }
          }
        }
      }

      if (!multiStrokeHandled) {
        const shape = recognizeShape(state.points);
        if (shape) {
          renderSnappedShape(shape);
          lastRecentStroke = null;
        } else {
          // Rapikan goresan kurva tulisan tangan (angka/huruf) jadi mulus
          beautifyStroke(state.points);
          // Simpan sebagai kandidat jika ada coretan kedua (misal batang tegak angka 4 atau tanda =)
          lastRecentStroke = {
            pts: [...state.points],
            box: currentBox,
            time: now,
            snapshotBefore: strokeBaseSnapshot
          };
        }
      }
    } else if (!state.isSnapped) {
      beautifyStroke(state.points);
      lastRecentStroke = null;
    }

    state.points = [];
    strokeBaseSnapshot = null;

    pushUndoState();
    saveCurrentPageData();
  }

  function setupContextStyle() {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const baseW = getBaseLineWidth();
    if (state.currentTool === 'pen') {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = state.currentColor;
      ctx.fillStyle = state.currentColor;
      ctx.lineWidth = baseW;
    } else if (state.currentTool === 'highlighter') {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = hexToRgba(state.currentColor, 0.32);
      ctx.fillStyle = hexToRgba(state.currentColor, 0.32);
      ctx.lineWidth = baseW;
    } else if (state.currentTool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = baseW;
    }
  }

  // --- Event Listener Canvas (Pointer Events untuk Touch HP & Laptop Stylus/Mouse) ---
  canvas.addEventListener('pointerdown', startDrawing);
  canvas.addEventListener('pointermove', drawMove);
  canvas.addEventListener('pointerup', stopDrawing);
  canvas.addEventListener('pointercancel', stopDrawing);
  canvas.addEventListener('pointerleave', stopDrawing);

  // --- Switch Tool (Grab, Pena, Stabilo, Penghapus, Teks) ---
  function setActiveTool(tool) {
    if (activeTextBox && tool !== 'text') {
      commitActiveTextBox();
    }
    state.currentTool = tool;
    toolButtons.forEach(btn => btn.classList.remove('active'));

    // Toggle tampilan sub-mode selector Teks & Penghapus (Petak vs Bebas)
    if (textSubmodePill) {
      textSubmodePill.classList.toggle('active', tool === 'text');
    }
    if (eraserSubmodePill) {
      eraserSubmodePill.classList.toggle('active', tool === 'eraser');
    }

    if (tool === 'grab') {
      if (toolGrab) toolGrab.classList.add('active');
      canvas.classList.add('grab-mode');
      if (paperViewport) paperViewport.classList.add('grab-mode');
      canvas.style.cursor = 'grab';
    } else {
      canvas.classList.remove('grab-mode', 'is-grabbing');
      if (paperViewport) paperViewport.classList.remove('grab-mode', 'is-grabbing');

      if (tool === 'pen') toolPen.classList.add('active');
      else if (tool === 'highlighter') toolHighlighter.classList.add('active');
      else if (tool === 'eraser') toolEraser.classList.add('active');
      else if (tool === 'text') toolText.classList.add('active');

      canvas.style.cursor = (tool === 'text') ? 'text' : 'crosshair';
    }
  }

  if (toolGrab) toolGrab.addEventListener('click', () => setActiveTool('grab'));
  toolPen.addEventListener('click', () => setActiveTool('pen'));
  toolHighlighter.addEventListener('click', () => setActiveTool('highlighter'));

  toolEraser.addEventListener('click', () => {
    if (state.currentTool === 'eraser') {
      // Toggle antara mode 'grid' dan 'free' jika sudah aktif
      const nextMode = (state.eraserMode === 'grid') ? 'free' : 'grid';
      setEraserMode(nextMode);
    } else {
      setActiveTool('eraser');
    }
  });

  if (btnEraserGrid) {
    btnEraserGrid.addEventListener('click', (e) => {
      e.stopPropagation();
      setEraserMode('grid');
    });
  }

  if (btnEraserFree) {
    btnEraserFree.addEventListener('click', (e) => {
      e.stopPropagation();
      setEraserMode('free');
    });
  }

  toolText.addEventListener('click', () => {
    if (state.currentTool === 'text') {
      // Toggle antara mode 'grid' dan 'free' jika sudah aktif
      const nextMode = (state.textMode === 'grid') ? 'free' : 'grid';
      setTextMode(nextMode);
    } else {
      setActiveTool('text');
    }
  });

  if (btnSubmodeGrid) {
    btnSubmodeGrid.addEventListener('click', (e) => {
      e.stopPropagation();
      setTextMode('grid');
    });
  }

  if (btnSubmodeFree) {
    btnSubmodeFree.addEventListener('click', (e) => {
      e.stopPropagation();
      setTextMode('free');
    });
  }

  // --- Fitur Tool Grab (Geser Kertas Tanpa Mencoret) ---
  let isGrabbing = false;
  let grabStartX = 0;
  let grabStartY = 0;
  let grabInitialPanX = 0;
  let grabInitialPanY = 0;

  function handleGrabStart(e) {
    if (state.currentTool !== 'grab') return;
    if (e.target.closest('.drawing-toolbar, .zoom-controls, .canvas-text-box, .topbar, .sidebar, .modal-box')) return;

    isGrabbing = true;
    grabStartX = e.clientX ?? (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
    grabStartY = e.clientY ?? (e.touches && e.touches[0] ? e.touches[0].clientY : 0);
    grabInitialPanX = zoomState.panX;
    grabInitialPanY = zoomState.panY;

    canvas.classList.add('is-grabbing');
    if (paperViewport) paperViewport.classList.add('is-grabbing');
    if (e.pointerId && e.target.setPointerCapture) {
      try { e.target.setPointerCapture(e.pointerId); } catch (err) {}
    }
  }

  function handleGrabMove(e) {
    if (!isGrabbing || state.currentTool !== 'grab') return;
    e.preventDefault();

    const curX = e.clientX ?? (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
    const curY = e.clientY ?? (e.touches && e.touches[0] ? e.touches[0].clientY : 0);

    zoomState.panX = grabInitialPanX + (curX - grabStartX);
    zoomState.panY = grabInitialPanY + (curY - grabStartY);
    applyTransform(false);
  }

  function handleGrabEnd(e) {
    if (isGrabbing) {
      isGrabbing = false;
      canvas.classList.remove('is-grabbing');
      if (paperViewport) paperViewport.classList.remove('is-grabbing');
      applyTransform(true);
    }
  }

  if (paperViewport) {
    paperViewport.addEventListener('pointerdown', (ev) => {
      if (activeTextBox && !activeTextBox.element.contains(ev.target) && ev.target !== canvas) {
        commitActiveTextBox();
      }
      handleGrabStart(ev);
    });
    paperViewport.addEventListener('pointermove', handleGrabMove);
    paperViewport.addEventListener('pointerup', handleGrabEnd);
    paperViewport.addEventListener('pointercancel', handleGrabEnd);
  }
  canvas.addEventListener('pointerdown', handleGrabStart);
  canvas.addEventListener('pointermove', handleGrabMove);
  canvas.addEventListener('pointerup', handleGrabEnd);
  canvas.addEventListener('pointercancel', handleGrabEnd);

  // --- Warna & Ukuran ---
  document.querySelectorAll('.color-dot').forEach(dot => {
    dot.addEventListener('click', () => {
      document.querySelectorAll('.color-dot').forEach(d => d.classList.remove('active'));
      dot.classList.add('active');
      state.currentColor = dot.dataset.color;
      if (activeTextBox) {
        activeTextBox.color = state.currentColor;
        const textarea = activeTextBox.element.querySelector('textarea');
        if (textarea) textarea.style.color = state.currentColor;
      }
      if (activeGridCaret && activeGridCaret.input) {
        activeGridCaret.input.style.color = state.currentColor;
      }
      if (state.currentTool === 'eraser') setActiveTool('pen');
    });
  });

  customColorPicker.addEventListener('input', (e) => {
    state.currentColor = e.target.value;
    document.querySelectorAll('.color-dot').forEach(d => d.classList.remove('active'));
    if (activeTextBox) {
      activeTextBox.color = state.currentColor;
      const textarea = activeTextBox.element.querySelector('textarea');
      if (textarea) textarea.style.color = state.currentColor;
    }
    if (activeGridCaret && activeGridCaret.input) {
      activeGridCaret.input.style.color = state.currentColor;
    }
    if (state.currentTool === 'eraser') setActiveTool('pen');
  });

  document.querySelectorAll('.size-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.currentSize = parseInt(btn.dataset.size, 10);
      if (activeTextBox) {
        activeTextBox.fontSize = getCanvasFontSize();
        const textarea = activeTextBox.element.querySelector('textarea');
        if (textarea) {
          const rect = hvsSheet.getBoundingClientRect();
          const visualFontSize = Math.max(13, Math.round(activeTextBox.fontSize * (rect.width / CANVAS_WIDTH)));
          textarea.style.fontSize = `${visualFontSize}px`;
        }
      }
    });
  });

  // --- Fitur Auto-Shape (Koreksi Otomatis Bentuk) Toggle ---
  if (btnAutoShape) {
    btnAutoShape.addEventListener('click', () => {
      state.autoShapeEnabled = !state.autoShapeEnabled;
      btnAutoShape.classList.toggle('active', state.autoShapeEnabled);
      showSaveStatus(state.autoShapeEnabled ? 'Koreksi bentuk: AKTIF' : 'Koreksi bentuk: NONAKTIF');
    });
  }

  // --- Pola Kertas HVS (Polos, Garis, Kotak, Titik) ---
  const paperStyles = ['plain', 'ruled', 'grid', 'dots'];
  const paperStyleLabels = {
    plain: 'HVS Polos Bersih',
    ruled: 'HVS Bergaris (Buku Catatan)',
    grid: 'HVS Kotak-Kotak (Milimeter / Matematika)',
    dots: 'HVS Titik-Titik (Dot Grid)'
  };

  function renderGridBackground() {
    if (!gridCanvas || !gridCtx) return;
    gridCtx.clearRect(0, 0, gridCanvas.width, gridCanvas.height);

    if (state.paperStyle === 'plain') {
      return;
    }

    if (state.paperStyle === 'grid') {
      gridCtx.save();
      // Warna garis petak buku kotak matematika yang jelas dan nyaman di mata (biru-abu klasik)
      gridCtx.strokeStyle = 'rgba(186, 203, 222, 0.85)';
      gridCtx.lineWidth = 1.4;

      // Garis vertikal perpetak
      for (let c = 0; c <= NUM_COLS; c++) {
        const x = GRID_ORIGIN_X + c * GRID_SIZE;
        gridCtx.beginPath();
        gridCtx.moveTo(x, GRID_ORIGIN_Y);
        gridCtx.lineTo(x, GRID_ORIGIN_Y + NUM_ROWS * GRID_SIZE);
        gridCtx.stroke();
      }
      // Garis horizontal perpetak
      for (let r = 0; r <= NUM_ROWS; r++) {
        const y = GRID_ORIGIN_Y + r * GRID_SIZE;
        gridCtx.beginPath();
        gridCtx.moveTo(GRID_ORIGIN_X, y);
        gridCtx.lineTo(GRID_ORIGIN_X + NUM_COLS * GRID_SIZE, y);
        gridCtx.stroke();
      }

      // Border luar tebal pembatas halaman petak
      gridCtx.strokeStyle = 'rgba(148, 163, 184, 0.95)';
      gridCtx.lineWidth = 2.4;
      gridCtx.strokeRect(GRID_ORIGIN_X, GRID_ORIGIN_Y, NUM_COLS * GRID_SIZE, NUM_ROWS * GRID_SIZE);
      gridCtx.restore();
    } else if (state.paperStyle === 'ruled') {
      gridCtx.save();
      gridCtx.strokeStyle = 'rgba(203, 213, 225, 0.8)';
      gridCtx.lineWidth = 1.2;
      for (let y = GRID_ORIGIN_Y; y <= CANVAS_HEIGHT - GRID_ORIGIN_Y; y += GRID_SIZE) {
        gridCtx.beginPath();
        gridCtx.moveTo(GRID_ORIGIN_X, y);
        gridCtx.lineTo(CANVAS_WIDTH - GRID_ORIGIN_X, y);
        gridCtx.stroke();
      }
      gridCtx.restore();
    } else if (state.paperStyle === 'dots') {
      gridCtx.save();
      gridCtx.fillStyle = 'rgba(148, 163, 184, 0.8)';
      for (let x = GRID_ORIGIN_X; x <= CANVAS_WIDTH - GRID_ORIGIN_X; x += GRID_SIZE) {
        for (let y = GRID_ORIGIN_Y; y <= CANVAS_HEIGHT - GRID_ORIGIN_Y; y += GRID_SIZE) {
          gridCtx.beginPath();
          gridCtx.arc(x, y, 2.0, 0, Math.PI * 2);
          gridCtx.fill();
        }
      }
      gridCtx.restore();
    }
  }

  function setPaperStyle(style, save = true) {
    state.paperStyle = style;
    hvsSheet.classList.remove('paper-ruled', 'paper-grid', 'paper-dots');

    if (style === 'ruled') hvsSheet.classList.add('paper-ruled');
    else if (style === 'grid') hvsSheet.classList.add('paper-grid');
    else if (style === 'dots') hvsSheet.classList.add('paper-dots');

    renderGridBackground();

    btnPaperStyle.title = `Pola: ${paperStyleLabels[style]} (Klik untuk ganti)`;
    if (save) saveCurrentPageData();
  }

  btnPaperStyle.addEventListener('click', () => {
    const currentIndex = paperStyles.indexOf(state.paperStyle);
    const nextStyle = paperStyles[(currentIndex + 1) % paperStyles.length];
    setPaperStyle(nextStyle, true);
  });

  // --- Navigasi Halaman Buku ---
  btnPrevPage.addEventListener('click', () => {
    commitActiveTextBox();
    if (state.activePageIndex > 0) {
      saveCurrentPageData();
      state.activePageIndex--;
      renderCurrentPage();
      updatePagerUI();
    }
  });

  btnNextPage.addEventListener('click', () => {
    commitActiveTextBox();
    if (state.activePageIndex < state.pages.length - 1) {
      saveCurrentPageData();
      state.activePageIndex++;
      renderCurrentPage();
      updatePagerUI();
    }
  });

  btnNewPage.addEventListener('click', () => {
    commitActiveTextBox();
    saveCurrentPageData();
    const newPage = {
      id: 'page_' + Date.now(),
      dataUrl: null,
      paperStyle: state.paperStyle
    };
    state.pages.push(newPage);
    state.activePageIndex = state.pages.length - 1;
    renderCurrentPage();
    updatePagerUI();
  });

  // --- Undo, Redo, Clear Modal ---
  btnUndo.addEventListener('click', undo);
  btnRedo.addEventListener('click', redo);

  btnClearPage.addEventListener('click', () => {
    clearModal.classList.add('active');
  });

  btnCancelClear.addEventListener('click', () => {
    clearModal.classList.remove('active');
  });

  btnConfirmClear.addEventListener('click', () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pushUndoState();
    saveCurrentPageData();
    if (typeof liveManager !== 'undefined' && liveManager.role === 'host') {
      liveManager.broadcastClearCanvas();
    }
    clearModal.classList.remove('active');
  });

  // Tutup modal jika klik di luar box
  clearModal.addEventListener('click', (e) => {
    if (e.target === clearModal) clearModal.classList.remove('active');
  });

  // --- Simpan & Unduh Canvas ke Gambar (PNG A4) ---
  btnSaveCanvas.addEventListener('click', () => {
    commitActiveTextBox();
    // Buat canvas sementara untuk menyatukan background kertas putih + pola + goresan
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = canvas.width;
    exportCanvas.height = canvas.height;
    const expCtx = exportCanvas.getContext('2d');

    // 1. Gambar latar putih HVS
    expCtx.fillStyle = '#ffffff';
    expCtx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);

    // 2. Gambar pola garis atau petak latar belakang (persis 1:1 dari gridCanvas)
    if (gridCanvas) {
      expCtx.drawImage(gridCanvas, 0, 0);
    }

    // 3. Tempelkan goresan tulisan/cakaran
    expCtx.drawImage(canvas, 0, 0);

    // 4. Tambahkan footer tanggal & watermark
    expCtx.fillStyle = '#94a3b8';
    expCtx.font = '22px sans-serif';
    expCtx.textAlign = 'right';
    const dateStr = new Date().toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    expCtx.fillText(`Cakaran CPNS • Hal ${state.activePageIndex + 1} • ${dateStr}`, exportCanvas.width - 40, exportCanvas.height - 30);

    // Download trigger
    const link = document.createElement('a');
    link.download = `Cakaran_Hal_${state.activePageIndex + 1}_${Date.now()}.png`;
    link.href = exportCanvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  });

  // --- Keyboard Shortcuts (Hanya Kombinasi Ctrl untuk Menghindari Terpencet Saat Mengetik) ---
  window.addEventListener('keydown', (e) => {
    // Abaikan jika sedang mengetik di input, textarea, atau saat ada text box / caret aktif
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || activeTextBox || activeGridCaret) return;

    // Hanya tangani shortcut jika tombol Ctrl atau Cmd (Mac) ditekan
    if (!e.ctrlKey && !e.metaKey) return;

    const key = e.key.toLowerCase();

    // 1. Undo: Ctrl + Z
    if (key === 'z' && !e.shiftKey) {
      e.preventDefault();
      undo();
    }
    // 2. Redo: Ctrl + Y atau Ctrl + Shift + Z
    else if (key === 'y' || (key === 'z' && e.shiftKey)) {
      e.preventDefault();
      redo();
    }
    // 3. Simpan Cakaran: Ctrl + S
    else if (key === 's') {
      e.preventDefault();
      if (btnSaveCanvas) btnSaveCanvas.click();
    }
  });

  // --- Sidebar Toggle untuk Mobile & Responsive ---
  if (btnToggleSidebar) {
    btnToggleSidebar.addEventListener('click', () => {
      sidebar.classList.toggle('open');
    });
  }

  if (btnCloseSidebar) {
    btnCloseSidebar.addEventListener('click', () => {
      sidebar.classList.remove('open');
    });
  }

  // ==========================================================================
  // Zoom & Pinch Engine (Mobile Pinch-to-Zoom & Laptop Zoom/Pan)
  // ==========================================================================
  const zoomState = {
    scale: 1,
    minScale: 0.5,
    maxScale: 3.5,
    panX: 0,
    panY: 0,
    isPinching: false,
    initialDist: 0,
    initialScale: 1,
    initialPanX: 0,
    initialPanY: 0,
    midpoint: { x: 0, y: 0 }
  };

  function applyTransform(withTransition = false) {
    if (withTransition) {
      hvsSheet.style.transition = 'transform 0.18s cubic-bezier(0.2, 0, 0, 1)';
    } else {
      hvsSheet.style.transition = 'none';
    }
    hvsSheet.style.transform = `translate(${zoomState.panX}px, ${zoomState.panY}px) scale(${zoomState.scale})`;
    if (btnZoomReset) {
      btnZoomReset.textContent = `${Math.round(zoomState.scale * 100)}%`;
    }
  }

  function zoomBy(factor) {
    const newScale = Math.min(zoomState.maxScale, Math.max(zoomState.minScale, zoomState.scale * factor));
    zoomState.scale = Math.round(newScale * 100) / 100;
    applyTransform(true);
  }

  function resetZoom() {
    zoomState.scale = 1;
    zoomState.panX = 0;
    zoomState.panY = 0;
    applyTransform(true);
  }

  if (btnZoomIn) btnZoomIn.addEventListener('click', () => zoomBy(1.25));
  if (btnZoomOut) btnZoomOut.addEventListener('click', () => zoomBy(0.8));
  if (btnZoomReset) btnZoomReset.addEventListener('click', resetZoom);

  // --- Multi-touch Pinch to Zoom di HP ---
  if (paperViewport) {
    paperViewport.addEventListener('touchstart', (e) => {
      if (e.touches && e.touches.length === 2) {
        zoomState.isPinching = true;
        state.isDrawing = false;

        // Batalkan goresan yang sempat terbuat saat jari pertama menyentuh layar
        if (state.undoStack.length > 0) {
          const lastState = state.undoStack[state.undoStack.length - 1];
          ctx.putImageData(lastState, 0, 0);
        }

        const t1 = e.touches[0];
        const t2 = e.touches[1];
        zoomState.initialDist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
        zoomState.initialScale = zoomState.scale;
        zoomState.initialPanX = zoomState.panX;
        zoomState.initialPanY = zoomState.panY;
        zoomState.midpoint = {
          x: (t1.clientX + t2.clientX) / 2,
          y: (t1.clientY + t2.clientY) / 2
        };
      }
    }, { passive: false });

    paperViewport.addEventListener('touchmove', (e) => {
      if (zoomState.isPinching && e.touches && e.touches.length === 2) {
        e.preventDefault(); // Cegah native browser zoom
        const t1 = e.touches[0];
        const t2 = e.touches[1];
        const currentDist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);

        if (zoomState.initialDist > 0) {
          const factor = currentDist / zoomState.initialDist;
          const newScale = Math.min(zoomState.maxScale, Math.max(zoomState.minScale, zoomState.initialScale * factor));
          zoomState.scale = newScale;

          // Pan kertas saat kedua jari digeser
          const curMidX = (t1.clientX + t2.clientX) / 2;
          const curMidY = (t1.clientY + t2.clientY) / 2;
          zoomState.panX = zoomState.initialPanX + (curMidX - zoomState.midpoint.x);
          zoomState.panY = zoomState.initialPanY + (curMidY - zoomState.midpoint.y);

          applyTransform(false);
        }
      }
    }, { passive: false });

    const endPinch = (e) => {
      if (e.touches && e.touches.length < 2 && zoomState.isPinching) {
        zoomState.isPinching = false;
        applyTransform(true);
      }
    };

    paperViewport.addEventListener('touchend', endPinch);
    paperViewport.addEventListener('touchcancel', endPinch);

    // Zoom via Scroll Wheel / Trackpad (Ctrl + Scroll) di Laptop
    paperViewport.addEventListener('wheel', (e) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.1 : 0.9;
        zoomBy(factor);
      }
    }, { passive: false });
  }

  // ==========================================
  // --- TOAST NOTIFICATION HELPER ---
  // ==========================================
  function showToast(message, type = 'info') {
    let container = document.getElementById('liveToastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'liveToastContainer';
      container.style.cssText = `
        position: fixed;
        bottom: 24px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 99999;
        display: flex;
        flex-direction: column;
        gap: 8px;
        pointer-events: none;
      `;
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    const bgMap = {
      success: 'linear-gradient(135deg, #10b981, #059669)',
      warning: 'linear-gradient(135deg, #f59e0b, #d97706)',
      danger: 'linear-gradient(135deg, #ef4444, #dc2626)',
      info: 'linear-gradient(135deg, #3b82f6, #2563eb)'
    };
    const iconMap = {
      success: 'fa-circle-check',
      warning: 'fa-triangle-exclamation',
      danger: 'fa-circle-xmark',
      info: 'fa-circle-info'
    };

    toast.style.cssText = `
      background: ${bgMap[type] || bgMap.info};
      color: #fff;
      padding: 10px 18px;
      border-radius: 999px;
      font-size: 0.88rem;
      font-weight: 600;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.35);
      display: flex;
      align-items: center;
      gap: 10px;
      animation: toastFadeIn 0.25s ease-out;
      pointer-events: auto;
    `;
    toast.innerHTML = `<i class="fa-solid ${iconMap[type] || iconMap.info}"></i> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  }

  // ==========================================
  // --- REAL-TIME LIVE SHARING & ROOM ENGINE ---
  // ==========================================
  const liveManager = {
    role: 'solo', // 'solo', 'host', 'spectator'
    roomId: null,
    hostName: null,
    spectatorCount: 0,
    ws: null,
    networkInfo: { localIp: window.location.hostname || '127.0.0.1', port: window.location.port || 3000 },
    updateDebounceTimer: null,

    init() {
      this.fetchNetworkInfo();
      this.bindDOMEvents();
      this.checkUrlAutoJoin();
    },

    async fetchNetworkInfo() {
      try {
        const res = await fetch('/api/network-info');
        if (res.ok) {
          const data = await res.json();
          this.networkInfo = data;
        }
      } catch (e) {
        console.warn('Gagal mengambil network info:', e);
      }
    },

    getWsUrl() {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      return `${protocol}//${window.location.host}`;
    },

    connectWS(callback) {
      if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
        if (this.ws.readyState === WebSocket.OPEN && callback) callback();
        return;
      }

      try {
        this.ws = new WebSocket(this.getWsUrl());

        this.ws.onopen = () => {
          console.log('[Live] WebSocket terhubung.');
          if (callback) callback();
        };

        this.ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            this.handleServerMessage(data);
          } catch (err) {
            console.error('[Live] Gagal parsing pesan server:', err);
          }
        };

        this.ws.onclose = () => {
          console.log('[Live] WebSocket terputus.');
          if (this.role !== 'solo') {
            showToast('Koneksi siaran terputus. Mencoba menghubungkan kembali...', 'warning');
            setTimeout(() => {
              if (this.role !== 'solo') this.connectWS();
            }, 3000);
          }
        };

        this.ws.onerror = (err) => {
          console.error('[Live] WebSocket error:', err);
        };
      } catch (e) {
        console.error('[Live] Gagal inisialisasi WebSocket:', e);
      }
    },

    handleServerMessage(data) {
      switch (data.type) {
        case 'ROOM_CREATED':
          this.onRoomCreated(data);
          break;
        case 'ROOM_JOINED':
          this.onRoomJoined(data);
          break;
        case 'CANVAS_UPDATE':
          this.onCanvasUpdateReceived(data);
          break;
        case 'CANVAS_CLEARED':
          this.onCanvasClearedReceived();
          break;
        case 'SPECTATOR_COUNT':
          this.onSpectatorCountUpdate(data.count);
          break;
        case 'ROOM_CLOSED':
          this.onRoomClosed(data.message);
          break;
        case 'ERROR':
          showToast(data.message || 'Terjadi kesalahan pada room.', 'danger');
          break;
      }
    },

    createRoom(hostName) {
      this.connectWS(() => {
        this.ws.send(JSON.stringify({
          type: 'CREATE_ROOM',
          hostName: hostName || 'Host Cakaran'
        }));
      });
    },

    onRoomCreated(data) {
      this.role = 'host';
      this.roomId = data.roomId;
      this.hostName = data.hostName;
      this.spectatorCount = 0;

      // Tutup modal
      const modal = document.getElementById('modalLiveSharing');
      if (modal) modal.style.display = 'none';

      // Update UI Banner
      this.updateBannerUI();
      document.body.classList.remove('is-spectator');

      // Segera siarkan canvas saat ini ke room
      this.broadcastCanvasUpdate();

      showToast(`Room siaran berhasil dibuat! Kode: ${this.roomId}`, 'success');
      this.copyInviteLink(false); // Salin link otomatis
    },

    joinRoom(roomId, userName) {
      if (!roomId) {
        showToast('Masukkan kode room terlebih dahulu!', 'warning');
        return;
      }
      this.connectWS(() => {
        this.ws.send(JSON.stringify({
          type: 'JOIN_ROOM',
          roomId: roomId.trim().toUpperCase(),
          userName: userName || 'Penonton'
        }));
      });
    },

    onRoomJoined(data) {
      this.role = 'spectator';
      this.roomId = data.roomId;
      this.hostName = data.hostName;

      // Tutup modal
      const modal = document.getElementById('modalLiveSharing');
      if (modal) modal.style.display = 'none';

      // Aktifkan mode penonton
      document.body.classList.add('is-spectator');
      this.updateBannerUI();

      // Render canvas awal dari host
      if (data.activePageData) {
        this.renderHostSnapshot(data.activePageData, data.paperStyle, data.pageIndex, data.totalPages);
      }

      showToast(`Berhasil bergabung ke room cakaran ${this.hostName}!`, 'success');
    },

    onCanvasUpdateReceived(data) {
      if (this.role !== 'spectator') return;
      this.renderHostSnapshot(data.activePageData, data.paperStyle, data.pageIndex, data.totalPages);
    },

    renderHostSnapshot(dataUrl, paperStyle, pageIndex, totalPages) {
      if (paperStyle && paperStyle !== state.paperStyle) {
        setPaperStyle(paperStyle, false);
      }

      if (typeof pageIndex === 'number' && typeof totalPages === 'number') {
        pageNumberDisplay.textContent = `Hal ${pageIndex + 1} / ${totalPages} (Host)`;
        pageIndicatorText.textContent = `Halaman ${pageIndex + 1} dari ${totalPages} (Host: ${this.hostName || 'Live'})`;
      }

      if (dataUrl) {
        const img = new Image();
        img.onload = () => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0);
        };
        img.src = dataUrl;
      }
    },

    onCanvasClearedReceived() {
      if (this.role !== 'spectator') return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    },

    onSpectatorCountUpdate(count) {
      this.spectatorCount = count;
      const counterEl = document.getElementById('liveSpectatorCounter');
      if (counterEl) {
        counterEl.innerHTML = `<i class="fa-solid fa-users"></i> ${count} Penonton`;
      }
    },

    onRoomClosed(message) {
      alert(message || 'Host telah mengakhiri sesi ruang cakaran ini.');
      this.leaveRoom(true);
    },

    broadcastCanvasUpdate() {
      if (this.role !== 'host' || !this.ws || this.ws.readyState !== WebSocket.OPEN) return;

      if (this.updateDebounceTimer) clearTimeout(this.updateDebounceTimer);
      this.updateDebounceTimer = setTimeout(() => {
        try {
          const payload = {
            type: 'HOST_CANVAS_UPDATE',
            activePageData: canvas.toDataURL('image/png'),
            paperStyle: state.paperStyle,
            pageIndex: state.activePageIndex,
            totalPages: state.pages.length
          };
          this.ws.send(JSON.stringify(payload));
        } catch (e) {
          console.error('[Live] Gagal broadcast canvas update:', e);
        }
      }, 70); // Debounce halus 70ms
    },

    broadcastClearCanvas() {
      if (this.role !== 'host' || !this.ws || this.ws.readyState !== WebSocket.OPEN) return;
      this.ws.send(JSON.stringify({ type: 'HOST_CLEAR_CANVAS' }));
    },

    copyInviteLink(showToastConfirm = true) {
      if (!this.roomId) return;
      // Gunakan IP lokal jika penonton di jaringan Wi-Fi lokal, atau origin saat ini
      let hostAddress = window.location.host;
      if (this.networkInfo && this.networkInfo.localIp && this.networkInfo.localIp !== '127.0.0.1') {
        const port = this.networkInfo.port || window.location.port || 3000;
        hostAddress = `${this.networkInfo.localIp}:${port}`;
      }
      const inviteUrl = `${window.location.protocol}//${hostAddress}/canvas.html?room=${this.roomId}`;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(inviteUrl).then(() => {
          if (showToastConfirm) {
            showToast('Link room berhasil disalin! Bagikan ke teman (bisa dibuka tanpa login).', 'success');
          }
        }).catch(() => {
          prompt('Salin link berikut untuk mengundang teman:', inviteUrl);
        });
      } else {
        prompt('Salin link berikut untuk mengundang teman:', inviteUrl);
      }
    },

    leaveRoom(isServerClosed = false) {
      if (this.ws && this.ws.readyState === WebSocket.OPEN && !isServerClosed) {
        this.ws.send(JSON.stringify({ type: 'LEAVE_ROOM' }));
        this.ws.close();
      }

      this.role = 'solo';
      this.roomId = null;
      this.hostName = null;
      this.spectatorCount = 0;

      document.body.classList.remove('is-spectator');
      const banner = document.getElementById('liveRoomBanner');
      if (banner) banner.style.display = 'none';

      // Bersihkan parameter room dari URL tanpa refresh
      const cleanUrl = window.location.protocol + "//" + window.location.host + window.location.pathname;
      window.history.replaceState({ path: cleanUrl }, '', cleanUrl);

      // Render kembali halaman pribadi
      renderCurrentPage();
      updatePagerUI();

      showToast('Kembali ke mode Ruang Cakaran Pribadi (Catatan Sendiri).', 'info');
    },

    updateBannerUI() {
      const banner = document.getElementById('liveRoomBanner');
      const badgeRole = document.getElementById('liveBadgeRole');
      const idDisplay = document.getElementById('liveRoomIdDisplay');
      const counterEl = document.getElementById('liveSpectatorCounter');
      const watermark = document.getElementById('spectatorWatermark');
      const btnLeave = document.getElementById('btnLeaveLiveRoom');

      if (!banner) return;

      if (this.role === 'host') {
        banner.style.display = 'flex';
        banner.className = 'live-room-banner host-mode';
        if (badgeRole) badgeRole.innerHTML = '<i class="fa-solid fa-satellite-dish"></i> LIVE HOST';
        if (idDisplay) idDisplay.textContent = `Room: ${this.roomId}`;
        if (counterEl) {
          counterEl.style.display = 'inline-flex';
          counterEl.innerHTML = `<i class="fa-solid fa-users"></i> ${this.spectatorCount} Penonton`;
        }
        if (watermark) watermark.style.display = 'none';
        if (btnLeave) btnLeave.innerHTML = '<i class="fa-solid fa-power-off"></i> <span>Tutup Room</span>';
      } else if (this.role === 'spectator') {
        banner.style.display = 'flex';
        banner.className = 'live-room-banner spectator-mode';
        if (badgeRole) badgeRole.innerHTML = '<i class="fa-solid fa-eye"></i> PENONTON';
        if (idDisplay) idDisplay.textContent = `Host: ${this.hostName || 'Teman'} (${this.roomId})`;
        if (counterEl) counterEl.style.display = 'none';
        if (watermark) watermark.style.display = 'block';
        if (btnLeave) btnLeave.innerHTML = '<i class="fa-solid fa-arrow-right-from-bracket"></i> <span>Keluar</span>';
      } else {
        banner.style.display = 'none';
        if (watermark) watermark.style.display = 'none';
      }
    },

    bindDOMEvents() {
      const btnToggle = document.getElementById('btnLiveRoomToggle');
      const modal = document.getElementById('modalLiveSharing');
      const btnClose = document.getElementById('btnCloseLiveModal');
      const tabHost = document.getElementById('tabBtnHost');
      const tabJoin = document.getElementById('tabBtnJoin');
      const contentHost = document.getElementById('tabHost');
      const contentJoin = document.getElementById('tabJoin');
      const inputHost = document.getElementById('inputHostName');
      const btnStart = document.getElementById('btnStartHostRoom');
      const inputJoinCode = document.getElementById('inputJoinRoomCode');
      const inputSpectator = document.getElementById('inputSpectatorName');
      const btnJoinSubmit = document.getElementById('btnJoinRoomSubmit');
      const btnCopyLink = document.getElementById('btnCopyInviteLink');
      const btnLeave = document.getElementById('btnLeaveLiveRoom');
      const previewCode = document.getElementById('previewRoomCode');

      // Prefill nama dari session auth jika ada
      let authUser = null;
      try {
        const rawAuth = localStorage.getItem('cpns_auth_user');
        if (rawAuth) authUser = JSON.parse(rawAuth);
      } catch (e) {}

      if (authUser && authUser.displayName) {
        if (inputHost) inputHost.value = authUser.displayName;
        if (inputSpectator) inputSpectator.value = authUser.displayName;
      }

      if (btnToggle && modal) {
        btnToggle.addEventListener('click', () => {
          if (this.role === 'host' || this.role === 'spectator') {
            // Jika sudah di room, klik tombol ini untuk salin link
            this.copyInviteLink(true);
            return;
          }
          // Acak preview room code
          if (previewCode) {
            previewCode.textContent = 'CPNS-' + Math.floor(1000 + Math.random() * 9000);
          }
          modal.style.display = 'flex';
        });
      }

      if (btnClose && modal) {
        btnClose.addEventListener('click', () => {
          modal.style.display = 'none';
        });
      }

      if (modal) {
        modal.addEventListener('click', (e) => {
          if (e.target === modal) modal.style.display = 'none';
        });
      }

      // Tab switching
      if (tabHost && tabJoin && contentHost && contentJoin) {
        tabHost.addEventListener('click', () => {
          tabHost.classList.add('active');
          tabJoin.classList.remove('active');
          contentHost.classList.add('active');
          contentJoin.classList.remove('active');
        });
        tabJoin.addEventListener('click', () => {
          tabJoin.classList.add('active');
          tabHost.classList.remove('active');
          contentJoin.classList.add('active');
          contentHost.classList.remove('active');
        });
      }

      // Action Host
      if (btnStart) {
        btnStart.addEventListener('click', () => {
          const name = inputHost ? inputHost.value.trim() : 'Host Cakaran';
          this.createRoom(name);
        });
      }

      // Action Join
      if (btnJoinSubmit) {
        btnJoinSubmit.addEventListener('click', () => {
          const code = inputJoinCode ? inputJoinCode.value.trim() : '';
          const spectatorName = inputSpectator ? inputSpectator.value.trim() : 'Penonton';
          if (!code) {
            alert('Silakan masukkan kode room terlebih dahulu.');
            return;
          }
          this.joinRoom(code, spectatorName);
        });
      }

      // Action Copy Link
      if (btnCopyLink) {
        btnCopyLink.addEventListener('click', () => this.copyInviteLink(true));
      }

      // Action Leave Room
      if (btnLeave) {
        btnLeave.addEventListener('click', () => {
          const confirmMsg = this.role === 'host' 
            ? 'Tutup siaran cakaran ini? Semua penonton akan otomatis terputus.' 
            : 'Keluar dari ruang siaran teman ini?';
          if (confirm(confirmMsg)) {
            this.leaveRoom();
          }
        });
      }
    },

    checkUrlAutoJoin() {
      const urlParams = new URLSearchParams(window.location.search);
      const roomParam = urlParams.get('room');
      if (roomParam) {
        let defaultName = 'Penonton';
        try {
          const raw = localStorage.getItem('cpns_auth_user');
          if (raw) defaultName = JSON.parse(raw).displayName || 'Penonton';
        } catch (e) {}

        // Otomatis join room sebagai spectator tanpa login!
        setTimeout(() => {
          this.joinRoom(roomParam, defaultName);
        }, 300);
      }
    }
  };

  // Jalankan inisialisasi awal
  initBook();
  liveManager.init();
})();
