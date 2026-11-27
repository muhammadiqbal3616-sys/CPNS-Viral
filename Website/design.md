# VIRAL CPNS SQUAD — Design System & UI Specification
**Versi:** 1.0  
**Filosofi Desain:** *Cozy Warm-Minimalist with Soft Grainy Gradient & Cute Companion*  
**Prinsip Utama:** Menghilangkan stres belajar CPNS dengan visual yang hangat, tenang, dan memicu dopamin belajar, namun tetap mempertahankan ketepatan, keseriusan data, dan keilmuan standar CAT BKN.

---

## 🎨 1. Palet Warna (Color Palette)

Semua halaman (Login, Beranda, Simulasi, Latihan, Profil, hingga Canvas) wajib merujuk pada variabel warna standar berikut:

### A. Warna Utama (Sunset Apricot & Peach)
* `--peach-500: #FF7A45` — Warna aksi primer (tombol utama, aksen aktif, badge penting).
* `--peach-400: #FF9466` — Warna hover tombol, gradien awal.
* `--peach-300: #FFA870` — Aksen sekunder, border lembut.
* `--peach-200: #FFE2D4` — Border input saat fokus, pill hover.
* `--peach-100: #FFF4EE` — Background card lembut, tag pill sekunder.

### B. Warna Sekunder (Dreamy Lavender & Periwinkle)
* `--lavender-500: #9B8BE8` — Aksen pendamping, badge TIU, elemen grafik.
* `--lavender-300: #C7BDF4` — Border kartu sekunder, aksen hover.
* `--lavender-100: #F3F0FD` — Background container lembut untuk variasi modul.

### C. Latar Belakang & Netral (Warm Porcelain & Charcoal)
* `--bg-porcelain: #FAF8F5` — Background dasar seluruh aplikasi (off-white hangat, tidak menyilaukan mata).
* `--bg-card: rgba(255, 255, 255, 0.92)` — Kartu kaca buram mengambang (*frosted glass*).
* `--bg-card-border: rgba(255, 255, 255, 0.75)` — Border kartu 1.5px.
* `--text-main: #2D2424` — Warna teks utama (hitam arang hangat berkelas, bukan `#000000` pekat).
* `--text-muted: #7A6F6E` — Warna subjudul, label, dan keterangan.
* `--text-light: #A39796` — Placeholder, ikon non-aktif, border garis tipis.

### D. Warna Status & Kategori (SKD Indicators)
* **TWK (Pilar Negara)**: `--twk-accent: #E05638` (Merah bata patriotik / warm coral)
* **TIU (Logika & Hitung)**: `--tiu-accent: #8E78E6` (Ungu lavender kecerdasan)
* **TKP (Karakteristik Pribadi)**: `--tkp-accent: #38A169` (Hijau empati & integritas)
* **Success**: `#2EC4B6` (Jawaban benar / lulus passing grade)
* **Warning**: `#FF9F1C` (Ragu-ragu / mendekati batas waktu)
* **Danger**: `#E71D36` (Jawaban salah / belum lulus passing grade)

---

## 🔤 2. Tipografi (Typography)

* **Font Utama:** `'Plus Jakarta Sans', system-ui, -apple-system, sans-serif`  
  Karakter: Geometris modern, humanis, sangat nyaman dan tajam dibaca untuk teks soal panjang maupun angka statistik.
* **Font Aksentuasi / Catatan Cakaran:** `'Caveat', cursive`  
  Karakter: Tulisan tangan natural untuk catatan kecil atau tips dari maskot.

### Hierarki Ukuran & Bobot:
| Level | Ukuran | Weight | Line Height | Penggunaan |
| :--- | :--- | :--- | :--- | :--- |
| **Display H1** | 1.85rem (29px) | 800 (ExtraBold) | 1.2 | Judul besar Beranda / Login |
| **Section H2** | 1.45rem (23px) | 700 (Bold) | 1.3 | Judul 4 Menu Utama |
| **Card H3** | 1.15rem (18px) | 700 (Bold) | 1.4 | Judul submodul & kartu statistik |
| **Body Bold** | 0.95rem (15px) | 700 (Bold) | 1.5 | Label tombol, pilihan opsi A-E |
| **Body Text** | 0.92rem (14.5px)| 500 (Medium) | 1.6 | Teks soal & paragraf penjelasan |
| **Caption/Tag**| 0.75rem (12px) | 600 (SemiBold) | 1.4 | Kategori soal, badge role, timer |

---

## 🧱 3. Bentuk & Struktur Komponen (Squircles & Elevation)

### A. Sudut Melengkung (Border Radius)
* **Card Besar (Container Utama)**: `border-radius: 28px` s.d. `32px` (Squircle ekstra halus)
* **Card Menu / Widget**: `border-radius: 20px`
* **Input Field & Tombol Medium**: `border-radius: 14px`
* **Button Pill & Badge**: `border-radius: 9999px` (Full Pill)

