# Rancangan-2: Sistem XP, Leveling RPG, Task Harian (Streak Igniter), & Daily Cap
**Proyek:** Website Belajar Kelompok CPNS (SKD & SKB)  
**Status Dokumen:** Tersimpan & Disesuaikan (Kalibrasi 30 Hari Santai vs 15 Hari Aktif)  
**Tanggal Update:** 30 November 2026  

---

## 🧭 1. Visi & Filosofi Sistem Leveling (Pacing Baru)
Sistem Level & EXP dirancang untuk memberikan **progresi nyata yang adil, bertahap, dan memuaskan (*rewarding*)**:
1. **Pencegahan Burnout & Cheat Grinding**: Menerapkan **Daily EXP Cap (Batas Maksimal EXP Harian)** agar pengguna tidak melakukan spam klik/grinding berlebihan dalam 1 hari. Belajar adalah maraton harian yang konsisten.
2. **Jalur Berjenjang Terkalibrasi (Dual-Paced Progression)**:
   * **Jalur Santai / Minimalis (Hanya Task Harian)**: Membutuhkan waktu tepat **$\mathbf{30\text{ Hari}}$ (1 Bulan)** untuk mencapai MAX LEVEL (Level 20).
   * **Jalur Sangat Aktif / Hardcore (Mengerjakan Semua Aktivitas)**: Dapat mencapai MAX LEVEL dalam tepat **$\mathbf{15\text{ Hari}}$ (Sekitar 2 Minggu)** dengan menyentuh batas Daily Cap setiap hari.
   * **Jalur Moderat (Task Harian + Latihan Ringan)**: Membutuhkan waktu sekitar **20–22 Hari**.
3. **Task Harian sebagai *Streak Igniter***: Api streak harian (🔥) hanya akan menyala setelah menyelesaikan **Card Soal Harian (9 Butir Soal)** di Beranda.

---

## 🧮 2. Kalkulasi Matematika & Kurva Level (Level 1 s.d. Level 20 MAX)

### A. Parameter Dasar
* **Level Maksimal**: **Level 20 (Master Legenda ASN Siap NIP 👑)**
* **Target Total EXP (Level 1 $\rightarrow$ 20)**: **$6.000\text{ EXP}$**
* **Batas Maksimal EXP Harian (Daily Cap)**: **$400\text{ EXP / hari}$**
* **EXP Task Harian Pokok (9 Soal)**: **$200\text{ EXP / hari}$**

$$\text{Waktu Tempuh Jalur Santai} = \frac{6.000\text{ EXP}}{200\text{ EXP/hari}} = \mathbf{30\text{ Hari (1 Bulan)}}$$
$$\text{Waktu Tempuh Jalur Aktif (Cap Terpenuhi)} = \frac{6.000\text{ EXP}}{400\text{ EXP/hari}} = \mathbf{15\text{ Hari (~2 Minggu)}}$$
$$\text{Rasio Kontribusi Daily Cap} = \text{Task Harian (50\%)} + \text{Aktivitas TO/Latihan/Grup (50\%)}$$

---

### B. Tabel Kurva Level, Target EXP, & Gelar Bawaan yang Terbuka

Setiap kali pemain naik level, sistem secara otomatis memberikan **Gelar Level Baru (*Level Progression Title*)** yang dapat langsung dikoleksi dan disematkan (*equip*) ke profil:

