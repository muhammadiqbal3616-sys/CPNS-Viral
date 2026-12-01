# 📚 Bank Soal Try Out SKD CASN

Dokumen ini berisi indeks dan daftar seluruh bank soal Try Out SKD CASN (Privat Al Faiz) yang telah diekstrak dan dirapikan ke format Markdown per paket dan per subtes.

---

## 🗂️ Struktur Direktori
```
Bank-Soal/
├── README.md                # Indeks & daftar paket soal
├── raw/                     # Data asli format JSON dari API server
│   ├── TO_SKD_CASN_2027_PART_1.json
│   ├── TO_SKD_CASN_2027_PART_2.json
│   └── ...
├── markdown/                # Format siap baca & drill soal grup
│   ├── TO_SKD_CASN_2027_PART_1/
│   ├── TO_SKD_CASN_2027_PART_2/
│   ├── TO_SKD_CASN_2027_PART_3/
│   ├── TO_SKD_CASN_2027_PART_5/
│   ├── TO_SKD_CASN_2027_PART_6/
│   ├── TO_SKD_CASN_2027_PART_7/
│   ├── TO_SKD_CASN_2027_PART_27/
│   ├── TO_SKD_CASN_2027_PART_28/
│   └── TO_SKD_CASN_2027_PART_29/
└── scripts/                 # Otomasi pengambil data & konverter
    ├── ambil_to.ps1
    └── convert_to_markdown.ps1
```

---

## 📋 Daftar Paket & Akses Cepat

