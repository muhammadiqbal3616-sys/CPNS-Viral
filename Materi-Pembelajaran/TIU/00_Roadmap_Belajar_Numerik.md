# 🗺️ Roadmap Pembelajaran Numerik: Dari Nol (Operasi Dasar) Hingga Soal TIU CPNS

> **Prinsip Utama:** Matematika adalah ilmu berjenjang. Anda **tidak bisa** memahami perbandingan atau aljabar jika perkalian dan pecahan belum tuntas. Kuasai tahap demi tahap secara berurutan sesuai rantai prasyarat di bawah ini.

---

## 🧭 Diagram Alur Belajar (Prerequisite Flow)

```mermaid
flowchart TD
    subgraph Level_0 ["LEVEL 0: PONDASI ARITMATIKA DASAR"]
        L0_1["1. Tambah & Kurang Bilangan Bulat<br>(Termasuk Bilangan Negatif)"] --> L0_2["2. Perkalian Metode Susun<br>& Trik Hafal Tabel 1-10"]
        L0_2 --> L0_3["3. Pembagian Bersusun (Porogapit)<br>(Trik angka nol di tengah)"]
    end

    subgraph Level_1 ["LEVEL 1: PECAHAN, DESIMAL & PERSEN"]
        L0_3 --> L1_1["4. FPB & KPK<br>(Pondasi Penyederhanaan)"]
        L1_1 --> L1_2["5. Pecahan Biasa & Campuran<br>(Tambah, Kurang, Kali, Bagi)"]
        L1_2 --> L1_3["6. Operasi Bilangan Desimal<br>(Aturan Geser Koma)"]
        L1_3 --> L1_4["7. Konversi Bentuk Satuan<br>(Pecahan ↔ Desimal ↔ Persen)"]
    end

    subgraph Level_2 ["LEVEL 2: ALJABAR DASAR & ESTIMASI"]
        L1_4 --> L2_1["8. Aturan Pindah Ruas Aljabar<br>(Mencari Nilai x Sederhana)"]
        L2_1 --> L2_2["9. Estimasi & Operasi Campuran<br>(Pecahan, Desimal, Persen)"]
    end

    subgraph Level_3 ["LEVEL 3: MATEMATIKA TERAPAN TIU"]
        L2_2 --> L3_1["10. Perbandingan Senilai & Berbalik Nilai"]
        L3_1 --> L3_2["11. Aritmatika Sosial<br>(Untung, Rugi, Diskon Bertingkat)"]
        L3_1 --> L3_3["12. Kecepatan, Jarak, dan Waktu<br>(Papasan & Menyusul)"]
        L3_1 --> L3_4["13. Beban Kerja Bersama<br>(Pekerja & Mesin)"]
        L2_1 --> L3_5["14. Himpunan & Soal Usia"]
    end

    subgraph Level_4 ["LEVEL 4: SOAL SKD TINGKAT LANJUT & DRILL CPNS"]
        L3_1 --> L4_1["15. Deret Angka & Pola Bilangan"]
        L3_1 --> L4_2["16. Pola Matriks Tabel Angka"]
        L3_2 --> L4_3["17. Kecukupan Data (Data Sufficiency)"]
        L3_3 --> L4_4["18. Latihan Soal Simulasi Timer (< 50 Detik)"]
    end
```

---

## 📋 Tabel Rinci Jenjang & Prasyarat

