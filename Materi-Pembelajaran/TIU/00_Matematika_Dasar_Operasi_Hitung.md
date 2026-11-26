# 🧮 Modul Matematika Dasar: Panduan Hitung Dari Nol

> **Tujuan Modul:** Modul ini disusun khusus bagi rekan belajar yang belum lancar atau lupa cara berhitung manual (tambah, kurang, kali, bagi susun, pecahan, dan desimal) tanpa kalkulator.

---

## 1. Operasi Bilangan Positif & Negatif (+ dan -)

Bayangkan tanda **positif (+)** sebagai **Uang Milik Sendiri**, dan tanda **negatif (-)** sebagai **Hutang**.

### A. Penjumlahan dan Pengurangan
1. **Tanda Sama $\to$ Angka Dijumlahkan, Tanda Tetap:**
   - $5 + 3 = 8$ (Punya uang 5, dapat lagi 3 = Punya 8)
   - $-5 - 3 = -8$ (Punya hutang 5, hutang lagi 3 = Total hutang 8)
2. **Tanda Beda $\to$ Angka Besar Dikurangi Angka Kecil, Ikuti Tanda Angka Terbesar:**
   - $-8 + 5 = -3$ (Hutang 8, dibayar 5 = Masih hutang 3)
   - $12 - 7 = 5$ (Punya uang 12, bayar hutang 7 = Sisa uang 5)
3. **Pertemuan Dua Tanda Bersamaan:**
   - **Tanda Kembar Bertemu $\to$ Berubah Jadi Tambah (+):**  
     $a - (-b) = a + b$  
     *Contoh:* $7 - (-5) = 7 + 5 = 12$
   - **Tanda Beda Bertemu $\to$ Berubah Jadi Kurang (-):**  
     $a + (-b) = a - b$  
     *Contoh:* $9 + (-4) = 9 - 4 = 5$

---

### B. Perkalian dan Pembagian Tanda
Aturan ini sangat sederhana:
- **Tanda Sama Hasilnya Positif (+):**
  - $(+) \times (+) = (+)$  contoh: $4 \times 3 = 12$
  - $(-) \times (-) = (+)$  contoh: $(-4) \times (-3) = 12$
- **Tanda Beda Hasilnya Negatif (-):**
  - $(+) \times (-) = (-)$  contoh: $4 \times (-3) = -12$
  - $(-) \times (+) = (-)$  contoh: $(-4) \times 3 = -12$
*(Aturan yang persis sama berlaku untuk pembagian: $-20 \div 4 = -5$, dan $-20 \div -4 = 5$)*.

---

## 2. Perkalian Metode Susun Panjang & Pendek

Jika harus mengalikan bilangan 2 digit atau lebih tanpa kalkulator, gunakan metode susun ke bawah.

### Contoh: Hitung $34 \times 26$

Langkah penyusunan:
```text
      34
      26
     --- x
     204   <-- Hasil dari 34 x 6  (4x6 = 24 simpan 2, 3x6 = 18 + 2 = 20)
     68    <-- Hasil dari 34 x 2  (Tulis MAJU 1 langkah ke kiri: 4x2 = 8, 3x2 = 6)
     --- +
     884
```

> [!TIP]
> **Trik Penting:** Saat mengalikan angka baris kedua (angka puluhan yaitu 2), tempatkan hasilnya bergeser 1 digit ke kiri (di bawah angka puluhan).

---

## 3. Pembagian Bersusun (Porogapit)

Banyak peserta tes gagal di bagian ini karena lupa langkah atau salah meletakkan angka nol.

### Mantra 4 Langkah Porogapit:
$$\text{BAGI} \longrightarrow \text{KALI} \longrightarrow \text{KURANG} \longrightarrow \text{TURUNKAN 1 ANGKA}$$

---

### Contoh 1: Kasus Normal ($756 \div 3$)

