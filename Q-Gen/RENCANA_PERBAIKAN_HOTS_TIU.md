# Rencana Perbaikan Bank Soal Unverified HOTS TIU (Part 1–3)

**Tanggal Dicatat:** 6 Desember 2026  
**Target Paket:** `TO_UNVERIFIED_HOTS_TIU_01`, `TO_UNVERIFIED_HOTS_TIU_02`, `TO_UNVERIFIED_HOTS_TIU_03` (dan sinkronisasi ke `Website/unverified_drill_bank.js` serta `Website/packages/`).

---

## Daftar Perbaikan Wajib

### 1. Part 1 — Nomor 18 (Deret Angka Ambigu)
- **Temuan:** Deret `6, 18, 14, 42, 34, 102, ...` memiliki pola pengurangan yang baru muncul 2 kali (`-4`, `-8`), sehingga ambigu antara:
  - Aritmetika (`-4, -8, -12`) → `102 - 12 = 90` (Opsi B — Kunci)
  - Geometri (`-4, -8, -16`) → `102 - 16 = 86` (Opsi A — juga valid secara matematis!)
- **Tindakan Perbaikan:**
  - Perpanjang deret 1–2 suku lagi (atau ubah pola) sehingga hanya ada **1 pola tunggal yang pasti**, dan pastikan **tidak ada opsi pengecoh** yang merupakan hasil dari pola matematis alternatif yang valid.
  - Audit juga soal deret lainnya di Part 1, Part 2, dan Part 3 agar 100% bebas ambiguitas.

### 2. Part 1 — Nomor 8 (Soal Rute Kurir Gudang A → F)
- **Temuan:** Pembahasan saat ini hanya berupa teks daftar rute tanpa visualisasi graf.
- **Tindakan Perbaikan:**
  - Buat **gambar ilustrasi graf berarah (SVG)** yang bersih dan jelas menampilkan simpul `A, B, C, D, E, F` beserta panah jalur satu arah, lalu sematkan langsung di dalam kotak pembahasan soal agar pelajar bisa langsung melihat simulasi 5 rutenya secara visual.

### 3. Standar Baru Pembahasan 2 Lapis (Lengkap & Ringkas)
- **Temuan:** Beberapa pembahasan masih terlalu singkat (hanya 1–2 baris).
- **Tindakan Perbaikan:**
  - Terapkan format **Pembahasan 2 Lapis** pada seluruh soal Unverified HOTS TIU (Part 1–3) dan jadikan standar tetap di skill `q-gen`:
    1. **Pembahasan Soal (Step-by-step & Trik Cepat):** Alur penyelesaian yang jelas, ringkas, dan langsung ke inti.
    2. **Pondasi Materi / Teori Terkait:** Penjelasan singkat konsep dasar yang dipakai (contoh: *Hukum De Morgan*, *Modus Tollens/Ponens*, *Prinsip Graf Berarah / Penjumlahan Jalur*, *Perbandingan Berbalik Nilai*, dll.) agar pelajar paham akarnya, bukan sekadar hafal jawaban.
  - **Aturan Bahasa ("Dibumikan"):** Gunakan bahasa yang sederhana, ramah, dan mudah dicerna oleh orang awam — hindari bahasa yang terlalu kaku atau melangit. Jika menyebut istilah/teori (misal *De Morgan*, *Kontraposisi*, *Invers*), langsung jelaskan artinya dengan bahasa sehari-hari yang gampang dipahami.

---

## Catatan Database
- **Tidak diperlukan perubahan struktur database (Supabase).** Seluruh perbaikan berada di konten file soal & pembahasan (`Bank-Soal/`, `Website/packages/`, dan `Website/unverified_drill_bank.js`).