| Level | Pangkat / Tier ASN | Gelar Terbuka (*Equippable Title*) | EXP ke Next Level | Total Akumulasi EXP | Estimasi Hari (Aktif) | Estimasi Hari (Santai) |
|:---:|---|---|:---:|:---:|:---:|:---:|
| **Lv. 1** | 🌱 Tier 1: Pejuang Baru | `🌱 Pejuang Baru` | 120 EXP | 0 EXP | Hari 1 | Hari 1 |
| **Lv. 2** | 🌱 Tier 1: Pejuang Baru | `⚔️ Kadet Terlatih` | 140 EXP | 120 EXP | Hari 1 | Hari 1 |
| **Lv. 3** | 🛡️ Tier 2: Calon Terlatih | `🛡️ Penjaga Ambang Batas` | 160 EXP | 260 EXP | Hari 1 | Hari 2 |
| **Lv. 4** | 🛡️ Tier 2: Calon Terlatih | `📖 Penjelajah Modul` | 180 EXP | 420 EXP | Hari 2 | Hari 3 |
| **Lv. 5** | 🛡️ Tier 2: Calon Terlatih | `🔍 Analis Soal Muda` | 200 EXP | 600 EXP | Hari 2 | Hari 3 |
| **Lv. 6** | ⚡ Tier 3: Taktisi Teruji | `⚡ Taktisi TIU Cepat` | 220 EXP | 800 EXP | Hari 2 | Hari 4 |
| **Lv. 7** | ⚡ Tier 3: Taktisi Teruji | `🏛️ Pengawal Konstitusi` | 240 EXP | 1.020 EXP | Hari 3 | Hari 6 |
| **Lv. 8** | ⚡ Tier 3: Taktisi Teruji | `🎯 Penembak Jitu Passing Grade` | 260 EXP | 1.260 EXP | Hari 4 | Hari 7 |
| **Lv. 9** | ⚡ Tier 3: Taktisi Teruji | `💼 Calon Birokrat Unggul` | 280 EXP | 1.520 EXP | Hari 4 | Hari 8 |
| **Lv. 10** | 🎖️ Tier 4: Spesialis Ujian | `🎖️ Penguasa Tryout Akbar` | 310 EXP | 1.800 EXP | Hari 5 | Hari 9 |
| **Lv. 11** | 🎖️ Tier 4: Spesialis Ujian | `🔥 Veteran Drill Tanpa Henti` | 340 EXP | 2.110 EXP | Hari 6 | Hari 11 |
| **Lv. 12** | 🎖️ Tier 4: Spesialis Ujian | `🧠 Mental Baja CASN` | 370 EXP | 2.450 EXP | Hari 7 | Hari 13 |
| **Lv. 13** | 🎖️ Tier 4: Spesialis Ujian | `📊 Ahli Strategi TKP` | 400 EXP | 2.820 EXP | Hari 8 | Hari 15 |
| **Lv. 14** | 🌟 Tier 5: Elit Ambang Batas | `🌟 Elit Ruang Ujian` | 430 EXP | 3.220 EXP | Hari 9 | Hari 17 |
| **Lv. 15** | 🌟 Tier 5: Elit Ambang Batas | `💎 Kandidat Terpilih` | 470 EXP | 3.650 EXP | Hari 10 | Hari 19 |
| **Lv. 16** | 🌟 Tier 5: Elit Ambang Batas | `🦅 Pandu Pertahanan Negara` | 510 EXP | 4.120 EXP | Hari 11 | Hari 21 |
| **Lv. 17** | 👑 Tier 6: Master Legenda | `🏆 Jawara Simulasi CAT` | 550 EXP | 4.630 EXP | Hari 12 | Hari 24 |
| **Lv. 18** | 👑 Tier 6: Master Legenda | `💫 Pengukir Rekor Tertinggi` | 590 EXP | 5.180 EXP | Hari 13 | Hari 26 |
| **Lv. 19** | 👑 Tier 6: Master Legenda | `📜 Penggenggam SK Pengangkatan`| 230 EXP | 5.770 EXP | Hari 15 | Hari 29 |
| **Lv. 20** | 👑 Tier 6: Master Legenda | `👑 Legenda Abdi Negara (MAX)` | MAX | **6.000 EXP** | **Hari 15** | **Hari 30** |

---

## ⚖️ 3. Distribusi Bobot EXP per Aktivitas & Kuota Daily Cap

