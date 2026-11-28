# Rancangan-1 (Update v1.1): Sistem Statistik Profil Pemain (Semi-Game RPG) & Multi-Source Filter
**Proyek:** Website Belajar Kelompok CPNS (SKD & SKB)  
**Status Dokumen:** Terintegrasi dengan Seluruh Fitur Terbaru (Try Out, Drill, Quiz)  
**Pembaruan Terakhir:** 29 November 2026  

---

## 📌 1. Gambaran Umum & Konsep Baru
Sistem statistik profil dirancang dengan konsep **Status Layar RPG Semi-Game** yang responsif dan interaktif. Dengan berkembangnya fitur-fitur latihan baru pada platform, statistik kini mendukung **Multi-Source Activity Tracking** dan **Fitur Filter Sumber Belajar** secara dinamis:

Pengguna dapat melihat performa kumulatif akun secara utuh (**Semua / Default**), atau mengisolasi statistik ke sumber aktivitas spesifik guna melihat kekuatan nyata mereka di tiap jenis medan latihan:
1. 🌐 **Semua Sumber (Default - All Unified Stats)**
2. ⏱️ **Semua Try Out (All CAT SKD Sim)**
3. 🛡️ **Try Out Verified (Paket Resmi Standar BKN)**
4. 🧪 **Try Out Unverified (Paket Kurasi AI Q-Gen)**
5. 🎯 **Soal Latihan (Drill Bank: Normal, Time Attack, Survival)**
6. ⚔️ **Quiz Interaktif (Multiplayer Arena Duel Squad)**

---

## 🗂️ 2. Pemetaan Fitur Baru ke Sistem Statistik

| Fitur / Modul | Sumber Data | Parameter yang Dilacak | Label Kategori Sumber |
|---|---|---|---|
| **Simulasi CAT (Verified)** | `cpns_tryout_history_${user}` (filter `isVerified === true`) | Nilai TWK, TIU, TKP, Status Passing Grade (Lulus/Gagal), Pace per soal, 3 soal terlama. | `TO_VERIFIED` 🛡️ |
| **Simulasi CAT (Unverified)** | `cpns_tryout_history_${user}` (filter `isVerified === false`) | Nilai TWK, TIU, TKP, Validasi soal baru Q-Gen, akurasi, waktu pengerjaan. | `TO_UNVERIFIED` 🧪 |
| **Soal Latihan (Drill)** | `cpns_latihan_history_${user}` | Mode (Normal/Time Attack/Survival), Akurasi per subtopik (Numerik/Verbal/Figural/TWK), Rekor streak, Waktu per soal. | `LATIHAN_DRILL` 🎯 |
| **Quiz Interaktif** | `cpns_quiz_history_${user}` | Win Rate (Juara 1/Podium), Akurasi duel cepat, Skor arena, Kecepatan reaksi (Speed bonus). | `QUIZ_ARENA` ⚔️ |
| **Buku Cakaran HVS** | `cpns_canvas_meta_${user}` | Jumlah lembar cakaran terpakai, total coretan aktif. | `CANVAS_HVS` ✍️ |

---

## 🔍 3. Mekanisme Filter Dinamis (Data Source Filter)

Di bagian atas halaman Statistik Profil disediakan **Filter Bar Interaktif (Pill Button)**:
```
[ 🌐 Semua (Default) ]  [ ⏱️ Semua Try Out ]  [ 🛡️ TO Verified ]  [ 🧪 TO Unverified ]  [ 🎯 Soal Latihan ]  [ ⚔️ Quiz Arena ]
```

### Efek Perubahan Saat Filter Dipilih:
1. **Hero & Quick Stats (4 Kotak Atas)**:
   * **Semua**: Total soal selesai (semua mode), akurasi total gabungan, streak hari aktif, rekor survival.
   * **Try Out (Verified / Unverified)**: Jumlah sesi TO selesai, Passing Grade Rate (% lulus), Rata-rata Skor Total (Maks 550), Rata-rata Pace per soal.
   * **Soal Latihan**: Total butir drill dikerjakan, Akurasi drill (%), Rekor Survival tertinggi, Rekor Time Attack (3/5/10 menit).
   * **Quiz Arena**: Total duel diikuti, Win Rate Podium 1-3 (%), Akurasi menjawab live, Rata-rata waktu reaksi (detik).

2. **Radar Poligon 6 Dimensi (Spider Web)**:
   * Menyesuaikan nilai poligon 6 atribut (Numerik, Logika, Figural, TWK, TKP, Operasi Dasar) murni berdasarkan data dari filter yang aktif.

