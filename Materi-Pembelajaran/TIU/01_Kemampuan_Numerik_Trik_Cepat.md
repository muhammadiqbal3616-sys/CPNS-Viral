# 🔢 Modul TIU: Kemampuan Numerik & Trik Cepat Hitung

> **Target Pembelajaran:** Mampu menyelesaikan soal kuantitatif dalam waktu rata-rata $\le 45$ detik dengan meminimalkan hitungan manual panjang.

---

## 1. Trik Hitung Cepat (Pecahan, Persen, & Aljabar Sederhana)

### A. Konversi Sakti Pecahan Istimewa
Hafalkan konversi dasar berikut di luar kepala untuk menghemat waktu:

| Pecahan | Nilai Desimal | Nilai Persen |
| :---: | :---: | :---: |
| $\frac{1}{2}$ | $0,5$ | $50\%$ |
| $\frac{1}{3}$ | $0,333...$ | $33,33\%$ |
| $\frac{2}{3}$ | $0,666...$ | $66,67\%$ |
| $\frac{1}{4}$ | $0,25$ | $25\%$ |
| $\frac{3}{4}$ | $0,75$ | $75\%$ |
| $\frac{1}{5}$ | $0,2$ | $20\%$ |
| $\frac{1}{6}$ | $0,166...$ | $16,67\%$ |
| $\frac{1}{8}$ | $0,125$ | $12,5\%$ |
| $\frac{3}{8}$ | $0,375$ | $37,5\%$ |
| $\frac{5}{8}$ | $0,625$ | $62,5\%$ |
| $\frac{1}{9}$ | $0,111...$ | $11,11\%$ |

> [!TIP]
> **Contoh Soal:** Hitung $37,5\% \times 640$.  
> **Cara Lambat:** $\frac{37,5}{100} \times 640$ (banyak koma dan perkalian panjang).  
> **Trik Cepat:** Ingat $37,5\% = \frac{3}{8}$. Maka: $\frac{3}{8} \times 640 = 3 \times 80 = \mathbf{240}$. Selesai dalam 5 detik!

---

### B. Rumus Bentuk Aljabar Istimewa
Soal CASN sering menguji bentuk aljabar yang tampak rumit, namun sebenarnya memiliki pola pemfaktoran:

1. **Selisih Dua Kuadrat:**
   $$a^2 - b^2 = (a + b)(a - b)$$
   *Contoh:* $78^2 - 22^2 = (78 + 22)(78 - 22) = 100 \times 56 = \mathbf{5.600}$.

2. **Kuadrat Sempurna:**
   $$(a + b)^2 = a^2 + 2ab + b^2$$
   $$(a - b)^2 = a^2 - 2ab + b^2$$

3. **Sifat Distributif:**
   $$(a \times c) + (b \times c) = (a + b) \times c$$
   *Contoh:* $(17 \times 43) + (83 \times 43) = (17 + 83) \times 43 = 100 \times 43 = \mathbf{4.300}$.

---

## 2. Deret Angka & Huruf

Kunci utama deret angka adalah **mencari pola langkah (selisih atau rasio)**:

```mermaid
flowchart TD
    A["Melihat Deret Angka"] --> B{"Apakah kenaikan/penurunan teratur?"}
    B -- Ya --> C["Pola 1 Larik (+, -, x, :)"]
    B -- Tidak teratur / naik-turun --> D{"Coba Pola Selang-Seling (Lompat)"}
    D -- Lompat 1 --> E["Pola Larik Ganjil & Genap"]
    D -- Lompat 2 --> F["Pola 3 Deret Terpisah"]
    B -- Selisih makin membesar --> G["Deret Bertingkat / Fibonacci / Kuadrat"]
```

### Tipe Pola Sering Muncul:
1. **Lompat 1 (Selang-seling):**
   - Barisan: $3, 10, 6, 12, 9, 14, \dots$
   - Pola 1 (posisi ganjil): $3 \xrightarrow{+3} 6 \xrightarrow{+3} 9 \xrightarrow{+3} \mathbf{12}$
   - Pola 2 (posisi genap): $10 \xrightarrow{+2} 12 \xrightarrow{+2} 14 \xrightarrow{+2} \mathbf{16}$
2. **Deret Fibonacci (Jumlah 2 suku sebelumnya):**
   - $2, 3, 5, 8, 13, 21, \dots \to (13 + 21 = \mathbf{34})$
3. **Deret Huruf:**
   - Ubah huruf ke angka urutan abjad ($A=1, B=2, \dots, Z=26$) agar lebih mudah melihat operasinya.

---