| Kategori Aktivitas | Rincian / Mode Pengerjaan | Beban Kerja / Waktu | Reward EXP Dasar | Kuota Harian Maksimum |
|---|---|---|:---:|:---:|
| **Task Harian (Streak Igniter)** | 9 Soal (3 TWK, 3 TIU, 3 TKP) | Fleksibel (tanpa timer) | **+200 EXP** | 200 EXP (1x / hari) |
| **Tryout (TO) Akbar SKD** | Simulasi Lengkap 110 Soal | 100 Menit | **+140 EXP** | Sesuai sisa Daily Cap |
| **Tryout (TO) Parsial** | 1 Subtes Saja (30–45 Soal) | 30–45 Menit | **+50 EXP** | Sesuai sisa Daily Cap |
| **Latihan Adaptif / Drill** | Mode Marathon (15–20 Soal) | 15–20 Menit | **+40 EXP** | Sesuai sisa Daily Cap |
| **Latihan Standar** | Sesi Biasa (10 Soal) | 10 Menit | **+25 EXP** | Sesuai sisa Daily Cap |
| **Latihan Cepat / Sprint** | Mode 3 Menit / Survival Singkat | 3–5 Menit | **+15 EXP** | Sesuai sisa Daily Cap |
| **Kuis Mini (Quiz Arena)** | Duel / Roster Kuis | 5 Menit | **+15 EXP** | Sesuai sisa Daily Cap |
| **Kontribusi Grup Belajar** | Share catatan / bedah soal grup | Mandiri | **+10 EXP** | Maks 20 EXP / hari |

### Aturan Daily Cap (400 EXP / Hari):
1. **Reset Otomatis**: Kuota harian ter-reset kembali ke 0 setiap pukul **00:00:00 tengah malam** (waktu lokal perangkat).
2. **Penyusutan Overflow**: Jika pemain memiliki kuota tersisa 20 EXP, lalu menyelesaikan TO Full (+140 EXP), maka pemain hanya akan menerima +20 EXP (mencapai tepat 400/400 EXP).
3. **Mode Murni Belajar (Zero-Penalty Learning)**: Ketika Daily Cap sudah penuh (400/400 EXP):
   - Sistem **TIDAK PERNAH** memblokir pemain untuk tetap belajar atau mengerjakan soal.
   - Pengerjaan TO, Latihan, dan Kuis tetap tercatat normal di statistik riwayat, akurasi, dan database.
   - Hanya penambahan EXP yang dipause untuk hari tersebut.
4. **Independensi Gelar Keahlian (*Skill Titles*)**:
   - Gelar berbasis performa (seperti `TIU Master`, `Benteng Konstitusi`, `Integritas Murni`, dll.) **TIDAK TERPENGARUH OLEH DAILY CAP**. Pemain tetap bisa membuka gelar keahlian kapan saja meski EXP hari itu sudah mencapai batas maksimum.

---

## 🎯 4. Desain Task Harian di Beranda (*The Streak Igniter*)

### Alur & Mekanisme Pengerjaan:
1. Terletak pada Card Utama di halaman Beranda (`Website/index.html`).
2. Terdapat **9 Butir Soal Acak** yang diambil dari bank soal lokal:
   - Nomor 1 – 3: **TWK** (Nasionalisme, UUD 1945, Integritas).
   - Nomor 4 – 6: **TIU** (Analogi, Silogisme, Numerik/Hitung Cepat).
   - Nomor 7 – 9: **TKP** (Pelayanan Publik, Profesionalisme, Jejaring Kerja).
3. **Mekanisme Jawab Ramah Pemikir**:
   - Tidak ada batasan waktu (*no countdown stress*).
   - Pengguna memilih salah satu opsi (A/B/C/D/E), kemudian menekan tombol **"Konfirmasi Jawaban (OK)"**.
   - Tidak diwajibkan benar semua (yang terpenting komitmen menyelesaikan pengerjaan 9 soal).
4. **Pemicu Streak (Ignition)**:
   - Begitu nomor ke-9 selesai dikonfirmasi:
     - Efek visual konfeti / partikel api 🔥.
     - Streak bertambah $+1$ hari (`streakDays = streakDays + 1`).
     - Status streak hari itu ditandai `completedToday = true`.
     - Ditambahkan $+200\text{ EXP}$ ke akun pemain.

---

## 🟢 5. Maskot Slime Reaktif (Hitung Mundur Tengah Malam 00:00)

Maskot Slime interaktif bereaksi terhadap sisa waktu menuju pergantian hari:

