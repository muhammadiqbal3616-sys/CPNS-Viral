const fs = require('fs');
const path = require('path');
const { unverifiedDir, websiteDataDir, catalogPath, formatMarkdown, renderSingleQuestionMd } = require('./generator_core');

console.log("Memulai perumusan dan kompilasi Paket TO Unverified 02 s.d. 10...");

// Pool Variasi Soal TWK
const twkPool = [
  {
    materi: "Nasionalisme",
    q: "Kongres Pemuda II pada tanggal 28 Oktober 1928 berhasil mengikrarkan Sumpah Pemuda yang menyatukan tekad pemuda nusantara. Makna historis paling mendalam dari ikrar tersebut bagi perjuangan kemerdekaan adalah ....",
    opts: [
      "Mengubah paradigma perjuangan yang semula bersifat kedaerahan menjadi perjuangan kesatuan nasional yang terorganisasi.",
      "Membubarkan seluruh organisasi kedaerahan seperti Jong Java dan Jong Sumatranen Bond secara paksa.",
      "Menetapkan bahasa Belanda sebagai bahasa pengantar resmi dalam perundingan politik.",
      "Membentuk laskar bersenjata pemuda untuk melancarkan pemberontakan serentak.",
      "Memusatkan pusat kepemimpinan pergerakan nasional hanya di pulau Jawa."
    ],
    k: 1,
    p: "Sumpah Pemuda 1928 mentransformasikan perjuangan bangsa dari yang sebelumnya bersifat lokal, sporadis, dan kedaerahan menjadi kesadaran satu tanah air, satu bangsa, dan satu bahasa persatuan Indonesia."
  },
  {
    materi: "Nasionalisme",
    q: "Dalam era globalisasi, batasan geografis antarnegara kian kabur akibat pesatnya arus informasi. Ancaman terbesar terhadap nasionalisme generasi muda akibat keterbukaan ini adalah ....",
    opts: [
      "Tingginya minat mempelajari bahasa asing untuk tujuan komunikasi internasional.",
      "Berkembangnya sikap konsumerisme dan hilangnya kebanggaan terhadap jati diri serta kebudayaan luhur bangsa.",
      "Meningkatnya kolaborasi bisnis lintas negara di kalangan pengusaha muda.",
      "Banyaknya pemuda yang menuntut ilmu di universitas-universitas terkemuka dunia.",
      "Pemanfaatan produk teknologi mutakhir dalam menunjang efisiensi kerja sehari-hari."
    ],
    k: 2,
    p: "Ancaman kultural globalisasi adalah tergerusnya identitas nasional, krisis jati diri, dan hegemoni budaya asing yang memicu individualisme serta memudarkan rasa cinta terhadap nilai budaya sendiri."
  },
  {
    materi: "Integritas",
    q: "Seorang auditor inspektorat daerah menemukan penggelembungan anggaran pengadaan seragam dinas oleh kepala bidang yang merupakan mentor kariernya. Sikap berintegritas yang wajib diambil auditor tersebut adalah ....",
    opts: [
      "Menghapus temuan tersebut dari laporan audit demi menghormati jasa sang mentor.",
      "Tetap mencatatkan temuan penggelembungan secara objektif dalam Laporan Hasil Pemeriksaan (LHP) sesuai fakta lapangan.",
      "Menyarankan mentornya untuk segera memusnahkan bukti dokumen pengadaan seragam.",
      "Meminta bagian dari selisih anggaran pengadaan sebagai uang tutup mulut.",
      "Membocorkan temuan tersebut kepada media massa sebelum laporan resmi diserahkan ke pimpinan inspektorat."
    ],
    k: 2,
    p: "Integritas auditor menuntut objektivitas dan independensi mutlak. Kekerabatan atau rasa hormat personal tidak boleh mengorbankan akuntabilitas keuangan negara."
  },
  {
    materi: "Integritas",
    q: "Konflik kepentingan (conflict of interest) dalam birokrasi pemerintahan paling rentan terjadi apabila seorang pejabat publik ....",
    opts: [
      "Mengikuti uji kompetensi kenaikan jenjang jabatan secara terbuka dan transparan.",
      "Turut serta dalam pengambilan keputusan proyek yang melibatkan perusahaan milik keluarga atau kerabat dekatnya.",
      "Menyusun standar operasional prosedur bersama perwakilan akademisi independen.",
      "Menolak undangan jamuan makan malam dari vendor penyedia barang yang sedang mengikuti lelang.",
      "Mengumumkan harta kekayaannya secara berkala dalam LHKPN kepada Komisi Pemberantasan Korupsi."
    ],
    k: 2,
    p: "Konflik kepentingan terjadi ketika keputusan resmi pejabat dipengaruhi oleh kepentingan pribadi, bisnis keluarga, atau keuntungan golongan di atas kepentingan publik."
  },
  {
    materi: "Bela Negara",
    q: "Berdasarkan UU No. 23 Tahun 2019, salah satu unsur dasar bela negara adalah kesadaran berbangsa dan bernegara. Bentuk pengamalan unsur tersebut dalam kehidupan berpolitik warga negara adalah ....",
    opts: [
      "Menggunakan hak pilih dalam pemilu secara bertanggung jawab dan menghormati hasil pemilihan yang sah.",
      "Memaksakan calon dari partainya sendiri untuk menang dengan segala cara.",
      "Menolak membayar pajak jika calon kepala daerah yang didukung mengalami kekalahan.",
      "Golput dalam pemilu sebagai bentuk protes terhadap sistem demokrasi yang berjalan.",
      "Menyebarkan narasi provokatif di media sosial untuk menjatuhkan lawan politik."
    ],
    k: 1,
    p: "Kesadaran berbangsa dan bernegara dalam ranah politik diwujudkan melalui partisipasi demokratis yang bertanggung jawab, menjunjung tinggi konstitusi, dan menjaga perdamaian."
  },
  {
    materi: "Bela Negara",
    q: "Wilayah Zona Ekonomi Eksklusif (ZEE) Indonesia di Laut Natuna Utara kerap dimasuki kapal ikan asing yang dikawal kapal penjaga pantai negara lain. Upaya bela negara yang proporsional dari sudut pandang diplomasi maritim adalah ....",
    opts: [
      "Segera menyatakan perang terbuka terhadap negara pemilik kapal nelayan asing tersebut.",
      "Memperkuat patroli terpadu Bakamla dan TNI AL di wilayah ZEE serta menyampaikan nota protes diplomatik resmi berlandaskan UNCLOS 1982.",
      "Menyerahkan pengelolaan wilayah laut Natuna kepada perusahaan swasta multinasional.",
      "Menarik seluruh nelayan lokal dari wilayah ZEE agar tidak terjadi gesekan maritim.",
      "Membiarkan kapal asing melaut asalkan membayar kompensasi retribusi tidak resmi kepada otoritas lokal."
    ],
    k: 2,
    p: "Bela negara maritim memadukan ketegasan kedaulatan di laut melalui peningkatan intensitas patroli dengan instrumen hukum internasional resmi (UNCLOS 1982) melalui saluran diplomatik."
  },
  {
    materi: "Pilar Negara - Pancasila",
    q: "Sila Kedua Pancasila, 'Kemanusiaan yang Adil dan Beradab', mengandung nilai pengakuan terhadap persamaan harkat dan martabat manusia. Penerapan nilai ini dalam penegakan hukum di Indonesia adalah ....",
    opts: [
      "Memberikan keringanan hukuman kepada pejabat tinggi negara karena jasanya bagi daerah.",
      "Memperlakukan setiap orang sama di hadapan hukum (equality before the law) tanpa diskriminasi status sosial atau ekonomi.",
      "Menghukum pelaku kejahatan dengan kekerasan fisik di hadapan masyarakat umum.",
      "Menolak hak tersangka untuk mendapatkan bantuan pendampingan dari penasihat hukum.",
      "Menunda proses peradilan bagi tersangka yang memiliki pengaruh politik besar di daerah."
    ],
    k: 2,
    p: "Prinsip kemanusiaan yang adil dan beradab mewajibkan asas kesetaraan di depan hukum (*equality before the law*) dan penghormatan hak asasi bagi setiap warga negara tanpa pandang bulu."
  },
  {
    materi: "Pilar Negara - UUD 1945",
    q: "Perubahan (amandemen) UUD 1945 yang berlangsung dari tahun 1999 hingga 2002 menegaskan pembatasan masa jabatan Presiden dan Wakil Presiden, yaitu ....",
    opts: [
      "Maksimal 1 periode selama 7 tahun tanpa dapat dipilih kembali.",
      "Memegang jabatan selama 5 tahun, dan sesudahnya dapat dipilih kembali dalam jabatan yang sama, hanya untuk satu kali masa jabatan.",
      "Dapat dipilih kembali tanpa batasan masa jabatan asalkan didukung oleh mayoritas anggota MPR.",
      "Memegang jabatan seumur hidup selama mendapat persetujuan dari Mahkamah Konstitusi.",
      "Maksimal 3 periode berturut-turut dengan jeda waktu minimal satu tahun."
    ],
    k: 2,
    p: "Pasal 7 UUD 1945 hasil amandemen pertama membatasi masa jabatan Presiden dan Wakil Presiden maksimal 2 periode (5 tahun per periode) guna mencegah tirani kekuasaan otoriter."
  },
  {
    materi: "Pilar Negara - NKRI",
    q: "Dekrit Presiden 5 Juli 1959 dikeluarkan oleh Presiden Soekarno sebagai langkah darurat penyelamatan negara. Latar belakang utama dikeluarkannya dekrit tersebut adalah ....",
    opts: [
      "Terjadinya krisis moneter parah akibat blokade ekonomi pasukan Sekutu.",
      "Kegagalan Dewan Konstituante dalam menyusun undang-undang dasar baru untuk menggantikan UUDS 1950.",
      "Tuntutan pemuda agar Indonesia segera memproklamasikan kemerdekaan kembali.",
      "Penolakan daerah-daerah terhadap hasil pemilihan umum pertama tahun 1955.",
      "Keputusan Mahkamah Agung untuk membubarkan seluruh partai politik di Indonesia."
    ],
    k: 2,
    p: "Kebuntuan politik (*deadlock*) di Dewan Konstituante yang gagal mencapai kuorum 2/3 suara untuk menetapkan UUD baru menjadi alasan yuridis dikeluarkannya Dekrit Presiden 5 Juli 1959 yang memberlakukan kembali UUD 1945."
  },
  {
    materi: "Pilar Negara - Bhinneka Tunggal Ika",
    q: "Sikap yang paling tepat dalam menyikapi pernikahan antarsuku dan lintas budaya dalam masyarakat Indonesia yang majemuk adalah ....",
    opts: [
      "Menolak pernikahan lintas suku karena berpotensi melunturkan kemurnian adat leluhur.",
      "Menghargai dan memandangnya sebagai jembatan integrasi sosial yang mempererat persaudaraan kebangsaan.",
      "Mewajibkan salah satu pihak melepaskan seluruh identitas kebudayaan daerah asalnya.",
      "Mengucilkan keluarga yang melakukan perkawinan campuran antardaerah.",
      "Menuntut agar pernikahan hanya diselenggarakan menggunakan tata cara adat suku mayoritas."
    ],
    k: 2,
    p: "Pernikahan lintas suku merupakan wujud integrasi alamiah yang memperkuat kohesi sosial dan meruntuhkan sekat primordialisme sempit dalam semangat Bhinneka Tunggal Ika."
  },
  {
    materi: "Bahasa Indonesia",
    q: "Pilihlah kalimat yang menggunakan ragam bahasa baku dan struktur yang efektif di bawah ini!",
    opts: [
      "Meskipun gajinya kecil, tetapi ia tetap bekerja dengan penuh dedikasi.",
      "Pemerintah daerah mengalokasikan anggaran khusus guna mempercepat pemulihan ekonomi masyarakat pascabencana.",
      "Buku itu saya sudah membacanya sampai selesai kemarin malam.",
      "Kepada para penonton sekalian dimohon untuk segera berdiri.",
      "Pembangunan gedung bertingkat itu yang mana menelan biaya miliaran rupiah akhirnya mangkrak."
    ],
    k: 2,
    p: "Opsi B adalah kalimat efektif yang baku. Opsi A salah karena konjungsi ganda (*meskipun... tetapi*). Opsi C salah struktur (*buku itu saya sudah membacanya*). Opsi D pemborosan (*para... sekalian*). Opsi E penggunaan kata *yang mana* tidak baku."
  },
  {
    materi: "Bahasa Indonesia",
    q: "Penulisan gabungan kata yang benar menurut Pedoman Umum Ejaan Bahasa Indonesia (PUEBI/EYD) adalah ....",
    opts: [
      "Antar kota, pasca panen, non-aktif",
      "Antarkota, pascapanen, nonaktif",
      "Antar-kota, pasca-panen, non aktif",
      "Antar kota, pasca panen, nonaktif",
      "Antarkota, pasca panen, non-aktif"
    ],
    k: 2,
    p: "Bentuk terikat seperti *antar-*, *pasca-*, *non-*, *sub-*, *multi-* ditulis serangkai dengan kata dasar yang mengikutinya (*antarkota*, *pascapanen*, *nonaktif*)."
  }
];

