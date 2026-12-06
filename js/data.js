const KATEGORI = { alam: "Wisata alam", sejarah: "Wisata sejarah dan budaya", edukasi: "Wisata edukasi",
  keluarga: "Wisata keluarga", kuliner: "Wisata kuliner", petualangan: "Wisata petualangan" };

// stops: [jam, tempat, keterangan, jarak km dari titik sebelumnya, menit dari titik sebelumnya]
// pulang: [km, menit] dari tempat terakhir kembali ke pusat kota Bandung
const PAKET = [
  { id: "lembang", nama: "Lembang Sehari", kategori: ["alam", "keluarga", "kuliner"], wilayah: "Lembang, Bandung Barat", hari: 1, tiket: 85000, img: "lembang.jpeg",
    ringkas: "Kawah, danau, dan kuliner Lembang dalam satu hari.", pulang: [16, 45],
    stops: [["07:30", "Penjemputan", "Berangkat dari titik jemput pilihanmu", 0, 0],
            ["09:00", "Tangkuban Parahu", "Melihat kawah dan menikmati udara sejuk", 27, 60],
            ["12:00", "Makan siang di Lembang", "Kuliner khas Lembang", 14, 35],
            ["14:00", "Floating Market", "Jajan dan foto di tepi danau", 4, 15]] },
  { id: "ciwidey", nama: "Ciwidey Alam", kategori: ["alam"], wilayah: "Ciwidey, Bandung Selatan", hari: 1, tiket: 95000, img: "ciwidey.jpg",
    ringkas: "Kawah putih, situ, dan kebun teh di Bandung selatan.", pulang: [50, 110],
    stops: [["06:30", "Penjemputan", "Berangkat pagi supaya jalan masih lancar", 0, 0],
            ["08:30", "Kawah Putih", "Foto di kawah dengan air kehijauan", 46, 100],
            ["10:30", "Situ Patenggang", "Keliling danau", 8, 20],
            ["12:30", "Kebun Teh Rancabali", "Makan siang dan jalan santai di kebun teh", 4, 10]] },
  { id: "kota", nama: "Bandung Kota Tua", kategori: ["sejarah", "edukasi", "kuliner"], wilayah: "Pusat Kota Bandung", hari: 1, tiket: 60000, img: "bandungkota.jpeg",
    ringkas: "Bangunan bersejarah dan jalan-jalan klasik di pusat kota.", pulang: [3, 15],
    stops: [["08:30", "Penjemputan", "Berangkat dari titik jemput pilihanmu", 0, 0],
            ["09:00", "Gedung Sate", "Foto dan keliling area gedung", 4, 15],
            ["10:30", "Museum Konferensi Asia Afrika", "Mengenal sejarah KAA", 3, 12],
            ["13:00", "Makan siang di Braga", "Kuliner di sekitar Braga", 0.4, 5],
            ["15:00", "Jalan Braga", "Jalan kaki dan ngopi", 0.3, 5]] },
  { id: "dago", nama: "Dago dan Sunrise", kategori: ["alam", "petualangan"], wilayah: "Dago, Bandung Utara", hari: 1, tiket: 70000, img: "dago.jpg",
    ringkas: "Berangkat subuh untuk sunrise, lanjut sarapan dan hutan kota.", pulang: [8, 25],
    stops: [["04:30", "Penjemputan", "Berangkat sebelum subuh", 0, 0],
            ["05:30", "Tebing Keraton", "Menunggu matahari terbit", 14, 40],
            ["08:00", "Sarapan di Dago", "Sarapan dengan pemandangan kota", 10, 30],
            ["10:00", "Taman Hutan Raya", "Jalan santai di hutan kota", 3, 10]] },
  { id: "duahari", nama: "Bandung Dua Hari", kategori: ["sejarah", "keluarga"], wilayah: "Lembang dan Kota Bandung", hari: 2, tiket: 150000, img: "bandung2hari.jpeg",
    ringkas: "Lembang di hari pertama, kota tua di hari kedua, menginap satu malam.", pulang: [3, 15],
    stops: [["Hari 1, 08:00", "Penjemputan", "Berangkat dari titik jemput pilihanmu", 0, 0],
            ["Hari 1, 09:30", "Tangkuban Parahu", "Melihat kawah", 27, 60],
            ["Hari 1, 13:00", "Floating Market", "Makan siang dan jajan", 15, 40],
            ["Hari 1, 18:00", "Check-in penginapan", "Istirahat dan makan malam", 12, 35],
            ["Hari 2, 09:00", "Gedung Sate dan Museum KAA", "Wisata sejarah kota", 4, 15],
            ["Hari 2, 14:00", "Jalan Braga", "Santai sebelum pulang", 3, 12]] },
  { id: "pangalengan", nama: "Pangalengan Sehari", kategori: ["alam", "keluarga"], wilayah: "Pangalengan, Bandung Selatan", hari: 1, tiket: 110000, img: "pengalengan1.jpeg",
    ringkas: "Panorama kebun teh, wahana Nimo Highland, dan danau Situ Cileunca.", pulang: [45, 100],
    stops: [["06:30", "Penjemputan", "Berangkat pagi", 0, 0],
            ["09:00", "Wayang Windu Panenjoan", "Pemandangan kebun teh dan pembangkit panas bumi", 55, 120],
            ["11:00", "Nimo Highland", "Wahana dan spot foto di dataran tinggi", 9, 25],
            ["14:00", "Situ Cileunca", "Santai di tepi danau", 6, 15]] },
  { id: "pangalengan2", nama: "Pangalengan Dua Hari", kategori: ["alam", "petualangan"], wilayah: "Pangalengan, Bandung Selatan", hari: 2, tiket: 250000, img: "pangalengan2.jpg",
    ringkas: "Menginap di Pangalengan, bangun pagi untuk sunrise di Cukul.", pulang: [48, 105],
    stops: [["Hari 1, 07:00", "Penjemputan", "Berangkat pagi", 0, 0],
            ["Hari 1, 09:30", "Situ Cileunca", "Keliling danau", 45, 100],
            ["Hari 1, 12:00", "Taman Langit Pangalengan", "Spot foto dan makan siang", 8, 20],
            ["Hari 1, 15:00", "Hutan Pinus Rahong", "Jalan santai di hutan pinus", 10, 25],
            ["Hari 1, 17:30", "Check-in penginapan", "Istirahat dan makan malam", 5, 10],
            ["Hari 2, 05:00", "Sunrise Point Cukul", "Menunggu matahari terbit", 8, 25],
            ["Hari 2, 09:00", "Nimo Highland", "Sarapan dan jalan-jalan sebelum pulang", 10, 25]] },
  { id: "padalarang", nama: "Padalarang Alam", kategori: ["alam", "petualangan"], wilayah: "Padalarang, Bandung Barat", hari: 1, tiket: 80000, img: "padalarang.webp",
    ringkas: "Tebing batu kapur, mendaki Gunung Bendera, lalu santai di situ.", pulang: [25, 50],
    stops: [["07:30", "Penjemputan", "Berangkat pagi", 0, 0],
            ["09:00", "Stone Garden Citatah", "Formasi batu kapur dan spot foto", 28, 55],
            ["11:00", "Gunung Bendera", "Mendaki ringan dengan pemandangan kota", 8, 20],
            ["14:00", "Situ Ciburuy", "Santai di tepi danau", 7, 20]] },
  { id: "padaedu", nama: "Padalarang Edukasi Keluarga", kategori: ["edukasi", "keluarga"], wilayah: "Padalarang, Bandung Barat", hari: 1, tiket: 90000, img: "iptek.jpg",
    ringkas: "Belajar sains di Puspa Iptek dan jalan santai bersama keluarga.", pulang: [25, 50],
    stops: [["08:00", "Penjemputan", "Berangkat dari titik jemput pilihanmu", 0, 0],
            ["09:30", "Puspa Iptek Sundial", "Wahana sains dan taman bermain", 25, 50],
            ["12:30", "Bale Pare", "Makan siang dan suasana pedesaan", 4, 12],
            ["14:30", "Situ Ciburuy", "Santai di tepi danau", 9, 25]] },
  { id: "cicalengka", nama: "Cicalengka Petualangan", kategori: ["alam", "petualangan"], wilayah: "Cicalengka, Bandung Timur", hari: 1, tiket: 75000, img: "cicalengka.webp",
    ringkas: "Air terjun, kawasan hutan Kareumbi, dan jalur Gunung Manglayang.", pulang: [30, 60],
    stops: [["06:30", "Penjemputan", "Berangkat pagi", 0, 0],
            ["08:30", "Curug Cinulang", "Bermain di air terjun", 38, 75],
            ["11:00", "Kawasan wisata Kareumbi", "Jalan di kawasan hutan", 18, 40],
            ["14:00", "Gunung Manglayang", "Trekking ringan", 25, 60]] }
];

