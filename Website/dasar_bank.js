// Bank Soal Matematika Dasar (Operasi Bersusun & Pecahan Dasar)
// VIRAL CPNS SQUAD
const DASAR_DRILL_QUESTIONS = [
  {
    "id": 900001,
    "no": 1,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "penjumlahan",
    "subKategoriNama": "Penjumlahan Bersusun",
    "pertanyaan": "<p>Berapakah hasil dari penjumlahan bersusun berikut?<br /><strong>348 + 279 = ...</strong></p>",
    "pilihan": [
      "<p>617</p>",
      "<p>627</p>",
      "<p>637</p>",
      "<p>717</p>",
      "<p>727</p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➕ Langkah Operasi Penjumlahan Bersusun:</div>\n        <pre class=\"bersusun-calc\">\n    ¹ ¹     ← Angka simpanan\n    3 4 8\n    2 7 9\n  --------- +\n    6 2 7\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li><strong>Digit Satuan (kanan):</strong> 8 + 9 = 17. Tulis <strong>7</strong> di posisi satuan, simpan <strong>1</strong> di atas puluhan.</li>\n          <li><strong>Digit Puluhan:</strong> 1 (simpanan) + 4 + 7 = 12. Tulis <strong>2</strong> di posisi puluhan, simpan <strong>1</strong> di atas ratusan.</li>\n          <li><strong>Digit Ratusan:</strong> 1 (simpanan) + 3 + 2 = 6. Tulis <strong>6</strong> di posisi ratusan.</li>\n          <li><strong>Hasil Akhir:</strong> <strong>627</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (627)</strong></p>\n    "
  },
  {
    "id": 900002,
    "no": 2,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "penjumlahan",
    "subKategoriNama": "Penjumlahan Bersusun",
    "pertanyaan": "<p>Hitunglah hasil operasi penjumlahan bersusun berikut:<br /><strong>586 + 748 = ...</strong></p>",
    "pilihan": [
      "<p>1.234</p>",
      "<p>1.324</p>",
      "<p>1.334</p>",
      "<p>1.344</p>",
      "<p>1.434</p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➕ Langkah Operasi Penjumlahan Bersusun:</div>\n        <pre class=\"bersusun-calc\">\n    ¹ ¹ ¹   ← Angka simpanan\n    0 5 8 6\n    0 7 4 8\n  ----------- +\n    1 3 3 4\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li><strong>Satuan:</strong> 6 + 8 = 14. Tulis <strong>4</strong>, simpan <strong>1</strong> ke puluhan.</li>\n          <li><strong>Puluhan:</strong> 1 + 8 + 4 = 13. Tulis <strong>3</strong>, simpan <strong>1</strong> ke ratusan.</li>\n          <li><strong>Ratusan:</strong> 1 + 5 + 7 = 13. Tulis <strong>3</strong>, simpan <strong>1</strong> ke ribuan.</li>\n          <li><strong>Ribuan:</strong> 1 + 0 = <strong>1</strong>.</li>\n          <li><strong>Hasil Akhir:</strong> <strong>1.334</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (1.334)</strong></p>\n    "
  },
  {
    "id": 900003,
    "no": 3,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "penjumlahan",
    "subKategoriNama": "Penjumlahan Bersusun",
    "pertanyaan": "<p>Berapakah hasil dari:<br /><strong>1.485 + 2.768 = ...</strong></p>",
    "pilihan": [
      "<p>4.153</p>",
      "<p>4.243</p>",
      "<p>4.253</p>",
      "<p>4.353</p>",
      "<p>4.263</p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➕ Langkah Operasi Penjumlahan Bersusun:</div>\n        <pre class=\"bersusun-calc\">\n    ¹ ¹ ¹   ← Angka simpanan\n    1 4 8 5\n    2 7 6 8\n  ----------- +\n    4 2 5 3\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li><strong>Satuan:</strong> 5 + 8 = 13. Tulis <strong>3</strong>, simpan 1.</li>\n          <li><strong>Puluhan:</strong> 1 + 8 + 6 = 15. Tulis <strong>5</strong>, simpan 1.</li>\n          <li><strong>Ratusan:</strong> 1 + 4 + 7 = 12. Tulis <strong>2</strong>, simpan 1.</li>\n          <li><strong>Ribuan:</strong> 1 + 1 + 2 = 4. Tulis <strong>4</strong>.</li>\n          <li><strong>Hasil Akhir:</strong> <strong>4.253</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (4.253)</strong></p>\n    "
  },
  {
    "id": 900004,
    "no": 4,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "penjumlahan",
    "subKategoriNama": "Penjumlahan Bersusun",
    "pertanyaan": "<p>Hitunglah hasil dari:<br /><strong>4.876 + 3.459 = ...</strong></p>",
    "pilihan": [
      "<p>8.225</p>",
      "<p>8.325</p>",
      "<p>8.335</p>",
      "<p>8.435</p>",
      "<p>7.335</p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➕ Langkah Operasi Penjumlahan Bersusun:</div>\n        <pre class=\"bersusun-calc\">\n    ¹ ¹ ¹   ← Angka simpanan\n    4 8 7 6\n    3 4 5 9\n  ----------- +\n    8 3 3 5\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li><strong>Satuan:</strong> 6 + 9 = 15. Tulis <strong>5</strong>, simpan 1.</li>\n          <li><strong>Puluhan:</strong> 1 + 7 + 5 = 13. Tulis <strong>3</strong>, simpan 1.</li>\n          <li><strong>Ratusan:</strong> 1 + 8 + 4 = 13. Tulis <strong>3</strong>, simpan 1.</li>\n          <li><strong>Ribuan:</strong> 1 + 4 + 3 = 8. Tulis <strong>8</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (8.335)</strong></p>\n    "
  },
  {
    "id": 900005,
    "no": 5,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "penjumlahan",
    "subKategoriNama": "Penjumlahan Bersusun",
    "pertanyaan": "<p>Berapakah hasil penjumlahan 3 bilangan berikut?<br /><strong>627 + 495 + 183 = ...</strong></p>",
    "pilihan": [
      "<p>1.205</p>",
      "<p>1.295</p>",
      "<p>1.305</p>",
      "<p>1.315</p>",
      "<p>1.405</p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➕ Langkah Penjumlahan Bersusun 3 Baris:</div>\n        <pre class=\"bersusun-calc\">\n    ² ¹     ← Angka simpanan\n    6 2 7\n    4 9 5\n    1 8 3\n  --------- +\n  1 3 0 5\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li><strong>Satuan:</strong> 7 + 5 + 3 = 15. Tulis <strong>5</strong>, simpan <strong>1</strong>.</li>\n          <li><strong>Puluhan:</strong> 1 (simpanan) + 2 + 9 + 8 = 20. Tulis <strong>0</strong>, simpan <strong>2</strong> ke ratusan.</li>\n          <li><strong>Ratusan:</strong> 2 (simpanan) + 6 + 4 + 1 = 13. Tulis <strong>13</strong>.</li>\n          <li><strong>Hasil Akhir:</strong> <strong>1.305</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (1.305)</strong></p>\n    "
  },
  {
    "id": 900006,
    "no": 6,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "penjumlahan",
    "subKategoriNama": "Penjumlahan Bersusun",
    "pertanyaan": "<p>Hasil dari penjumlahan pecahan desimal bersusun berikut adalah:<br /><strong>38,75 + 14,68 = ...</strong></p>",
    "pilihan": [
      "<p>52,43</p>",
      "<p>53,33</p>",
      "<p>53,43</p>",
      "<p>54,43</p>",
      "<p>53,53</p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➕ Langkah Penjumlahan Desimal (Luruskan Tanda Koma):</div>\n        <pre class=\"bersusun-calc\">\n    ¹ ¹   ¹   ← Angka simpanan\n    3 8 , 7 5\n    1 4 , 6 8\n  ------------- +\n    5 3 , 4 3\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li><strong>Kunci Desimal:</strong> Pastikan posisi tanda koma (,) diletakkan tepat sejajar lurus ke bawah.</li>\n          <li><strong>Per-seratusan:</strong> 5 + 8 = 13. Tulis <strong>3</strong>, simpan 1.</li>\n          <li><strong>Per-sepuluhan:</strong> 1 + 7 + 6 = 14. Tulis <strong>4</strong>, simpan 1 melewati tanda koma.</li>\n          <li><strong>Satuan:</strong> 1 + 8 + 4 = 13. Tulis <strong>3</strong>, simpan 1.</li>\n          <li><strong>Puluhan:</strong> 1 + 3 + 1 = 5. Tulis <strong>5</strong>.</li>\n          <li><strong>Hasil Akhir:</strong> <strong>53,43</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (53,43)</strong></p>\n    "
  },
  {
    "id": 900007,
    "no": 7,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "penjumlahan",
    "subKategoriNama": "Penjumlahan Bersusun",
    "pertanyaan": "<p>Hitunglah hasil dari:<br /><strong>125,4 + 48,85 = ...</strong></p>",
    "pilihan": [
      "<p>173,25</p>",
      "<p>174,15</p>",
      "<p>174,25</p>",
      "<p>175,25</p>",
      "<p>164,25</p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➕ Langkah Penjumlahan Desimal Beda Jumlah Digit:</div>\n        <pre class=\"bersusun-calc\">\n    ¹ ¹   ← Angka simpanan\n    1 2 5 , 4 0  ← Tambahkan 0 bantuan agar seimbang\n      4 8 , 8 5\n  --------------- +\n    1 7 4 , 2 5\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>Tulis 125,4 menjadi 125,40 agar jumlah angka di belakang koma sama.</li>\n          <li>0 + 5 = <strong>5</strong>.</li>\n          <li>4 + 8 = 12. Tulis <strong>2</strong>, simpan 1 ke satuan.</li>\n          <li>1 + 5 + 8 = 14. Tulis <strong>4</strong>, simpan 1 ke puluhan.</li>\n          <li>1 + 2 + 4 = <strong>7</strong>.</li>\n          <li>Turunkan <strong>1</strong> di ratusan.</li>\n          <li><strong>Hasil Akhir:</strong> <strong>174,25</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (174,25)</strong></p>\n    "
  },
  {
    "id": 900008,
    "no": 8,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "penjumlahan",
    "subKategoriNama": "Penjumlahan Bersusun",
    "pertanyaan": "<p>Berapakah hasil dari:<br /><strong>9.876 + 5.468 = ...</strong></p>",
    "pilihan": [
      "<p>14.344</p>",
      "<p>15.244</p>",
      "<p>15.334</p>",
      "<p>15.344</p>",
      "<p>15.444</p>"
    ],
    "kunci": 4,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➕ Langkah Operasi Penjumlahan Bersusun:</div>\n        <pre class=\"bersusun-calc\">\n    ¹ ¹ ¹   ← Angka simpanan\n    0 9 . 8 7 6\n    0 5 . 4 6 8\n  --------------- +\n    1 5 . 3 4 4\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>6 + 8 = 14. Tulis <strong>4</strong>, simpan 1.</li>\n          <li>1 + 7 + 6 = 14. Tulis <strong>4</strong>, simpan 1.</li>\n          <li>1 + 8 + 4 = 13. Tulis <strong>3</strong>, simpan 1.</li>\n          <li>1 + 9 + 5 = 15. Tulis <strong>15</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: D (15.344)</strong></p>\n    "
  },
  {
    "id": 900009,
    "no": 9,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "penjumlahan",
    "subKategoriNama": "Penjumlahan Bersusun",
    "pertanyaan": "<p>Hasil dari:<br /><strong>739 + 886 = ...</strong></p>",
    "pilihan": [
      "<p>1.615</p>",
      "<p>1.625</p>",
      "<p>1.635</p>",
      "<p>1.525</p>",
      "<p>1.725</p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➕ Langkah Operasi Penjumlahan Bersusun:</div>\n        <pre class=\"bersusun-calc\">\n    ¹ ¹     ← Angka simpanan\n    7 3 9\n    8 8 6\n  --------- +\n  1 6 2 5\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>9 + 6 = 15. Tulis <strong>5</strong>, simpan 1.</li>\n          <li>1 + 3 + 8 = 12. Tulis <strong>2</strong>, simpan 1.</li>\n          <li>1 + 7 + 8 = 16. Tulis <strong>16</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (1.625)</strong></p>\n    "
  },
  {
    "id": 900010,
    "no": 10,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "penjumlahan",
    "subKategoriNama": "Penjumlahan Bersusun",
    "pertanyaan": "<p>Hitunglah hasil dari:<br /><strong>2.345 + 6.789 = ...</strong></p>",
    "pilihan": [
      "<p>9.034</p>",
      "<p>9.124</p>",
      "<p>9.134</p>",
      "<p>9.234</p>",
      "<p>8.134</p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➕ Langkah Operasi Penjumlahan Bersusun:</div>\n        <pre class=\"bersusun-calc\">\n    ¹ ¹ ¹   ← Angka simpanan\n    2 . 3 4 5\n    6 . 7 8 9\n  ------------- +\n    9 . 1 3 4\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>5 + 9 = 14. Tulis <strong>4</strong>, simpan 1.</li>\n          <li>1 + 4 + 8 = 13. Tulis <strong>3</strong>, simpan 1.</li>\n          <li>1 + 3 + 7 = 11. Tulis <strong>1</strong>, simpan 1.</li>\n          <li>1 + 2 + 6 = 9. Tulis <strong>9</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (9.134)</strong></p>\n    "
  },
  {
    "id": 900011,
    "no": 11,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "penjumlahan",
    "subKategoriNama": "Penjumlahan Bersusun",
    "pertanyaan": "<p>Berapakah hasil dari penjumlahan desimal 3 bilangan berikut?<br /><strong>54,32 + 28,95 + 16,8 = ...</strong></p>",
    "pilihan": [
      "<p>99,07</p>",
      "<p>100,07</p>",
      "<p>100,17</p>",
      "<p>101,07</p>",
      "<p>98,97</p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➕ Langkah Penjumlahan Desimal Bersusun 3 Baris:</div>\n        <pre class=\"bersusun-calc\">\n    ² ²   ← Angka simpanan\n    5 4 , 3 2\n    2 8 , 9 5\n    1 6 , 8 0  ← Diberi 0 bantuan\n  --------------- +\n  1 0 0 , 0 7\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li><strong>Per-seratusan:</strong> 2 + 5 + 0 = <strong>7</strong>.</li>\n          <li><strong>Per-sepuluhan:</strong> 3 + 9 + 8 = 20. Tulis <strong>0</strong>, simpan <strong>2</strong> ke satuan.</li>\n          <li><strong>Satuan:</strong> 2 + 4 + 8 + 6 = 20. Tulis <strong>0</strong>, simpan <strong>2</strong> ke puluhan.</li>\n          <li><strong>Puluhan:</strong> 2 + 5 + 2 + 1 = 10. Tulis <strong>10</strong>.</li>\n          <li><strong>Hasil Akhir:</strong> <strong>100,07</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (100,07)</strong></p>\n    "
  },
  {
    "id": 900012,
    "no": 12,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "penjumlahan",
    "subKategoriNama": "Penjumlahan Bersusun",
    "pertanyaan": "<p>Hitunglah hasil dari:<br /><strong>8.749 + 4.658 = ...</strong></p>",
    "pilihan": [
      "<p>13.397</p>",
      "<p>13.407</p>",
      "<p>13.417</p>",
      "<p>12.407</p>",
      "<p>14.407</p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➕ Langkah Operasi Penjumlahan Bersusun:</div>\n        <pre class=\"bersusun-calc\">\n    ¹ ¹ ¹   ← Angka simpanan\n    8 . 7 4 9\n    4 . 6 5 8\n  ------------- +\n  1 3 . 4 0 7\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>9 + 8 = 17. Tulis <strong>7</strong>, simpan 1.</li>\n          <li>1 + 4 + 5 = 10. Tulis <strong>0</strong>, simpan 1.</li>\n          <li>1 + 7 + 6 = 14. Tulis <strong>4</strong>, simpan 1.</li>\n          <li>1 + 8 + 4 = 13. Tulis <strong>13</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (13.407)</strong></p>\n    "
  },
  {
    "id": 900013,
    "no": 13,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pengurangan",
    "subKategoriNama": "Pengurangan Bersusun",
    "pertanyaan": "<p>Berapakah hasil dari operasi pengurangan bersusun berikut?<br /><strong>724 - 386 = ...</strong></p>",
    "pilihan": [
      "<p>328</p>",
      "<p>338</p>",
      "<p>348</p>",
      "<p>438</p>",
      "<p>448</p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➖ Langkah Pengurangan Bersusun (Teknik Meminjam / Borrowing):</div>\n        <pre class=\"bersusun-calc\">\n    (6) (11) (14)   ← Angka setelah meminjam\n     7    2    4\n     3    8    6\n   --------------- -\n     3    3    8\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li><strong>Satuan:</strong> 4 tidak bisa dikurang 6. Pinjam 1 puluhan dari angka 2 (angka 2 sisa 1). Angka 4 menjadi 14. Maka: 14 - 6 = <strong>8</strong>.</li>\n          <li><strong>Puluhan:</strong> Angka 2 tersisa 1. 1 tidak bisa dikurang 8. Pinjam 1 ratusan dari angka 7 (angka 7 sisa 6). Angka 1 menjadi 11. Maka: 11 - 8 = <strong>3</strong>.</li>\n          <li><strong>Ratusan:</strong> Angka 7 tersisa 6. Maka: 6 - 3 = <strong>3</strong>.</li>\n          <li><strong>Hasil Akhir:</strong> <strong>338</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (338)</strong></p>\n    "
  },
  {
    "id": 900014,
    "no": 14,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pengurangan",
    "subKategoriNama": "Pengurangan Bersusun",
    "pertanyaan": "<p>Hitunglah hasil dari:<br /><strong>832 - 475 = ...</strong></p>",
    "pilihan": [
      "<p>347</p>",
      "<p>357</p>",
      "<p>367</p>",
      "<p>457</p>",
      "<p>367</p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➖ Langkah Pengurangan Bersusun:</div>\n        <pre class=\"bersusun-calc\">\n    (7) (12) (12)   ← Angka setelah meminjam\n     8    3    2\n     4    7    5\n   --------------- -\n     3    5    7\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li><strong>Satuan:</strong> 2 pinjam 1 dari 3 (sisa 2) menjadi 12. 12 - 5 = <strong>7</strong>.</li>\n          <li><strong>Puluhan:</strong> 2 pinjam 1 dari 8 (sisa 7) menjadi 12. 12 - 7 = <strong>5</strong>.</li>\n          <li><strong>Ratusan:</strong> 7 - 4 = <strong>3</strong>.</li>\n          <li><strong>Hasil Akhir:</strong> <strong>357</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (357)</strong></p>\n    "
  },
  {
    "id": 900015,
    "no": 15,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pengurangan",
    "subKategoriNama": "Pengurangan Bersusun",
    "pertanyaan": "<p>Berapakah hasil dari:<br /><strong>1.000 - 347 = ...</strong></p>",
    "pilihan": [
      "<p>643</p>",
      "<p>653</p>",
      "<p>663</p>",
      "<p>753</p>",
      "<p>657</p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➖ Trik Pengurangan Angka Nol Beruntun (All from 9, Last from 10):</div>\n        <pre class=\"bersusun-calc\">\n    (0)  (9)  (9) (10)  ← Proses meminjam dari ribuan\n     1    0    0    0\n          3    4    7\n   ------------------- -\n          6    5    3\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li><strong>Cara Bersusun Biasa:</strong> Angka 1 di ribuan dipinjam sampai ke ujung. Digit ratusan menjadi 9, puluhan menjadi 9, dan satuan menjadi 10.</li>\n          <li>Satuan: 10 - 7 = <strong>3</strong>.</li>\n          <li>Puluhan: 9 - 4 = <strong>5</strong>.</li>\n          <li>Ratusan: 9 - 3 = <strong>6</strong>.</li>\n          <li><strong>Trik Cepat CPNS:</strong> Saat mengurangkan dari 1.000, kurangkan setiap digit depan dari 9, dan digit paling belakang dari 10: (9-3=6), (9-4=5), (10-7=3) → <strong>653</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (653)</strong></p>\n    "
  },
  {
    "id": 900016,
    "no": 16,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pengurangan",
    "subKategoriNama": "Pengurangan Bersusun",
    "pertanyaan": "<p>Hitunglah hasil dari:<br /><strong>5.004 - 1.687 = ...</strong></p>",
    "pilihan": [
      "<p>3.317</p>",
      "<p>3.327</p>",
      "<p>3.417</p>",
      "<p>4.317</p>",
      "<p>3.217</p>"
    ],
    "kunci": 1,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➖ Langkah Pengurangan dengan Angka Nol di Tengah:</div>\n        <pre class=\"bersusun-calc\">\n    (4)  (9)  (9) (14)\n     5    0    0    4\n     1    6    8    7\n   ------------------- -\n     3    3    1    7\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>Satuan 4 pinjam melewati 0 dan 0 sampai ke angka 5 (5 sisa 4, dua buah 0 menjadi 9). Satuan 4 menjadi 14. 14 - 7 = <strong>7</strong>.</li>\n          <li>Puluhan: 9 - 8 = <strong>1</strong>.</li>\n          <li>Ratusan: 9 - 6 = <strong>3</strong>.</li>\n          <li>Ribuan: 4 - 1 = <strong>3</strong>.</li>\n          <li><strong>Hasil Akhir:</strong> <strong>3.317</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: A (3.317)</strong></p>\n    "
  },
  {
    "id": 900017,
    "no": 17,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pengurangan",
    "subKategoriNama": "Pengurangan Bersusun",
    "pertanyaan": "<p>Berapakah hasil dari:<br /><strong>3.250 - 1.486 = ...</strong></p>",
    "pilihan": [
      "<p>1.664</p>",
      "<p>1.754</p>",
      "<p>1.764</p>",
      "<p>1.864</p>",
      "<p>1.774</p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➖ Langkah Pengurangan Bersusun:</div>\n        <pre class=\"bersusun-calc\">\n    (2) (11) (14) (10)\n     3    2    5    0\n     1    4    8    6\n   ------------------- -\n     1    7    6    4\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>0 pinjam 1 dari 5 (sisa 4) menjadi 10. 10 - 6 = <strong>4</strong>.</li>\n          <li>4 pinjam 1 dari 2 (sisa 1) menjadi 14. 14 - 8 = <strong>6</strong>.</li>\n          <li>1 pinjam 1 dari 3 (sisa 2) menjadi 11. 11 - 4 = <strong>7</strong>.</li>\n          <li>2 - 1 = <strong>1</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (1.764)</strong></p>\n    "
  },
  {
    "id": 900018,
    "no": 18,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pengurangan",
    "subKategoriNama": "Pengurangan Bersusun",
    "pertanyaan": "<p>Hitunglah hasil pengurangan bilangan desimal bersusun berikut:<br /><strong>82,4 - 37,85 = ...</strong></p>",
    "pilihan": [
      "<p>44,45</p>",
      "<p>44,55</p>",
      "<p>45,55</p>",
      "<p>45,45</p>",
      "<p>43,55</p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➖ Langkah Pengurangan Desimal Bersusun:</div>\n        <pre class=\"bersusun-calc\">\n    (7) (11) , (13) (10)\n     8   2   ,   4    0   ← Tambahkan 0 bantuan pada 82,4\n     3   7   ,   8    5\n   ----------------------- -\n     4   4   ,   5    5\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>Tulis 82,4 menjadi 82,40.</li>\n          <li>0 pinjam 1 dari 4 (sisa 3) menjadi 10. 10 - 5 = <strong>5</strong>.</li>\n          <li>3 pinjam 1 dari 2 (sisa 1) menjadi 13. 13 - 8 = <strong>5</strong>.</li>\n          <li>Tulis koma (,).</li>\n          <li>1 pinjam 1 dari 8 (sisa 7) menjadi 11. 11 - 7 = <strong>4</strong>.</li>\n          <li>7 - 3 = <strong>4</strong>.</li>\n          <li><strong>Hasil Akhir:</strong> <strong>44,55</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (44,55)</strong></p>\n    "
  },
  {
    "id": 900019,
    "no": 19,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pengurangan",
    "subKategoriNama": "Pengurangan Bersusun",
    "pertanyaan": "<p>Berapakah hasil dari:<br /><strong>100 - 43,65 = ...</strong></p>",
    "pilihan": [
      "<p>55,35</p>",
      "<p>56,25</p>",
      "<p>56,35</p>",
      "<p>57,35</p>",
      "<p>56,45</p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➖ Pengurangan Bilangan Bulat dengan Desimal:</div>\n        <pre class=\"bersusun-calc\">\n     (9) (9) , (9) (10)\n   1  0   0  ,  0   0   ← Ubah 100 menjadi 100,00\n      4   3  ,  6   5\n   --------------------- -\n      5   6  ,  3   5\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>100,00 - 43,65.</li>\n          <li>Satuan per-seratusan: 10 - 5 = <strong>5</strong>.</li>\n          <li>Per-sepuluhan: 9 - 6 = <strong>3</strong>.</li>\n          <li>Satuan: 9 - 3 = <strong>6</strong>.</li>\n          <li>Puluhan: 9 - 4 = <strong>5</strong>.</li>\n          <li><strong>Hasil:</strong> <strong>56,35</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (56,35)</strong></p>\n    "
  },
  {
    "id": 900020,
    "no": 20,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pengurangan",
    "subKategoriNama": "Pengurangan Bersusun",
    "pertanyaan": "<p>Hitunglah hasil dari:<br /><strong>7.135 - 4.568 = ...</strong></p>",
    "pilihan": [
      "<p>2.467</p>",
      "<p>2.557</p>",
      "<p>2.567</p>",
      "<p>2.667</p>",
      "<p>3.567</p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➖ Langkah Pengurangan Bersusun:</div>\n        <pre class=\"bersusun-calc\">\n    (6) (10) (12) (15)\n     7   1    3    5\n     4   5    6    8\n   -------------------- -\n     2   5    6    7\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>15 - 8 = <strong>7</strong>.</li>\n          <li>12 - 6 = <strong>6</strong>.</li>\n          <li>10 - 5 = <strong>5</strong>.</li>\n          <li>6 - 4 = <strong>2</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (2.567)</strong></p>\n    "
  },
  {
    "id": 900021,
    "no": 21,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pengurangan",
    "subKategoriNama": "Pengurangan Bersusun",
    "pertanyaan": "<p>Berapakah hasil dari:<br /><strong>9.020 - 4.658 = ...</strong></p>",
    "pilihan": [
      "<p>4.352</p>",
      "<p>4.362</p>",
      "<p>4.462</p>",
      "<p>5.362</p>",
      "<p>4.262</p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➖ Langkah Pengurangan Bersusun:</div>\n        <pre class=\"bersusun-calc\">\n    (8)  (9) (11) (10)\n     9    0    2    0\n     4    6    5    8\n   -------------------- -\n     4    3    6    2\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>10 - 8 = <strong>2</strong>.</li>\n          <li>11 - 5 = <strong>6</strong>.</li>\n          <li>9 - 6 = <strong>3</strong>.</li>\n          <li>8 - 4 = <strong>4</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (4.362)</strong></p>\n    "
  },
  {
    "id": 900022,
    "no": 22,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pengurangan",
    "subKategoriNama": "Pengurangan Bersusun",
    "pertanyaan": "<p>Hitunglah hasil dari:<br /><strong>4.321 - 2.875 = ...</strong></p>",
    "pilihan": [
      "<p>1.346</p>",
      "<p>1.436</p>",
      "<p>1.446</p>",
      "<p>1.546</p>",
      "<p>2.446</p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➖ Langkah Pengurangan Bersusun:</div>\n        <pre class=\"bersusun-calc\">\n    (3) (12) (11) (11)\n     4   3    2    1\n     2   8    7    5\n   -------------------- -\n     1   4    4    6\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>11 - 5 = <strong>6</strong>.</li>\n          <li>11 - 7 = <strong>4</strong>.</li>\n          <li>12 - 8 = <strong>4</strong>.</li>\n          <li>3 - 2 = <strong>1</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (1.446)</strong></p>\n    "
  },
  {
    "id": 900023,
    "no": 23,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pengurangan",
    "subKategoriNama": "Pengurangan Bersusun",
    "pertanyaan": "<p>Hasil dari pengurangan desimal berikut adalah:<br /><strong>60,25 - 28,78 = ...</strong></p>",
    "pilihan": [
      "<p>31,37</p>",
      "<p>31,47</p>",
      "<p>32,47</p>",
      "<p>31,57</p>",
      "<p>30,47</p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➖ Langkah Pengurangan Desimal Bersusun:</div>\n        <pre class=\"bersusun-calc\">\n    (5)  (9) , (11) (15)\n     6    0  ,   2    5\n     2    8  ,   7    8\n   ----------------------- -\n     3    1  ,   4    7\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>15 - 8 = <strong>7</strong>.</li>\n          <li>11 - 7 = <strong>4</strong>.</li>\n          <li>9 - 8 = <strong>1</strong>.</li>\n          <li>5 - 2 = <strong>3</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (31,47)</strong></p>\n    "
  },
  {
    "id": 900024,
    "no": 24,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pengurangan",
    "subKategoriNama": "Pengurangan Bersusun",
    "pertanyaan": "<p>Berapakah hasil dari:<br /><strong>10.000 - 6.428 = ...</strong></p>",
    "pilihan": [
      "<p>3.472</p>",
      "<p>3.562</p>",
      "<p>3.572</p>",
      "<p>4.572</p>",
      "<p>3.582</p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➖ Pengurangan Angka Bulat Bersusun:</div>\n        <pre class=\"bersusun-calc\">\n    (9)  (9)  (9) (10)\n  1  0    0    0    0\n     6    4    2    8\n  --------------------- -\n     3    5    7    2\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>Terapkan aturan: All from 9, last from 10.</li>\n          <li>10 - 8 = <strong>2</strong></li>\n          <li>9 - 2 = <strong>7</strong></li>\n          <li>9 - 4 = <strong>5</strong></li>\n          <li>9 - 6 = <strong>3</strong></li>\n          <li>Hasil Akhir: <strong>3.572</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (3.572)</strong></p>\n    "
  },
  {
    "id": 900025,
    "no": 25,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "perkalian",
    "subKategoriNama": "Perkalian Bersusun",
    "pertanyaan": "<p>Berapakah hasil dari perkalian bersusun berikut?<br /><strong>43 × 27 = ...</strong></p>",
    "pilihan": [
      "<p>1.061</p>",
      "<p>1.151</p>",
      "<p>1.161</p>",
      "<p>1.171</p>",
      "<p>1.261</p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">✖️ Langkah Operasi Perkalian Bersusun:</div>\n        <pre class=\"bersusun-calc\">\n          4 3\n          2 7\n        ------- ×\n        3 0 1   ← Baris 1: (43 × 7 satuan)\n        8 6     ← Baris 2: (43 × 2 puluhan, geser 1 digit ke kiri)\n      --------- +\n      1 1 6 1\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li><strong>Baris 1 (Kalikan dengan 7):</strong> 3 × 7 = 21 (tulis 1, simpan 2). 4 × 7 = 28 + 2 = 30. Tulis <strong>301</strong>.</li>\n          <li><strong>Baris 2 (Kalikan dengan 2):</strong> 3 × 2 = 6 (tulis sejajar puluhan). 4 × 2 = 8. Tulis <strong>86</strong> (bernilai 860).</li>\n          <li><strong>Jumlahkan kedua baris:</strong> 301 + 860 = <strong>1.161</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (1.161)</strong></p>\n    "
  },
  {
    "id": 900026,
    "no": 26,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "perkalian",
    "subKategoriNama": "Perkalian Bersusun",
    "pertanyaan": "<p>Hitunglah hasil dari:<br /><strong>68 × 35 = ...</strong></p>",
    "pilihan": [
      "<p>2.280</p>",
      "<p>2.370</p>",
      "<p>2.380</p>",
      "<p>2.480</p>",
      "<p>2.390</p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">✖️ Langkah Perkalian Bersusun:</div>\n        <pre class=\"bersusun-calc\">\n          6 8\n          3 5\n        ------- ×\n        3 4 0   ← (68 × 5)\n      2 0 4     ← (68 × 3)\n      --------- +\n      2 3 8 0\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li><strong>68 × 5:</strong> 8 × 5 = 40 (tulis 0, simpan 4). 6 × 5 = 30 + 4 = 34. Baris 1: <strong>340</strong>.</li>\n          <li><strong>68 × 3:</strong> 8 × 3 = 24 (tulis 4 sejajar puluhan, simpan 2). 6 × 3 = 18 + 2 = 20. Baris 2: <strong>204</strong>.</li>\n          <li><strong>Jumlahkan:</strong> 340 + 2.040 = <strong>2.380</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (2.380)</strong></p>\n    "
  },
  {
    "id": 900027,
    "no": 27,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "perkalian",
    "subKategoriNama": "Perkalian Bersusun",
    "pertanyaan": "<p>Berapakah hasil dari:<br /><strong>84 × 46 = ...</strong></p>",
    "pilihan": [
      "<p>3.764</p>",
      "<p>3.854</p>",
      "<p>3.864</p>",
      "<p>3.964</p>",
      "<p>3.874</p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">✖️ Langkah Perkalian Bersusun:</div>\n        <pre class=\"bersusun-calc\">\n          8 4\n          4 6\n        ------- ×\n        5 0 4   ← (84 × 6)\n      3 3 6     ← (84 × 4)\n      --------- +\n      3 8 6 4\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>84 × 6 = 504.</li>\n          <li>84 × 4 = 336 (geser 1 digit ke kiri).</li>\n          <li>504 + 3.360 = <strong>3.864</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (3.864)</strong></p>\n    "
  },
  {
    "id": 900028,
    "no": 28,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "perkalian",
    "subKategoriNama": "Perkalian Bersusun",
    "pertanyaan": "<p>Hitunglah perkalian 3 digit dengan 2 digit berikut:<br /><strong>124 × 36 = ...</strong></p>",
    "pilihan": [
      "<p>4.364</p>",
      "<p>4.454</p>",
      "<p>4.464</p>",
      "<p>4.564</p>",
      "<p>3.464</p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">✖️ Langkah Perkalian Bersusun (3 Digit × 2 Digit):</div>\n        <pre class=\"bersusun-calc\">\n          1 2 4\n            3 6\n        --------- ×\n          7 4 4   ← (124 × 6)\n        3 7 2     ← (124 × 3, geser 1 digit)\n        --------- +\n        4 4 6 4\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>124 × 6 = 744.</li>\n          <li>124 × 3 = 372.</li>\n          <li>744 + 3.720 = <strong>4.464</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (4.464)</strong></p>\n    "
  },
  {
    "id": 900029,
    "no": 29,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "perkalian",
    "subKategoriNama": "Perkalian Bersusun",
    "pertanyaan": "<p>Berapakah hasil dari:<br /><strong>315 × 24 = ...</strong></p>",
    "pilihan": [
      "<p>7.460</p>",
      "<p>7.550</p>",
      "<p>7.560</p>",
      "<p>7.660</p>",
      "<p>6.560</p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">✖️ Langkah Perkalian Bersusun:</div>\n        <pre class=\"bersusun-calc\">\n          3 1 5\n            2 4\n        --------- ×\n        1 2 6 0   ← (315 × 4)\n        6 3 0     ← (315 × 2)\n        --------- +\n        7 5 6 0\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>315 × 4 = 1.260.</li>\n          <li>315 × 2 = 630.</li>\n          <li>1.260 + 6.300 = <strong>7.560</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (7.560)</strong></p>\n    "
  },
  {
    "id": 900030,
    "no": 30,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "perkalian",
    "subKategoriNama": "Perkalian Bersusun",
    "pertanyaan": "<p>Hitunglah hasil dari perkalian desimal bersusun berikut:<br /><strong>3,5 × 2,4 = ...</strong></p>",
    "pilihan": [
      "<p>8,2</p>",
      "<p>8,3</p>",
      "<p>8,4</p>",
      "<p>8,5</p>",
      "<p>7,4</p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">✖️ Langkah Perkalian Desimal Bersusun:</div>\n        <pre class=\"bersusun-calc\">\n          3 5   (abaikan koma terlebih dahulu: 1 angka di belakang koma)\n          2 4   (1 angka di belakang koma)\n        ------- ×\n        1 4 0   ← (35 × 4)\n        7 0     ← (35 × 2)\n      --------- +\n        8 4 0\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>Hitung seperti perkalian bilangan bulat biasa: 35 × 24 = 840.</li>\n          <li>Hitung total angka di belakang koma: 3,5 (1 angka) + 2,4 (1 angka) = <strong>2 angka di belakang koma</strong>.</li>\n          <li>Geser koma sebanyak 2 langkah dari kanan: 840 → <strong>8,40</strong> atau <strong>8,4</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (8,4)</strong></p>\n    "
  },
  {
    "id": 900031,
    "no": 31,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "perkalian",
    "subKategoriNama": "Perkalian Bersusun",
    "pertanyaan": "<p>Berapakah hasil dari:<br /><strong>0,45 × 1,6 = ...</strong></p>",
    "pilihan": [
      "<p>0,62</p>",
      "<p>0,71</p>",
      "<p>0,72</p>",
      "<p>0,75</p>",
      "<p>0,82</p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">✖️ Langkah Perkalian Desimal:</div>\n        <pre class=\"bersusun-calc\">\n          4 5   (2 angka desimal)\n          1 6   (1 angka desimal)\n        ------- ×\n        2 7 0   ← (45 × 6)\n        4 5     ← (45 × 1)\n      --------- +\n        7 2 0\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>45 × 16 = 720.</li>\n          <li>Total desimal: 2 + 1 = 3 angka di belakang koma.</li>\n          <li>0,720 = <strong>0,72</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (0,72)</strong></p>\n    "
  },
  {
    "id": 900032,
    "no": 32,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "perkalian",
    "subKategoriNama": "Perkalian Bersusun",
    "pertanyaan": "<p>Hitunglah hasil dari:<br /><strong>75 × 48 = ...</strong></p>",
    "pilihan": [
      "<p>3.500</p>",
      "<p>3.600</p>",
      "<p>3.700</p>",
      "<p>3.650</p>",
      "<p>3.550</p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">✖️ Langkah Perkalian Bersusun:</div>\n        <pre class=\"bersusun-calc\">\n          7 5\n          4 8\n        ------- ×\n        6 0 0   ← (75 × 8)\n      3 0 0     ← (75 × 4)\n      --------- +\n      3 6 0 0\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>75 × 8 = 600.</li>\n          <li>75 × 4 = 300 (geser 1 angka).</li>\n          <li>600 + 3.000 = <strong>3.600</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (3.600)</strong></p>\n    "
  },
  {
    "id": 900033,
    "no": 33,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "perkalian",
    "subKategoriNama": "Perkalian Bersusun",
    "pertanyaan": "<p>Berapakah hasil dari:<br /><strong>96 × 74 = ...</strong></p>",
    "pilihan": [
      "<p>7.004</p>",
      "<p>7.094</p>",
      "<p>7.104</p>",
      "<p>7.114</p>",
      "<p>6.904</p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">✖️ Langkah Perkalian Bersusun:</div>\n        <pre class=\"bersusun-calc\">\n          9 6\n          7 4\n        ------- ×\n        3 8 4   ← (96 × 4)\n      6 7 2     ← (96 × 7)\n      --------- +\n      7 1 0 4\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>96 × 4 = 384.</li>\n          <li>96 × 7 = 672.</li>\n          <li>384 + 6.720 = <strong>7.104</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (7.104)</strong></p>\n    "
  },
  {
    "id": 900034,
    "no": 34,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "perkalian",
    "subKategoriNama": "Perkalian Bersusun",
    "pertanyaan": "<p>Hitunglah hasil dari:<br /><strong>425 × 18 = ...</strong></p>",
    "pilihan": [
      "<p>7.550</p>",
      "<p>7.640</p>",
      "<p>7.650</p>",
      "<p>7.750</p>",
      "<p>8.650</p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">✖️ Langkah Perkalian Bersusun:</div>\n        <pre class=\"bersusun-calc\">\n          4 2 5\n            1 8\n        --------- ×\n        3 4 0 0   ← (425 × 8)\n        4 2 5     ← (425 × 1)\n        --------- +\n        7 6 5 0\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>425 × 8 = 3.400.</li>\n          <li>425 × 1 = 425.</li>\n          <li>3.400 + 4.250 = <strong>7.650</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (7.650)</strong></p>\n    "
  },
  {
    "id": 900035,
    "no": 35,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "perkalian",
    "subKategoriNama": "Perkalian Bersusun",
    "pertanyaan": "<p>Berapakah hasil dari perkalian desimal berikut?<br /><strong>12,5 × 0,84 = ...</strong></p>",
    "pilihan": [
      "<p>10,25</p>",
      "<p>10,40</p>",
      "<p>10,50</p>",
      "<p>10,75</p>",
      "<p>11,50</p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">✖️ Langkah Perkalian Desimal Bersusun:</div>\n        <pre class=\"bersusun-calc\">\n          1 2 5   (1 desimal)\n            8 4   (2 desimal)\n        --------- ×\n          5 0 0   ← (125 × 4)\n        1 0 0 0   ← (125 × 8)\n        --------- +\n        1 0 5 0 0\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>125 × 84 = 10.500.</li>\n          <li>Total angka di belakang koma: 1 + 2 = 3 angka desimal.</li>\n          <li>10.500 geser 3 langkah ke kiri: <strong>10,500 = 10,50 = 10,5</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (10,50)</strong></p>\n    "
  },
  {
    "id": 900036,
    "no": 36,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "perkalian",
    "subKategoriNama": "Perkalian Bersusun",
    "pertanyaan": "<p>Hitunglah hasil dari:<br /><strong>245 × 132 = ...</strong></p>",
    "pilihan": [
      "<p>31.240</p>",
      "<p>32.330</p>",
      "<p>32.340</p>",
      "<p>33.340</p>",
      "<p>32.440</p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">✖️ Langkah Perkalian 3 Digit × 3 Digit:</div>\n        <pre class=\"bersusun-calc\">\n            2 4 5\n            1 3 2\n          --------- ×\n            4 9 0   ← (245 × 2)\n          7 3 5     ← (245 × 3, geser 1)\n        2 4 5       ← (245 × 1, geser 2)\n        ----------- +\n        3 2 3 4 0\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>245 × 2 = 490.</li>\n          <li>245 × 3 = 735 (bernilai 7.350).</li>\n          <li>245 × 1 = 245 (bernilai 24.500).</li>\n          <li>Jumlahkan: 490 + 7.350 + 24.500 = <strong>32.340</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (32.340)</strong></p>\n    "
  },
  {
    "id": 900037,
    "no": 37,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pembagian",
    "subKategoriNama": "Pembagian Bersusun (Porogapit)",
    "pertanyaan": "<p>Berapakah hasil pembagian bersusun (porogapit) berikut?<br /><strong>672 ÷ 4 = ...</strong></p>",
    "pilihan": [
      "<p>158</p>",
      "<p>168</p>",
      "<p>178</p>",
      "<p>162</p>",
      "<p>172</p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➗ Langkah Pembagian Bersusun (Porogapit):</div>\n        <pre class=\"bersusun-calc\">\n            1 6 8   ← Hasil bagi\n          -------\n        4 ) 6 7 2\n            4       ← (4 × 1)\n          ----- -\n            2 7     ← Sisa 2, turunkan 7\n            2 4     ← (4 × 6)\n          ----- -\n              3 2   ← Sisa 3, turunkan 2\n              3 2   ← (4 × 8)\n          ----- -\n                0   ← Sisa 0 (Habis)\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li><strong>Digit 1:</strong> Bagi 6 dengan 4. Didapat <strong>1</strong> (karena 1 × 4 = 4). Tulis 1 di atas. Kurangkan 6 - 4 = 2.</li>\n          <li><strong>Digit 2:</strong> Turunkan angka 7 sehingga menjadi 27. Bagi 27 dengan 4. Didapat <strong>6</strong> (karena 6 × 4 = 24). Tulis 6 di atas. Kurangkan 27 - 24 = 3.</li>\n          <li><strong>Digit 3:</strong> Turunkan angka 2 sehingga menjadi 32. Bagi 32 dengan 4. Didapat tepat <strong>8</strong> (karena 8 × 4 = 32). Tulis 8 di atas. Kurangkan 32 - 32 = 0.</li>\n          <li><strong>Hasil Akhir:</strong> <strong>168</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (168)</strong></p>\n    "
  },
  {
    "id": 900038,
    "no": 38,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pembagian",
    "subKategoriNama": "Pembagian Bersusun (Porogapit)",
    "pertanyaan": "<p>Hitunglah hasil dari pembagian porogapit berikut:<br /><strong>924 ÷ 6 = ...</strong></p>",
    "pilihan": [
      "<p>144</p>",
      "<p>154</p>",
      "<p>164</p>",
      "<p>156</p>",
      "<p>146</p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➗ Langkah Porogapit:</div>\n        <pre class=\"bersusun-calc\">\n            1 5 4\n          -------\n        6 ) 9 2 4\n            6       ← (6 × 1)\n          ----- -\n            3 2     ← Sisa 3, turunkan 2\n            3 0     ← (6 × 5)\n          ----- -\n              2 4   ← Sisa 2, turunkan 4\n              2 4   ← (6 × 4)\n          ----- -\n                0\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>9 ÷ 6 = 1 (sisa 3). 1 × 6 = 6. 9 - 6 = 3.</li>\n          <li>Turunkan 2 jadi 32. 32 ÷ 6 = 5. 5 × 6 = 30. 32 - 30 = 2.</li>\n          <li>Turunkan 4 jadi 24. 24 ÷ 6 = 4. 4 × 6 = 24. 24 - 24 = 0.</li>\n          <li>Hasil Akhir: <strong>154</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (154)</strong></p>\n    "
  },
  {
    "id": 900039,
    "no": 39,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pembagian",
    "subKategoriNama": "Pembagian Bersusun (Porogapit)",
    "pertanyaan": "<p>Berapakah hasil dari:<br /><strong>1.512 ÷ 8 = ...</strong></p>",
    "pilihan": [
      "<p>179</p>",
      "<p>187</p>",
      "<p>189</p>",
      "<p>199</p>",
      "<p>188</p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➗ Langkah Porogapit:</div>\n        <pre class=\"bersusun-calc\">\n              1 8 9\n          ---------\n        8 ) 1 5 1 2\n              8       ← (8 × 1)\n          ------- -\n              7 1     ← Turunkan 1\n              6 4     ← (8 × 8)\n          ------- -\n                7 2   ← Turunkan 2\n                7 2   ← (8 × 9)\n          ------- -\n                  0\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>1 tidak bisa dibagi 8, ambil dua angka: 15 ÷ 8 = 1 sisa 7. (15 - 8 = 7).</li>\n          <li>Turunkan 1 jadi 71. 71 ÷ 8 = 8 (karena 8 × 8 = 64). 71 - 64 = 7.</li>\n          <li>Turunkan 2 jadi 72. 72 ÷ 8 = 9 (karena 8 × 9 = 72). 72 - 72 = 0.</li>\n          <li>Hasil Akhir: <strong>189</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (189)</strong></p>\n    "
  },
  {
    "id": 900040,
    "no": 40,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pembagian",
    "subKategoriNama": "Pembagian Bersusun (Porogapit)",
    "pertanyaan": "<p>Hitunglah hasil dari pembagian bersusun berikut:<br /><strong>1.344 ÷ 12 = ...</strong></p>",
    "pilihan": [
      "<p>102</p>",
      "<p>112</p>",
      "<p>122</p>",
      "<p>114</p>",
      "<p>118</p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➗ Pembagian Porogapit dengan Pembagi 2 Digit:</div>\n        <pre class=\"bersusun-calc\">\n              1 1 2\n          ---------\n       12 ) 1 3 4 4\n            1 2       ← (12 × 1)\n          ------- -\n              1 4     ← Sisa 1, turunkan 4\n              1 2     ← (12 × 1)\n          ------- -\n                2 4   ← Sisa 2, turunkan 4\n                2 4   ← (12 × 2)\n          ------- -\n                  0\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>13 ÷ 12 = 1 (sisa 1).</li>\n          <li>Turunkan 4 jadi 14. 14 ÷ 12 = 1 (sisa 2).</li>\n          <li>Turunkan 4 jadi 24. 24 ÷ 12 = 2. (2 × 12 = 24).</li>\n          <li>Hasil Akhir: <strong>112</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (112)</strong></p>\n    "
  },
  {
    "id": 900041,
    "no": 41,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pembagian",
    "subKategoriNama": "Pembagian Bersusun (Porogapit)",
    "pertanyaan": "<p>Berapakah hasil dari:<br /><strong>2.016 ÷ 16 = ...</strong></p>",
    "pilihan": [
      "<p>116</p>",
      "<p>124</p>",
      "<p>126</p>",
      "<p>136</p>",
      "<p>128</p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➗ Langkah Porogapit:</div>\n        <pre class=\"bersusun-calc\">\n              1 2 6\n          ---------\n       16 ) 2 0 1 6\n            1 6       ← (16 × 1)\n          ------- -\n              4 1     ← Sisa 4, turunkan 1\n              3 2     ← (16 × 2)\n          ------- -\n                9 6   ← Sisa 9, turunkan 6\n                9 6   ← (16 × 6)\n          ------- -\n                  0\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>20 ÷ 16 = 1 sisa 4.</li>\n          <li>Turunkan 1 jadi 41. 41 ÷ 16 = 2 (karena 16 × 2 = 32). 41 - 32 = 9.</li>\n          <li>Turunkan 6 jadi 96. 96 ÷ 16 = 6 (karena 16 × 6 = 96). 96 - 96 = 0.</li>\n          <li>Hasil: <strong>126</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (126)</strong></p>\n    "
  },
  {
    "id": 900042,
    "no": 42,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pembagian",
    "subKategoriNama": "Pembagian Bersusun (Porogapit)",
    "pertanyaan": "<p>Hitunglah hasil dari:<br /><strong>756 ÷ 18 = ...</strong></p>",
    "pilihan": [
      "<p>32</p>",
      "<p>42</p>",
      "<p>44</p>",
      "<p>52</p>",
      "<p>48</p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➗ Langkah Porogapit:</div>\n        <pre class=\"bersusun-calc\">\n            4 2\n          -------\n       18 ) 7 5 6\n            7 2     ← (18 × 4)\n          ----- -\n              3 6   ← Sisa 3, turunkan 6\n              3 6   ← (18 × 2)\n          ----- -\n                0\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>75 ÷ 18 = 4 (karena 18 × 4 = 72). Sisa 3.</li>\n          <li>Turunkan 6 jadi 36. 36 ÷ 18 = 2. (2 × 18 = 36).</li>\n          <li>Hasil Akhir: <strong>42</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (42)</strong></p>\n    "
  },
  {
    "id": 900043,
    "no": 43,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pembagian",
    "subKategoriNama": "Pembagian Bersusun (Porogapit)",
    "pertanyaan": "<p>Berapakah hasil dari:<br /><strong>585 ÷ 5 = ...</strong></p>",
    "pilihan": [
      "<p>115</p>",
      "<p>117</p>",
      "<p>127</p>",
      "<p>119</p>",
      "<p>125</p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➗ Langkah Porogapit:</div>\n        <pre class=\"bersusun-calc\">\n            1 1 7\n          -------\n        5 ) 5 8 5\n            5       ← (5 × 1)\n          ----- -\n            0 8     ← Turunkan 8\n              5     ← (5 × 1)\n          ----- -\n              3 5   ← Turunkan 5\n              3 5   ← (5 × 7)\n          ----- -\n                0\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>5 ÷ 5 = 1.</li>\n          <li>8 ÷ 5 = 1 sisa 3.</li>\n          <li>35 ÷ 5 = 7.</li>\n          <li>Hasil: <strong>117</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (117)</strong></p>\n    "
  },
  {
    "id": 900044,
    "no": 44,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pembagian",
    "subKategoriNama": "Pembagian Bersusun (Porogapit)",
    "pertanyaan": "<p>Hitunglah hasil dari:<br /><strong>912 ÷ 24 = ...</strong></p>",
    "pilihan": [
      "<p>36</p>",
      "<p>38</p>",
      "<p>42</p>",
      "<p>34</p>",
      "<p>48</p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➗ Langkah Porogapit:</div>\n        <pre class=\"bersusun-calc\">\n            3 8\n          -------\n       24 ) 9 1 2\n            7 2     ← (24 × 3)\n          ----- -\n            1 9 2   ← Sisa 19, turunkan 2\n            1 9 2   ← (24 × 8)\n          ----- -\n                0\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>91 ÷ 24 = 3 (karena 24 × 3 = 72). 91 - 72 = 19.</li>\n          <li>Turunkan 2 jadi 192. 192 ÷ 24 = 8 (karena 24 × 8 = 192).</li>\n          <li>Hasil Akhir: <strong>38</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (38)</strong></p>\n    "
  },
  {
    "id": 900045,
    "no": 45,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pembagian",
    "subKategoriNama": "Pembagian Bersusun (Porogapit)",
    "pertanyaan": "<p>Berapakah hasil dari pembagian bersusun yang menghasilkan pecahan desimal berikut?<br /><strong>875 ÷ 14 = ...</strong></p>",
    "pilihan": [
      "<p>61,5</p>",
      "<p>62,0</p>",
      "<p>62,5</p>",
      "<p>63,5</p>",
      "<p>62,25</p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➗ Langkah Porogapit Menghasilkan Desimal:</div>\n        <pre class=\"bersusun-calc\">\n            6 2 , 5   ← Muncul tanda koma setelah sisa diberi 0\n          ---------\n       14 ) 8 7 5\n            8 4       ← (14 × 6)\n          ------- -\n              3 5     ← Sisa 3, turunkan 5\n              2 8     ← (14 × 2)\n          ------- -\n                7 0   ← Sisa 7, beri koma di atas, tambahkan 0\n                7 0   ← (14 × 5)\n          ------- -\n                  0\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>87 ÷ 14 = 6 (karena 14 × 6 = 84). Sisa 3.</li>\n          <li>Turunkan 5 jadi 35. 35 ÷ 14 = 2 (karena 14 × 2 = 28). Sisa 7.</li>\n          <li>Karena angka sudah habis, pasang <strong>tanda koma (,)</strong> di hasil atas dan tambahkan <strong>0</strong> di sebelah angka 7 sehingga menjadi 70.</li>\n          <li>70 ÷ 14 = 5 (karena 14 × 5 = 70). Sisa 0.</li>\n          <li>Hasil Akhir: <strong>62,5</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (62,5)</strong></p>\n    "
  },
  {
    "id": 900046,
    "no": 46,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pembagian",
    "subKategoriNama": "Pembagian Bersusun (Porogapit)",
    "pertanyaan": "<p>Hitunglah hasil dari:<br /><strong>1.050 ÷ 25 = ...</strong></p>",
    "pilihan": [
      "<p>40</p>",
      "<p>42</p>",
      "<p>44</p>",
      "<p>45</p>",
      "<p>52</p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➗ Langkah Porogapit:</div>\n        <pre class=\"bersusun-calc\">\n              4 2\n          ---------\n       25 ) 1 0 5 0\n            1 0 0     ← (25 × 4)\n          ------- -\n                5 0   ← Sisa 5, turunkan 0\n                5 0   ← (25 × 2)\n          ------- -\n                  0\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>105 ÷ 25 = 4 (karena 25 × 4 = 100). Sisa 5.</li>\n          <li>Turunkan 0 jadi 50. 50 ÷ 25 = 2. (25 × 2 = 50).</li>\n          <li>Hasil: <strong>42</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (42)</strong></p>\n    "
  },
  {
    "id": 900047,
    "no": 47,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pembagian",
    "subKategoriNama": "Pembagian Bersusun (Porogapit)",
    "pertanyaan": "<p>Berapakah hasil dari:<br /><strong>2.736 ÷ 36 = ...</strong></p>",
    "pilihan": [
      "<p>66</p>",
      "<p>74</p>",
      "<p>76</p>",
      "<p>86</p>",
      "<p>78</p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➗ Langkah Porogapit:</div>\n        <pre class=\"bersusun-calc\">\n              7 6\n          ---------\n       36 ) 2 7 3 6\n            2 5 2     ← (36 × 7)\n          ------- -\n              2 1 6   ← Sisa 21, turunkan 6\n              2 1 6   ← (36 × 6)\n          ------- -\n                  0\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>273 ÷ 36 = 7 (karena 36 × 7 = 252). 273 - 252 = 21.</li>\n          <li>Turunkan 6 jadi 216. 216 ÷ 36 = 6 (karena 36 × 6 = 216).</li>\n          <li>Hasil Akhir: <strong>76</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (76)</strong></p>\n    "
  },
  {
    "id": 900048,
    "no": 48,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pembagian",
    "subKategoriNama": "Pembagian Bersusun (Porogapit)",
    "pertanyaan": "<p>Hitunglah hasil dari:<br /><strong>3.825 ÷ 15 = ...</strong></p>",
    "pilihan": [
      "<p>245</p>",
      "<p>255</p>",
      "<p>265</p>",
      "<p>250</p>",
      "<p>235</p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">➗ Langkah Porogapit:</div>\n        <pre class=\"bersusun-calc\">\n              2 5 5\n          ---------\n       15 ) 3 8 2 5\n            3 0       ← (15 × 2)\n          ------- -\n              8 2     ← Sisa 8, turunkan 2\n              7 5     ← (15 × 5)\n          ------- -\n                7 5   ← Sisa 7, turunkan 5\n                7 5   ← (15 × 5)\n          ------- -\n                  0\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>38 ÷ 15 = 2 sisa 8.</li>\n          <li>Turunkan 2 jadi 82. 82 ÷ 15 = 5 (15 × 5 = 75). 82 - 75 = 7.</li>\n          <li>Turunkan 5 jadi 75. 75 ÷ 15 = 5.</li>\n          <li>Hasil Akhir: <strong>255</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (255)</strong></p>\n    "
  },
  {
    "id": 900049,
    "no": 49,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pecahan_dasar",
    "subKategoriNama": "Pecahan Dasar",
    "pertanyaan": "<p>Berapakah hasil dari penjumlahan pecahan berikut?<br /><span class=\"math-tex\">\\frac{2}{3} + \\frac{3}{5} = ...</span></p>",
    "pilihan": [
      "<p><span class=\"math-tex\">\\frac{5}{8}</span></p>",
      "<p><span class=\"math-tex\">\\frac{19}{15}</span></p>",
      "<p><span class=\"math-tex\">\\frac{1}{15}</span></p>",
      "<p><span class=\"math-tex\">\\frac{17}{15}</span></p>",
      "<p><span class=\"math-tex\">\\frac{11}{15}</span></p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">🍰 Langkah Penjumlahan Pecahan (Samakan Penyebut dengan KPK):</div>\n        <ol class=\"bersusun-steps\">\n          <li><strong>Cari KPK dari penyebut (3 dan 5):</strong> KPK(3, 5) = <strong>15</strong>.</li>\n          <li><strong>Ubah pecahan ke penyebut 15:</strong>\n            <br /><span class=\"math-tex\">\\frac{2}{3} = \\frac{2 \\times 5}{3 \\times 5} = \\frac{10}{15}</span>\n            <br /><span class=\"math-tex\">\\frac{3}{5} = \\frac{3 \\times 3}{5 \\times 3} = \\frac{9}{15}</span>\n          </li>\n          <li><strong>Jumlahkan pembilangnya:</strong>\n            <br /><span class=\"math-tex\">\\frac{10}{15} + \\frac{9}{15} = \\frac{10 + 9}{15} = \\frac{19}{15} = 1\\frac{4}{15}</span>\n          </li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (<span class=\"math-tex\">\\frac{19}{15}</span>)</strong></p>\n    "
  },
  {
    "id": 900050,
    "no": 50,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pecahan_dasar",
    "subKategoriNama": "Pecahan Dasar",
    "pertanyaan": "<p>Hitunglah hasil dari pengurangan pecahan berikut:<br /><span class=\"math-tex\">\\frac{5}{6} - \\frac{3}{8} = ...</span></p>",
    "pilihan": [
      "<p><span class=\"math-tex\">\\frac{1}{12}</span></p>",
      "<p><span class=\"math-tex\">\\frac{7}{24}</span></p>",
      "<p><span class=\"math-tex\">\\frac{11}{24}</span></p>",
      "<p><span class=\"math-tex\">\\frac{13}{24}</span></p>",
      "<p><span class=\"math-tex\">\\frac{2}{24}</span></p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">🍰 Langkah Pengurangan Pecahan:</div>\n        <ol class=\"bersusun-steps\">\n          <li><strong>Cari KPK dari 6 dan 8:</strong> Kelipatan 6 = {6, 12, 18, 24...}, Kelipatan 8 = {8, 16, 24...} → KPK = <strong>24</strong>.</li>\n          <li><span class=\"math-tex\">\\frac{5}{6} = \\frac{5 \\times 4}{6 \\times 4} = \\frac{20}{24}</span></li>\n          <li><span class=\"math-tex\">\\frac{3}{8} = \\frac{3 \\times 3}{8 \\times 3} = \\frac{9}{24}</span></li>\n          <li><span class=\"math-tex\">\\frac{20}{24} - \\frac{9}{24} = \\frac{20 - 9}{24} = \\frac{11}{24}</span></li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (<span class=\"math-tex\">\\frac{11}{24}</span>)</strong></p>\n    "
  },
  {
    "id": 900051,
    "no": 51,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pecahan_dasar",
    "subKategoriNama": "Pecahan Dasar",
    "pertanyaan": "<p>Berapakah hasil dari:<br /><span class=\"math-tex\">1\\frac{3}{4} + 2\\frac{2}{3} = ...</span></p>",
    "pilihan": [
      "<p><span class=\"math-tex\">3\\frac{5}{12}</span></p>",
      "<p><span class=\"math-tex\">4\\frac{1}{12}</span></p>",
      "<p><span class=\"math-tex\">4\\frac{5}{12}</span></p>",
      "<p><span class=\"math-tex\">4\\frac{7}{12}</span></p>",
      "<p><span class=\"math-tex\">3\\frac{7}{12}</span></p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">🍰 Penjumlahan Pecahan Campuran:</div>\n        <ol class=\"bersusun-steps\">\n          <li><strong>Pisahkan bilangan bulat dan pecahan:</strong>\n            <br />Bulat: 1 + 2 = <strong>3</strong>.\n          </li>\n          <li><strong>Hitung bagian pecahan:</strong>\n            <br /><span class=\"math-tex\">\\frac{3}{4} + \\frac{2}{3}</span> (KPK 4 dan 3 adalah 12).\n            <br /><span class=\"math-tex\">\\frac{3 \\times 3}{12} + \\frac{2 \\times 4}{12} = \\frac{9 + 8}{12} = \\frac{17}{12} = 1\\frac{5}{12}</span>\n          </li>\n          <li><strong>Gabungkan:</strong> 3 + <span class=\"math-tex\">1\\frac{5}{12} = 4\\frac{5}{12}</span>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (<span class=\"math-tex\">4\\frac{5}{12}</span>)</strong></p>\n    "
  },
  {
    "id": 900052,
    "no": 52,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pecahan_dasar",
    "subKategoriNama": "Pecahan Dasar",
    "pertanyaan": "<p>Hitunglah hasil dari perkalian pecahan berikut:<br /><span class=\"math-tex\">\\frac{4}{7} \\times \\frac{14}{16} = ...</span></p>",
    "pilihan": [
      "<p><span class=\"math-tex\">\\frac{1}{4}</span></p>",
      "<p><span class=\"math-tex\">\\frac{1}{2}</span></p>",
      "<p><span class=\"math-tex\">\\frac{3}{4}</span></p>",
      "<p><span class=\"math-tex\">\\frac{2}{3}</span></p>",
      "<p><span class=\"math-tex\">\\frac{1}{3}</span></p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">🍰 Langkah Perkalian Pecahan (Sistem Coret FPB):</div>\n        <ol class=\"bersusun-steps\">\n          <li><strong>Rumus Perkalian:</strong> Kalikan pembilang dengan pembilang, penyebut dengan penyebut:\n            <br /><span class=\"math-tex\">\\frac{a}{b} \\times \\frac{c}{d} = \\frac{a \\times c}{b \\times d}</span>\n          </li>\n          <li><strong>Sederhanakan dengan menyilang (coret):</strong>\n            <br />- Angka 4 dan 16 sama-sama dibagi 4: 4 → <strong>1</strong>, 16 → <strong>4</strong>.\n            <br />- Angka 14 dan 7 sama-sama dibagi 7: 14 → <strong>2</strong>, 7 → <strong>1</strong>.\n          </li>\n          <li><strong>Hasil Sementara:</strong> <span class=\"math-tex\">\\frac{1 \\times 2}{1 \\times 4} = \\frac{2}{4} = \\frac{1}{2}</span>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (<span class=\"math-tex\">\\frac{1}{2}</span>)</strong></p>\n    "
  },
  {
    "id": 900053,
    "no": 53,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pecahan_dasar",
    "subKategoriNama": "Pecahan Dasar",
    "pertanyaan": "<p>Berapakah hasil dari pembagian pecahan berikut?<br /><span class=\"math-tex\">\\frac{5}{8} \\div \\frac{15}{16} = ...</span></p>",
    "pilihan": [
      "<p><span class=\"math-tex\">\\frac{1}{2}</span></p>",
      "<p><span class=\"math-tex\">\\frac{2}{3}</span></p>",
      "<p><span class=\"math-tex\">\\frac{3}{4}</span></p>",
      "<p><span class=\"math-tex\">\\frac{4}{5}</span></p>",
      "<p><span class=\"math-tex\">\\frac{5}{6}</span></p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">🍰 Langkah Pembagian Pecahan (Ubah ke Perkalian Dibalik):</div>\n        <ol class=\"bersusun-steps\">\n          <li><strong>Aturan Pembagian:</strong> Membagi dengan pecahan sama dengan mengalikan dengan kebalikannya:\n            <br /><span class=\"math-tex\">\\frac{a}{b} \\div \\frac{c}{d} = \\frac{a}{b} \\times \\frac{d}{c}</span>\n          </li>\n          <li>Maka: <span class=\"math-tex\">\\frac{5}{8} \\div \\frac{15}{16} = \\frac{5}{8} \\times \\frac{16}{15}</span>.</li>\n          <li><strong>Sederhanakan menyilang:</strong>\n            <br />- 5 dan 15 dibagi 5 → 5 jadi 1, 15 jadi 3.\n            <br />- 16 dan 8 dibagi 8 → 16 jadi 2, 8 jadi 1.\n          </li>\n          <li><span class=\"math-tex\">\\frac{1 \\times 2}{1 \\times 3} = \\frac{2}{3}</span>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (<span class=\"math-tex\">\\frac{2}{3}</span>)</strong></p>\n    "
  },
  {
    "id": 900054,
    "no": 54,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pecahan_dasar",
    "subKategoriNama": "Pecahan Dasar",
    "pertanyaan": "<p>Bentuk paling sederhana dari pecahan berikut adalah:<br /><span class=\"math-tex\">\\frac{84}{126}</span></p>",
    "pilihan": [
      "<p><span class=\"math-tex\">\\frac{3}{4}</span></p>",
      "<p><span class=\"math-tex\">\\frac{2}{3}</span></p>",
      "<p><span class=\"math-tex\">\\frac{4}{7}</span></p>",
      "<p><span class=\"math-tex\">\\frac{5}{6}</span></p>",
      "<p><span class=\"math-tex\">\\frac{3}{5}</span></p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">🍰 Langkah Menyederhanakan Pecahan (Bagi dengan FPB):</div>\n        <ol class=\"bersusun-steps\">\n          <li>Cari FPB dari 84 dan 126:\n            <br />- 84 = 2² × 3 × 7\n            <br />- 126 = 2 × 3² × 7\n            <br />- FPB = 2 × 3 × 7 = <strong>42</strong>.\n          </li>\n          <li>Bagi pembilang dan penyebut dengan 42:\n            <br /><span class=\"math-tex\">\\frac{84 \\div 42}{126 \\div 42} = \\frac{2}{3}</span>.\n          </li>\n          <li><strong>Hasil Sederhana:</strong> <strong><span class=\"math-tex\">\\frac{2}{3}</span></strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (<span class=\"math-tex\">\\frac{2}{3}</span>)</strong></p>\n    "
  },
  {
    "id": 900055,
    "no": 55,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pecahan_dasar",
    "subKategoriNama": "Pecahan Dasar",
    "pertanyaan": "<p>Hitunglah hasil dari:<br /><span class=\"math-tex\">2\\frac{1}{2} \\times 1\\frac{3}{5} = ...</span></p>",
    "pilihan": [
      "<p>3,5</p>",
      "<p>4</p>",
      "<p>4,5</p>",
      "<p>5</p>",
      "<p>3</p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">🍰 Perkalian Pecahan Campuran:</div>\n        <ol class=\"bersusun-steps\">\n          <li><strong>Ubah pecahan campuran ke pecahan biasa:</strong>\n            <br /><span class=\"math-tex\">2\\frac{1}{2} = \\frac{2 \\times 2 + 1}{2} = \\frac{5}{2}</span>\n            <br /><span class=\"math-tex\">1\\frac{3}{5} = \\frac{1 \\times 5 + 3}{5} = \\frac{8}{5}</span>\n          </li>\n          <li><strong>Kalikan kedua pecahan:</strong>\n            <br /><span class=\"math-tex\">\\frac{5}{2} \\times \\frac{8}{5}</span>\n          </li>\n          <li>Coret angka 5 dengan 5 (jadi 1), dan 8 dibagi 2 = 4.\n            <br /><span class=\"math-tex\">\\frac{1 \\times 4}{1 \\times 1} = 4</span>.\n          </li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (4)</strong></p>\n    "
  },
  {
    "id": 900056,
    "no": 56,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pecahan_dasar",
    "subKategoriNama": "Pecahan Dasar",
    "pertanyaan": "<p>Berapakah hasil dari:<br /><span class=\"math-tex\">3\\frac{3}{4} \\div 1\\frac{1}{4} = ...</span></p>",
    "pilihan": [
      "<p>2,5</p>",
      "<p>3</p>",
      "<p>3,5</p>",
      "<p>4</p>",
      "<p>2</p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">🍰 Pembagian Pecahan Campuran:</div>\n        <ol class=\"bersusun-steps\">\n          <li>Ubah ke pecahan biasa:\n            <br /><span class=\"math-tex\">3\\frac{3}{4} = \\frac{15}{4}</span>\n            <br /><span class=\"math-tex\">1\\frac{1}{4} = \\frac{5}{4}</span>\n          </li>\n          <li>Ubah ke perkalian dibalik:\n            <br /><span class=\"math-tex\">\\frac{15}{4} \\div \\frac{5}{4} = \\frac{15}{4} \\times \\frac{4}{5}</span>\n          </li>\n          <li>Coret 4 dengan 4 (jadi 1), dan 15 dibagi 5 = 3.\n            <br /><span class=\"math-tex\">\\frac{3 \\times 1}{1 \\times 1} = 3</span>.\n          </li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (3)</strong></p>\n    "
  },
  {
    "id": 900057,
    "no": 57,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pecahan_dasar",
    "subKategoriNama": "Pecahan Dasar",
    "pertanyaan": "<p>Hitunglah operasi hitung campuran pecahan berikut:<br /><span class=\"math-tex\">\\frac{3}{4} + \\frac{2}{5} - \\frac{1}{2} = ...</span></p>",
    "pilihan": [
      "<p><span class=\"math-tex\">\\frac{11}{20}</span></p>",
      "<p><span class=\"math-tex\">\\frac{13}{20}</span></p>",
      "<p><span class=\"math-tex\">\\frac{15}{20}</span></p>",
      "<p><span class=\"math-tex\">\\frac{17}{20}</span></p>",
      "<p><span class=\"math-tex\">\\frac{9}{20}</span></p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">🍰 Operasi Campuran Penjumlahan & Pengurangan Pecahan:</div>\n        <ol class=\"bersusun-steps\">\n          <li><strong>Cari KPK dari 4, 5, dan 2:</strong> KPK = <strong>20</strong>.</li>\n          <li><span class=\"math-tex\">\\frac{3}{4} = \\frac{3 \\times 5}{20} = \\frac{15}{20}</span></li>\n          <li><span class=\"math-tex\">\\frac{2}{5} = \\frac{2 \\times 4}{20} = \\frac{8}{20}</span></li>\n          <li><span class=\"math-tex\">\\frac{1}{2} = \\frac{1 \\times 10}{20} = \\frac{10}{20}</span></li>\n          <li><span class=\"math-tex\">\\frac{15 + 8 - 10}{20} = \\frac{13}{20}</span>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (<span class=\"math-tex\">\\frac{13}{20}</span>)</strong></p>\n    "
  },
  {
    "id": 900058,
    "no": 58,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pecahan_dasar",
    "subKategoriNama": "Pecahan Dasar",
    "pertanyaan": "<p>Bentuk pecahan desimal dari pecahan berikut adalah:<br /><span class=\"math-tex\">\\frac{7}{8}</span></p>",
    "pilihan": [
      "<p>0,750</p>",
      "<p>0,825</p>",
      "<p>0,850</p>",
      "<p>0,875</p>",
      "<p>0,885</p>"
    ],
    "kunci": 4,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">🍰 Mengubah Pecahan Biasa ke Desimal dengan Porogapit:</div>\n        <pre class=\"bersusun-calc\">\n            0 , 8 7 5\n          -----------\n        8 ) 7 , 0 0 0   ← 7 ÷ 8 tidak bisa, pasang 0, tambah nol\n            6   4       ← (8 × 8)\n          --------- -\n                6 0     ← Sisa 6, tambah 0\n                5 6     ← (8 × 7)\n          --------- -\n                  4 0   ← Sisa 4, tambah 0\n                  4 0   ← (8 × 5)\n          --------- -\n                    0\n        </pre>\n        <ol class=\"bersusun-steps\">\n          <li>7 dibagi 8 tidak bisa, tulis 0 dan pasang tanda koma (,). Berikan 0 di belakang 7 menjadi 70.</li>\n          <li>70 ÷ 8 = 8 (karena 8 × 8 = 64). Sisa 6.</li>\n          <li>Turunkan 0 jadi 60. 60 ÷ 8 = 7 (karena 8 × 7 = 56). Sisa 4.</li>\n          <li>Turunkan 0 jadi 40. 40 ÷ 8 = 5 (karena 8 × 5 = 40). Sisa 0 (Habis).</li>\n          <li><strong>Hasil Desimal:</strong> <strong>0,875</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: D (0,875)</strong></p>\n    "
  },
  {
    "id": 900059,
    "no": 59,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pecahan_dasar",
    "subKategoriNama": "Pecahan Dasar",
    "pertanyaan": "<p>Bentuk pecahan biasa paling sederhana dari bilangan desimal <strong>0,375</strong> adalah ...</p>",
    "pilihan": [
      "<p><span class=\"math-tex\">\\frac{3}{8}</span></p>",
      "<p><span class=\"math-tex\">\\frac{1}{4}</span></p>",
      "<p><span class=\"math-tex\">\\frac{5}{8}</span></p>",
      "<p><span class=\"math-tex\">\\frac{3}{5}</span></p>",
      "<p><span class=\"math-tex\">\\frac{7}{16}</span></p>"
    ],
    "kunci": 1,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">🍰 Mengubah Desimal ke Pecahan Biasa Sederhana:</div>\n        <ol class=\"bersusun-steps\">\n          <li>Karena ada 3 angka di belakang koma, ubah ke pecahan per seribu:\n            <br /><span class=\"math-tex\">0,375 = \\frac{375}{1000}</span>\n          </li>\n          <li>Bagi pembilang dan penyebut dengan faktor 125 (FPB dari 375 dan 1000):\n            <br />- 375 ÷ 125 = <strong>3</strong>\n            <br />- 1000 ÷ 125 = <strong>8</strong>\n          </li>\n          <li><strong>Bentuk Sederhana:</strong> <strong><span class=\"math-tex\">\\frac{3}{8}</span></strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: A (<span class=\"math-tex\">\\frac{3}{8}</span>)</strong></p>\n    "
  },
  {
    "id": 900060,
    "no": 60,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pecahan_dasar",
    "subKategoriNama": "Pecahan Dasar",
    "pertanyaan": "<p>Berapakah hasil dari:<br /><span class=\"math-tex\">\\frac{2}{3} \\times \\left(\\frac{3}{4} + \\frac{1}{2}\\right) = ...</span></p>",
    "pilihan": [
      "<p><span class=\"math-tex\">\\frac{5}{6}</span></p>",
      "<p><span class=\"math-tex\">\\frac{2}{3}</span></p>",
      "<p><span class=\"math-tex\">\\frac{3}{4}</span></p>",
      "<p><span class=\"math-tex\">\\frac{7}{12}</span></p>",
      "<p><span class=\"math-tex\">\\frac{1}{2}</span></p>"
    ],
    "kunci": 1,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">🍰 Operasi Hitung Kurung & Perkalian Pecahan:</div>\n        <ol class=\"bersusun-steps\">\n          <li><strong>Kerjakan operasi di dalam kurung terlebih dahulu:</strong>\n            <br /><span class=\"math-tex\">\\frac{3}{4} + \\frac{1}{2} = \\frac{3}{4} + \\frac{2}{4} = \\frac{5}{4}</span>\n          </li>\n          <li><strong>Kalikan dengan <span class=\"math-tex\">\\frac{2}{3}</span>:</strong>\n            <br /><span class=\"math-tex\">\\frac{2}{3} \\times \\frac{5}{4} = \\frac{2 \\times 5}{3 \\times 4} = \\frac{10}{12}</span>\n          </li>\n          <li><strong>Sederhanakan bagi 2:</strong>\n            <br /><span class=\"math-tex\">\\frac{10 \\div 2}{12 \\div 2} = \\frac{5}{6}</span>.\n          </li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: A (<span class=\"math-tex\">\\frac{5}{6}</span>)</strong></p>\n    "
  },
  {
    "id": 900061,
    "no": 61,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pecahan_dasar",
    "subKategoriNama": "Operasi Pecahan Murni",
    "pertanyaan": "<p>Berapakah hasil dari operasi penjumlahan pecahan murni berikut?<br /><span class=\"math-tex\">\\frac{5}{12} + \\frac{7}{18} = ...</span></p>",
    "pilihan": [
      "<p><span class=\"math-tex\">\\frac{27}{36}</span></p>",
      "<p><span class=\"math-tex\">\\frac{29}{36}</span></p>",
      "<p><span class=\"math-tex\">\\frac{31}{36}</span></p>",
      "<p><span class=\"math-tex\">\\frac{12}{30}</span></p>",
      "<p><span class=\"math-tex\">\\frac{25}{36}</span></p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">🍰 Langkah Operasi Penjumlahan Pecahan Murni:</div>\n        <ol class=\"bersusun-steps\">\n          <li><strong>Cari KPK dari 12 dan 18:</strong>\n            <br />- 12 = 2² × 3\n            <br />- 18 = 2 × 3²\n            <br />- KPK = 2² × 3² = 4 × 9 = <strong>36</strong>.\n          </li>\n          <li><strong>Samakan penyebut ke 36:</strong>\n            <br /><span class=\"math-tex\">\\frac{5 \\times 3}{12 \\times 3} = \\frac{15}{36}</span>\n            <br /><span class=\"math-tex\">\\frac{7 \\times 2}{18 \\times 2} = \\frac{14}{36}</span>\n          </li>\n          <li><strong>Jumlahkan pembilang:</strong>\n            <br /><span class=\"math-tex\">\\frac{15 + 14}{36} = \\frac{29}{36}</span>.\n          </li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (<span class=\"math-tex\">\\frac{29}{36}</span>)</strong></p>\n    "
  },
  {
    "id": 900062,
    "no": 62,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pecahan_dasar",
    "subKategoriNama": "Operasi Pecahan Murni",
    "pertanyaan": "<p>Hitunglah hasil dari operasi pengurangan pecahan murni berikut:<br /><span class=\"math-tex\">\\frac{7}{10} - \\frac{4}{15} = ...</span></p>",
    "pilihan": [
      "<p><span class=\"math-tex\">\\frac{11}{30}</span></p>",
      "<p><span class=\"math-tex\">\\frac{13}{30}</span></p>",
      "<p><span class=\"math-tex\">\\frac{17}{30}</span></p>",
      "<p><span class=\"math-tex\">\\frac{3}{5}</span></p>",
      "<p><span class=\"math-tex\">\\frac{1}{10}</span></p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">🍰 Langkah Operasi Pengurangan Pecahan Murni:</div>\n        <ol class=\"bersusun-steps\">\n          <li><strong>KPK dari 10 dan 15:</strong> KPK = <strong>30</strong>.</li>\n          <li><span class=\"math-tex\">\\frac{7 \\times 3}{10 \\times 3} = \\frac{21}{30}</span></li>\n          <li><span class=\"math-tex\">\\frac{4 \\times 2}{15 \\times 2} = \\frac{8}{30}</span></li>\n          <li><span class=\"math-tex\">\\frac{21 - 8}{30} = \\frac{13}{30}</span>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (<span class=\"math-tex\">\\frac{13}{30}</span>)</strong></p>\n    "
  },
  {
    "id": 900063,
    "no": 63,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pecahan_dasar",
    "subKategoriNama": "Operasi Pecahan Murni",
    "pertanyaan": "<p>Berapakah hasil dari perkalian pecahan murni berikut?<br /><span class=\"math-tex\">\\frac{9}{14} \\times \\frac{21}{27} = ...</span></p>",
    "pilihan": [
      "<p><span class=\"math-tex\">\\frac{1}{3}</span></p>",
      "<p><span class=\"math-tex\">\\frac{1}{2}</span></p>",
      "<p><span class=\"math-tex\">\\frac{2}{3}</span></p>",
      "<p><span class=\"math-tex\">\\frac{3}{7}</span></p>",
      "<p><span class=\"math-tex\">\\frac{5}{9}</span></p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">🍰 Langkah Perkalian Sistem Coret FPB:</div>\n        <ol class=\"bersusun-steps\">\n          <li>Coret 9 dan 27 sama-sama dibagi 9: 9 jadi <strong>1</strong>, 27 jadi <strong>3</strong>.</li>\n          <li>Coret 21 dan 14 sama-sama dibagi 7: 21 jadi <strong>3</strong>, 14 jadi <strong>2</strong>.</li>\n          <li>Coret angka 3 di pembilang dengan 3 di penyebut (keduanya jadi 1).</li>\n          <li>Tersisa: <span class=\"math-tex\">\\frac{1 \\times 1}{2 \\times 1} = \\frac{1}{2}</span>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (<span class=\"math-tex\">\\frac{1}{2}</span>)</strong></p>\n    "
  },
  {
    "id": 900064,
    "no": 64,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pecahan_dasar",
    "subKategoriNama": "Operasi Pecahan Murni",
    "pertanyaan": "<p>Hitunglah hasil dari pembagian pecahan murni berikut:<br /><span class=\"math-tex\">\\frac{8}{15} \\div \\frac{12}{25} = ...</span></p>",
    "pilihan": [
      "<p><span class=\"math-tex\">1\\frac{1}{9}</span></p>",
      "<p><span class=\"math-tex\">1\\frac{2}{9}</span></p>",
      "<p><span class=\"math-tex\">\\frac{8}{9}</span></p>",
      "<p><span class=\"math-tex\">\\frac{5}{6}</span></p>",
      "<p><span class=\"math-tex\">1\\frac{1}{6}</span></p>"
    ],
    "kunci": 1,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">🍰 Langkah Pembagian Pecahan:</div>\n        <ol class=\"bersusun-steps\">\n          <li>Ubah pembagian ke perkalian dibalik:\n            <br /><span class=\"math-tex\">\\frac{8}{15} \\times \\frac{25}{12}</span>\n          </li>\n          <li>Sederhanakan silang:\n            <br />- 8 dan 12 dibagi 4 → 8 jadi 2, 12 jadi 3.\n            <br />- 25 dan 15 dibagi 5 → 25 jadi 5, 15 jadi 3.\n          </li>\n          <li>Hasil kali: <span class=\"math-tex\">\\frac{2 \\times 5}{3 \\times 3} = \\frac{10}{9} = 1\\frac{1}{9}</span>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: A (<span class=\"math-tex\">1\\frac{1}{9}</span>)</strong></p>\n    "
  },
  {
    "id": 900065,
    "no": 65,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pecahan_dasar",
    "subKategoriNama": "Operasi Pecahan Murni",
    "pertanyaan": "<p>Berapakah hasil dari penjumlahan pecahan campuran berikut?<br /><span class=\"math-tex\">2\\frac{2}{5} + 3\\frac{1}{3} = ...</span></p>",
    "pilihan": [
      "<p><span class=\"math-tex\">5\\frac{7}{15}</span></p>",
      "<p><span class=\"math-tex\">5\\frac{11}{15}</span></p>",
      "<p><span class=\"math-tex\">6\\frac{1}{15}</span></p>",
      "<p><span class=\"math-tex\">5\\frac{8}{15}</span></p>",
      "<p><span class=\"math-tex\">6\\frac{2}{15}</span></p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">🍰 Penjumlahan Pecahan Campuran:</div>\n        <ol class=\"bersusun-steps\">\n          <li>Jumlahkan bagian bulat: 2 + 3 = <strong>5</strong>.</li>\n          <li>Jumlahkan pecahan: <span class=\"math-tex\">\\frac{2}{5} + \\frac{1}{3} = \\frac{6 + 5}{15} = \\frac{11}{15}</span>.</li>\n          <li>Gabungkan: <span class=\"math-tex\">5\\frac{11}{15}</span>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (<span class=\"math-tex\">5\\frac{11}{15}</span>)</strong></p>\n    "
  },
  {
    "id": 900066,
    "no": 66,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pecahan_dasar",
    "subKategoriNama": "Operasi Pecahan Murni",
    "pertanyaan": "<p>Hitunglah hasil dari pengurangan pecahan campuran berikut:<br /><span class=\"math-tex\">4\\frac{1}{2} - 1\\frac{3}{4} = ...</span></p>",
    "pilihan": [
      "<p><span class=\"math-tex\">2\\frac{1}{4}</span></p>",
      "<p><span class=\"math-tex\">2\\frac{1}{2}</span></p>",
      "<p><span class=\"math-tex\">2\\frac{3}{4}</span></p>",
      "<p><span class=\"math-tex\">3\\frac{1}{4}</span></p>",
      "<p><span class=\"math-tex\">2\\frac{2}{3}</span></p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">🍰 Pengurangan Pecahan Campuran:</div>\n        <ol class=\"bersusun-steps\">\n          <li>Ubah ke pecahan biasa:\n            <br /><span class=\"math-tex\">4\\frac{1}{2} = \\frac{9}{2} = \\frac{18}{4}</span>\n            <br /><span class=\"math-tex\">1\\frac{3}{4} = \\frac{7}{4}</span>\n          </li>\n          <li>Kurangkan: <span class=\"math-tex\">\\frac{18 - 7}{4} = \\frac{11}{4} = 2\\frac{3}{4}</span>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (<span class=\"math-tex\">2\\frac{3}{4}</span>)</strong></p>\n    "
  },
  {
    "id": 900067,
    "no": 67,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pecahan_dasar",
    "subKategoriNama": "Operasi Pecahan Murni",
    "pertanyaan": "<p>Berapakah hasil dari perkalian pecahan campuran berikut?<br /><span class=\"math-tex\">1\\frac{2}{3} \\times 2\\frac{1}{4} = ...</span></p>",
    "pilihan": [
      "<p><span class=\"math-tex\">3\\frac{1}{2}</span></p>",
      "<p><span class=\"math-tex\">3\\frac{3}{4}</span></p>",
      "<p><span class=\"math-tex\">4</span></p>",
      "<p><span class=\"math-tex\">4\\frac{1}{4}</span></p>",
      "<p><span class=\"math-tex\">3\\frac{1}{4}</span></p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">🍰 Perkalian Pecahan Campuran:</div>\n        <ol class=\"bersusun-steps\">\n          <li>Ubah ke pecahan biasa:\n            <br /><span class=\"math-tex\">1\\frac{2}{3} = \\frac{5}{3}</span>\n            <br /><span class=\"math-tex\">2\\frac{1}{4} = \\frac{9}{4}</span>\n          </li>\n          <li>Kalikan: <span class=\"math-tex\">\\frac{5}{3} \\times \\frac{9}{4}</span></li>\n          <li>Coret 9 dan 3 (9 dibagi 3 = 3):\n            <br /><span class=\"math-tex\">\\frac{5 \\times 3}{1 \\times 4} = \\frac{15}{4} = 3\\frac{3}{4}</span>.\n          </li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (<span class=\"math-tex\">3\\frac{3}{4}</span>)</strong></p>\n    "
  },
  {
    "id": 900068,
    "no": 68,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pecahan_dasar",
    "subKategoriNama": "Operasi Pecahan Murni",
    "pertanyaan": "<p>Hitunglah hasil dari:<br /><span class=\"math-tex\">3\\frac{1}{2} \\div 1\\frac{1}{6} = ...</span></p>",
    "pilihan": [
      "<p>2,5</p>",
      "<p>3</p>",
      "<p>3,5</p>",
      "<p>4</p>",
      "<p>2</p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">🍰 Pembagian Pecahan Campuran:</div>\n        <ol class=\"bersusun-steps\">\n          <li><span class=\"math-tex\">3\\frac{1}{2} = \\frac{7}{2}</span></li>\n          <li><span class=\"math-tex\">1\\frac{1}{6} = \\frac{7}{6}</span></li>\n          <li><span class=\"math-tex\">\\frac{7}{2} \\div \\frac{7}{6} = \\frac{7}{2} \\times \\frac{6}{7}</span></li>\n          <li>Coret 7 dengan 7 (jadi 1), dan 6 dibagi 2 = 3.\n            <br /><span class=\"math-tex\">\\frac{1 \\times 3}{1 \\times 1} = 3</span>.\n          </li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (3)</strong></p>\n    "
  },
  {
    "id": 900069,
    "no": 69,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pecahan_dasar",
    "subKategoriNama": "Operasi Pecahan Murni",
    "pertanyaan": "<p>Berapakah hasil dari operasi campuran pecahan berikut?<br /><span class=\"math-tex\">\\frac{3}{4} \\times \\frac{8}{9} + \\frac{1}{6} = ...</span></p>",
    "pilihan": [
      "<p><span class=\"math-tex\">\\frac{2}{3}</span></p>",
      "<p><span class=\"math-tex\">\\frac{3}{4}</span></p>",
      "<p><span class=\"math-tex\">\\frac{5}{6}</span></p>",
      "<p><span class=\"math-tex\">1</span></p>",
      "<p><span class=\"math-tex\">\\frac{7}{12}</span></p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">🍰 Operasi Campuran Perkalian & Penjumlahan Pecahan:</div>\n        <ol class=\"bersusun-steps\">\n          <li>Kerjakan perkalian terlebih dahulu:\n            <br /><span class=\"math-tex\">\\frac{3}{4} \\times \\frac{8}{9}</span>\n            <br />Coret 3 dengan 9 (jadi 3), 8 dengan 4 (jadi 2): <span class=\"math-tex\">\\frac{2}{3}</span>.\n          </li>\n          <li>Lanjutkan penjumlahan:\n            <br /><span class=\"math-tex\">\\frac{2}{3} + \\frac{1}{6} = \\frac{4}{6} + \\frac{1}{6} = \\frac{5}{6}</span>.\n          </li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (<span class=\"math-tex\">\\frac{5}{6}</span>)</strong></p>\n    "
  },
  {
    "id": 900070,
    "no": 70,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pecahan_dasar",
    "subKategoriNama": "Operasi Pecahan Murni",
    "pertanyaan": "<p>Hitunglah hasil dari:<br /><span class=\"math-tex\">\\frac{5}{6} \\div \\frac{2}{3} - \\frac{3}{4} = ...</span></p>",
    "pilihan": [
      "<p><span class=\"math-tex\">\\frac{1}{4}</span></p>",
      "<p><span class=\"math-tex\">\\frac{1}{2}</span></p>",
      "<p><span class=\"math-tex\">\\frac{3}{4}</span></p>",
      "<p><span class=\"math-tex\">\\frac{2}{3}</span></p>",
      "<p><span class=\"math-tex\">1</span></p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">🍰 Operasi Pembagian & Pengurangan Pecahan:</div>\n        <ol class=\"bersusun-steps\">\n          <li>Kerjakan pembagian terlebih dahulu:\n            <br /><span class=\"math-tex\">\\frac{5}{6} \\times \\frac{3}{2} = \\frac{5 \\times 1}{2 \\times 2} = \\frac{5}{4}</span>.\n          </li>\n          <li>Kurangkan:\n            <br /><span class=\"math-tex\">\\frac{5}{4} - \\frac{3}{4} = \\frac{2}{4} = \\frac{1}{2}</span>.\n          </li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (<span class=\"math-tex\">\\frac{1}{2}</span>)</strong></p>\n    "
  },
  {
    "id": 900071,
    "no": 71,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pecahan_dasar",
    "subKategoriNama": "Operasi Pecahan Murni",
    "pertanyaan": "<p>Berapakah hasil dari penjumlahan desimal dan pecahan berikut?<br /><span class=\"math-tex\">0,625 + \\frac{3}{8} = ...</span></p>",
    "pilihan": [
      "<p>0,75</p>",
      "<p>0,875</p>",
      "<p>1</p>",
      "<p>1,25</p>",
      "<p>0,95</p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">🍰 Penjumlahan Pecahan & Desimal:</div>\n        <ol class=\"bersusun-steps\">\n          <li>Ingat bentuk pecahan istimewa CPNS: <span class=\"math-tex\">0,625 = \\frac{5}{8}</span>.</li>\n          <li>Maka: <span class=\"math-tex\">\\frac{5}{8} + \\frac{3}{8} = \\frac{8}{8} = 1</span>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (1)</strong></p>\n    "
  },
  {
    "id": 900072,
    "no": 72,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pecahan_dasar",
    "subKategoriNama": "Operasi Pecahan Murni",
    "pertanyaan": "<p>Hitunglah hasil dari:<br /><span class=\"math-tex\">1,75 - \\frac{2}{5} = ...</span></p>",
    "pilihan": [
      "<p>1,25</p>",
      "<p>1,35</p>",
      "<p>1,45</p>",
      "<p>1,15</p>",
      "<p>1,50</p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">🍰 Pengurangan Desimal & Pecahan:</div>\n        <ol class=\"bersusun-steps\">\n          <li>Ubah <span class=\"math-tex\">\\frac{2}{5}</span> ke desimal: <span class=\"math-tex\">\\frac{2 \\times 2}{5 \\times 2} = \\frac{4}{10} = 0,40</span>.</li>\n          <li>Hitung pengurangan: 1,75 - 0,40 = <strong>1,35</strong>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (1,35)</strong></p>\n    "
  },
  {
    "id": 900073,
    "no": 73,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pecahan_dasar",
    "subKategoriNama": "Operasi Pecahan Murni",
    "pertanyaan": "<p>Berapakah hasil dari perkalian berikut?<br /><span class=\"math-tex\">\\frac{3}{5} \\times 0,85 = ...</span></p>",
    "pilihan": [
      "<p>0,45</p>",
      "<p>0,51</p>",
      "<p>0,55</p>",
      "<p>0,61</p>",
      "<p>0,48</p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">🍰 Perkalian Pecahan Biasa dengan Desimal:</div>\n        <ol class=\"bersusun-steps\">\n          <li>Ubah 0,85 menjadi <span class=\"math-tex\">\\frac{85}{100} = \\frac{17}{20}</span>.</li>\n          <li>Kalikan: <span class=\"math-tex\">\\frac{3}{5} \\times \\frac{17}{20} = \\frac{51}{100} = 0,51</span>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (0,51)</strong></p>\n    "
  },
  {
    "id": 900074,
    "no": 74,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pecahan_dasar",
    "subKategoriNama": "Operasi Pecahan Murni",
    "pertanyaan": "<p>Hitunglah hasil dari:<br /><span class=\"math-tex\">0,72 \\div \\frac{9}{25} = ...</span></p>",
    "pilihan": [
      "<p>1,5</p>",
      "<p>1,8</p>",
      "<p>2</p>",
      "<p>2,2</p>",
      "<p>2,5</p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">🍰 Pembagian Desimal dengan Pecahan:</div>\n        <ol class=\"bersusun-steps\">\n          <li>Ubah 0,72 menjadi pecahan: <span class=\"math-tex\">\\frac{72}{100}</span>.</li>\n          <li>Ubah pembagian ke perkalian dibalik:\n            <br /><span class=\"math-tex\">\\frac{72}{100} \\times \\frac{25}{9}</span>\n          </li>\n          <li>Sederhanakan silang:\n            <br />- 72 ÷ 9 = 8\n            <br />- 25 ÷ 100 = 1 / 4\n          </li>\n          <li>Hasil: <span class=\"math-tex\">8 \\times \\frac{1}{4} = 2</span>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (2)</strong></p>\n    "
  },
  {
    "id": 900075,
    "no": 75,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pecahan_dasar",
    "subKategoriNama": "Operasi Pecahan Murni",
    "pertanyaan": "<p>Bentuk persen dari pecahan <span class=\"math-tex\">\\frac{7}{20}</span> adalah ...</p>",
    "pilihan": [
      "<p>30%</p>",
      "<p>32%</p>",
      "<p>35%</p>",
      "<p>38%</p>",
      "<p>40%</p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">🍰 Mengubah Pecahan ke Persen:</div>\n        <ol class=\"bersusun-steps\">\n          <li>Kalikan dengan 100%:\n            <br /><span class=\"math-tex\">\\frac{7}{20} \\times 100\\% = 7 \\times 5\\% = 35\\%</span>.\n          </li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (35%)</strong></p>\n    "
  },
  {
    "id": 900076,
    "no": 76,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pecahan_dasar",
    "subKategoriNama": "Operasi Pecahan Murni",
    "pertanyaan": "<p>Bentuk pecahan biasa paling sederhana dari <strong>62,5%</strong> adalah ...</p>",
    "pilihan": [
      "<p><span class=\"math-tex\">\\frac{1}{2}</span></p>",
      "<p><span class=\"math-tex\">\\frac{5}{8}</span></p>",
      "<p><span class=\"math-tex\">\\frac{3}{5}</span></p>",
      "<p><span class=\"math-tex\">\\frac{7}{8}</span></p>",
      "<p><span class=\"math-tex\">\\frac{5}{6}</span></p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">🍰 Mengubah Persen ke Pecahan Biasa:</div>\n        <ol class=\"bersusun-steps\">\n          <li><span class=\"math-tex\">62,5\\% = \\frac{62,5}{100} = \\frac{625}{1000}</span>.</li>\n          <li>Bagi pembilang dan penyebut dengan FPB 125:\n            <br />- 625 ÷ 125 = 5\n            <br />- 1000 ÷ 125 = 8\n          </li>\n          <li>Hasil sederhana: <span class=\"math-tex\">\\frac{5}{8}</span>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (<span class=\"math-tex\">\\frac{5}{8}</span>)</strong></p>\n    "
  },
  {
    "id": 900077,
    "no": 77,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pecahan_dasar",
    "subKategoriNama": "Operasi Pecahan Murni",
    "pertanyaan": "<p>Berapakah hasil dari:<br /><span class=\"math-tex\">\\left(\\frac{2}{3} + \\frac{1}{6}\\right) \\times \\left(\\frac{4}{5} - \\frac{1}{5}\\right) = ...</span></p>",
    "pilihan": [
      "<p><span class=\"math-tex\">\\frac{1}{3}</span></p>",
      "<p><span class=\"math-tex\">\\frac{1}{2}</span></p>",
      "<p><span class=\"math-tex\">\\frac{2}{5}</span></p>",
      "<p><span class=\"math-tex\">\\frac{3}{5}</span></p>",
      "<p><span class=\"math-tex\">\\frac{3}{4}</span></p>"
    ],
    "kunci": 2,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">🍰 Operasi Dua Kurung Pecahan:</div>\n        <ol class=\"bersusun-steps\">\n          <li>Kurung 1: <span class=\"math-tex\">\\frac{2}{3} + \\frac{1}{6} = \\frac{4 + 1}{6} = \\frac{5}{6}</span>.</li>\n          <li>Kurung 2: <span class=\"math-tex\">\\frac{4}{5} - \\frac{1}{5} = \\frac{3}{5}</span>.</li>\n          <li>Kalikan kedua hasil:\n            <br /><span class=\"math-tex\">\\frac{5}{6} \\times \\frac{3}{5}</span>\n            <br />Coret 5 dengan 5 (jadi 1), dan 3 dengan 6 (jadi <span class=\"math-tex\">\frac{1}{2}</span>).\n            <br />Hasil: <span class=\"math-tex\">\\frac{1}{2}</span>.\n          </li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: B (<span class=\"math-tex\">\\frac{1}{2}</span>)</strong></p>\n    "
  },
  {
    "id": 900078,
    "no": 78,
    "kategori": "DASAR",
    "namaKategori": "Matematika Dasar",
    "subKategori": "pecahan_dasar",
    "subKategoriNama": "Operasi Pecahan Murni",
    "pertanyaan": "<p>Hitunglah hasil dari penjumlahan 3 pecahan berikut:<br /><span class=\"math-tex\">\\frac{1}{2} + \\frac{1}{3} + \\frac{1}{6} = ...</span></p>",
    "pilihan": [
      "<p>0,75</p>",
      "<p>0,85</p>",
      "<p>1</p>",
      "<p>1,25</p>",
      "<p>1,50</p>"
    ],
    "kunci": 3,
    "pembahasan": "\n      <div class=\"langkah-bersusun\">\n        <div class=\"bersusun-title\">🍰 Penjumlahan Tiga Pecahan Biasa:</div>\n        <ol class=\"bersusun-steps\">\n          <li>KPK dari 2, 3, dan 6 adalah <strong>6</strong>.</li>\n          <li><span class=\"math-tex\">\\frac{1 \\times 3}{6} + \\frac{1 \\times 2}{6} + \\frac{1 \\times 1}{6} = \\frac{3 + 2 + 1}{6} = \\frac{6}{6} = 1</span>.</li>\n        </ol>\n      </div>\n      <p><strong>Jawaban: C (1)</strong></p>\n    "
  }
];

// Merge otomatis ke ALL_DRILL_QUESTIONS jika ada
if (typeof ALL_DRILL_QUESTIONS !== 'undefined' && Array.isArray(ALL_DRILL_QUESTIONS)) {
  ALL_DRILL_QUESTIONS.push(...DASAR_DRILL_QUESTIONS);
  console.log('✅ [Bank Soal] ' + DASAR_DRILL_QUESTIONS.length + ' Butir Soal Matematika Dasar Berhasil Dimuat!');
}
