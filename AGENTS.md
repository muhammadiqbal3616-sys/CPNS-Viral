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
