# Master Blueprint: Website Belajar Kelompok CPNS (SKD & SKB)
**Versi Dokumen:** 1.0 (Master Architecture & Design Specification)  
**Target Pengguna:** Iqbal & Kelompok Belajar CPNS  
**Platform:** Web App Responsif (Desktop Laptop, Tablet Cakaran, & HP via LAN/Localhost)

---

## 🧭 1. Visi & Filosofi Platform

Website ini dirancang khusus sebagai **Operating System (OS) Belajar CPNS Lengkap & Mandiri** yang menggabungkan 4 pilar utama:
1. **Kenyamanan Hitung (Scratchpad/Buku Cakaran)**: Mengeliminasi kebutuhan boros kertas fisik untuk corat-coret rumus TIU dengan canvas digital HVS responsif.
2. **Kesesuaian Standar CAT BKN**: Simulasi tryout akurat sesuai regulasi PermenPAN-RB terbaru (110 soal, 100 menit, bobot skor TKP 1-5, TWK & TIU 0/5, serta ambang batas *Passing Grade*).
3. **Analitik Cerdas & Gamifikasi (RPG Progression)**: Mengubah latihan soal yang melelahkan menjadi progres leveling, pencapaian tier ASN, tracking *study streak*, dan radar diagnosa kelemahan materi secara presisi.
4. **Kolaborasi Kelompok Belajar**: Multi-profil lokal yang memudahkan perbandingan skor, pembahasan bersama, dan leaderboard internal kelompok.

```mermaid
flowchart TD
    App["CPNS Squad Learning Hub"]
    
    App --> Modul1["1. Buku Cakaran HVS (Canvas Interaktif)"]
    App --> Modul2["2. Modul Materi & Ringkasan Taktis"]
    App --> Modul3["3. Bank Soal & Drill Latihan Mandiri"]
    App --> Modul4["4. Simulasi Ujian CAT SKD BKN (Tryout)"]
    App --> Modul5["5. Profil RPG & Analitik Kecepatan/Akurasi"]
    App --> Modul6["6. Ruang Diskusi & Leaderboard Kelompok"]
    
    Modul3 --> EngineQGen["Engine Q-Gen (Bank Soal Dinamis)"]
    Modul4 --> EngineCAT["BKN Engine (Passing Grade & Timer)"]
    Modul5 --> Storage["Local Storage / IndexedDB Multi-User"]
```

---

## 🏛️ 2. Arsitektur 6 Modul Utama

### 📝 Modul 1: Buku Cakaran HVS (Sudah Berjalan / Foundation)
* **Fungsi Utama:** Canvas digital serbaguna tanpa batas untuk berhitung cepat, coret-coret deret, silogisme, diagram venn, dan rumus aljabar.
* **Fitur Kunci:**
  * Multi-halaman buku (*Page 1, 2, dst.*).
  * Toolbar lengkap: Pena biasa, Kuas, Stabilo semi-transparan, Penghapus, Pemilihan Warna, dan Pengatur Ketebalan.
  * Undo / Redo / Clear Canvas.
  * Simpan otomatis ke penyimpanan lokal browser (*auto-save state*).
  * Mode Split-Screen (dapat dibuka berdampingan saat mengerjakan soal di modul lain).

---

### 📚 Modul 2: Pusat Materi & Rangkuman Taktis
* **Fungsi Utama:** Repositori materi inti yang ringkas, padat poin (*cheat sheet*), dan langsung berorientasi pada kata kunci soal CAT.
* **Struktur Konten:**
  * **TWK**: Pilar Negara (UUD 1945 pasal krusial, Butir Pancasila, Sejarah Pembentukan NKRI), Integritas, Bela Negara (konsep ancaman militer/non-militer), Nasionalisme, Bahasa Indonesia (PUEBI, kalimat efektif, ide pokok).
  * **TIU**: Trik cepat hitung pecahan/persen, rumus silogisme (Modus Ponens, Tollens, Silogisme hipotetis), trik penarikan kesimpulan analitis (tabel eliminasi), dan bedah pola figural (rotasi, pencerminan, pengurangan elemen).
  * **TKP**: Panduan pola pikir ASN ideal (integritas tinggi, berorientasi pelayanan, adaptif teknologi digital, komunikasi jejaring).