3. **Mastery Bars & Ambang Batas BKN**:
   * Menampilkan grafik bar capaian TWK, TIU, TKP terhadap ambang batas BKN. Jika filter berupa *Soal Latihan* atau *Quiz*, target disesuaikan menjadi persentase akurasi target (misal target > 80%).

4. **Diagnostik Taktis (Kekuatan & Kelemahan)**:
   * Mendeteksi subtopik terkuat dan terlemah secara spesifik di ranah tersebut. Misalnya: *Di TO Verified kuat di Deret Angka, tapi di Quiz Arena lemah karena terburu-buru waktu*.

5. **Daftar Riwayat Sesi & Pembahasan**:
   * Hanya menampilkan kartu riwayat yang relevan dengan filter yang dipilih, lengkap dengan badge warna sumber latihan.

---

## 💾 4. Arsitektur Penyimpanan & Schema Data Riwayat

### A. Format Riwayat Terpadu (Unified History Log)
Setiap sesi latihan, tryout, dan quiz merekam objek log standar:

```json
{
  "id": "sess_1732845600",
  "sourceType": "TO_VERIFIED", // "TO_VERIFIED" | "TO_UNVERIFIED" | "LATIHAN" | "QUIZ"
  "title": "TRY OUT SKD CASN 2027 - PART 29",
  "date": "2026-11-29T03:20:00Z",
  "totalQuestions": 110,
  "totalAnswered": 110,
  "correctCount": 89,
  "accuracyPercent": 80.9,
  "durationSeconds": 4500,
  "avgSecondsPerQuestion": 40.9,
  
  // Rincian Nilai SKD (khusus Try Out / Mode Campuran)
  "skdScores": {
    "twk": 95,
    "tiu": 130,
    "tkp": 182,
    "total": 407,
    "isPass": true
  },
  
  // Metadata Spesifik Mode
  "metadata": {
    "packageId": "TO_SKD_CASN_2027_PART_29",
    "isVerified": true,
    "drillMode": null, // "NORMAL" | "TIME_ATTACK" | "SURVIVAL"
    "quizRank": null   // 1 | 2 | 3 | dst.
  }
}
```

### B. Sinkronisasi Cloud Supabase
* Riwayat tiap sesi disimpan di `localStorage` per pengguna (`cpns_history_${username}`) dan di-push otomatis ke tabel Supabase `user_test_history` / `profiles` agar tersinkronisasi lintas perangkat (Laptop, HP, Tablet).

---

## 🎨 5. Tampilan UI / UX (Semi-Game RPG Feel)
* **Warna Badge Sumber**:
  * 🛡️ **TO Verified**: Hijau Emerald (`#0D9488` / `#10B981`) — Melambangkan standar resmi teruji.
  * 🧪 **TO Unverified**: Ungu Neon (`#8B5CF6`) — Melambangkan zona eksperimen & AI Q-Gen.
  * 🎯 **Soal Latihan**: Biru Elektrik (`#3B82F6`) — Melambangkan fokus & ketajaman drill.
  * ⚔️ **Quiz Arena**: Oranye Menyala (`#F97316`) — Melambangkan arena duel multiplayer.
* **Transisi Dinamis**: Ketika tab filter diklik, angka-angka statistik dan radar poligon melakukan transisi animasi halus (*smooth ease-in-out*), memberikan pengalaman visual yang hidup layaknya dashboard karakter game.

---

## ⚙️ 6. Fitur Pengaturan Akun (Ubah Username & Password)

Di halaman Profil & Statistik disediakan menu **"⚙️ Pengaturan Akun"** untuk memberikan privasi dan kustomisasi penuh kepada setiap pemain:

### A. Alur Kerja & Form Pengaturan
Modal interaktif dengan field:
1. **Nama Tampilan (Display Name)**: Nama yang muncul di leaderboard squad, sertifikat hasil tryout, dan kartu hero profil.
2. **Username Akun**: Digunakan saat form login (huruf kecil, angka, atau underscore tanpa spasi).
3. **Password Lama**: Konfirmasi keamanan untuk verifikasi kepemilikan akun.
4. **Password Baru & Konfirmasi**: Kata sandi baru (disimpan aman di `cpns_user_credentials`).