## 3. Perbandingan: Senilai vs Berbalik Nilai

| Jenis Perbandingan | Ciri Kasus | Hubungan Variabel | Rumus Cepat |
| :--- | :--- | :--- | :---: |
| **Senilai** | - Bensin vs Jarak tempuh<br>- Jumlah barang vs Total harga | Variabel A naik $\to$ Variabel B ikut naik | $\frac{A_1}{A_2} = \frac{B_1}{B_2}$ atau $A_1 \times B_2 = A_2 \times B_1$ |
| **Berbalik Nilai** | - Jumlah pekerja vs Waktu selesai<br>- Kecepatan vs Waktu tempuh | Variabel A naik $\to$ Variabel B turun | $A_1 \times B_1 = A_2 \times B_2$ atau $\frac{A_1}{A_2} = \frac{B_2}{B_1}$ |

> [!IMPORTANT]
> **Trik Kasus Pekerja Terhenti (Proyek Macet):**
> Jika proyek direncanakan $W$ hari oleh $P$ pekerja, namun setelah berjalan $w_1$ hari proyek **terhenti selama $h$ hari libur**, maka **tambahan pekerja ($P_{\text{tambah}}$)** yang dibutuhkan agar selesai tepat waktu:
> $$P_{\text{tambah}} = \frac{\text{Hari Terhenti } (h) \times \text{Pekerja Awal } (P)}{\text{Sisa Hari Tersedia } (W - w_1 - h)}$$

---

## 4. Aritmatika Sosial & Soal Cerita

### A. Kecepatan, Jarak, dan Waktu ($S = v \times t$)

1. **Berpapasan (Berangkat Bersamaan, Berlawanan Arah):**
   $$t_{\text{papasan}} = \frac{\text{Jarak Total}}{v_1 + v_2}$$

2. **Berpapasan (Waktu Berangkat Berbeda):**
   $$t_{\text{papasan}} = \frac{\text{Jarak Total} - \text{Selisih Jarak Awal}}{v_1 + v_2}$$

3. **Menyusul (Arah Sama, Orang ke-2 Berangkat Lebih Lambat):**
   $$t_{\text{susul}} = \frac{\text{Selisih Jarak Awal}}{v_2 - v_1}$$

---

### B. Kerja Bersama (Efisiensi Waktu)
Jika Orang A mampu menyelesaikan pekerjaan dalam $t_A$ hari dan Orang B dalam $t_B$ hari:
$$\frac{1}{t_{\text{total}}} = \frac{1}{t_A} + \frac{1}{t_B} \implies t_{\text{total}} = \frac{t_A \times t_B}{t_A + t_B}$$

*Contoh:* Jika Rian selesai 6 jam, Dimas selesai 3 jam. Jika berdua:
$$t_{\text{total}} = \frac{6 \times 3}{6 + 3} = \frac{18}{9} = \mathbf{2 \text{ jam}}$$

---

### C. Aritmatika Keuangan (Diskon Ganda & Untung/Rugi)
- **Diskon Bertingkat ($d_1\%$ lalu $d_2\%$):**
  $$\text{Diskon Total} = d_1 + d_2 - \left(\frac{d_1 \times d_2}{100}\right)\%$$
  *Contoh:* Diskon $50\% + 20\%$ **bukan** $70\%$, melainkan:
  $$50 + 20 - \frac{50 \times 20}{100} = 70 - 10 = \mathbf{60\%}$$

---

## 5. Tipe Soal Modern: Kecukupan Data (Data Sufficiency)
Soal jenis ini meminta Anda menentukan apakah pernyataan (1) dan (2) cukup untuk menjawab pertanyaan:

- **A.** Pernyataan (1) SAJA cukup, tetapi pernyataan (2) SAJA tidak cukup.
- **B.** Pernyataan (2) SAJA cukup, tetapi pernyataan (1) SAJA tidak cukup.
- **C.** DUA pernyataan BERSAMA-SAMA cukup, tetapi SATU pernyataan SAJA tidak cukup.
- **D.** Pernyataan (1) SAJA cukup dan pernyataan (2) SAJA cukup.
- **E.** Pernyataan (1) dan (2) TIDAK CUKUP.

> [!TIP]
> **Strategi Pengerjaan:**
> 1. Uji pernyataan (1) secara terpisah. Jika berhasil menemukan nilai tunggal yang pasti $\to$ Cukup.
> 2. Uji pernyataan (2) secara terpisah (lupakan info pernyataan 1).
> 3. Hanya gabungkan (1) dan (2) jika masing-masing berdiri sendiri ternyata tidak cukup.