```
  [> 12 Jam]               [6 - 12 Jam]             [3 - 6 Jam]              [< 3 Jam]
   ( ^ ‿ ^ )                ( • ̀ ‿ • ́ )               ( > ⤙ < )                ( ╬ ಠ 益 ಠ )
  "Santuy Masbro~"       "Yuk mulai cicil~"       "Udah sore nih woy!"      "KERJAIN WOYYY!!"
    [Chill Slime]           [Alert Slime]            [Grumpy Slime]           [Super Rage]
```

1. **Status 1 (> 12 Jam tersisa / Sebelum Pukul 12:00 Siang)**:
   - *Mood*: **Chill & Bahagia**. Slime membal-membal santai berjemur.
   - *Teks*: *"Hari masih panjang! Santai sejenak lalu kerjakan 9 soal harianmu ya~"*
2. **Status 2 (6 s.d. 12 Jam tersisa / Pukul 12:00 – 18:00)**:
   - *Mood*: **Alert & Siaga**. Slime berdiri tegak membawa pensil.
   - *Teks*: *"Matahari sudah condong! Yuk selesaikan soal harian sebelum malam tiba."*
3. **Status 3 (3 s.d. 6 Jam tersisa / Pukul 18:00 – 21:00)**:
   - *Mood*: **Grumpy / Cemberut**. Slime menggembungkan pipi, warna mulai memerah/oranye.
   - *Teks*: *"Hei! Streak-mu terancam padam! Jangan menunda-nunda lagi!"*
4. **Status 4 (< 3 Jam tersisa / Setelah Pukul 21:00 Malam)**:
   - *Mood*: **Super Rage / Mengamuk**. Slime merah membara, efek getar (*shake*), keluar uap panas.
   - *Teks*: *"DARURAT!! Kurang dari 3 jam lagi streak-mu hangus! KERJAKAN SEKARANG!!"*
5. **Status 5 (Selesai 9 Soal)**:
   - *Mood*: **Celebration & Heroic**. Slime memakai mahkota emas sambil tersenyum bangga di samping api streak berkobar.
   - *Teks*: *"Luar biasa! 9 Soal tuntas, streak menyala berkobar! 🔥 (+200 EXP)"*

---

## 🔔 6. Pop-up Konfirmasi & Estimasi Reward EXP di Tryout & Latihan

Sebelum pengguna menekan tombol mulai pada Tryout (`simulasi.html`) maupun Latihan (`latihan.html`), sistem memunculkan **Modal Konfirmasi Berwawasan EXP**:

```
+-----------------------------------------------------------+
|               🚀 KONFIRMASI MULAI TRYOUT                  |
+-----------------------------------------------------------+
|  Jenis: Tryout Akbar CAT SKD (110 Soal - 100 Menit)       |
|                                                           |
|  🎁 Potensi Reward Sesi:   +140 EXP                       |
|  📊 Sisa Kuota Harian:     200 / 400 EXP Hari Ini         |
|  ⚡ EXP Yang Akan Didapat: +140 EXP (Mencukupi Kuota)     |
|                                                           |
|  [ Batal ]                        [ Gas Kerjakan Sekarang! ]|
+-----------------------------------------------------------+
```
Jika kuota harian tersisa kurang dari reward (misal hanya sisa 30 EXP), modal memberikan penjelasan transparan:
> *"⚠️ Kuota EXP harianmu tersisa 30 EXP. Sesi ini akan memberikan +30 EXP hingga batas maksimal harian tercapai. Setelahnya, kamu tetap bisa belajar tanpa henti dalam Mode Murni Belajar!"*

---

## 🔒 7. Sinkronisasi Data & Keamanan Lokal/Cloud
1. Key LocalStorage Baru yang Diperkenalkan:
   - `cpns_daily_exp_${user}`: Menyimpan objek `{ date: "YYYY-MM-DD", current: 340, max: 400 }`.
   - `cpns_daily_task_${user}`: Menyimpan status pengerjaan soal 1–9 hari ini `{ date: "YYYY-MM-DD", completed: true/false, currentIdx: 4, answers: {...} }`.
2. Sinkronisasi Profil:
   - Total EXP terakumulasi langsung di-update ke profil `cpns_user_profile` dan disinkronkan ke Supabase table `profiles (exp, level, streak, titles)`.
