/**
 * VIRAL CPNS SQUAD - 20 Karakter Avatar Hewan Lucu & Unik
 * Tema: Karakter Hewan Unik, Semi-Game & Profesi Jenaka
 */

const AVATAR_CATALOG = [
  {
    id: 'avatar_01',
    name: 'Babi Tentara Tactical',
    title: 'Kapten Pertahanan SKD',
    icon: '🐷',
    file: 'assets/avatars/avatar_01_pig_soldier.jpg',
    color: '#84CC16',
    bg: '#ECFCCB',
    desc: 'Babi imut bertopi helm militer camo, rompi taktis, dan senapan mainan canggih.'
  },
  {
    id: 'avatar_02',
    name: 'Kelinci Wisudawan',
    title: 'Sarjana Cumlaude NIP',
    icon: '🐰',
    file: 'assets/avatars/avatar_02_rabbit_graduate.jpg',
    color: '#A855F7',
    bg: '#F3E8FF',
    desc: 'Kelinci putih imut bertoga kelulusan, kacamata pintar, dan ijazah bersinar.'
  },
  {
    id: 'avatar_03',
    name: 'Kucing ASN Korpri',
    title: 'Abdi Negara Sejati',
    icon: '🐱',
    file: 'assets/avatars/avatar_03_cat_korpri.jpg',
    color: '#0284C7',
    bg: '#E0F2FE',
    desc: 'Kucing oren gemuk berseragam batik resmi Korpri PNS lengkap dengan lanyard NIP.'
  },
  {
    id: 'avatar_04',
    name: 'Bebek Detektif Sherlock',
    title: 'Penyelidik Silogisme',
    icon: '🦆',
    file: 'assets/avatars/avatar_04_duck_detective.jpg',
    color: '#D97706',
    bg: '#FEF3C7',
    desc: 'Bebek kuning bertopi deerstalker dan mantel detektif, memegang kaca pembesar.'
  },
  {
    id: 'avatar_05',
    name: 'Beruang Pemadam Kebakaran',
    title: 'Penyelamat Passing Grade',
    icon: '🐻',
    file: 'assets/avatars/avatar_05_bear_firefighter.jpg',
    color: '#EF4444',
    bg: '#FEE2E2',
    desc: 'Beruang cokelat gagah berhelm pemadam kebakaran merah dan jaket reflektif rescue.'
  },
  {
    id: 'avatar_06',
    name: 'Rubah Hacker Cyberpunk',
    title: 'Master Algoritma TIU',
    icon: '🦊',
    file: 'assets/avatars/avatar_06_fox_hacker.jpg',
    color: '#06B6D4',
    bg: '#CFFAFE',
    desc: 'Rubah berhoodie cyberpunk neon, kacamata visor VR, dan laptop holografik.'
  },
  {
    id: 'avatar_07',
    name: 'Panda Samurai Ronin',
    title: 'Pendekar Pedang Soal',
    icon: '🐼',
    file: 'assets/avatars/avatar_07_panda_samurai.jpg',
    color: '#10B981',
    bg: '#D1FAE5',
    desc: 'Panda gembul berikat kepala hachimaki dan kimono zirah bambu dengan katana kayu.'
  },
  {
    id: 'avatar_08',
    name: 'Singa Hakim Agung',
    title: 'Penegak Konstitusi TWK',
    icon: '🦁',
    file: 'assets/avatars/avatar_08_lion_judge.jpg',
    color: '#B45309',
    bg: '#FEF3C7',
    desc: 'Singa berambut lebat memakai jubah hakim formal hitam dan palu sidang kayu.'
  },
  {
    id: 'avatar_09',
    name: 'Monyet Astronot NASA',
    title: 'Penjelajah Skor Tertinggi',
    icon: '🐵',
    file: 'assets/avatars/avatar_09_monkey_astronaut.jpg',
    color: '#3B82F6',
    bg: '#DBEAFE',
    desc: 'Monyet cerdik berhelm kaca astronot luar angkasa dan bendera bintang.'
  },
  {
    id: 'avatar_10',
    name: 'Hamster Gamer Pro',
    title: 'Speedrunner CAT BKN',
    icon: '🐹',
    file: 'assets/avatars/avatar_10_hamster_gamer.jpg',
    color: '#EC4899',
    bg: '#FCE7F3',
    desc: 'Hamster gemuk berheadset telinga kucing menyala dan konsol game controller.'
  },
  {
    id: 'avatar_11',
    name: 'Shiba Inu Pilot Penerbang',
    title: 'Kapten Formasi Impian',
    icon: '🐕',
    file: 'assets/avatars/avatar_11_shiba_pilot.jpg',
    color: '#0D9488',
    bg: '#CCFBF1',
    desc: 'Anjing Shiba gagah berjaket kulit bomber penerbang dan kacamata goggle pilot.'
  },
  {
    id: 'avatar_12',
    name: 'Penguin Masterchef',
    title: 'Peracik Strategi Nilai 550',
    icon: '🐧',
    file: 'assets/avatars/avatar_12_penguin_chef.svg',
    color: '#F59E0B',
    bg: '#FEF3C7',
    desc: 'Penguin gemoy bertopi koki masterchef tinggi memegang spatula emas dan pancake.'
  },
  {
    id: 'avatar_13',
    name: 'Koala Dokter Bedah',
    title: 'Spesialis Bedah Soal HOTS',
    icon: '🐨',
    file: 'assets/avatars/avatar_13_koala_doctor.svg',
    color: '#14B8A6',
    bg: '#CCFBF1',
    desc: 'Koala santai berseragam scrub dokter bedah tosca, stetoskop, dan masker operasi.'
  },
  {
    id: 'avatar_14',
    name: 'Serigala Rockstar',
    title: 'Vokalis Semangat Belajar',
    icon: '🐺',
    file: 'assets/avatars/avatar_14_wolf_rockstar.jpg',
    color: '#8B5CF6',
    bg: '#EDE9FE',
    desc: 'Serigala keren berjaket kulit bertabur paku, kacamata bintang, dan gitar listrik.'
  },
  {
    id: 'avatar_15',
    name: 'Burung Hantu Profesor',
    title: 'Cendekiawan Arsip Soal',
    icon: '🦉',
    file: 'assets/avatars/avatar_15_owl_professor.jpg',
    color: '#EAB308',
    bg: '#FEF9C3',
    desc: 'Burung hantu bermonocle emas, berjubah akademisi, memegang kitab rumus kuno.'
  },
  {
    id: 'avatar_16',
    name: 'Gajah Atlet Binaraga',
    title: 'Juara Stamina 100 Menit',
    icon: '🐘',
    file: 'assets/avatars/avatar_16_elephant_bodybuilder.jpg',
    color: '#0284C7',
    bg: '#E0F2FE',
    desc: 'Anak gajah berheadband gym keringat merah mengangkat barbel besi berotot.'
  },
  {
    id: 'avatar_17',
    name: 'Katak Penyihir Wizard',
    title: 'Penyihir Kunci Jawaban',
    icon: '🐸',
    file: 'assets/avatars/avatar_17_frog_wizard.svg',
    color: '#9333EA',
    bg: '#F3E8FF',
    desc: 'Katak hijau bertopi sihir runcing panjang berbintang dan tongkat kristal bercahaya.'
  },
  {
    id: 'avatar_18',
    name: 'Harimau Bos Mafia',
    title: 'Penguasa Skor Tertinggi',
    icon: '🐯',
    file: 'assets/avatars/avatar_18_tiger_mafia.svg',
    color: '#EA580C',
    bg: '#FFEDD5',
    desc: 'Harimau berjas tuxedo hitam elegan ala bos mafia, kacamata hitam, dan dasi kupu-kupu.'
  },
  {
    id: 'avatar_19',
    name: 'Capybara Biksu Zen',
    title: 'Penguasa Ketenangan TKP',
    icon: '🐾',
    file: 'assets/avatars/avatar_19_capybara_zen.svg',
    color: '#16A34A',
    bg: '#DCFCE7',
    desc: 'Capybara super santai bermeditasi di atas daun teratai dengan jeruk di kepalanya.'
  },
  {
    id: 'avatar_20',
    name: 'Platypus Agen Rahasia',
    title: 'Infiltrator Ambang Batas',
    icon: '🦆',
    file: 'assets/avatars/avatar_20_platypus_agent.svg',
    color: '#4F46E5',
    bg: '#E0E7FF',
    desc: 'Platypus ala agen spionase berfedora cokelat, jas hujan detektif, dan koper rahasia.'
  }
];

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { AVATAR_CATALOG };
}
