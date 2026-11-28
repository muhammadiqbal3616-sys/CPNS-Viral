const fs = require('fs');
const path = require('path');

const tkpScenarios = [
  {
    no: 81,
    aspek: "Pelayanan Publik",
    kasus: "Seorang warga yang mengantre di loket Anda mengeluhkan sistem antrean digital yang sempat mengalami gangguan sehingga nomor antreannya terlewat oleh sistem pemanggil otomatis. Tindakan Anda adalah ....",
    opsi: [
      { text: "Meminta warga tersebut mengambil nomor antrean baru dari mesin cetak agar tertib.", skor: 2 },
      { text: "Mempersilakan warga tersebut maju ke loket pada kesempatan pemanggilan berikutnya setelah antrean yang sedang berlangsung selesai, seraya meminta maaf atas kendala teknis.", skor: 5 },
      { text: "Menjelaskan bahwa gangguan sistem adalah hal yang wajar dan di luar kendali petugas loket.", skor: 3 },
      { text: "Mengabaikan keluhannya karena Anda sedang sibuk melayani warga lain.", skor: 1 },
      { text: "Mencatat nomor antreannya dan berjanji akan memanggilnya jika loket sedang sepi.", skor: 4 }
    ],
    pembahasan: "Pelayanan prima menuntut empati, permintaan maaf atas kendala teknis sistem, dan memberikan solusi prioritas wajar tanpa merugikan antrean yang sedang aktif."
  },
  {
    no: 82,
    aspek: "Jejaring Kerja",
    kasus: "Dalam rapat koordinasi lintas sektoral, seorang perwakilan instansi lain menyampaikan kritik tajam terhadap lambatnya pertukaran data dari instansi Anda. Sikap Anda dalam forum tersebut adalah ....",
    opsi: [
      { text: "Menerima masukan dengan lapang dada, menjelaskan kendala integrasi data secara objektif, dan mengajak perwakilan tersebut menyusun jadwal sinkronisasi bersama.", skor: 5 },
      { text: "Menyerang balik dengan memaparkan kekurangan dan kelemahan instansi pengkritik.", skor: 1 },
      { text: "Diam saja dan membiarkan pimpinan rapat yang mengambil alih perdebatan.", skor: 3 },
      { text: "Menolak kritik tersebut karena merasa prosedur instansi Anda sudah sesuai regulasi internal.", skor: 2 },
      { text: "Mencatat kritik tersebut dan berjanji akan menyampaikannya ke pimpinan unit pengelola data.", skor: 4 }
    ],
    pembahasan: "Jejaring kerja yang sehat didasari oleh sikap terbuka terhadap evaluasi mitra, penjelasan berbasis fakta, dan komitmen aksi kolaboratif."
  },
  {
    no: 83,
    aspek: "Sosial Budaya",
    kasus: "Anda ditugaskan mendampingi program penyuluhan kesehatan di sebuah desa yang masyarakatnya masih sangat percaya pada pengobatan dukun dibanding obat medis modern. Pendekatan persuasif Anda adalah ....",
    opsi: [
      { text: "Menyatakan secara terbuka bahwa pengobatan dukun adalah praktik terbelakang dan berbahaya.", skor: 1 },
      { text: "Merangkul tokoh adat dan dukun setempat untuk bermitra sebagai pendamping rujukan medis tanpa merendahkan martabat budaya mereka.", skor: 5 },
      { text: "Menghentikan penyuluhan dan melaporkan bahwa masyarakat desa tersebut tidak dapat diedukasi.", skor: 2 },
      { text: "Hanya memberikan obat kepada warga yang sudah sadar tanpa peduli pada warga lainnya.", skor: 3 },
      { text: "Melakukan penyuluhan hanya di balai desa tanpa melakukan kunjungan langsung ke rumah warga.", skor: 4 }
    ],
    pembahasan: "Kepekaan sosial budaya menuntut kemampuan merangkul kearifan lokal (*cultural bridge*) sebagai mitra kolaboratif untuk mencapai tujuan kesehatan masyarakat."
  },
  {
    no: 84,
    aspek: "Teknologi Informasi & Komunikasi",
    kasus: "Pimpinan meminta laporan rekapitulasi data aset daerah yang sangat besar disajikan dalam bentuk dasbor visual interaktif sore ini, padahal Anda biasanya hanya mengolah data dengan tabel sederhana. Tindakan Anda adalah ....",
    opsi: [
      { text: "Menolak penugasan tersebut karena pembuatan dasbor interaktif tidak tercantum dalam uraian tugas pokok jabatan Anda.", skor: 1 },
      { text: "Mencari tutorial perangkat lunak visualisasi data terkini, memanfaatkan templat dasbor siap pakai, dan berkonsultasi singkat dengan tim TI agar laporan selesai tepat waktu.", skor: 5 },
      { text: "Menyerahkan laporan dalam bentuk tabel mentah biasa dengan alasan waktu pengerjaan terlalu sempit.", skor: 3 },
      { text: "Menyuruh rekan kerja lain yang lebih muda untuk mengerjakannya sepenuhnya.", skor: 2 },
      { text: "Mengerjakan sebisanya dalam bentuk grafik sederhana pada lembar kerja konvensional.", skor: 4 }
    ],
    pembahasan: "ASN adaptif terus belajar memanfaatkan kapabilitas TIK secara cepat (*growth mindset*) untuk memenuhi ekspektasi pimpinan dan organisasi."
  },
  {
    no: 85,
    aspek: "Profesionalisme",
    kasus: "Saat Anda sedang menyelesaikan laporan keuangan dinas yang mendekati tenggat waktu, seorang sahabat dekat mengabarkan bahwa ia sedang berada di kantor Anda dan mengajak makan siang santai di luar kantor hingga melebihi jam istirahat. Sikap Anda adalah ....",
    opsi: [
      { text: "Menemani sahabat makan siang berlama-lama karena jarang bertemu.", skor: 1 },
      { text: "Menolak ajakannya dengan sopan, menjelaskan bahwa Anda memiliki tugas mendesak, dan mengajaknya bertemu kembali setelah jam dinas kantor selesai.", skor: 5 },
      { text: "Menemuinya sebentar di lobi kantor lalu memintanya menunggu hingga Anda selesai bekerja.", skor: 4 },
      { text: "Meninggalkan pekerjaan dan meminta izin tidak resmi kepada rekan kerja di sebelah Anda.", skor: 2 },
      { text: "Menolak dengan ketus dan menyalahkannya karena datang pada saat jam kerja.", skor: 3 }
    ],
    pembahasan: "Profesionalisme menuntut disiplin jam kerja dan penataan prioritas tegas antara urusan kedinasan dan relasi personal."
  },
  {
    no: 86,
    aspek: "Anti Radikalisme",
    kasus: "Dalam sebuah forum diskusi warga, seorang tokoh masyarakat menyuarakan penolakan terhadap pembangunan tempat ibadah agama lain yang sudah mengantongi izin resmi pemerintah daerah. Sikap Anda sebagai tokoh pemuda adalah ....",
    opsi: [
      { text: "Mendukung penolakan tersebut demi menjaga keseragaman keyakinan di wilayah setempat.", skor: 1 },
      { text: "Menyampaikan pandangan secara santun bahwa setiap warga negara memiliki hak konstitusional beribadah dan mengajak warga menghormati izin resmi berlandaskan hukum.", skor: 5 },
      { text: "Diam saja karena takut dikucilkan oleh lingkungan pergaulan warga sekitar.", skor: 2 },
      { text: "Membubarkan forum diskusi tersebut secara paksa dengan membawa massa tandingan.", skor: 3 },
      { text: "Merekam diskusi tersebut secara sembunyi-sembunyi dan memviralkannya ke media sosial tanpa klarifikasi.", skor: 4 }
    ],
    pembahasan: "Anti-radikalisme diwujudkan melalui ketegasan membela hak konstitusional keberagaman dengan cara-cara damai, persuasif, dan menjunjung supremasi hukum."
  },
  {
    no: 87,
    aspek: "Pelayanan Publik",
    kasus: "Standar operasional prosedur (SOP) menetapkan bahwa penerbitan surat izin tertentu memakan waktu 3 hari kerja. Namun, pemohon meminta izin diterbitkan hari ini karena urusan tender darurat. Tindakan Anda adalah ....",
    opsi: [
      { text: "Meminta uang percepatan secara rahasia untuk menerbitkan izin hari ini juga.", skor: 1 },
      { text: "Menjelaskan alur verifikasi berkas yang harus dilalui demi akuntabilitas hukum secara transparan, namun berjanji memaksimalkan proses tanpa melompati tahap validasi.", skor: 5 },
      { text: "Langsung menandatangani izin tanpa melakukan verifikasi ke lapangan.", skor: 2 },
      { text: "Menolak mentah-mentah tanpa memberikan penjelasan mengenai alasan durasi SOP.", skor: 3 },
      { text: "Menyarankan pemohon melobi kepala dinas agar mendapat disposisi khusus.", skor: 4 }
    ],
    pembahasan: "Kepatuhan pada SOP menjaga akuntabilitas hukum pelayanan publik, dibarengi komunikasi transparan dan komitmen kerja maksimal."
  },
  {
    no: 88,
    aspek: "Jejaring Kerja",
    kasus: "Anda ditunjuk menjadi koordinator kerja bakti membersihkan saluran drainase induk perbatasan antardua desa yang sering saling menyalahkan saat banjir. Langkah awal Anda adalah ....",
    opsi: [
      { text: "Mengundang kepala desa dan perwakilan pemuda dari kedua desa untuk duduk bersama menyepakati pembagian zona kerja yang adil dan agenda rutin bersama.", skor: 5 },
      { text: "Memerintahkan warga desa Anda sendiri bekerja tanpa perlu berkoordinasi dengan desa tetangga.", skor: 3 },
      { text: "Meminta pemerintah kabupaten membersihkan drainase tersebut dengan alat berat tanpa melibatkan warga.", skor: 2 },
      { text: "Menentukan secara sepihak bahwa desa sebelah harus membersihkan bagian yang paling kotor.", skor: 1 },
      { text: "Membuat jadwal kerja bakti mandiri dan membagikannya lewat selebaran tanpa musyawarah.", skor: 4 }
    ],
    pembahasan: "Membangun jejaring dan menyelesaikan konflik batas wilayah membutuhkan inisiasi musyawarah inklusif yang melahirkan rasa kepemilikan bersama."
  },
  {
    no: 89,
    aspek: "Sosial Budaya",
    kasus: "Rekan satu tim kerja Anda adalah seorang penyandang disabilitas tunarungu yang baru diangkat menjadi ASN. Sikap Anda dalam berkomunikasi sehari-hari adalah ....",
    opsi: [
      { text: "Mengabaikannya dalam diskusi penting karena dianggap memperlambat alur koordinasi.", skor: 1 },
      { text: "Berinisiatif belajar bahasa isyarat dasar, menggunakan media catatan digital/tulis saat berdiskusi, dan memastikannya memahami seluruh instruksi kerja.", skor: 5 },
      { text: "Hanya berkomunikasi seperlunya saja saat terpaksa membagi tugas.", skor: 3 },
      { text: "Mengusulkan ke pimpinan agar rekan tersebut dipindahkan ke ruangan lain yang tidak memerlukan komunikasi tim.", skor: 2 },
      { text: "Mengandalkan rekan lain yang sudah lebih dulu akrab dengannya untuk menerjemahkan.", skor: 4 }
    ],
    pembahasan: "Inklusivitas sosial budaya menuntut proaktivitas menciptakan lingkungan kerja yang ramah disabilitas dan menghilangkan hambatan komunikasi."
  },
  {
    no: 90,
    aspek: "Teknologi Informasi & Komunikasi",
    kasus: "Anda menemukan adanya celah keamanan pada aplikasi arsip kepegawaian internal yang memungkinkan pegawai mengunduh data pribadi pegawai lain. Tindakan pertama Anda adalah ....",
    opsi: [
      { text: "Memanfaatkan celah tersebut untuk melihat data riwayat rekan kerja yang Anda curigai.", skor: 1 },
      { text: "Segera mendokumentasikan temuan secara teknis dan melaporkannya langsung kepada pengelola keamanan TI instansi agar segera ditambal.", skor: 5 },
      { text: "Membicarakan celah tersebut di grup percakapan santai kantor.", skor: 3 },
      { text: "Membiarkan saja karena urusan keamanan aplikasi adalah tanggung jawab penuh vendor pengembang.", skor: 2 },
      { text: "Memberitahu pimpinan unit Anda dan menyarankan penonaktifan sementara fitur unduh data sampai diperbaiki.", skor: 4 }
    ],
    pembahasan: "Etika dan tanggung jawab pemanfaatan TIK menuntut pelaporan segera (*responsible disclosure*) kepada otoritas teknis guna melindungi kerahasiaan data negara."
  },
  {
    no: 91,
    aspek: "Profesionalisme",
    kasus: "Pimpinan unit Anda melakukan mutasi mendadak terhadap posisi kerja Anda ke bagian yang sama sekali baru dan belum pernah Anda kuasai bidang regulasinya. Respons Anda adalah ....",
    opsi: [
      { text: "Mengajukan protes keras dan mengancam akan mogok kerja.", skor: 1 },
      { text: "Menerima keputusan mutasi dengan sikap positif, segera mempelajari regulasi dan pedoman kerja baru, serta berkonsultasi dengan pendahulu di posisi tersebut.", skor: 5 },
      { text: "Bekerja secara asal-asalan agar pimpinan segera mengembalikan Anda ke posisi semula.", skor: 2 },
      { text: "Menjalankan tugas baru hanya jika ada instruksi tertulis yang sangat mendetail.", skor: 3 },
      { text: "Menerima penugasan tersebut tetapi mengeluhkan kesulitan pekerjaan baru di media sosial.", skor: 4 }
    ],
    pembahasan: "ASN profesional menjunjung tinggi kesiapan ditempatkan di mana pun (*adaptability*), cepat belajar (*agile learner*), dan loyal pada penugasan institusi."
  },
  {
    no: 92,
    aspek: "Anti Radikalisme",
    kasus: "Seorang rekan kerja di kantor secara terbuka menyatakan bahwa konstitusi UUD 1945 adalah produk buatan manusia yang tidak perlu ditaati dan harus diganti dengan hukum agama tertentu. Sikap tegas Anda adalah ....",
    opsi: [
      { text: "Menyetujui pernyataannya karena menganggap hukum agama memang lebih tinggi dari konstitusi.", skor: 1 },
      { text: "Mengingatkan dengan tegas komitmen sumpah jabatan ASN untuk setia pada Pancasila dan UUD 1945, serta melaporkan indoktrinasi tersebut kepada atasan jika berlanjut.", skor: 5 },
      { text: "Menghindari rekan tersebut dan tidak mau bertegur sapa lagi sama sekali.", skor: 3 },
      { text: "Menjadikan pernyataannya sebagai bahan lelucon di ruang makan kantor.", skor: 2 },
      { text: "Mengajaknya berdebat kusir di depan publik hingga suasana kantor memanas.", skor: 4 }
    ],
    pembahasan: "Sumpah janji ASN mewajibkan kesetiaan mutlak kepada Pancasila dan UUD 1945. Penolakan terhadap ideologi negara oleh aparatur wajib ditindak tegas sesuai mekanisme kepegawaian."
  },
  {
    no: 93,
    aspek: "Pelayanan Publik",
    kasus: "Terjadi pemadaman listrik total saat proses perekaman data KTP elektronik sedang berlangsung dan antrean warga cukup panjang. Langkah pelayanan darurat Anda adalah ....",
    opsi: [
      { text: "Menyuruh seluruh warga pulang dan kembali keesokan harinya.", skor: 2 },
      { text: "Mengumumkan situasi secara santun, berkoordinasi untuk menyalakan genset cadangan, dan mendahulukan verifikasi berkas manual selama proses penyalaan listrik cadangan.", skor: 5 },
      { text: "Duduk santai di meja menunggu aliran listrik menyala kembali dengan sendirinya.", skor: 1 },
      { text: "Menyalahkan pihak penyedia listrik di hadapan para warga antrean.", skor: 3 },
      { text: "Mencatat nomor kontak warga untuk dihubungi jika listrik sudah menyala kembali.", skor: 4 }
    ],
    pembahasan: "Pelayanan prima menuntut manajemen krisis yang cepat: komunikasi transparan, pengaktifan cadangan daya, dan optimalisasi pekerjaan paralel manual."
  },
  {
    no: 94,
    aspek: "Jejaring Kerja",
    kasus: "Dinas Anda diundang dalam rapat pembentukan konsorsium riset bersama beberapa perguruan tinggi ternama. Sebagai perwakilan instansi, kontribusi optimal Anda adalah ....",
    opsi: [
      { text: "Hanya hadir mendengarkan tanpa menyampaikan data kebutuhan riil yang dihadapi pemerintah daerah.", skor: 3 },
      { text: "Menyajikan peta permasalahan aktual daerah, menawarkan akses pangkalan data lapangan, dan mendiskusikan skema riset aplikatif yang solutif bagi warga.", skor: 5 },
      { text: "Mendominasi seluruh jalannya rapat dan mewajibkan universitas mengikuti kehendak dinas secara mutlak.", skor: 2 },
      { text: "Menuntut perguruan tinggi memberikan dana hibah riset ke instansi Anda.", skor: 1 },
      { text: "Mencatat ide-ide universitas untuk kemudian diaplikasikan secara sepihak oleh dinas Anda tanpa melibatkan mereka.", skor: 4 }
    ],
    pembahasan: "Jejaring riset akademisi-birokrasi membutuhkan pertukaran nilai timbal balik: data masalah lapangan dari birokrasi dipadukan dengan kepakaran metodologis akademisi."
  },
  {
    no: 95,
    aspek: "Sosial Budaya",
    kasus: "Saat perayaan hari kemerdekaan di kantor, panitia mengusulkan pemakaian baju adat daerah nusantara secara bergantian. Sebagian pegawai merasa malu memakai pakaian adat daerah lain. Pendapat Anda adalah ....",
    opsi: [
      { text: "Mendukung peniadaan baju adat dan menggantinya dengan seragam dinas biasa saja.", skor: 2 },
      { text: "Mendukung penuh pemakaian baju adat nusantara sebagai sarana edukasi kebhinekaan, saling mengenal kekayaan budaya, dan memperkuat rasa persatuan kebangsaan.", skor: 5 },
      { text: "Membolehkan pegawai yang malu untuk memakai pakaian bebas santai.", skor: 3 },
      { text: "Mengharuskan pegawai hanya memakai baju adat sukunya masing-masing tanpa toleransi.", skor: 4 },
      { text: "Menolak usulan tersebut karena menganggap baju adat tidak ada hubungannya dengan efisiensi kerja.", skor: 1 }
    ],
    pembahasan: "Mengapresiasi dan mengenakan busana adat suku lain merupakan bentuk kebanggaan budaya (*cultural celebration*) yang mempererat kohesi sosial kebangsaan."
  },
  {
    no: 96,
    aspek: "Teknologi Informasi & Komunikasi",
    kasus: "Banyak warga masyarakat mengeluhkan informasi alur pelayanan di situs web resmi instansi Anda sudah usang dan nomor kontak pengaduan tidak aktif. Sebagai staf pengelola konten, tindakan Anda adalah ....",
    opsi: [
      { text: "Menunggu instruksi tertulis dari kepala dinas untuk melakukan pembaruan informasi.", skor: 2 },
      { text: "Melakukan inventarisasi seluruh data layanan yang usang, mengonfirmasi alur terbaru ke bidang terkait, memperbarui kontak aktif, dan mengunggahnya segera ke situs web.", skor: 5 },
      { text: "Menonaktifkan nomor kontak pengaduan agar kantor tidak lagi menerima keluhan warga.", skor: 1 },
      { text: "Membuat akun media sosial baru tanpa membenahi situs web resmi yang sudah ada.", skor: 3 },
      { text: "Memperbarui informasi hanya pada halaman depan situs web tanpa memeriksa halaman dalam.", skor: 4 }
    ],
    pembahasan: "Keterbukaan informasi publik menuntut proaktivitas pemutakhiran data secara berkala dan pemastian kanal komunikasi dua arah berfungsi prima."
  },
  {
    no: 97,
    aspek: "Profesionalisme",
    kasus: "Anda mengetahui bahwa rekan satu ruangan sering menggunakan printer dan kertas dinas kantor dalam jumlah besar untuk mencetak selebaran bisnis sampingan pribadinya. Sikap Anda adalah ....",
    opsi: [
      { text: "Ikut memanfaatkan fasilitas kantor untuk keperluan pribadi Anda juga.", skor: 1 },
      { text: "Mengingatkan rekan tersebut secara personal bahwa fasilitas dinas dibeli dengan uang rakyat dan hanya boleh digunakan untuk kepentingan tugas kedinasan.", skor: 5 },
      { text: "Mendiamkannya karena tidak ingin merusak hubungan pertemanan di kantor.", skor: 2 },
      { text: "Memfoto tindakannya diam-diam dan menyebarkannya di grup pertemanan kantor.", skor: 3 },
      { text: "Melaporkan langsung ke kepala dinas agar rekan tersebut segera dijatuhi hukuman potong gaji.", skor: 4 }
    ],
    pembahasan: "Integritas dan profesionalisme menjaga aset negara dimulai dari teguran persuasif yang beretika sebelum eskalasi formal."
  },
  {
    no: 98,
    aspek: "Anti Radikalisme",
    kasus: "Di media sosial, Anda melihat unggahan seorang teman sekolah yang mengajak para pemuda untuk bergabung dalam aksi penyerangan rumah ibadah di kota lain atas nama pembelaan keyakinan. Tindakan Anda adalah ....",
    opsi: [
      { text: "Menyukai (*like*) dan membagikan unggahan tersebut sebagai bentuk dukungan moral.", skor: 1 },
      { text: "Segera melaporkan akun dan konten tersebut melalui fitur pengaduan konten terorisme/radikalisme Kementerian Kominfo/Kepolisian, serta menasehati teman secara bijak.", skor: 5 },
      { text: "Mematikan notifikasi akun tersebut agar linimasa media sosial Anda tetap tenang.", skor: 2 },
      { text: "Berdebat sengit di kolom komentar dengan kata-kata provokatif.", skor: 3 },
      { text: "Mengabaikan unggahan tersebut karena menganggap ajakan itu hanya sebatas gertakan dunia maya.", skor: 4 }
    ],
    pembahasan: "Kewaspadaan digital terhadap konten radikal ekstremisme harus diwujudkan dengan aksi pelaporan resmi (*cyber report*) demi pencegahan kekerasan nyata."
  },
  {
    no: 99,
    aspek: "Pelayanan Publik",
    kasus: "Seorang warga mengurus surat perizinan dengan membawa bayi yang sedang menangis kencang dan tampak kelelahan setelah berdiri lama di ruang tunggu loket. Sikap pelayanan Anda adalah ....",
    opsi: [
      { text: "Menegur warga tersebut agar bayinya tidak membuat gaduh di ruang pelayanan umum.", skor: 1 },
      { text: "Mengarahkan warga tersebut ke loket prioritas / ruang laktasi yang ramah ibu dan anak, serta mempercepat proses verifikasi berkasnya sesuai ketentuan.", skor: 5 },
      { text: "Menutup loket Anda sementara waktu sampai suara tangisan bayi berhenti.", skor: 2 },
      { text: "Meminta petugas keamanan mengawasi gerak-gerik warga tersebut.", skor: 3 },
      { text: "Memberikan kursi duduk yang lebih dekat ke loket tanpa mendahulukan proses berkas.", skor: 4 }
    ],
    pembahasan: "Penyediaan layanan prioritas bagi kelompok rentan (ibu hamil, menyusui, lansia, disabilitas) merupakan amanat UU Pelayanan Publik untuk menjamin keadilan pelayanan."
  },
  {
    no: 100,
    aspek: "Jejaring Kerja",
    kasus: "Ketika instansi Anda dan instansi vertikal pusat mengadakan kegiatan verifikasi lapangan bersama, terjadi perbedaan interpretasi regulasi teknis antar kedua belah pihak. Sikap Anda adalah ....",
    opsi: [
      { text: "Memaksakan pandangan instansi Anda dan menuduh instansi pusat tidak memahami kondisi lapangan.", skor: 1 },
      { text: "Mengajak tim duduk bersama, menyandingkan teks aturan hukum yang relevan, meminta pandangan ahli hukum dinas, dan mencari harmonisasi penafsiran yang sah.", skor: 5 },
      { text: "Menghentikan seluruh kegiatan verifikasi dan menyatakan proyek gagal.", skor: 2 },
      { text: "Mengalah sepenuhnya meskipun mengetahui interpretasi pihak lain mengandung celah hukum.", skor: 3 },
      { text: "Melanjutkan verifikasi masing-masing tanpa ada koordinasi berita acara bersama.", skor: 4 }
    ],
    pembahasan: "Jejaring kerja lintas tingkatan pemerintahan memerlukan harmonisasi regulasi yang objektif, berbasis telaah yuridis, dan berorientasi pada kepastian hukum."
  },
  {
    no: 101,
    aspek: "Sosial Budaya",
    kasus: "Dalam jam istirahat kantor, beberapa pegawai sering berkumpul membentuk kelompok eksklusif berdasarkan kesamaan asal suku daerah dan menggunakan bahasa daerah yang tidak dipahami oleh pegawai lain di ruangan. Sikap Anda adalah ....",
    opsi: [
      { text: "Membentuk kelompok tandingan dari suku Anda sendiri.", skor: 1 },
      { text: "Secara santun dan mencairkan suasana mengajak mereka berbincang menggunakan bahasa Indonesia agar semua rekan di ruangan dapat berinteraksi secara inklusif.", skor: 5 },
      { text: "Mengabaikan mereka dan memilih menyendiri di meja kerja.", skor: 3 },
      { text: "Melaporkan kelompok tersebut ke pimpinan dengan tuduhan merusak persatuan kantor.", skor: 2 },
      { text: "Menyindir kelompok tersebut saat jam kerja resmi berlangsung.", skor: 4 }
    ],
    pembahasan: "Membangun atmosfer kerja yang inklusif dilakukan melalui pendekatan persuasif dan penggunaan bahasa nasional sebagai jembatan perekat kebersamaan."
  },
  {
    no: 102,
    aspek: "Teknologi Informasi & Komunikasi",
    kasus: "Instansi Anda menerapkan presensi berbasis pemindai wajah (*face recognition*) dan geolokasi GPS pada ponsel. Sebagian pegawai mencari cara mengelabui sistem dengan aplikasi pemalsu lokasi (*fake GPS*). Tindakan Anda adalah ....",
    opsi: [
      { text: "Ikut menggunakan aplikasi pemalsu lokasi agar bisa presensi dari rumah.", skor: 1 },
      { text: "Tetap disiplin hadir di kantor sesuai jam kerja, menolak ajakan menggunakan aplikasi ilegal, dan mendukung pengelola TI memperkuat sistem deteksi kecurangan lokasi.", skor: 5 },
      { text: "Mendiamkan rekan yang curang asalkan pekerjaan mereka selesai.", skor: 3 },
      { text: "Menghapus aplikasi presensi dan menuntut kembali ke presensi tanda tangan manual.", skor: 2 },
      { text: "Memperingatkan rekan kerja yang curang namun tidak melapor jika tidak ditanya.", skor: 4 }
    ],
    pembahasan: "Integritas dalam era digital menuntut ketaatan pada etika pemanfaatan teknologi dan penolakan mutlak terhadap manipulasi sistem digital kedinasan."
  },
  {
    no: 103,
    aspek: "Profesionalisme",
    kasus: "Laporan akhir proyek yang Anda buat bersama tim mendapat apresiasi tinggi dari bupati. Namun, saat penyerahan piagam, pimpinan unit kerja hanya menyebutkan nama Anda sendiri di depan publik tanpa menyebut anggota tim lainnya. Tindakan Anda adalah ....",
    opsi: [
      { text: "Menerima pujian tersebut seolah-olah seluruh pekerjaan memang hasil kerja keras Anda sendiri.", skor: 1 },
      { text: "Pada saat sesi sambutan atau kesempatan berbicara, secara terbuka mengapresiasi dan menyebutkan kontribusi luar biasa seluruh anggota tim yang telah berjuang bersama.", skor: 5 },
      { text: "Menyimpan piagam tersebut di rumah pribadi Anda tanpa memberitahu tim.", skor: 2 },
      { text: "Merasa canggung tetapi tidak melakukan klarifikasi apa pun kepada anggota tim.", skor: 3 },
      { text: "Menemui anggota tim di ruangan dan memohon maaf secara tertutup saja.", skor: 4 }
    ],
    pembahasan: "Pemimpin dan aparatur profesional menjunjung tinggi sportivitas pengakuan kerja tim (*team acknowledgment*), rendah hati, dan membangun rasa saling percaya."
  },
  {
    no: 104,
    aspek: "Anti Radikalisme",
    kasus: "Sebuah selebaran gelap tanpa identitas penerbit yang memuat ajakan menolak pemilihan umum dan mengkafirkan aparatur pemerintah diselipkan di bawah pintu gerbang kantor Anda pada pagi hari. Tindakan Anda adalah ....",
    opsi: [
      { text: "Membaca dan membagikan selebaran tersebut kepada rekan kerja untuk bahan perdebatan.", skor: 2 },
      { text: "Mengamankan selebaran tersebut, memeriksa rekaman kamera pengawas (CCTV) bersama petugas keamanan, dan menyerahkannya kepada pimpinan serta pihak berwenang.", skor: 5 },
      { text: "Membuang selebaran tersebut ke tempat sampah tanpa memberitahu siapa pun.", skor: 3 },
      { text: "Menyebarkan foto selebaran tersebut ke status media sosial pribadi Anda.", skor: 1 },
      { text: "Meninggalkan selebaran tersebut di tempatnya agar orang lain yang menemukannya.", skor: 4 }
    ],
    pembahasan: "Mitigasi propaganda radikal di lingkungan perkantoran memerlukan pengamanan barang bukti fisik dan pelaporan prosedural kepada otoritas keamanan resmi."
  },
  {
    no: 105,
    aspek: "Pelayanan Publik",
    kasus: "Seorang warga yang mengurus dokumen kependudukan salah mengisi formulir berkali-kali karena keterbatasan literasi membaca. Suasana loket mulai ramai dan rekan loket lain tampak menggerutu. Sikap Anda adalah ....",
    opsi: [
      { text: "Menyuruh warga tersebut keluar dari barisan antrean dan belajar mengisi formulir di rumah.", skor: 1 },
      { text: "Dengan sabar dan ramah membacakan poin-poin pertanyaan formulir serta memandu warga mengisi bagian yang diperlukan sampai selesai dan valid.", skor: 5 },
      { text: "Mengisi seluruh formulir tersebut secara sembarangan tanpa mengonfirmasi data warga.", skor: 2 },
      { text: "Meminta warga lain di antrean untuk membantu mengisikan formulir tersebut.", skor: 4 },
      { text: "Menyerahkan formulir tersebut kepada satpam kantor untuk diuruskan.", skor: 3 }
    ],
    pembahasan: "Kesabaran, empati, dan keramahan dalam membantu warga dengan keterbatasan literasi adalah esensi sejati dari pelayanan publik berhati nurani."
  },
  {
    no: 106,
    aspek: "Jejaring Kerja",
    kasus: "Anda diutus mengikuti pelatihan kepemimpinan nasional di luar kota dan bertemu dengan rekan-rekan ASN dari berbagai kementerian dan pemerintah daerah di seluruh Indonesia. Sikap proaktif Anda adalah ....",
    opsi: [
      { text: "Hanya bergaul dengan rekan yang berasal dari satu daerah asal Anda saja.", skor: 2 },
      { text: "Membangun relasi komunikasi yang erat, bertukar kontak, berdiskusi mengenai praktik inovasi terbaik di daerah masing-masing, dan membentuk jejaring kerja alumni pelatihan.", skor: 5 },
      { text: "Menghindari sesi diskusi kelompok informal dan langsung beristirahat di kamar hotel.", skor: 1 },
      { text: "Bergaul hanya dengan peserta yang memiliki pangkat dan jabatan lebih tinggi dari Anda.", skor: 3 },
      { text: "Mengikuti seluruh agenda formal kelas tanpa berupaya memperluas jaringan perkawanan di luar kelas.", skor: 4 }
    ],
    pembahasan: "Jejaring kerja (*networking*) strategis dibangun melalui keterbukaan pergaulan lintas instansi, pertukaran pengetahuan (*knowledge transfer*), dan pemeliharaan hubungan jangka panjang."
  },
  {
    no: 107,
    aspek: "Sosial Budaya",
    kasus: "Di lingkungan tempat tinggal Anda terdapat kelompok warga pendatang yang memiliki tradisi memasak dengan aroma rempah yang sangat menyengat hidung pada malam hari, sehingga beberapa warga asli merasa terganggu. Sikap Anda sebagai mediator adalah ....",
    opsi: [
      { text: "Menuntut warga pendatang menghentikan tradisi memasak makanan khas mereka selamanya.", skor: 1 },
      { text: "Memfasilitasi dialog kekeluargaan antara warga pendatang dan warga asli untuk mencari solusi bersama, seperti pengaturan ventilasi atau waktu memasak yang tidak mengganggu jam istirahat warga.", skor: 5 },
      { text: "Menyuruh warga asli untuk pindah rumah jika tidak tahan dengan aroma rempah tersebut.", skor: 2 },
      { text: "Membiarkan perselisihan tersebut membesar hingga terjadi pertengkaran fisik.", skor: 1 },
      { text: "Melaporkan warga pendatang ke kantor polisi atas tuduhan pencemaran udara.", skor: 3 }
    ],
    pembahasan: "Harmonisasi sosial budaya di lingkungan multikultural dicapai melalui dialog santun yang menghormati ekspresi budaya sekaligus menjaga ketenteraman hidup bertetangga."
  },
  {
    no: 108,
    aspek: "Teknologi Informasi & Komunikasi",
    kasus: "Pimpinan menugaskan Anda merapikan sistem pangkalan data kependudukan daerah yang selama ini terfragmentasi di berbagai dinas. Strategi digital yang Anda prioritaskan adalah ....",
    opsi: [
      { text: "Mencetak seluruh data ke dalam ribuan lembar kertas untuk disimpan di lemari arsip fisik.", skor: 1 },
      { text: "Merancang arsitektur interoperabilitas data terpadu menggunakan antarmuka pemrograman aplikasi (API) yang aman, terenkripsi, dan sesuai standar Satu Data Indonesia.", skor: 5 },
      { text: "Menyimpan seluruh data di flashdisk pribadi tanpa kata sandi pengaman.", skor: 2 },
      { text: "Mengunggah data mentah tersebut ke platform penyimpanan publik gratis tanpa enkripsi.", skor: 1 },
      { text: "Menyatukan data secara manual pada dokumen spreadsheet tunggal tanpa integrasi sistem.", skor: 4 }
    ],
    pembahasan: "Transformasi digital birokrasi berakar pada prinsip keterpaduan sistem (*interoperability*), keamanan siber, dan standardisasi arsitektur data nasional."
  },
  {
    no: 109,
    aspek: "Profesionalisme",
    kasus: "Anda dihadapkan pada dua tugas penting secara bersamaan: menghadiri rapat mewakili pimpinan di luar kota atau menyelesaikan laporan realisasi anggaran dinas yang menjadi tanggung jawab mandiri Anda dan harus diserahkan sore ini. Tindakan yang paling tepat adalah ....",
    opsi: [
      { text: "Memilih menghadiri rapat luar kota dan membiarkan laporan anggaran terlambat diserahkan.", skor: 2 },
      { text: "Melaporkan situasi benturan agenda tersebut kepada pimpinan dengan menyertakan solusi: mendelegasikan kehadiran rapat kepada rekan yang kompeten dan menyelesaikan laporan anggaran sore ini.", skor: 5 },
      { text: "Mengerjakan laporan di dalam mobil selama perjalanan menuju lokasi rapat luar kota.", skor: 4 },
      { text: "Membatalkan kedua agenda tersebut karena merasa kelelahan dan stres.", skor: 1 },
      { text: "Menyerahkan penyusunan laporan anggaran kepada pegawai honorer tanpa diperiksa kembali.", skor: 3 }
    ],
    pembahasan: "Pengambilan keputusan profesional mengutamakan komunikasi proaktif dengan pimpinan (*upward communication*), penataan skala prioritas, dan pemberian opsi solusi cerdas (*win-win solution*)."
  }
];

