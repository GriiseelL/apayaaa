// ============================================================
//  DATA WEBSITE KADO — GANTI SEMUA DI FILE INI SAJA
//  Semua teks, PIN, nama, foto, dan lagu diatur dari sini.
//  Foto taruh di folder  data/img/
//  Lagu  taruh di folder  data/lagu/
// ============================================================

const CONFIG = {
  pin: "1412", // GANTI: PIN kejutan untuk temanmu (4 digit)
  pinLength: 4,
  namaTeman: "Khazimatus Intan Ilmiyah", // GANTI: nama teman yang berulang tahun
  namaKamu: "gricel", // GANTI: nama kamu (untuk tanda tangan surat)

  musik: {
    // GANTI / upload file mp3-nya ke data/lagu/ dengan nama yang sama,
    // atau ubah path di bawah ini sesuai nama file kamu.
    cerita: "data/lagu/ourstory.mp3",
    birthday: "data/lagu/birthday.mp3",
    letter: "data/lagu/penjagahati.mp3"
    // Halaman "Lagu Buat Kamu" tidak punya musik latar sendiri.
  },

  kenangan: [
    // Urutan di bawah ini = urutan di papan Cerita Kita.
    // Kenangan PERTAMA wajib hari pertama kalian bertemu.
    {
      tanggal: "19/06/2026",
      judul: "the first photo we took",
      teks: "nek tidak salah enih foto pap ke mother hehee, tau ga mbak, gigi ku loh sakit lagi pas balek sby shibal",
      foto: "data/img/firstmeet.webp"
    },
    {
      tanggal: "23/06/2026",
      judul: "healing after exam wkwk",
      teks: "pas enih sumpah rasae sneng tapi mangkel, bensin habis, baterai habis +motoran sendiri sampean meinggalkan kuu.",
      foto: "data/img/second.webp"
    },
    {
      tanggal: "29/06/2026",
      judul: "after dentist again",
      teks: "pasti sampean pegal mengantar diriku enih tiap minggu, yg lain jek tidur sedangkan sampean kdu menggayuh peda huhuu sowwy n tencuu mbak...",
      foto: "data/img/third.webp"
    },
    {
      tanggal: "05/07/2026",
      judul: "weekend with us",
      teks: "aku ga espek nek bakal jadi keluar heheee, aslie aku worried kita canggung bcs aku org e kaku dan jarang pergi keluar cuma berdua nde sby hehe, tapiiiiii ternyata seruuuu.",
      foto: "data/img/fourth.webp"
    },
    {
      tanggal: "18/07/2026",
      judul: "last weekend with us",
      teks: "gatauu pkokna nde sini rasae seneng, seneng pol pas muter muter gatau arah wkwk.",
      foto: "data/img/fift.webp"
    },
    {
      tanggal: "23/07/2026",
      judul: "last day us",
      teks: "SUMPAH MBAK AKU NDE SINI WS BUADMOODD, tapi kudu propesional mwhehee.",
      foto: "data/img/six.webp"
    },
    {
      tanggal: "24yaa/07/2026",
      judul: "h-1",
      teks: "antara seneng mbe sedih, pas pulang malah kenak punishment wkwk, pas tidur ws nanges ga mood.",
      foto: "data/img/seven.webp"
    },
    {
      tanggal: "23/07/2026",
      judul: "the day..",
      teks: "WES KEJER GA MOOD, iku mukak ws bengep ga rupo.",
      foto: "data/img/eight.webp"
    }
    // Tambah/hapus kenangan di sini saja — papan & benangnya menyesuaikan otomatis.
  ],

  birthday: {
    judulUcapan: "Happy Birthday",
    teksPembuka: "Hari ini ada hari istimewa… hari lahirnya orang yang bikin hariku selalu lebih ceria.",
    harapan: [
      "i wish u always happy, healty and hoki hehee.",
      "i wish u get all of ur wish.",
      "n i wish u don't forget me."
    ],
    // Foto KHUSUS kartu balon harapan — SENGAJA beda dari foto kenangan Cerita Kita.
    // Upload file-nya ke data/img/ dengan nama ini (atau ubah path-nya di sini).
    fotoHarapan: [
      { foto: "data/img/harapan-01.webp"},
      { foto: "data/img/harapan-02.webp"},
      { foto: "data/img/harapan-03.webp"}
    ],
    ucapanSetelahLilinPadam: "HAPPYYY BIRTHDAYYYYYYYYYY lopeee uuu more.",
    fotoPenutup: "data/img/she.jpg" // GANTI: foto favorit untuk kartu penutup setelah lilin padam
  },

  letter: {
    salam: "Dear uuuu my sister :3",
    paragraf: [
      "happy birthday, today is all about uuu 🤍",
      "thankyou for being in my life, terima kasih sudah hadir di dunia dan menjadi salah satu orang baik yang pernah aku temui. selamat bertambah umur yaa. semoga di usia yang baru ini, hal-hal baik selalu datang menghampiri mbakk, satu per satu. thankyou for being such an amazing person. thankyou for every laugh, every story, every random conversation, and every memory we've shared together. honestly, life feels brighter with your presence. i hope this year brings you closer to everything you've been wishing for.  semoga kesehatan selalu menyertai mbak, semoga langkah mbak intan selalu dipermudah, semoga semua usaha yang mbak perjuangkan pelan-pelan membuahkan hasil yang indah. and most importantly, i hope you stay happy. not just today, but on ordinary days too. i hope you find reasons to smile even when life gets overwhelming, thank you for being yourself. thank you for spreading kindness without even realizing it. thankyou bcs of you i can trust someone again. this world is definitely a better place because of you. once again, happy birthdaeee, enjoy your special day, and don't forget to give up.",
      "i lovee uu a lot"
    ],
    penutup: "From me"
  },

  lagu: [
    {
      judul: "Masa ini, nanti, dan masa indah lainnya",
      artis: "Nuca",
      alasan: "Dengerin deh mbak lirik nya, it's real. sebelum aku ke pare aku sempet berdoa semoga aku ketemu orang yg aku inginkan menjadi teman, dan ternyata ituu terjawab mwehehe",
      src: "data/lagu/nuca.mp3",
      url: ""
    },
    {
      judul: "Kau lukis aku",
      artis: "Dimas M",
      alasan: "Lirik nya udah ngewakilin hehee.",
      src: "data/lagu/dimas.mp3",
      url: ""
    },
    {
      judul: "Sekarang hingga kita tua",
      artis: "Dimas M",
      alasan: "Pas itu beneran berasa orang paling ngenes wkwkwk, ga ketrima ptn, lulus dengan bad experience, dan berakhir kabur dari realita wkwkwk. teruss mbak intan datang deh yang bikin aku tidak jadi mati rasa hehee.",
      src: "data/lagu/dimasm.mp3",
      url: ""
    }
    // Kalau lagunya hanya ada di YouTube/Spotify:
    // kosongkan "src" lalu isi "url" dengan link lagunya, contoh:
    // { judul: "...", artis: "...", alasan: "...", src: "", url: "https://..." }
  ]
};

window.CONFIG = CONFIG;
