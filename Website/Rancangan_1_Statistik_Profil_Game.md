# Rancangan-1: Sistem Statistik Profil Pemain (Semi-Game RPG)
**Proyek:** Website Belajar Kelompok CPNS (SKD & SKB)  
**Status Dokumen:** Diarsipkan / Siap Diimplementasikan Kapan Saja  
**Tanggal:** 26 November 2026  

---

## 📌 1. Gambaran Umum & Tujuan
Fitur ini bertujuan untuk menyajikan data analitik belajar pengguna dalam bentuk **Status Layar Karakter RPG (Gamified Profile & Stats)** yang interaktif, menyenangkan, dan memicu motivasi (*dopamin belajar*), tanpa mengorbankan ketepatan analisis kemampuan menuju seleksi resmi CPNS (CAT BKN).

Sistem mendukung **Multi-Profil** (dapat berganti antar profil orang/anggota kelompok belajar secara mandiri, data disimpan terpisah per profil di *localStorage* atau database lokal).

---

## 🗂️ 2. Lima (5) Dimensi Indikator Statistik

### A. Dimensi Kemampuan Materi (*Core Attributes / Skill Mastery*)
Mengukur pemahaman konseptual dan ketepatan menjawab:
1. **Akurasi Global (%)**: Rasio total jawaban benar terhadap seluruh soal yang pernah dikerjakan.
2. **Trio Atribut SKD**:
   * 🧠 **TIU Mastery (%)**:
     * *Kemampuan Numerik*: Hitung Cepat, Deret Angka, Soal Cerita / Aljabar.
     * *Kemampuan Verbal*: Analogi Kata, Silogisme, Penalaran Analitis.
     * *Kemampuan Figural*: Pola Serial, Ketidaksamaan, Analogi 9 Kotak.
   * 🛡️ **TWK Mastery (%)**: Pemahaman Pilar Negara (Pancasila, UUD 1945, NKRI, Bhinneka Tunggal Ika), Nasionalisme, Integritas, Bela Negara, dan Bahasa Indonesia.
   * ❤️ **TKP Average Rating (Skala 1.0 – 5.0)**: Rata-rata poin per butir soal (tanpa nilai salah) serta **Rasio Poin Sempurna (% frekuensi memilih opsi berbobot 5)**.
3. **Passing Grade Safety Margin (Status Ambang Batas BKN)**:
   * Menghitung deviasi skor terhadap passing grade resmi (TWK: 65, TIU: 80, TKP: 166).
   * Status: **Rentan ⚠️**, **Aman 🛡️**, atau **Dominan 👑**.

---

### B. Dimensi Kecepatan & Efisiensi Waktu (*Agility / Speed Stats*)
Menilai kesiapan menghadapi batasan waktu CAT BKN (110 soal dalam 100 menit = rata-rata **54,5 detik/soal**):
1. **Rata-rata Pace Global (Detik/Soal)**: Rata-rata waktu pembacaan dan eksekusi jawaban.
2. **Pace Breakdown per Kategori**:
   * *Target TWK*: 30 – 40 detik/soal
   * *Target TIU*: 50 – 60 detik/soal
   * *Target TKP*: 40 – 50 detik/soal
3. **Time Efficiency Index (Indeks Efisiensi Waktu)**:
   * Rasio antara kecepatan dan akurasi (mencegah perilaku "asal cepat tapi salah").
4. **Pencatat Waktu Terlama & Tercepat**: Menemukan tipe soal mana yang paling sering menghabiskan alokasi waktu berlebih.

---

### C. Dimensi Grind & Ketahanan Belajar (*Stamina / Activity Stats*)
Mengukur kedisiplinan dan pembentukan kebiasaan harian (*daily habit*):
1. **Study Streak (Runtutan Hari Aktif)**:
   * Menghitung berapa hari berturut-turut pemain aktif drill soal atau membaca materi (misal: *🔥 7 Days Streak!*).
2. **Total Lifetime Questions Solved**:
   * Akumulasi jumlah soal yang diselesaikan seumur hidup akun (Milestone: 100, 500, 1.000, 5.000 soal).