```text
       252
     +-----
   3 | 756
       6      <-- (7 : 3 = 2, lalu 2 x 3 = 6)
       --- -
       15     <-- (7 - 6 = 1, turunkan angka 5)
       15     <-- (15 : 3 = 5, lalu 5 x 3 = 15)
       --- -
        06    <-- (15 - 15 = 0, turunkan angka 6)
         6    <-- (6 : 3 = 2, lalu 2 x 3 = 6)
       --- -
         0    <-- Selesai! Hasil = 252.
```

---

### Contoh 2: Kasus "Jebakan Angka Nol" ($618 \div 6$)
> [!WARNING]
> **Kesalahan Fatal yang Sering Terjadi:** Banyak orang menjawab $13$. Jawaban yang benar adalah **$103$**.

Mari kita bedah langkah yang benar:
```text
       103
     +-----
   6 | 618
       6      <-- (6 : 6 = 1, lalu 1 x 6 = 6)
       --- -
       01     <-- (6 - 6 = 0, TURUNKAN 1 ANGKA saja: yaitu angka 1)
```
> **Aturan Emas:** Setelah menurunkan angka 1, angka 1 **HARUS DIBAGI DULU** dengan 6!  
> $1 \div 6 = \mathbf{0}$ (tulis angka 0 di atas!).
```text
       103
     +-----
   6 | 618
       6
       --- -
        1
        0     <-- (0 x 6 = 0)
       --- -
        18    <-- (1 - 0 = 1, baru TURUNKAN angka berikutnya: angka 8)
        18    <-- (18 : 6 = 3, lalu 3 x 6 = 18)
       --- -
         0    <-- Selesai! Hasil = 103.
```

---

## 4. Operasi Pecahan

Pecahan terdiri dari:
$$\frac{\text{Pembilang (Atas)}}{\text{Penyebut (Bawah)}}$$

---

### A. Penjumlahan & Pengurangan Pecahan
> **Syarat Mutlak:** Penyebut (bagian bawah) **HARUS SAMA**. Jika belum sama, samakan dulu!

#### Metode Cepat: "Kali Silang (Metode Kupu-Kupu)"
Sangat cepat untuk 2 pecahan tanpa perlu pusing mencari KPK:
$$\frac{a}{b} + \frac{c}{d} = \frac{(a \times d) + (b \times c)}{b \times d}$$

**Contoh 1:** Hitung $\frac{2}{3} + \frac{1}{4}$
- Atas kiri kali bawah kanan: $2 \times 4 = 8$
- Bawah kiri kali atas kanan: $3 \times 1 = 3$
- Jumlahkan bagian atas: $8 + 3 = 11$
- Kalikan penyebut: $3 \times 4 = 12$
- **Hasil:** $\mathbf{\frac{11}{12}}$

**Contoh 2:** Hitung $\frac{4}{5} - \frac{1}{2}$
$$\frac{(4 \times 2) - (5 \times 1)}{5 \times 2} = \frac{8 - 5}{10} = \mathbf{\frac{3}{10}}$$

---

### B. Perkalian Pecahan
> **Aturan:** Atas kali atas, bawah kali bawah. (TIDAK PERLU menyamakan penyebut!).

$$\frac{a}{b} \times \frac{c}{d} = \frac{a \times c}{b \times d}$$

**Contoh:** $\frac{2}{3} \times \frac{5}{7} = \frac{2 \times 5}{3 \times 7} = \mathbf{\frac{10}{21}}$

> [!TIP]
> **Trik Coret Sederhana:** Jika ada angka atas dan bawah yang bisa dibagi angka yang sama, coret dulu sebelum dikali.  
> *Contoh:* $\frac{4}{9} \times \frac{3}{8} = \frac{1}{3} \times \frac{1}{2} = \mathbf{\frac{1}{6}}$ (4 dan 8 dicoret bagi 4; 3 dan 9 dicoret bagi 3).

---

### C. Pembagian Pecahan
> **Mantra Sakti:** "Tanda BAGI berubah jadi KALI, lalu PECAHAN KEDUA DIBALIK (atas ke bawah, bawah ke atas)".

