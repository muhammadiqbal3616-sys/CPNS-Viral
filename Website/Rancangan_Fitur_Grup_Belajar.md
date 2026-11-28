# Rancangan & Dokumentasi Fitur: Grup Belajar & Raid Boss Co-op (VIRAL CPNS SQUAD)

## 📌 1. Gambaran Umum
Fitur **Grup Belajar (Study Guild Hub)** adalah modul kolaboratif dan sosial yang mengubah persiapan belajar ujian CPNS menjadi pengalaman berbasis komunitas dan game RPG kooperatif (*co-op*). 

Setiap pengguna dapat:
1. Menjadi **Ketua Kelas (Owner)** dengan membentuk kelompok belajar mandiri (maksimal 30 anggota).
2. Bergabung ke kelompok teman melalui **Kode Undangan Unik 6 Digit** (contoh: `SQUAD-2027`).
3. Berpartisipasi dalam **Raid Boss Mingguan (The CPNS Titan)**, di mana setiap jawaban benar di Latihan Soal, Simulasi Tryout, dan Quiz memberikan *damage* ke HP Boss.
4. Menjalankan **Misi Harian Kolektif (Daily Quests)** dan menjaga **Group Study Streak**.
5. Berinteraksi di **Papan Pengumuman & Feed Diskusi Interaktif**:
   - Berbagi pertanyaan soal lengkap dengan pilihan ganda dan spoiler pembahasan.
   - Membagikan tiket mabar room **Quiz Arena** langsung dari lobby dengan tombol 1-klik untuk langsung join.
   - Diskusi santai, like kartu postingan, dan komentar *real-time*.

---

## 🏛️ 2. Struktur Navigasi & File Terkait

1. **Floating Dock Navigation**:
   - Ikon menu baru `<i class="fa-solid fa-users-rectangle"></i>` berlabel **"Grup Belajar"** diimplementasikan seragam di seluruh halaman:
     - `index.html` (Beranda)
     - `simulasi.html` (Simulasi CAT)
     - `latihan.html` (Latihan Soal Adaptif)
     - `quiz.html` (Quiz Arena Multiplayer)
     - `grup.html` (Grup Belajar & Komunitas - **Halaman Baru**)
     - `profil.html` (Profil & Statistik RPG)
     - `canvas.html` (Canvas HVS)
     - `admin.html` (Panel Admin Kontrol)

2. **File Modul Grup Belajar**:
   - `Website/grup.html` — Halaman visual utama (State Onboarding & State Group Hub).
   - `Website/grup.css` — Stylesheet tema hangat *warm-minimalist*, squircle cards, animasi pulse boss, dan layout responsif mobile & desktop.
   - `Website/grup.js` — Logika sinkronisasi data cloud/lokal, feed postingan, like, komentar, quest harian, dan manajemen anggota.

---

## 👥 3. Aturan Organisasi & Sistem Role Sekolah yang Unik

- **Maksimal Anggota**: 30 Orang per grup (ukuran ideal satu kelas intensif).
- **Pembagian Sistem Role**:

### A. Role Otoritas & Manajemen Penuh (Authority Roles)
1. 👑 **Kepala Sekolah (Owner)**:
   - Pemilik mutlak kelompok belajar (otomatis disematkan pada pembuat grup).
   - **Hak Istimewa Tertinggi**:
     - Mengubah nama grup belajar dan slogan/motto kelas.
     - Menyematkan **Gelar Grup (Equipped Title)** yang telah di-unlock dari pencapaian (*achievement*).
     - Memperbarui **Papan Pengumuman Sekolah**.
     - Mengangkat dan mencopot jabatan murid (termasuk mengganti atau mendemosikan Wakil Kepala Sekolah).
     - Mengeluarkan (*kick*) anggota yang melanggar ketertiban.
     - **Mentransfer Otoritas Kepala Sekolah** kepada anggota lain.
2. 🛡️ **Wakil Kepala Sekolah (Authority & Moderation)**:
   - Tangan kanan Kepala Sekolah dalam tata kelola harian.
   - **Hak Akses & Batasan Ketat**:
     - Memiliki hak resmi mengedit **Papan Pengumuman Sekolah**.
     - Membina dan mengelola role murid biasa (misal menjadikan Tentor, Bendahara, dll).
     - Menertibkan atau mengeluarkan murid biasa yang melanggar aturan.
     - **BATASAN PROTEKSI HUKUM**: Wakil Kepala Sekolah **DILARANG KERAS** dan **TIDAK MEMILIKI AKSES** untuk mencopot jabatan Kepala Sekolah, menendang Kepala Sekolah, mengubah nama grup, ataupun memindahkan kepemilikan grup!