### B. Mekanisme Keamanan & Migrasi Data Otomatis
Jika pengguna mengubah **username**:
* **⚠️ ATURAN VALIDASI KEUNIKAN MUTLAK**: Sebelum memigrasi data, sistem **WAJIB** memvalidasi bahwa username baru:
  1. Bersifat unik (belum terdaftar di daftar anggota squad bawaan, akun kustom `cpns_custom_squad`, maupun di cloud database Supabase `isUsernameTakenInCloud`).
  2. Bukan username terlarang/sistem (`admin`, `administrator`, `root`, `system`, dsb).
  3. Memiliki format valid (minimal 3 karakter, huruf kecil, angka, underscore/titik/strip tanpa spasi).
  4. Jika username sudah digunakan orang lain, sistem wajib menolak dan menampilkan pesan peringatan.
* Sistem secara otomatis memindahkan seluruh riwayat belajar dari username lama ke username baru:
  * Profil EXP & Level (`cpns_profile_${new}`)
  * Riwayat Try Out & Pembahasan (`cpns_tryout_history_${new}` & `records`)
  * Rekor Survival & Time Attack (`cpns_survival_record_${new}`, dll.)
  * Riwayat Latihan Drill & Quiz Arena
  * Daftar Anggota Squad (`cpns_custom_squad` diperbarui secara real-time)
* Sesi login aktif (`cpns_auth_user`) langsung diperbarui tanpa memaksa pengguna mengulang proses dari awal.
* Sinkronisasi data ke cloud database Supabase diperbarui dengan username baru.

---

## 🎭 7. Koleksi 20 Avatar Hewan Karakter Semi-Game

Untuk membuat profil semakin hidup dan jauh dari kesan membosankan, telah tersedia **20 pilihan avatar hewan** dengan gaya visual 3D Pixar / Clay Animation yang lucu, keren, dan memiliki tema profesi/kostum jenaka:

1. 🐷 **Babi Tentara Tactical** (`avatar_01`) — Kapten Pertahanan SKD berhelm militer camo dan rompi taktis.
2. 🐰 **Kelinci Wisudawan** (`avatar_02`) — Sarjana Cumlaude NIP bertoga wisuda dan gulungan ijazah.
3. 🐱 **Kucing ASN Korpri** (`avatar_03`) — Abdi Negara Sejati berseragam batik Korpri PNS dan lanyard.
4. 🦆 **Bebek Detektif Sherlock** (`avatar_04`) — Penyelidik Silogisme bertopi deerstalker dan kaca pembesar.
5. 🐻 **Beruang Pemadam Kebakaran** (`avatar_05`) — Penyelamat Passing Grade berhelm pemadam dan selang air.
6. 🦊 **Rubah Hacker Cyberpunk** (`avatar_06`) — Master Algoritma TIU berhoodie neon, visor VR, dan laptop.
7. 🐼 **Panda Samurai Ronin** (`avatar_07`) — Pendekar Pedang Soal berikat kepala hachimaki dan katana kayu.
8. 🦁 **Singa Hakim Agung** (`avatar_08`) — Penegak Konstitusi TWK berjubah hakim hitam dan palu sidang.
9. 🐵 **Monyet Astronot NASA** (`avatar_09`) — Penjelajah Skor Tertinggi berhelm astronot dan bendera bintang.
10. 🐹 **Hamster Gamer Pro** (`avatar_10`) — Speedrunner CAT BKN berheadset telinga kucing dan gamepad.
11. 🐕 **Shiba Inu Pilot Penerbang** (`avatar_11`) — Kapten Formasi Impian berjaket kulit bomber dan goggle.
12. 🐧 **Penguin Masterchef** (`avatar_12`) — Peracik Strategi Nilai 550 bertopi koki, spatula emas, dan pancake.
13. 🐨 **Koala Dokter Bedah** (`avatar_13`) — Spesialis Bedah Soal HOTS berseragam tosca, stetoskop, dan masker.
14. 🐺 **Serigala Rockstar** (`avatar_14`) — Vokalis Semangat Belajar berjaket kulit punk dan gitar listrik.
15. 🦉 **Burung Hantu Profesor** (`avatar_15`) — Cendekiawan Arsip Soal bermonocle emas dan kitab rumus kuno.
16. 🐘 **Gajah Atlet Binaraga** (`avatar_16`) — Juara Stamina 100 Menit berheadband gym mengangkat barbel besi.
17. 🐸 **Katak Penyihir Wizard** (`avatar_17`) — Penyihir Kunci Jawaban bertopi sihir bintang dan tongkat kristal.
18. 🐯 **Harimau Bos Mafia** (`avatar_18`) — Penguasa Skor Tertinggi bertuxedo hitam elegan dan kacamata hitam.
19. 🐾 **Capybara Biksu Zen** (`avatar_19`) — Penguasa Ketenangan TKP bermeditasi dengan jeruk di kepalanya.
20. 🦆 **Platypus Agen Rahasia** (`avatar_20`) — Infiltrator Ambang Batas berfedora cokelat dan koper rahasia.