3. **Akumulasi Jam Belajar**: Total durasi sesi aktif.
4. **Log Lembar Cakaran**: Jumlah halaman coretan hitungan/rumus matematika yang pernah dibuat di canvas HVS.

---

### D. Dimensi Progresi Akun (*Progression / Leveling*)
Memberikan kepuasan pencapaian (*sense of progress*):
1. **Player Level & EXP**:
   * Sumber EXP: +10 XP per jawaban benar, +50 XP per sesi drill modul, +200 XP per tryout penuh.
   * Progress Bar Level dinamis (misal: *Lv. 8 Pejuang Tekun — 620 / 1.000 XP*).
2. **Pangkat / Tier Status**:
   * *Tier 1: Peserta Baru*
   * *Tier 2: Calon Terlatih*
   * *Tier 3: Pejuang Passing Grade*
   * *Tier 4: Elit Perangkingan*
   * *Tier 5: Calon ASN Siap NIP*
3. **Trophy Room / Lencana Pencapaian (Badges)**:
   * Contoh: *Speed Demon* (10 soal TIU < 40 dtk), *Sniper* (100% akurasi mini-drill), *Night Owl*, dsb.

---

### E. Dimensi Diagnostik / Radar Taktis (*Tactical Radar*)
Sebagai evaluasi mandiri (*self-evaluation*):
1. **Keahlian Utama (Top Stronghold)**: Materi dengan akurasi tertinggi (contoh: *Deret Angka 94%*).
2. **Titik Lemah (Vulnerability Point)**: Materi dengan frekuensi kesalahan tertinggi (contoh: *Silogisme 42%*), langsung dilengkapi tombol pintas latihan terarah (*Targeted Practice*).

---

## 🖥️ 3. Konsep Tata Letak UI (Mockup Card)

```
┌────────────────────────────────────────────────────────┐
│  👤 IQBAL [Ganti Profil ▼]          🔥 12 Hari Streak  │
│  ⭐ Level 14: Pejuang Tangguh        [=====>    ] 72%  │
│  Pangkat: Kandidat Top Rank (Tier 4)                   │
├────────────────────────────────────────────────────────┤
│  ATRIBUT SKD:                                          │
│  • Akurasi Total  : 78.5%                              │
│  • Rata-rata Pace : 48 dtk / soal (Status: Cepat ⚡)   │
│  • TIU Mastery    : 82% (Kuat: Deret | Perlu: Silogisme│
│  • TWK Mastery    : 76% (Aman Passing Grade)           │
│  • TKP Rating     : 4.4 / 5.0 (Rasio Skor 5: 68%)      │
├────────────────────────────────────────────────────────┤
│  DIAGNOSTIK:                                           │
│  🎯 Keahlian Utama : Hitung Cepat & Deret (92%)        │
│  ⚠️ Perlu Latihan  : Silogisme Verbal (44%)            │
└────────────────────────────────────────────────────────┘
```

---

## 💾 4. Arsitektur Data (Schema Draft)

```json
{
  "profileId": "user_iqbal_01",
  "displayName": "Iqbal",
  "avatar": "korpri_v1",
  "createdAt": "2026-11-26",
  "stats": {
    "level": 14,
    "currentExp": 1450,
    "nextLevelExp": 2000,
    "streakDays": 12,
    "lastActiveDate": "2026-11-26",
    "totalQuestionsSolved": 480,
    "totalCorrect": 377,
    "averagePaceSeconds": 48.2,
    "skdMastery": {
      "twk": { "accuracy": 76.0, "total": 150, "correct": 114 },
      "tiu": { 
        "accuracy": 82.0, "total": 200, "correct": 164,
        "sub": { "numerik": 92.0, "verbal": 64.0, "figural": 88.0 }
      },
      "tkp": { "avgScore": 4.42, "total": 130, "perfectFiveRatio": 68.0 }
    },
    "unlockedBadges": ["first_blood", "speed_demon_1", "streak_7_days"]
  }
}
```

---
*Catatan: Dokumen ini disimpan sebagai referensi implementasi langsung ketika modul profil statistik siap dikerjakan.*