### B. Role Fungsional & Gelar Unik Murid (Fun & Functional Roles)
*Catatan: Role berikut adalah gelar kehormatan dan fungsi peran sosial bagi anggota kelas:*
- 🎖️ **Ketua Kelas**: Pemimpin murid yang mengoordinasikan barisan belajar dan mengajak mabar Quiz Arena.
- 🎓 **Tentor**: Pakar materi & rumus cepat matematika (TIU) yang aktif membedah pembahasan soal.
- 💰 **Bendahara**: Penagih komitmen target harian & streak belajar tanpa jeda.
- 📝 **Sekretaris**: Pencatat rangkuman rumus penting, materi pilar negara (TWK), dan catatan trik cepat.
- 📸 **Tukang Foto**: Dokumentator mabar kuis, screenshot skor tryout, dan perayaan podium.
- 🚨 **Seksi Keamanan**: Satpam kelas pengingat jam belajar yang menertibkan kaum rebahan.
- 📚 **Kutu Buku**: Spesialis maraton drill 100 soal nonstop tanpa lelah.
- ⭐ **Maskot Kelas**: Penyemangat utama yang membakar moril skuad saat skor tryout sedang turun.
- 🎒 **Siswa (Murid Biasa)**: Pejuang NIP rajin yang berjuang tekun dan berproses bersama.

---

## 👾 4. Mekanisme Gamifikasi: Boss Harian Titan SKD (Daily Raid Co-op)

- **Formula Kuota Soal & Jatah Anggota**:
  - Total soal grup per hari = **$3 \times \text{jumlah anggota}$** ($3N$).
  - Setiap anggota memiliki jatah **3 butir soal per hari** yang mencakup **1 TWK, 1 TIU, dan 1 TKP**.
  - **Urutan Soal Acak (Shuffled)**: Soal dimunculkan secara acak (bisa TKP duluan, TWK, atau TIU) sehingga tidak monoton.
- **Formula Realistis HP Boss**:
  - **Hari Kerja (Senin – Kamis)**: Target **50%** dari total potensi damage kelas ($3N \times 100 \times 0.50$).
  - **Akhir Pekan (Jumat – Minggu)**: Target dinaikkan menjadi **65%** ($3N \times 100 \times 0.65$) dengan status **Weekend Enraged 🔥** (lebih menantang namun sangat seimbang dicapai oleh skuad).
- **Mode Overkill (Late Contributor Friendly)**:
  - Saat HP Boss sudah menyentuh angka 0 (kalah), anggota yang baru login siang atau malam hari **tetap bisa bertarung** menjawab 3 soal harian mereka.
  - Damage yang disumbangkan dicatat sebagai **Overkill Damage**, streak belajar harian tetap terjaga, dan EXP bonus tetap masuk ke brankas kelas.
- **Bonus Combo Streak Pertempuran**:
  - Jawaban benar ke-2 beruntun: **+50 DMG Bonus**.
  - Jawaban 3/3 benar semua: **PERFECT COMBO STRIKE! (+150 DMG Bonus & +100 EXP Bonus)**.
- **Absensi Pagi & Saku Power-Up**:
  - Hadir absen setiap hari menghadiahkan **2 kartu kekuatan acak** yang bisa dibawa bertarung:
    1. 💥 *Serangan Kritikal* (2x DMG).
    2. 🛡️ *Kesempatan Kedua* (Proteksi salah 1x).
    3. 🔍 *50:50 Hack* (Eliminasi 2 opsi salah).
    4. 💖 *Aura Pelayanan* (Kunci poin maksimal 5 / +150 DMG di TKP).
    5. ⚡ *Petir Berantai* (+50 splash DMG).
    6. 🧪 *Ramuan EXP* (+100 EXP grup instan).

---

## 🏆 5. Klasemen & Leaderboard Antar Grup Belajar (National League)

Tab **Statistik & Leaderboard** kini dilengkapi dengan **Klasemen Liga Antar Grup Belajar** yang memungkinkan kompetisi sehat antar seluruh kelompok belajar pejuang CPNS:

1. **Podium Top 3 Grup Nasional**:
   - Visual Podium dinamis dengan mahkota emas 👑 (Juara 1), perak 🥈 (Juara 2), dan perunggu 🥉 (Juara 3).
2. **4 Dimensi Metrik Peringkat (Multi-Leaderboard Filter)**:
   - ⚡ **Total EXP & Level Guild**: Mengukur progres kumulatif latihan dan quest seluruh anggota kelompok.
   - 🔥 **Study Streak Terpanjang**: Mengukur kekompakan dan konsistensi harian anggota dalam menjaga api belajar bersama tanpa jeda.
   - 👾 **Raid Boss Titan Slayer**: Total *hit damage* yang disumbangkan tim ke Boss Monster mingguan.
   - 🎯 **Rata-rata Skor Tryout CAT**: Mengukur akurasi dan standar kelulusan *passing grade* tryout anggota kelas.
3. **Sorotan Grup Pengguna (*My Group Highlight*)**:
   - Baris grup tempat pengguna bernaung disorot dengan border emas/peach dan badge khusus `(Grup Kamu)` sehingga pengguna langsung tahu posisi peringkat kelompoknya di tingkat nasional.