Seluruh file aset telah disimpan di direktori `Website/assets/avatars/` dan siap dipasang pada pemilih avatar profil pemain.

---

## 🏆 8. Sistem Lencana Pencapaian Berhadiah (*Achievements with Unlockable Rewards*)

Achievement tidak hanya menjadi pajangan visual, melainkan memiliki **Reward Nyata** yang memicu *dopamin* pemain untuk menaklukkan setiap tantangan belajar:

### Daftar Kategori Achievement & Reward:
1. 🧠 **TIU Grandmaster**
   * *Syarat*: Meraih akurasi TIU minimal 90% pada 3 sesi Try Out berturut-turut.
   * *Reward*: 
     * Gelar: `🧠 TIU Master`
     * Avatar Super Unik: `Cyber Dragon TIU (Naga Emas Logika)`
     * Bonus: `+500 EXP`
2. 🛡️ **Benteng Pilar Negara**
   * *Syarat*: Skor TWK konsisten di atas 120 poin pada 5 Try Out terverifikasi.
   * *Reward*:
     * Gelar: `🛡️ Benteng Konstitusi`
     * Avatar Super Unik: `Garuda Kesatria Pancasila`
     * Bonus: `+500 EXP`
3. 👑 **Duta Pelayanan Prima**
   * *Syarat*: Rata-rata poin TKP mencapai minimal 4.6 (skala 5) pada 3 Try Out penuh.
   * *Reward*:
     * Gelar: `👑 Duta Pelayanan Prima`
     * Bonus: `+400 EXP` & Frame Avatar Glowing Gold
4. ⚡ **Speed Demon**
   * *Syarat*: Menyelesaikan 1 sesi Try Out penuh dengan rata-rata kecepatan pengerjaan < 40 detik per butir soal dan lulus passing grade.
   * *Reward*:
     * Gelar: `⚡ Speed Demon`
     * Bonus: `+350 EXP`
5. 🔥 **Legenda Disiplin (30-Day Streak)**
   * *Syarat*: Belajar dan menyelesaikan minimal 1 sesi latihan setiap hari selama 30 hari berturut-turut tanpa putus.
   * *Reward*:
     * Gelar: `🔥 Pejuang Anti Lengah`
     * Avatar Super Unik: `Phoenix Api Keabadian`
     * Bonus: `+1.000 EXP`
6. ⚔️ **Raja Arena Quiz**
   * *Syarat*: Menjuarai peringkat 1 sebanyak 10 kali di Arena Quiz Multiplayer.
   * *Reward*:
     * Gelar: `⚔️ Gladiator Arena`
     * Bonus: `+600 EXP`
7. 🎯 **Penembak Jitu (Sharpshooter)**
   * *Syarat*: Akurasi 100% pada mode Survival mencapai streak minimal 25 soal tanpa salah.
   * *Reward*:
     * Gelar: `🎯 Sniper Soal HOTS`
     * Bonus: `+450 EXP`

---

## 🏷️ 9. Fitur Sematkan Gelar (*Equippable Player Titles*)

Pemain dapat mengoleksi dan menyematkan **1 Gelar Aktif (Equipped Title)** pilihan mereka untuk dipamerkan di seluruh penjuru aplikasi:

### A. Mekanisme Pemilihan Title di Profil
* Di halaman Profil & Statistik (atau modal Pengaturan Akun), terdapat bilah **"Pilih & Sematkan Gelar"**.
* Daftar gelar yang terkunci akan tampil abu-abu dengan info syarat pencapaian.
* Gelar yang sudah berhasil diraih dapat diklik tombol **"Sematkan (Equip)"**.

### B. Visibilitas Gelar di Berbagai Modul:
1. **Kartu Hero Profil**: Tampil mencolok tepat di bawah nama pengguna dengan lencana warna berkilau.
2. **Lobby & Arena Duel Quiz Multiplayer**:
   * Nama pemain di daftar peserta arena akan menampilkan gelar tersemat (misal: *Iqbal [🧠 TIU Master]*), membuat lawan tanding merasa segan!
   * Di layar podium juara quiz, gelar disorot di bawah piala.
3. **Papan Peringkat Squad (Leaderboard)**:
   * Kolom tabel menampilkan gelar aktif masing-masing anggota kelompok belajar.
4. **Sertifikat & Lembar Hasil Try Out**:
   * Gelar resmi tertera di header lembar evaluasi hasil pengerjaan CAT SKD.