* **Fitur UI:**
  * Mode Membaca Bersih (*Distraction-free Reader*).
  * *Collapsible Accordion* & *Cheat-sheet Cards* untuk hapalan cepat.
  * Pencarian kata kunci materi instan.

---

### 🎯 Modul 3: Bank Soal & Drill Latihan Mandiri (*Targeted Practice*)
* **Fungsi Utama:** Latihan santai per sub-kategori tanpa tekanan timer ketat, fokus pada penguasaan konsep dan eliminasi kelemahan.
* **Fitur Kunci:**
  * **Filter Bertingkat**: Berdasarkan Kategori (TWK, TIU, TKP), Subtopik (misal: *Deret Angka*, *Silogisme*, *Integritas*), dan Tingkat Kesulitan (*Mudah, Sedang, HOTS*).
  * **Mode Belajar Langsung**: Pilihan untuk menampilkan pembahasan tepat setelah memilih jawaban, atau di akhir sesi.
  * **Buku Cakaran Mengambang (*Floating Scratchpad*)**: Coretan langsung di samping soal tanpa perlu berpindah tab.
  * **Bookmark & Soal Tersulit**: Menyimpan soal yang pernah salah dikerjakan untuk di-drill ulang (*Spaced Repetition*).

---

### ⏱️ Modul 4: Engine Simulasi Ujian CAT SKD BKN (Full Tryout)
* **Fungsi Utama:** Mensimulasikan kondisi riil tes seleksi CAT BKN seotentik mungkin.
* **Aturan Baku Simulasi (PermenPAN-RB):**
  * **Komposisi 110 Butir Soal**:
    * 30 Soal TWK (Passing Grade: 65, Bobot: Benar +5, Salah 0)
    * 35 Soal TIU (Passing Grade: 80, Bobot: Benar +5, Salah 0)
    * 45 Soal TKP (Passing Grade: 166, Bobot: Opsi bernilai 1 sampai 5)
  * **Total Durasi:** 100 Menit (Hitung mundur dengan peringatan 15 menit & 5 menit).
  * **Maksimal Skor:** 550 poin.
* **Fitur Antarmuka:**
  * Grid Navigasi Nomor Soal (Warna: Abu = Belum, Hijau = Terjawab, Kuning = Ragu-ragu).
  * Opsi tandai "Ragu-ragu".
  * *Auto-submit* saat waktu habis.
  * Lembar Hasil Instan:
    * Status: **MEMENUHI AMBANG BATAS (LULUS PG) 🏆** atau **TIDAK MEMENUHI AMBANG BATAS ⚠️**.
    * Grafik breakdown skor TWK, TIU, TKP terhadap ambang batas resmi.
    * Review lengkap kunci jawaban + pembahasan terperinci.

---

### 🛡️ Modul 5: Profil Pemain & Statistik Gamifikasi (RPG System)
*(Mengadopsi penuh `Rancangan_1_Statistik_Profil_Game.md` dan `Rancangan_2_Sistem_XP_Task_Harian.md`)*
* **Fungsi Utama:** Visualisasi performa dalam bentuk *Player Card* RPG yang interaktif dan multi-profil.
* **Elemen Kunci:**
  * **Level & EXP Progresif (MAX Lv. 20)**: Kurva leveling terkalibrasi (70 hari jalur santai, 14 hari jalur aktif dengan Daily Cap 500 EXP).
  * **Task Harian (Streak Igniter)**: Card 9 soal harian di Beranda dengan Maskot Slime Reaktif (Santai $\rightarrow$ Marah $\rightarrow$ Super Rage).
  * **Tier / Pangkat ASN**:
    * *Tier 1: Pejuang Baru*
    * *Tier 2: Calon Terlatih*
    * *Tier 3: Pejuang Passing Grade*
    * *Tier 4: Elit Perangkingan*
    * *Tier 5: Calon ASN Siap NIP*
  * **Radar Diagnostik Kelemahan**: Langsung memetakan materi yang sering salah (misal: *Silogisme 42%*) dengan tombol *"Latih Topik Ini Sekarang"*.
  * **Analisis Pace & Efisiensi Waktu**: Rata-rata detik per soal (TWK target: 35s, TIU: 55s, TKP: 45s).
  * **Pencatat Study Streak**: Api harian kedisiplinan belajar.