4. **Klasemen Internal Kelas**:
   - Tab switcher instan untuk memantau siapa anggota (pejuang) paling berkontribusi di dalam kelas sendiri.

---

## 🔗 5. Integrasi Lintas Fitur

### A. Quiz Arena $\rightarrow$ Feed Grup Belajar
- Di lobby kuis (`quiz.html`), tersedia tombol **"📢 Bagikan ke Grup Belajar"**.
- Sekali klik, sistem otomatis menerbitkan postingan berlabel **`[🎮 QUIZ ARENA LIVE]`** di feed kelas dengan menyertakan kode room dan mode permainan.
- Anggota lain yang melihat feed grup hanya perlu mengklik tombol **"Masuk Room"** untuk langsung menuju `quiz.html?join=<ROOM_CODE>` dan bergabung seketika.

### B. Latihan Soal $\rightarrow$ Feed Grup Belajar
- Di kotak pembahasan latihan soal (`latihan.html`), terdapat tombol **"💬 Bahas di Grup"**.
- Sekali klik, soal beserta pilihan gandanya langsung ter-post ke feed kelas dengan spoiler pembahasan yang bisa dibuka oleh rekan sekelas saat berdiskusi trik cepat.

---

## 🏆 6. Prestasi Grup (Achievements) & Gelar Sematan (Equipped Titles)

Grup belajar memiliki **Lemari Prestasi & Gelar** yang dapat dipantau bersama oleh seluruh anggota:
1. **Daftar Pencapaian (Achievements)**:
   - 👥 **Langkah Pertama**: Kumpulkan minimal 5 anggota $\rightarrow$ Membuka Gelar `🛡️ Benteng Pejuang`.
   - 🔥 **Kobaran Ambis**: Pertahankan streak 7 hari berturut-turut $\rightarrow$ Membuka Gelar `🔥 Skuad Pantang Rehat`.
   - ⚡ **Disiplin Baja Subuh**: Pertahankan streak 14 hari berturut-turut $\rightarrow$ Membuka Gelar `⚡ Pemburu NIP Kilat`.
   - 💥 **Hujan Meteor Titan**: Akumulasi total 30.000 damage ke Boss $\rightarrow$ Membuka Gelar `💣 Meriam Penghancur Soal`.
   - 🏰 **Sekolah Unggulan Elit**: Capai Guild Level 5 $\rightarrow$ Membuka Gelar `👑 Akademi Para Juara`.
   - 🎯 **Pasukan Nilai Tinggi**: Rata-rata skor tryout anggota $\ge 450$ $\rightarrow$ Membuka Gelar `🌟 Laskar Garuda Emas`.
   - 🏛️ **Batalyon Lengkap Penuh**: Kuota kelas 30 anggota penuh $\rightarrow$ Membuka Gelar `🏛️ Batalyon Penuh NIP`.
2. **Penyematan Gelar (Equipped Title)**:
   - Kepala Sekolah dapat memilih dan menyematkan salah satu gelar yang telah terbuka melalui modal pengaturan grup atau lemari prestasi.
   - Gelar yang disematkan tampil dengan animasi kilauan emas di banner grup, feed postingan, serta di Klasemen Liga Antar Grup Nasional.

---

## 🚪 7. Kebijakan Keluar dari Grup Belajar & Pembubaran

1. **Anggota Biasa & Wakil Kepala Sekolah**:
   - Dapat keluar dari kelompok belajar kapan saja melalui tombol **"Keluar dari Grup Belajar"** di menu Pengaturan. Riwayat kontribusi damage tetap tercatat di log kelompok.
2. **Kepala Sekolah (Owner)**:
   - Jika masih ada anggota lain di dalam kelompok, Kepala Sekolah **DILARANG KERAS** langsung keluar sebelum menyerahkan mandat kepemimpinan melalui fitur **"Transfer Otoritas Kepala Sekolah"**.
   - Jika Kepala Sekolah adalah satu-satunya anggota tersisa (1/30), saat keluar kelompok belajar otomatis **dibubarkan secara permanen** dari sistem.

---

## 🗄️ 8. Skema Database Supabase & Fallback Offline

Skema tabel SQL telah didefinisikan secara lengkap di `Website/supabase_schema.sql`:
1. `study_groups`: ID, Name, Code, Owner Username, Member Count, Max Members (30), Level, EXP, Streak, Announcement, Boss Data JSONB, Quests JSONB.
2. `group_members`: Group ID, Username, Display Name, Role, Contribution EXP.
3. `group_posts`: ID, Group ID, Author, Post Type (`general`, `question`, `quiz_invite`), Content, Attachment Data JSONB, Likes Count, Liked By JSONB.
4. `group_comments`: Post ID, Group ID, Author, Content, Timestamp.

*Catatan Keandalan*: Jika Supabase belum di-setup di perangkat baru atau offline, sistem secara otomatis menggunakan penyimpanan fallback browser (`localStorage`) sehingga seluruh fitur tetap berjalan 100% mulus tanpa error.