| Paket | File Gabungan (110 Soal) | TWK (30 Soal) | TIU (35 Soal) | TKP (45 Soal) |
|---|---|---|---|---|
| **Part 1** | [LENGKAP_110_SOAL.md](./markdown/TO_SKD_CASN_2027_PART_1/LENGKAP_110_SOAL.md) | [TWK](./markdown/TO_SKD_CASN_2027_PART_1/Tes_Wawasan_Kebangsaan.md) | [TIU](./markdown/TO_SKD_CASN_2027_PART_1/Tes_Intelegensi_Umum.md) | [TKP](./markdown/TO_SKD_CASN_2027_PART_1/Tes_Karakteristik_Pribadi.md) |
| **Part 2** | [LENGKAP_110_SOAL.md](./markdown/TO_SKD_CASN_2027_PART_2/LENGKAP_110_SOAL.md) | [TWK](./markdown/TO_SKD_CASN_2027_PART_2/Tes_Wawasan_Kebangsaan.md) | [TIU](./markdown/TO_SKD_CASN_2027_PART_2/Tes_Intelegensi_Umum.md) | [TKP](./markdown/TO_SKD_CASN_2027_PART_2/Tes_Karakteristik_Pribadi.md) |
| **Part 3** | [LENGKAP_110_SOAL.md](./markdown/TO_SKD_CASN_2027_PART_3/LENGKAP_110_SOAL.md) | [TWK](./markdown/TO_SKD_CASN_2027_PART_3/Tes_Wawasan_Kebangsaan.md) | [TIU](./markdown/TO_SKD_CASN_2027_PART_3/Tes_Intelegensi_Umum.md) | [TKP](./markdown/TO_SKD_CASN_2027_PART_3/Tes_Karakteristik_Pribadi.md) |
| **Part 5** | [LENGKAP_110_SOAL.md](./markdown/TO_SKD_CASN_2027_PART_5/LENGKAP_110_SOAL.md) | [TWK](./markdown/TO_SKD_CASN_2027_PART_5/Tes_Wawasan_Kebangsaan.md) | [TIU](./markdown/TO_SKD_CASN_2027_PART_5/Tes_Intelegensi_Umum.md) | [TKP](./markdown/TO_SKD_CASN_2027_PART_5/Tes_Karakteristik_Pribadi.md) |
| **Part 6** | [LENGKAP_110_SOAL.md](./markdown/TO_SKD_CASN_2027_PART_6/LENGKAP_110_SOAL.md) | [TWK](./markdown/TO_SKD_CASN_2027_PART_6/Tes_Wawasan_Kebangsaan.md) | [TIU](./markdown/TO_SKD_CASN_2027_PART_6/Tes_Intelegensi_Umum.md) | [TKP](./markdown/TO_SKD_CASN_2027_PART_6/Tes_Karakteristik_Pribadi.md) |
| **Part 7** | [LENGKAP_110_SOAL.md](./markdown/TO_SKD_CASN_2027_PART_7/LENGKAP_110_SOAL.md) | [TWK](./markdown/TO_SKD_CASN_2027_PART_7/Tes_Wawasan_Kebangsaan.md) | [TIU](./markdown/TO_SKD_CASN_2027_PART_7/Tes_Intelegensi_Umum.md) | [TKP](./markdown/TO_SKD_CASN_2027_PART_7/Tes_Karakteristik_Pribadi.md) |
| **Part 24** | [LENGKAP_110_SOAL.md](./markdown/TO_SKD_CASN_2027_PART_24/LENGKAP_110_SOAL.md) | [TWK](./markdown/TO_SKD_CASN_2027_PART_24/Tes_Wawasan_Kebangsaan.md) | [TIU](./markdown/TO_SKD_CASN_2027_PART_24/Tes_Intelegensi_Umum.md) | [TKP](./markdown/TO_SKD_CASN_2027_PART_24/Tes_Karakteristik_Pribadi.md) |
| **Part 25** | [LENGKAP_110_SOAL.md](./markdown/TO_SKD_CASN_2027_PART_25/LENGKAP_110_SOAL.md) | [TWK](./markdown/TO_SKD_CASN_2027_PART_25/Tes_Wawasan_Kebangsaan.md) | [TIU](./markdown/TO_SKD_CASN_2027_PART_25/Tes_Intelegensi_Umum.md) | [TKP](./markdown/TO_SKD_CASN_2027_PART_25/Tes_Karakteristik_Pribadi.md) |
| **Part 26** | [LENGKAP_110_SOAL.md](./markdown/TO_SKD_CASN_2027_PART_26/LENGKAP_110_SOAL.md) | [TWK](./markdown/TO_SKD_CASN_2027_PART_26/Tes_Wawasan_Kebangsaan.md) | [TIU](./markdown/TO_SKD_CASN_2027_PART_26/Tes_Intelegensi_Umum.md) | [TKP](./markdown/TO_SKD_CASN_2027_PART_26/Tes_Karakteristik_Pribadi.md) |
| **Part 27** | [LENGKAP_110_SOAL.md](./markdown/TO_SKD_CASN_2027_PART_27/LENGKAP_110_SOAL.md) | [TWK](./markdown/TO_SKD_CASN_2027_PART_27/Tes_Wawasan_Kebangsaan.md) | [TIU](./markdown/TO_SKD_CASN_2027_PART_27/Tes_Intelegensi_Umum.md) | [TKP](./markdown/TO_SKD_CASN_2027_PART_27/Tes_Karakteristik_Pribadi.md) |
| **Part 28** | [LENGKAP_110_SOAL.md](./markdown/TO_SKD_CASN_2027_PART_28/LENGKAP_110_SOAL.md) | [TWK](./markdown/TO_SKD_CASN_2027_PART_28/Tes_Wawasan_Kebangsaan.md) | [TIU](./markdown/TO_SKD_CASN_2027_PART_28/Tes_Intelegensi_Umum.md) | [TKP](./markdown/TO_SKD_CASN_2027_PART_28/Tes_Karakteristik_Pribadi.md) |
| **Part 29** | [LENGKAP_110_SOAL.md](./markdown/TO_SKD_CASN_2027_PART_29/LENGKAP_110_SOAL.md) | [TWK](./markdown/TO_SKD_CASN_2027_PART_29/Tes_Wawasan_Kebangsaan.md) | [TIU](./markdown/TO_SKD_CASN_2027_PART_29/Tes_Intelegensi_Umum.md) | [TKP](./markdown/TO_SKD_CASN_2027_PART_29/Tes_Karakteristik_Pribadi.md) |
| **Part 39 (🔥 HOTS)** | [LENGKAP_110_SOAL.md](./markdown/TO_SKD_CASN_2027_PART_39/LENGKAP_110_SOAL.md) | [TWK](./markdown/TO_SKD_CASN_2027_PART_39/Tes_Wawasan_Kebangsaan.md) | [TIU](./markdown/TO_SKD_CASN_2027_PART_39/Tes_Intelegensi_Umum.md) | [TKP](./markdown/TO_SKD_CASN_2027_PART_39/Tes_Karakteristik_Pribadi.md) |
| **Part 40 (🔥 HOTS)** | [LENGKAP_110_SOAL.md](./markdown/TO_SKD_CASN_2027_PART_40/LENGKAP_110_SOAL.md) | [TWK](./markdown/TO_SKD_CASN_2027_PART_40/Tes_Wawasan_Kebangsaan.md) | [TIU](./markdown/TO_SKD_CASN_2027_PART_40/Tes_Intelegensi_Umum.md) | [TKP](./markdown/TO_SKD_CASN_2027_PART_40/Tes_Karakteristik_Pribadi.md) |
| **Part 41 (🔥 HOTS)** | [LENGKAP_110_SOAL.md](./markdown/TO_SKD_CASN_2027_PART_41/LENGKAP_110_SOAL.md) | [TWK](./markdown/TO_SKD_CASN_2027_PART_41/Tes_Wawasan_Kebangsaan.md) | [TIU](./markdown/TO_SKD_CASN_2027_PART_41/Tes_Intelegensi_Umum.md) | [TKP](./markdown/TO_SKD_CASN_2027_PART_41/Tes_Karakteristik_Pribadi.md) |
| **Part 42 (🔥 HOTS)** | [LENGKAP_110_SOAL.md](./markdown/TO_SKD_CASN_2027_PART_42/LENGKAP_110_SOAL.md) | [TWK](./markdown/TO_SKD_CASN_2027_PART_42/Tes_Wawasan_Kebangsaan.md) | [TIU](./markdown/TO_SKD_CASN_2027_PART_42/Tes_Intelegensi_Umum.md) | [TKP](./markdown/TO_SKD_CASN_2027_PART_42/Tes_Karakteristik_Pribadi.md) |
| **Part 43 (🔥 HOTS)** | [LENGKAP_110_SOAL.md](./markdown/TO_SKD_CASN_2027_PART_43/LENGKAP_110_SOAL.md) | [TWK](./markdown/TO_SKD_CASN_2027_PART_43/Tes_Wawasan_Kebangsaan.md) | [TIU](./markdown/TO_SKD_CASN_2027_PART_43/Tes_Intelegensi_Umum.md) | [TKP](./markdown/TO_SKD_CASN_2027_PART_43/Tes_Karakteristik_Pribadi.md) |
| **Part 44 (🔥 HOTS)** | [LENGKAP_110_SOAL.md](./markdown/TO_SKD_CASN_2027_PART_44/LENGKAP_110_SOAL.md) | [TWK](./markdown/TO_SKD_CASN_2027_PART_44/Tes_Wawasan_Kebangsaan.md) | [TIU](./markdown/TO_SKD_CASN_2027_PART_44/Tes_Intelegensi_Umum.md) | [TKP](./markdown/TO_SKD_CASN_2027_PART_44/Tes_Karakteristik_Pribadi.md) |

---

## 💡 Fitur Unggulan Dokumen
1. **Interactive Toggle Spoiler**: Kunci jawaban dan teks pembahasan disembunyikan dalam `<details><summary>`, sehingga Anda dan teman grup bisa mengerjakan soal terlebih dahulu tanpa melihat jawaban.
2. **Gambar Figural & Tabel Terintegrasi**: Tautan gambar soal figural (analogi, ketidaksamaan, serial) tetap tampil langsung di dalam Markdown.
3. **Link Video Pembahasan**: Tersedia tautan langsung ke video pembahasan resmi dari bimbel.