### B. Bayangan Bertingkat (Layered Elevation Shadows)
```css
/* Card Mengambang Standar */
--shadow-card: 0 20px 50px -12px rgba(92, 60, 52, 0.08),
               0 1px 3px rgba(0, 0, 0, 0.03);

/* Hover State / Efek Naik */
--shadow-hover: 0 16px 36px -8px rgba(255, 122, 69, 0.25);

/* Soft Glow */
--shadow-soft: 0 10px 30px -10px rgba(133, 90, 71, 0.12);
```

### C. Efek Tekstur & Mesh
* Background dasar selalu dihiasi **animasi blob gradien lembut** (warna peach, lavender, dan soft amber) dengan blur `80px` dan opacity `0.5 - 0.65`.
* Lapisan **Grain / Noise overlay halus** (opacity `0.035`) untuk memberi sentuhan analog yang elegan dan anti-flat.

---

## ☁️ 4. Maskot Pendamping & Mikro-Interaksi

Maskot adalah **Awan Pendamping Hangat dengan Topi Pejuang NIP**:
* **Karakter Visual**: Awan putih dengan gradien peach-lavender, rona pipi (*blush*), mata titik imut, dan topi pet kancing emas ASN.
* **Mood & Interaksi**:
  * *Senang / Happy*: Saat menjawab benar, streak bertambah, atau menyelesaikan sesi (`M 54,54 Q 60,66 66,54`).
  * *Fokus / Netral*: Saat membaca materi / timer berjalan (`M 56,56 Q 60,62 64,56`).
  * *Memberi Semangat / Encouraging*: Saat jawaban salah atau lelah, maskot memberi balon ucapan suportif tanpa memojokkan pengguna.

---

## 🧭 5. Spesifikasi Alur Navigasi & Struktur Menu

### A. Pola Navigasi Mengambang (Floating Navigation Dock)
Aplikasi menggunakan **Floating Dock** yang adaptif dan estetik:
* **Tampilan Desktop (Laptop / PC):**
  * Tampil sebagai **Vertical Floating Dock di sisi kiri layar** (`position: fixed; left: 1.5rem; top: 50%; transform: translateY(-50%)`).
  * Desain *frosted glass* ramping dengan sudut melengkung halus (*squircle* 28px).
  * Dilengkapi tooltip interaktif dan indikator aktif (*pill highlighter* oranye peach).
* **Tampilan Mobile (Smartphone):**
  * Tampil sebagai **Horizontal Floating Dock di bawah layar** (`position: fixed; bottom: 1rem; left: 50%; transform: translateX(-50%)`).
  * Pas di jangkauan ibu jari (*one-hand navigation*), tidak menutupi konten dengan padding bawah otomatis.

```
Desktop (Dock Kiri Mengambang)               Mobile (Dock Bawah Mengambang)
┌──┐  ┌──────────────────────────────┐       ┌──────────────────────────────┐
│🏠│  │ [KONTEN UTAMA]               │       │ [KONTEN UTAMA]               │
│⏱️│  │                              │       │                              │
│🎯│  │                              │       │                              │
│📊│  │                              │       ├──────────────────────────────┤
│📝│  │                              │       │  [ 🏠    ⏱️    🎯    📊    📝 ] │
└──┘  └──────────────────────────────┘       └──────────────────────────────┘
```

### B. 5 Halaman / Menu Inti:

1. **🏠 Beranda (Halaman Default Setelah Login — Task Harian)**
   * **Fungsi Utama:** Dashboard misi harian (*Daily Quests & Habit Tracker*) untuk menjaga konsistensi belajar tanpa beban berlebih.
   * **Komponen Kunci:**
     * Sapaan hangat maskot awan & status EXP harian.
     * Progress Target Harian (misal: *2 / 4 Misi Selesai — 50%*).
     * Checklist Interaktif Task Harian (Drill TIU, Baca Pilar Negara TWK, Latihan Cepat, Cakaran Rumus).
     * Pelacak Runtutan Belajar 7 Hari (*Study Streak Week Tracker*).
     * Kotak kutipan motivasi dari maskot.

2. **⏱️ Simulasi CAT SKD (Full BKN PermenPAN-RB)**
   * Tryout penuh 110 butir soal, timer 100 menit, penilaian TWK & TIU (+5/0), TKP (1-5), dan kalkulasi otomatis ambang batas *Passing Grade*.

3. **🎯 Latihan Mandiri (3 Mode)**
   * *Mode Cepat* (5-10 soal kilat acak per sesi).
   * *Mode Normal* (Latihan terstruktur per topik materi dengan pembahasan lengkap).
   * *Survival Mode* (Tantangan tanpa batas hingga 3 nyawa habis).

4. **📊 Profil & Statistik Pengguna (Analitik Mendalam)**
   * Statistik lengkap: akurasi per sub-bab materi, rata-rata kecepatan detik/soal, radar kelemahan taktikal, progresi level & tier ASN, serta peringkat internal 9 anggota squad.

5. **📝 Canvas (Buku Cakaran HVS)**
   * Lembar digital HVS bebas untuk coretan hitungan rumus, deret, dan silogisme dengan tombol kembali instan ke Beranda.