| Jenjang | Topik Utama | Mengapa Ini Wajib Dikuasai Dulu? (Prasyarat) | Dokumen Modul |
| :---: | :--- | :--- | :--- |
| **Level 0** | **Operasi Bilangan Dasar**<br>- Tambah/Kurang Bilangan Negatif<br>- Perkalian Susun<br>- Pembagian Bersusun (Porogapit) | Pondasi dari semua matematika. Tanpa ini, menghitung pecahan atau soal cerita akan macet total. | [00_Matematika_Dasar_Operasi_Hitung.md](file:///c:/Users/iqbalandimuh/Documents/AI%20Space/10-Persiapan-CPNS/Belajar/Materi-Pembelajaran/TIU/00_Matematika_Dasar_Operasi_Hitung.md) |
| **Level 1** | **Pecahan, Desimal & Persen**<br>- Penjumlahan/Pengurangan Pecahan (KPK)<br>- Perkalian & Pembagian Pecahan<br>- Operasi Desimal & Aturan Koma<br>- Hubungan Pecahan ke Persen | Soal TIU 70% melibatkan angka desimal atau persentase. Tidak bisa lanjut ke perbandingan dan diskon jika belum paham pecahan. | [00_Matematika_Dasar_Operasi_Hitung.md](file:///c:/Users/iqbalandimuh/Documents/AI%20Space/10-Persiapan-CPNS/Belajar/Materi-Pembelajaran/TIU/00_Matematika_Dasar_Operasi_Hitung.md) |
| **Level 2** | **Aljabar Dasar & Estimasi Hitung**<br>- Persamaan linear sederhana ($2x + 5 = 15$)<br>- Estimasi cepat perkalian & pembagian besar | Hampir semua rumus soal cerita (umur, kecepatan, untung rugi) diselesaikan dengan membentuk variabel $x$ dan pembulatan cepat. | [01_Kemampuan_Numerik_Trik_Cepat.md](file:///c:/Users/iqbalandimuh/Documents/AI%20Space/10-Persiapan-CPNS/Belajar/Materi-Pembelajaran/TIU/01_Kemampuan_Numerik_Trik_Cepat.md) |
| **Level 3** | **Matematika Terapan (Soal Cerita)**<br>- Perbandingan Senilai & Berbalik Nilai<br>- Kecepatan, Jarak, Waktu<br>- Aritmatika Sosial (Diskon, Laba/Rugi)<br>- Pekerja Bersama | Merupakan tipe soal cerita dengan bobot tertinggi di SKD TIU (minimal 5–8 soal per ujian). | [01_Kemampuan_Numerik_Trik_Cepat.md](file:///c:/Users/iqbalandimuh/Documents/AI%20Space/10-Persiapan-CPNS/Belajar/Materi-Pembelajaran/TIU/01_Kemampuan_Numerik_Trik_Cepat.md) |
| **Level 4** | **Pola Angka & Trik Cepat CPNS**<br>- Deret Angka (1 larik, selang-seling, kombinasi)<br>- Pola Gambar/Tabel Angka<br>- Kecukupan Data (Pernyataan 1 & 2) | Tahap pemantapan kecepatan pengerjaan target $\le 45$ detik per butir soal. | [01_Kemampuan_Numerik_Trik_Cepat.md](file:///c:/Users/iqbalandimuh/Documents/AI%20Space/10-Persiapan-CPNS/Belajar/Materi-Pembelajaran/TIU/01_Kemampuan_Numerik_Trik_Cepat.md) |

---

## 🎯 Panduan untuk Mentor / Pemimpin Kelompok Belajar

1. **Uji Diagnostik Awal:**
   - Sebelum memberikan soal CPNS, berikan 5 soal dasar:
     1. $-7 - (-12) = \dots$
     2. $425 \times 23$ (hitung susun)
     3. $618 \div 6$ (banyak yang keliru menjawab $13$, jawaban benar $103$)
     4. $\frac{2}{3} + \frac{3}{5} = \dots$
     5. $0,4 \times 0,02 = \dots$
   - Jika anggota kelompok masih ragu pada soal di atas, **tahan dulu** pemberian soal tryout CPNS. Selesaikan **Level 0 dan Level 1** terlebih dahulu selama 2-3 hari.
2. **Kunci Sukses Mengajar Teman yang Takut Matematika:**
   - Hilangkan rasa malu/minder. Mulai dari analogi uang atau kehidupan nyata.
   - Ajarkan langkah visual (langkah 1-2-3 yang baku).