$$\frac{a}{b} \div \frac{c}{d} = \frac{a}{b} \times \frac{d}{c}$$

**Contoh:** Hitung $\frac{3}{4} \div \frac{2}{5}$
$$\frac{3}{4} \times \frac{5}{2} = \frac{3 \times 5}{4 \times 2} = \mathbf{\frac{15}{8}} = 1\frac{7}{8}$$

---

## 5. Operasi Bilangan Desimal (Koma)

### A. Penjumlahan & Pengurangan Desimal
> **Kunci:** LURUSKAN TANDA KOMA secara vertikal!

Hitung $14,25 + 3,8$:
```text
   14,25
    3,80   <-- (Boleh tambah angka 0 di belakang agar sejajar)
   ----- +
   18,05
```

---

### B. Perkalian Desimal
> **Trik:** Abaikan dulu semua koma, kalikan seperti bilangan biasa, lalu hitung total angka di belakang koma dari kedua bilangan.

Hitung $0,15 \times 0,3$:
1. Abaikan koma: $15 \times 3 = 45$.
2. Hitung jumlah desimal:
   - $0,15 \to 2$ angka di belakang koma.
   - $0,3 \to 1$ angka di belakang koma.
   - Total $= 2 + 1 = 3$ angka di belakang koma.
3. Geser koma mundur 3 langkah dari 45:
   $45 \longrightarrow 0,045$.
4. **Hasil:** $\mathbf{0,045}$.

---

### C. Pembagian Desimal
> **Trik:** Geser koma ke kanan pada kedua bilangan sampai bilangan pembagi (angka di kanan) menjadi bilangan bulat utuh.

Hitung $4,8 \div 0,12$:
- Geser koma 2 kali ke kanan pada kedua angka:
  - $0,12 \xrightarrow{\text{geser 2}} 12$
  - $4,8 \xrightarrow{\text{geser 2}} 480$
- Maka soal berubah menjadi: $480 \div 12 = \mathbf{40}$. Sangat mudah!

---

## 6. Persentase (%)

Persen artinya **per seratus** ($\div 100$).
- $25\% = \frac{25}{100} = \frac{1}{4} = 0,25$
- $70\% = \frac{70}{100} = \frac{7}{10} = 0,7$

### Mencari Nilai Persen dari Suatu Angka:
"Hitung $15\%$ dari $200$":
$$\frac{15}{100} \times 200 = 15 \times 2 = \mathbf{30}$$

### Mengubah Pecahan Menjadi Persen:
"Ubah $\frac{3}{5}$ menjadi persen":
$$\frac{3}{5} \times 100\% = \frac{300}{5}\% = \mathbf{60\%}$$

---

## 🏋️ Lembar Latihan Mandiri (Untuk Drill Anggota Kelompok)

Coba kerjakan 6 soal berikut tanpa kalkulator:
1. $-15 - (-23) + (-8) = \dots$
2. $56 \times 34 = \dots$
3. $824 \div 4 = \dots$
4. $\frac{3}{5} + \frac{2}{7} = \dots$
5. $\frac{4}{9} \div \frac{8}{3} = \dots$
6. $0,25 \times 0,04 = \dots$

<details>
<summary><b>🔍 Kunci Jawaban Latihan Mandiri (Klik untuk membuka)</b></summary>

1. $-15 + 23 - 8 = 8 - 8 = \mathbf{0}$
2. $56 \times 34 = \mathbf{1.904}$
3. $824 \div 4 = \mathbf{206}$ *(ingat aturan nol di tengah saat turunkan 2)*
4. $\frac{(3 \times 7) + (5 \times 2)}{5 \times 7} = \frac{21 + 10}{35} = \mathbf{\frac{31}{35}}$
5. $\frac{4}{9} \times \frac{3}{8} = \frac{1}{3} \times \frac{1}{2} = \mathbf{\frac{1}{6}}$
6. $25 \times 4 = 100$; total 4 angka di belakang koma $\to \mathbf{0,01}$
</details>