---

### 👥 Modul 6: Ruang Diskusi & Leaderboard Kelompok
* **Fungsi Utama:** Memfasilitasi belajar bersama Iqbal dan rekan kelompok tanpa repot setup database cloud eksternal.
* **Fitur Kunci:**
  * **Multi-Profil Lokal**: Buat akun untuk tiap rekan kelompok (misal: Iqbal, Rekan A, Rekan B) di perangkat yang sama.
  * **Fitur Sinkronisasi P2P / Export-Import**: Ekspor hasil tryout ke file `.json` kecil untuk digabungkan dan membentuk **Leaderboard Kelompok Belajar**.
  * **Sharing Soal Unik / Menantang**: Tandai soal-soal HOTS untuk dibahas bareng saat sesi diskusi offline/online.

---

## 🛠️ 3. Arsitektur Teknis & Pola Desain (Tech Stack)

| Komponen | Pilihan Teknologi | Alasan Pemilihan |
| :--- | :--- | :--- |
| **Frontend UI** | HTML5 Semantik, CSS3 Modern (CSS Variables, Flexbox/Grid, Glassmorphism) | Ringan, cepat dibuka di laptop tua maupun HP, tanpa beban build-tools berat. |
| **Logic & Script** | Vanilla JavaScript Modular (ES6 Modules) | Zero external dependencies, pemeliharaan mudah, eksekusi instan. |
| **Penyimpanan Lokal** | `localStorage` + `IndexedDB` | Mampu menyimpan ribuan butir riwayat soal, coretan canvas gambar, dan skor multi-profil tanpa server luar. |
| **Local Web Server** | Node.js native `http` (`server.js`) | Memungkinkan akses multi-device di jaringan WiFi yang sama (Laptop jadi host, HP/Tablet jadi viewer/cakaran). |
| **Format Bank Soal** | JSON standar (dengan konverter otomatis dari Markdown Bank-Soal & Q-Gen) | Kompatibel dengan generator soal dan mudah diedit secara manual. |

---

## 📐 4. Peta Struktur Tampilan Layar (Layout System)

Aplikasi mengadopsi tata letak modern **Unified Dashboard with Dual Workspace Support**:

```
┌────────────────────────────────────────────────────────────────────────┐
│  CPNS Squad Hub   [👤 Iqbal ▼]  [🔥 7 Hari]  [⭐ Lv.14]   [🌙 Mode Gelap] │
├──────────────┬─────────────────────────────────────────────────────────┤
│ [NAVBAR]     │ [MAIN WORKSPACE]                                        │
│              │                                                         │
│ 📝 Cakaran   │  (Sesuai Modul yang dipilih di Navigasi)                │
│ 📚 Materi    │                                                         │
│ 🎯 Latihan   │  Tampilan Soal / Rangkuman / Simulasi CAT / Profil      │
│ ⏱️ Simulasi  │                                                         │
│ 📊 Profil    │                                                         │
│ 👥 Kelompok  │                                                         │
│              ├─────────────────────────────────────────────────────────┤
│              │ [STATUS BAR / BOTTOM DOCK]                              │
│              │ Progress Belajar Hari Ini | Mode Layar Terbagi (Split)  │
└──────────────┴─────────────────────────────────────────────────────────┘
```

---

## 🚀 5. Roadmap Tahapan Pembangunan (Step-by-Step)

1. **Fase 1 (Selesai):** Modul Buku Cakaran HVS Multi-Halaman & Web Server Lokal (`server.js`).
2. **Fase 2 (Berikutnya):** Modul Bank Soal & Drill Latihan (parser soal dari folder `Bank-Soal/` & `Q-Gen/` ke JSON, rendering soal interaktif, kunci jawaban, dan pembahasan).
3. **Fase 3:** Engine Simulasi Tryout CAT SKD BKN (Timer 100 menit, navigasi 110 butir, kalkulasi passing grade).
4. **Fase 4:** Sistem Statistik & Profil Gamifikasi RPG (integrasi EXP, Level, Badges, dan Diagnostik radar kelemahan).
5. **Fase 5:** Pusat Rangkuman Materi & Ruang Diskusi / Leaderboard Kelompok.
