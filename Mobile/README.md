# CPNS Squad - Mobile Application (Android Native & Capacitor)

Direktori ini berdiri sendiri dan independen khusus untuk pengembangan, konfigurasi, dan build aplikasi mobile **Persiapan CPNS (SKD & SKB)**.

---

## 📂 Struktur Direktori Mobile

```text
Mobile/
├── android/            # Proyek native Android (Gradle, AndroidManifest, Java/Kotlin)
├── src/                # Script & styling jembatan native mobile:
│   ├── mobile-bridge.js     # Status bar, haptic feedback, tombol fisik back Android
│   └── mobile-overrides.css # Safe-area notch, touch-optimizations, mobile scrolling
├── scripts/
│   └── sync-assets.js       # Script otomasi sinkronisasi aset dari Website/ ke Mobile/www/
├── www/                # Aset web mobile mandiri yang disinkronkan ke native Android
├── capacitor.config.json    # Konfigurasi Capacitor (App ID, Splash, StatusBar)
├── package.json        # Dependensi & script perintah mobile
└── README.md
```

---

## 🚀 Perintah Cepat (NPM Scripts)

Jalankan perintah ini di dalam direktori `Mobile/`:

| Perintah | Deskripsi |
| :--- | :--- |
| `npm run sync-assets` | Menyinkronkan semua halaman, bank soal, data, dan style dari `Website/` ke `Mobile/www/` dengan injeksi mobile bridge. |
| `npm run cap:sync` | Mengirim aset dari `Mobile/www/` ke folder native `Mobile/android/`. |
| `npm run build:mobile` | **(All-in-One)** Menjalankan `sync-assets` sekaligus `cap:sync`. |
| `npm run cap:open:android` | Membuka proyek Android di Android Studio untuk build APK atau running emulator/device fisik. |

---

## 🛠️ Cara Build APK (Debug / Release)

### Opsi A: Lewat Android Studio (Disarankan)
1. Buka terminal di folder `Mobile/` lalu ketik:
   ```bash
   npm run cap:open:android
   ```
2. Android Studio akan terbuka memuat folder `Mobile/android`.
3. Pilih menu **Build** > **Build Bundle(s) / APK(s)** > **Build APK(s)**.
4. File `.apk` siap diinstal di HP Android!

### Opsi B: Lewat Terminal (Jika Android SDK & Gradle tersedia)
```bash
cd Mobile/android
./gradlew assembleDebug
```
File APK hasil build akan berada di:  
`Mobile/android/app/build/outputs/apk/debug/app-debug.apk`

---

## 📱 Fitur Khusus Mobile yang Sudah Terintegrasi
1. **Hardware Back Button Handling**: Menekan tombol kembali di Android akan menutup modal terlebih dahulu, konfirmasi jika sedang tryout CAT, dan tidak langsung force-close aplikasi di beranda.
2. **Native Status Bar**: Berwarna gelap (`#0f172a`) serasi dengan dark-mode aplikasi.
3. **Safe-Area Notch Inset**: Menjaga konten dan floating dock agar tidak tertutup notch atau navigation bar ponsel.
4. **Haptic Feedback**: Getaran responsif saat memilih jawaban kuis/drill.