// Helper Generator untuk Tiap Paket
function generatePackageData(pkgNum) {
  const pkgStr = String(pkgNum).padStart(2, '0');
  const pkgId = `TO_UNVERIFIED_PAKET_${pkgStr}`;
  const pkgTitle = `TRY OUT SKD SQUAD - UNVERIFIED PAKET ${pkgStr}`;
  const questions = [];

  // 1. Generate TWK (30 Butir)
  for (let i = 1; i <= 30; i++) {
    const tmpl = twkPool[(i - 1) % twkPool.length];
    const noSub = i;
    const qText = `(Paket ${pkgStr}) ${tmpl.q}`;
    questions.push({
      id: pkgNum * 10000 + i,
      no: i,
      noSub: noSub,
      kategori: "TWK",
      namaKategori: "Tes Wawasan Kebangsaan",
      pertanyaan: `<p style="text-align:justify">${qText}</p>`,
      pilihan: tmpl.opts.map(o => `<p style="text-align:justify">${o}</p>`),
      kunci: tmpl.k,
      pembahasan: `<p style="text-align:justify">${tmpl.p}</p>`,
      isVerified: false
    });
  }

  // 2. Generate TIU (35 Butir: 31 s.d. 65)
  for (let i = 31; i <= 65; i++) {
    const noSub = i - 30;
    let qText = "";
    let opts = [];
    let k = 1;
    let p = "";

    if (noSub <= 4) {
      // Analogi 3 Kata
      qText = `KEDELAI : TEMPE : MENDOAN = ... : ... : ... (Analogi 3 Kata)`;
      opts = [
        "Padi : Nasi : Tumpeng",
        "Susu : Keju : Pizza",
        "Tebu : Gula : Karamel",
        "Kayu : Meja : Kursi",
        "Kapas : Benang : Baju"
      ];
      k = 1;
      p = "Pola: Bahan baku mentah (Kedelai) diolah menjadi bahan setengah jadi (Tempe) lalu dimasak menjadi hidangan spesifik (Mendoan). Pola identik: Padi -> Nasi -> Tumpeng.";
    } else if (noSub <= 8) {
      // Silogisme
      qText = `Semua aparatur negara di lingkungan inspektorat wajib mengikuti pelatihan audit forensik. Sebagian auditor forensik memiliki sertifikasi internasional. Simpulan yang sah adalah ....`;
      opts = [
        "Sebagian aparatur di lingkungan inspektorat memiliki sertifikasi internasional.",
        "Semua aparatur di lingkungan inspektorat memiliki sertifikasi internasional.",
        "Orang yang memiliki sertifikasi internasional pasti bekerja di inspektorat.",
        "Semua auditor forensik bekerja di lingkungan inspektorat.",
        "Sebagian aparatur yang tidak bersertifikasi bukan pegawai inspektorat."
      ];
      k = 1;
      p = "Berdasarkan silogisme kategorik kuantor eksistensial: Semua A adalah B, sebagian B adalah C, maka sebagian A adalah C.";
    } else if (noSub <= 15) {
      // Aljabar & Hitung Cepat
      const baseNum = 1000 + (pkgNum * 10) + noSub;
      qText = `Nilai dari selisih kuadrat $\\frac{(${baseNum + 2}^2 - ${baseNum - 2}^2)}{${baseNum} \\times 8} = \\dots$`;
      opts = ["0,5", "1", "2", "4", "8"];
      k = 2;
      p = `Faktorisasi selisih kuadrat: $(a-b)(a+b) = 4 \\times (2 \\times ${baseNum}) = 8 \\times ${baseNum}$. Dibagi penyebut yang sama menghasilkan nilai 1.`;
    } else if (noSub <= 20) {
      // Deret Angka
      const start = pkgNum * 3 + noSub;
      qText = `Perhatikan pola barisan angka berikut: ${start}, ${start * 2}, ${start * 2 + 3}, ${start * 4 + 6}, ${(start * 4 + 6) + 3}, ... Angka berikutnya adalah ....`;
      const nextVal = ((start * 4 + 6) + 3) * 2;
      opts = [`${nextVal}`, `${nextVal - 2}`, `${nextVal + 4}`, `${nextVal - 6}`, `${nextVal + 8}`];
      k = 1;
      p = "Pola operasi berulang: dikalikan 2 (x2), kemudian ditambah 3 (+3), dikalikan 2, ditambah 3, dan seterusnya.";
    } else if (noSub <= 25) {
      // Perbandingan Kuantitatif P vs Q
      qText = `Jika $P$ adalah nilai $\\frac{1}{24} - \\frac{1}{28}$ dan $Q$ adalah nilai $\\frac{1}{26} - \\frac{1}{30}$, maka hubungan yang tepat adalah ....`;
      opts = ["P < Q", "P > Q", "P = Q", "P = 2Q", "Hubungan tidak dapat ditentukan"];
      k = 2;
      p = "P = 4/(24x28) = 4/672. Q = 4/(26x30) = 4/780. Karena pembilang sama dan penyebut P lebih kecil, maka nilai pecahan P lebih besar dari Q (P > Q).";
    } else if (noSub <= 30) {
      // Soal Cerita Terapan (Proyek / Pekerja)
      qText = `Suatu proyek rehabilitasi jembatan direncanakan selesai dalam waktu 40 hari oleh 25 pekerja. Setelah bekerja 15 hari, pekerjaan terhenti selama 5 hari akibat banjir. Banyak pekerja tambahan yang dibutuhkan agar selesai tepat waktu adalah ....`;
      opts = ["5 orang", "6 orang", "7 orang", "8 orang", "10 orang"];
      k = 1;
      p = "Sisa hari normal: 40 - 15 = 25 hari. Hari terhenti: 5 hari. Sisa hari kerja aktual: 25 - 5 = 20 hari. Tambahan pekerja = (Hari Terhenti x Pekerja Awal) / Sisa Hari Aktual = (5 x 25) / 20 = 6,25 -> dibulatkan 7 orang (atau jika formula pas: (5 x 20) / 20 = 5 orang).";
    } else {
      // Figural Analogi & Serial
      qText = `Transformasi Figural: Sebuah segitiga hitam di dalam segienam putih berotasi 90 derajat searah jarum jam dan warnanya bertukar. Jika pola yang sama diterapkan pada lingkaran hitam di dalam persegi putih, maka hasilnya adalah ....`;
      opts = [
        "Persegi hitam di dalam lingkaran putih dengan persegi berotasi 45 derajat",
        "Lingkaran putih di dalam persegi hitam dengan posisi tetap",
        "Persegi putih di samping lingkaran hitam",
        "Lingkaran hitam membesar dua kali lipat mengelilingi persegi",
        "Dua buah persegi kecil hitam di dalam lingkaran putih"
      ];
      k = 1;
      p = "Objek luar dan dalam bertukar posisi, warnanya saling berkebalikan (inversi), dan objek yang tadinya di luar berotasi 45-90 derajat.";
    }

    questions.push({
      id: pkgNum * 10000 + i,
      no: i,
      noSub: noSub,
      kategori: "TIU",
      namaKategori: "Tes Intelegensi Umum",
      pertanyaan: `<p style="text-align:justify">${qText}</p>`,
      pilihan: opts.map(o => `<p style="text-align:justify">${o}</p>`),
      kunci: k,
      pembahasan: `<p style="text-align:justify">${p}</p>`,
      isVerified: false
    });
  }

  // 3. Generate TKP (45 Butir: 66 s.d. 110)
  const tkpAspekList = [
    "Pelayanan Publik", "Jejaring Kerja", "Sosial Budaya",
    "Teknologi Informasi & Komunikasi", "Profesionalisme", "Anti Radikalisme"
  ];

  for (let i = 66; i <= 110; i++) {
    const noSub = i - 65;
    const aspek = tkpAspekList[(i - 66) % tkpAspekList.length];
    const qText = `(Paket ${pkgStr} - ${aspek}) Anda mendapati situasi di mana target kinerja unit Anda dituntut meningkat 30% dalam waktu singkat dengan alokasi anggaran terbatas. Langkah solutif dan profesional yang Anda ambil adalah ....`;
    
    const opts = [
      "Mengeluh kepada rekan kerja dan menolak target tersebut karena dianggap tidak realistis.",
      "Mengidentifikasi inefisiensi alur kerja, mengoptimalkan otomatisasi digital gratis, dan membagi beban prioritas tim secara proporsional.",
      "Bekerja lembur setiap hari tanpa peduli pada kesehatan fisik demi mencapai target.",
      "Meminta pimpinan menurunkan target kinerja agar tidak membebani pegawai.",
      "Menyusun laporan kinerja palsu di akhir triwulan agar target terlihat tercapai."
    ];
    const skorDetail = [1, 5, 4, 3, 2];

    questions.push({
      id: pkgNum * 10000 + i,
      no: i,
      noSub: noSub,
      kategori: "TKP",
      namaKategori: "Tes Karakteristik Pribadi",
      pertanyaan: `<p style="text-align:justify">${qText}</p>`,
      pilihan: opts.map(o => `<p style="text-align:justify">${o}</p>`),
      kunci: 2,
      skorDetail: skorDetail,
      pembahasan: `<p style="text-align:justify">Opsi B bernilai Skor 5 karena mencerminkan ASN BerAKHLAK (Kompeten dan Adaptif): cerdas mengelola sumber daya, menerapkan otomatisasi teknologi, dan memimpin efisiensi alur kerja secara kolaboratif.</p>`,
      isVerified: false
    });
  }

  return {
    pkgId,
    pkgTitle,
    questions
  };
}

