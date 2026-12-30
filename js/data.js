/* ===== Isi yang sering berubah ===== */
// Nomor WhatsApp usaha, awali 62 tanpa 0, + atau spasi. Selama kosong, pengunjung memilih sendiri penerimanya.
const NOMOR_WA = '';
// Harga dalam juta rupiah: 8900 = Rp8,9 M. Untuk Disewa, harga per bulan. Fotonya diatur di UNSPLASH di bawah.
// Dijual memakai sertifikat 'SHM' atau 'HGB'. Disewa memakai perabot 'Lengkap' atau 'Kosong'. Apartemen: lt 0.
// kabar boleh dihapus: ['tulisan di badge', 'rincian yang muncul saat badge disentuh'].
const PROPERTI = [
  { id: 'cilandak', nama: 'Rumah Cilandak', status: 'Dijual', jenis: 'Rumah', kota: 'Jakarta', area: 'Cilandak, Jakarta Selatan', harga: 8900, kt: 5, km: 4, lt: 420, lb: 380, lantai: 2, sertifikat: 'SHM', alt: 'Rumah dua lantai berbentuk L dengan halaman rumput', ket: 'Ruang keluarga terbuka langsung ke halaman belakang.', kabar: ['Siap survei', 'kunci di kantor kami'] },
  { id: 'bintaro', nama: 'Townhouse Bintaro', status: 'Dijual', jenis: 'Rumah', kota: 'Jakarta', area: 'Bintaro, Jakarta Selatan', harga: 2450, kt: 3, km: 3, lt: 96, lb: 140, lantai: 2, sertifikat: 'SHM', alt: 'Townhouse dua lantai dengan balkon dan tanaman rambat', ket: 'Dua lantai dengan carport dan balkon depan.', kabar: ['Harga turun', 'semula Rp2,65 M'] },
  { id: 'setiabudi', nama: 'Apartemen Setiabudi', status: 'Disewa', jenis: 'Apartemen', kota: 'Jakarta', area: 'Setiabudi, Jakarta Selatan', harga: 18, kt: 2, km: 2, lt: 0, lb: 86, lantai: 1, perabot: 'Lengkap', alt: 'Balkon apartemen dengan dua kursi menghadap pepohonan saat senja', ket: 'Balkon lebar menghadap pepohonan.' },
  { id: 'dharmahusada', nama: 'Rumah Dharmahusada', status: 'Dijual', jenis: 'Rumah', kota: 'Surabaya', area: 'Dharmahusada, Surabaya', harga: 3700, kt: 3, km: 2, lt: 200, lb: 150, lantai: 1, sertifikat: 'HGB', alt: 'Rumah satu lantai dengan muka beton dan kayu', ket: 'Satu lantai, ramah untuk orang tua.' },
  { id: 'dago', nama: 'Rumah Dago', status: 'Dijual', jenis: 'Rumah', kota: 'Bandung', area: 'Dago, Bandung', harga: 12500, kt: 5, km: 5, lt: 900, lb: 520, lantai: 2, sertifikat: 'SHM', alt: 'Rumah modern dengan kolam renang dan taman luas', ket: 'Kolam renang, taman teduh, dan udara sejuk sepanjang hari.', kabar: ['Baru tayang', 'belum ada tawaran masuk'] },
  { id: 'canggu', nama: 'Vila Canggu', status: 'Dijual', jenis: 'Vila', kota: 'Bali', area: 'Canggu, Badung', harga: 6800, kt: 3, km: 3, lt: 350, lb: 210, lantai: 1, sertifikat: 'HGB', alt: 'Vila dengan kolam renang di antara tanaman tropis', ket: 'Kolam di depan kamar, tertutup dari jalan.' },
  { id: 'kaliurang', nama: 'Rumah Kaliurang', status: 'Dijual', jenis: 'Rumah', kota: 'Yogyakarta', area: 'Jalan Kaliurang, Sleman', harga: 2900, kt: 4, km: 3, lt: 310, lb: 220, lantai: 2, sertifikat: 'SHM', alt: 'Rumah dengan carport panjang di antara pohon besar', ket: 'Carport tiga mobil di bawah pohon besar.' },
  { id: 'candisari', nama: 'Rumah Candisari', status: 'Disewa', jenis: 'Rumah', kota: 'Semarang', area: 'Candisari, Semarang', harga: 15, kt: 4, km: 3, lt: 380, lb: 300, lantai: 2, perabot: 'Kosong', alt: 'Rumah putih dengan jalan setapak menuju pintu', ket: 'Halaman depan luas dengan jalan setapak.', kabar: ['Bisa ditempati', 'mulai bulan depan'] },
];
// Foto dari Unsplash: nama di sini harus sama dengan id properti atau nama kota (huruf kecil). Ganti nilainya dengan kode photo-... milik foto lain.
const UNSPLASH = {
  cilandak: 'photo-1766603636700-e9d80473f40f',
  bintaro: 'photo-1790250121647-bf52e33b2d12',
  setiabudi: 'photo-1774685110793-e427dfa87467',
  dharmahusada: 'photo-1790213680570-79cb3f02d4d2',
  dago: 'photo-1730382186479-20d2e2c4b58f',
  canggu: 'photo-1692736933760-8a8a9b8c1b6f',
  kaliurang: 'photo-1762117360928-1548ff7ab5a2',
  candisari: 'photo-1762811054947-605b20298615',
  jakarta: 'photo-1679239108020-aca50acd5f00',
  bandung: 'photo-1613057263089-7a8c82f2825d',
  yogyakarta: 'photo-1624936436147-88492b507bc3',
  semarang: 'photo-1716458264756-e223a81eb8e1',
  surabaya: 'photo-1601658591776-bca905a5ec35',
  bali: 'photo-1569881347427-c861051db3f9',
};
const alamatFoto = (nama, w, t) => `https://images.unsplash.com/${UNSPLASH[nama]}?auto=format&fit=crop&w=${w}&h=${t}&q=75`;
const PEMBUKA = ['bintaro', 'cilandak', 'canggu', 'dharmahusada', 'setiabudi'];   // foto di pembuka, yang kedua terbuka lebih dulu
const KOTA = { Jakarta: 'Gedung tinggi Jakarta di bawah langit biru', Bandung: 'Jembatan Pasupati di Bandung', Yogyakarta: 'Tugu Yogyakarta saat senja', Semarang: 'Gereja berkubah di Kota Lama Semarang', Surabaya: 'Gedung tinggi di Surabaya', Bali: 'Sawah dan vila di Bali dari atas' };
const BATAS_HARGA = { Dijual: [3000, 5000, 10000], Disewa: [15, 20] };