// Wilayah untuk filter katalog
const WILAYAH = ["Kota Bandung", "Bandung Barat", "Bandung Selatan", "Bandung Timur"];
const AREA = { lembang: ["Bandung Barat"], ciwidey: ["Bandung Selatan"], kota: ["Kota Bandung"], dago: ["Kota Bandung"],
  duahari: ["Bandung Barat", "Kota Bandung"], pangalengan: ["Bandung Selatan"], pangalengan2: ["Bandung Selatan"],
  padalarang: ["Bandung Barat"], padaedu: ["Bandung Barat"], cicalengka: ["Bandung Timur"] };
PAKET.forEach(p => { p.area = AREA[p.id] || []; });

const ARMADA = [
  { id: "minibus", nama: "Minibus", kapasitas: 12, tarif: 900000, img: "minibus.webp", ket: "Cocok untuk rombongan teman atau keluarga besar." },
  { id: "mobil", nama: "Mobil dengan sopir", kapasitas: 6, tarif: 700000, img: "mobil.webp", ket: "Nyaman untuk keluarga kecil." },
  { id: "bus", nama: "Bus sedang", kapasitas: 25, tarif: 1800000, img: "bus.webp", ket: "Untuk study tour, instansi, atau komunitas." }
];

const JENIS = [
  { id: "private", nama: "Private trip", ket: "Satu kendaraan untuk satu rombongan.", min: 1, max: 100, diskon: 0 },
  { id: "open", nama: "Open trip", ket: "Gabung dengan peserta lain di minibus bersama. Harga per kursi, maksimal 10 kursi per pesanan.", min: 1, max: 10, diskon: 0 },
  { id: "family", nama: "Family trip", ket: "Paket keluarga (2 sampai 12 orang), potongan 10% dari total.", min: 2, max: 12, diskon: 0.1 },
  { id: "study", nama: "Study tour", ket: "Rombongan sekolah atau kampus (minimal 20 orang), potongan 15% dari total.", min: 20, max: 100, diskon: 0.15 }
];

const JEMPUT = [
  { id: "stasiun", nama: "Stasiun Bandung", tambah: 0, img: "stbandung.jpeg" },
  { id: "tegalluar", nama: "Stasiun KCIC Tegalluar", tambah: 100000, img: "sttegal.jpg" },
  { id: "bandara", nama: "Bandara Husein Sastranegara", tambah: 0, img: "bandara.webp" },
  { id: "leuwipanjang", nama: "Terminal Leuwipanjang", tambah: 0, img: "leuwi.jpg" },
  { id: "lain", nama: "Lokasi pilihan sendiri (dalam kota Bandung)", tambah: 0, img: "pin.webp" }
];
