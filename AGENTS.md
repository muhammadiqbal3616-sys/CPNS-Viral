# Persiapan CPNS (Belajar & Bank Soal) - Agent Context & Rules

## 📌 Gambaran Proyek
Workspace ini didedikasikan untuk persiapan belajar dan drill soal seleksi CPNS (Seleksi Kompetensi Dasar / SKD & Seleksi Kompetensi Bidang / SKB) bagi Iqbal.

## 🗂️ Cakupan Materi SKD
1. **TWK (Tes Wawasan Kebangsaan)**:
   - Nasionalisme, Integritas, Bela Negara, Pilar Negara (Pancasila, UUD 1945, NKRI, Bhinneka Tunggal Ika), Bahasa Indonesia.
2. **TIU (Tes Inteligensia Umum)**:
   - Kemampuan Verbal (Analogi, Silogisme, Analitis).
   - Kemampuan Numerik (Berhitung cepat, Deret angka, Perbandingan kuantitatif, Soal cerita matematika).
   - Kemampuan Figural (Analogi gambar, Ketidaksamaan, Serial gambar).
3. **TKP (Tes Karakteristik Pribadi)**:
   - Pelayanan publik, Jejaring kerja, Sosial budaya, TIK, Profesionalisme, Anti radikalisme (Skala skor 1-5).

## 🤖 Peran & Tugas Agen
- Membantu penyusunan bank soal, pembahasan materi dan trik cepat matematika (TIU).
- Membuat modul ringkasan materi TWK dan penalaran TKP.
- Mengembangkan web simulasi atau kuis interaktif di folder `Website/` jika diperlukan.
- **Q-Gen Engine**: Menggunakan skill `q-gen` untuk men-generate soal baru dengan selalu menginspeksi direktori `Bank-Soal/` secara dinamis agar gaya dan kualitas soal selalu sinkron dengan bank soal terbaru. Seluruh hasil generate disimpan di folder `Q-Gen/`.

## 👥 Aturan Standar Akun, Autentikasi, dan Grup Belajar (Global Rules)
1. **Keunikan Username (Strictly Unique)**:
   - Setiap akun di website ini **WAJIB** memiliki username yang unik (case-insensitive). Tidak boleh ada username kembar antara akun bawaan squad, akun kustom, maupun di cloud Supabase.
   - Kata kunci sistem (`admin`, `administrator`, `root`, `superuser`, `system`, dll) dilarang digunakan oleh akun pengguna.
   - **MANDAT UNTUK TIM MODUL PROFIL STATISTIK (`profil.js` & `profil.html`)**: Ketika pengguna mengganti username mereka di form pengaturan akun, sistem **WAJIB** melakukan validasi keunikan username sebelum menyimpan perubahan atau memigrasi data riwayat belajar. Tolak jika username baru sudah dipakai pengguna lain!
2. **Kewenangan Administrator Terhadap Password**:
   - Administrator memiliki wewenang untuk melihat status dan mengganti/me-reset password akun pengguna lain melalui panel admin (`Website/admin.html`).
   - Perubahan password oleh admin langsung tersinkronisasi ke `cpns_user_credentials` dan database cloud Supabase (`profiles.password`), sehingga berlaku di seluruh perangkat.
3. **Konsep Grup Belajar (Study Groups - Opsional)**:
   - Website dirancang untuk mendukung grup belajar mandiri.
   - Setiap pengguna memiliki atribut grup belajar (`study_group` / `studyGroup`), tetapi sifatnya **opsional** (boleh kosong jika ingin belajar sendiri tanpa kelompok).
   - Di panel admin disediakan pemantauan **Daftar Grup Belajar** yang memuat nama kelompok, kode akses, jumlah anggota, dan identitas **Owner (Pemilik Grup)**. Fitur pembentukan grup baru oleh pengguna akan dikembangkan bertahap.