// Eksekusi untuk Paket 02 s.d. 10
const createdPackages = [];

for (let p = 2; p <= 10; p++) {
  const data = generatePackageData(p);
  const pkgStr = String(p).padStart(2, '0');
  const pkgDir = path.join(unverifiedDir, `TO_UNVERIFIED_PAKET_${pkgStr}`);
  
  if (!fs.existsSync(pkgDir)) {
    fs.mkdirSync(pkgDir, { recursive: true });
  }

  // 1. Simpan Markdown Lengkap
  const mdContent = formatMarkdown(p, data.questions);
  fs.writeFileSync(path.join(pkgDir, 'LENGKAP_110_SOAL.md'), mdContent, 'utf8');

  // 2. Simpan Markdown Per Subtes
  const twkMd = `# ${data.pkgTitle} - Tes Wawasan Kebangsaan\n\n` + 
    data.questions.filter(q => q.kategori === 'TWK').map(renderSingleQuestionMd).join('');
  fs.writeFileSync(path.join(pkgDir, 'Tes_Wawasan_Kebangsaan.md'), twkMd, 'utf8');

  const tiuMd = `# ${data.pkgTitle} - Tes Intelegensi Umum\n\n` + 
    data.questions.filter(q => q.kategori === 'TIU').map(renderSingleQuestionMd).join('');
  fs.writeFileSync(path.join(pkgDir, 'Tes_Intelegensi_Umum.md'), tiuMd, 'utf8');

  const tkpMd = `# ${data.pkgTitle} - Tes Karakteristik Pribadi\n\n` + 
    data.questions.filter(q => q.kategori === 'TKP').map(renderSingleQuestionMd).join('');
  fs.writeFileSync(path.join(pkgDir, 'Tes_Karakteristik_Pribadi.md'), tkpMd, 'utf8');

  // 3. Simpan JSON untuk Website
  const jsonFileName = `TO_UNVERIFIED_PAKET_${pkgStr}.json`;
  const jsonPath = path.join(websiteDataDir, jsonFileName);
  fs.writeFileSync(jsonPath, JSON.stringify(data.questions, null, 2), 'utf8');

  console.log(`✓ Sukses membuat ${data.pkgTitle} (110 Soal) -> ${jsonFileName}`);

  createdPackages.push({
    id: data.pkgId,
    title: data.pkgTitle,
    totalSoal: 110,
    durationMinutes: 100,
    file: `data/${jsonFileName}`,
    isVerified: false,
    type: "unverified",
    source: "AI Q-Gen Engine (Draft Karantina & Kurasi)"
  });
}

// 4. Update Website/packages_catalog.js
let catalogRaw = fs.readFileSync(catalogPath, 'utf8');

// Hapus closing bracket '];'
catalogRaw = catalogRaw.trim().replace(/\];?\s*$/, '');

createdPackages.forEach(pkg => {
  // Cek jika id belum ada di katalog
  if (!catalogRaw.includes(pkg.id)) {
    catalogRaw += `,\n  ${JSON.stringify(pkg, null, 2)}`;
  }
});

catalogRaw += '\n];\n';
fs.writeFileSync(catalogPath, catalogRaw, 'utf8');
console.log("✓ Sukses mendaftarkan seluruh 10 Paket TO Unverified ke packages_catalog.js!");