const tkpMdPath = path.join(__dirname, '..', 'unverified', 'TO_UNVERIFIED_PAKET_01', 'Tes_Karakteristik_Pribadi.md');
let currentContent = fs.readFileSync(tkpMdPath, 'utf8');

// Potong bagian rangkuman lama dan ganti dengan butir 81 s.d. 109 lengkap
const splitMarker = "*(Katalog Soal 81 s.d. 110 dirangkum lengkap";
const parts = currentContent.split(splitMarker);
const headPart = parts[0];

let appendedSoal = "\n";
tkpScenarios.forEach(s => {
  const letters = ['A', 'B', 'C', 'D', 'E'];
  appendedSoal += `### Soal ${s.no} (Tes Karakteristik Pribadi #${s.no - 65})\n`;
  appendedSoal += `${s.kasus} (${s.aspek})\n\n`;
  appendedSoal += `**Pilihan Jawaban:**\n`;
  s.opsi.forEach((o, idx) => {
    appendedSoal += `- **${letters[idx]}.** ${o.text}\n`;
  });
  appendedSoal += `\n<details>\n<summary><b>💡 Kunci & Pembahasan (Klik untuk melihat)</b></summary>\n\n`;
  appendedSoal += `**Rincian Bobot Skor:**\n`;
  s.opsi.forEach((o, idx) => {
    appendedSoal += `- **${letters[idx]} = Skor ${o.skor}**\n`;
  });
  appendedSoal += `\n**Pembahasan:**\n${s.pembahasan}\n</details>\n\n---\n\n`;
});

// Ambil soal 110 yang sudah ada di bagian belakang
const tailMarker = "### Soal 110 (Tes Karakteristik Pribadi #45)";
const tailPart = currentContent.substring(currentContent.indexOf(tailMarker));

const finalContent = headPart + appendedSoal + tailPart;
fs.writeFileSync(tkpMdPath, finalContent, 'utf8');
console.log(`Sukses mengupdate Tes_Karakteristik_Pribadi.md menjadi 45 butir soal penuh (Soal 66 s.d. 110)!`);
