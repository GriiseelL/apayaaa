# Desain: Website Kado Ulang Tahun

Tanggal: 8 Desember 2026 (deadline: 9 Desember 2026 — hari ulang tahun teman)
Sumber kebenaran: `prd.md` (sudah disetujui pemilik proyek). Dokumen ini merangkum
desain yang disetujui dalam percakapan; bila ada perbedaan, `prd.md` yang menang,
kecuali koreksi pemilik di bawah tentang lokasi aset.

## Intent dan alasan

Kado ulang tahun personal untuk seorang teman, dibuka dari link di HP-nya.
Layar PIN adalah momen "membuka kado", bukan pengaman sungguhan. Sukses =
teman membuka link, memasukkan PIN, menjelajahi keempat menu dengan senang,
dan kenangan/perhatian pemilik sampai kepadanya. Kecil dan rapi lebih baik
daripada banyak fitur setengah jadi, karena dipakai besok.

## Tujuan / bukan tujuan / anti-tujuan

Diambil dari `prd.md` bagian 1 tanpa perubahan:

- Tujuan: alur PIN → menu → empat isi → kembali mulus di HP; tampilan lucu
  dominan ungu terasa dibuat khusus untuk satu orang; pemilik bisa mengganti
  semua teks, foto, dan lagu sendiri tanpa menyentuh kode tampilan;
  responsif (HP utama, laptop mendukung); siap dipakai besok.
- Bukan tujuan: backend/database/login/CMS; keamanan sungguhan; multi-bahasa,
  analitik, mode gelap; framework/bundler/npm.
- Anti-tujuan: terlihat seperti template generik dingin; musik keras tanpa
  mute; benang Cerita Kita meleset dari foto di ukuran layar tertentu; pemilik
  kesulitan mengedit teks; halaman berat di HP.

## Keputusan pemilik setelah PRD (koreksi aset)

Pemilik akan meng-upload sendiri foto dan lagu ke folder berikut — ini
menggantikan struktur contoh `assets/photos/` dan `assets/music/` di PRD:

- Foto kenangan: `data/img/` (mis. `data/img/01.jpg`, `02.jpg`, … urut).
- Lagu: `data/lagu/` (mis. `data/lagu/cerita.mp3`, `birthday.mp3`,
  `letter.mp3`, dan file lagu pada daftar "Lagu Buat Kamu").

Semua path tersebut tetap didefinisikan di satu tempat (`js/data.js`,
objek `CONFIG`), jadi pemilik cukup mengganti nama file di sana bila perlu.
Selama file belum di-upload, tampilan tidak boleh rusak: foto memakai
wadah `aspect-ratio` tetap (4/5) dengan placeholder bila gambar gagal dimuat,
dan lagu yang gagal dimuat tetap sunyi tanpa error yang terlihat.

## Pendekatan yang dipertimbangkan

1. **Vanilla single-page HTML/CSS/JS + hash routing (dipilih).** Sesuai
   keputusan PRD: satu `index.html`, layar bergantian via JS, semua konten
   di `js/data.js`. Paling ringan untuk hosting statis gratis, paling mudah
   diedit pemilik, dan hash membuat tombol Back di HP kembali ke menu.
2. **Framework SPA (React/dll.)** — ditolak: dilarang PRD (tanpa framework/
   bundler/npm), menambah berat dan waktu setup menjelang deadline besok,
   serta menyulitkan pemilik mengedit konten.
3. **Multi-page biasa / backend/CMS** — ditolak: dilarang PRD; perpindahan
   antar menu dan musik per menu lebih rumit, dan tidak ada kebutuhan server.

## Bagian yang sudah diputuskan (dari PRD)

- **Layar PIN:** judul lucu, kolom numerik (`inputmode="numeric"`, panjang
  PIN dari `data.js`, default 4), Enter memicu "Buka". PIN benar → menu
  (klik adalah gesture pengguna untuk izin audio). PIN salah →
  `alert("PIN salah")`, kolom dikosongkan, fokus kembali, animasi getar kecil.
  PIN hanya dari `data.js`, tidak hardcode di `app.js`.
- **Navigasi:** hash `#menu #cerita #birthday #letter #lagu`; status
  "sudah buka PIN" hanya di memori — membuka hash isi tanpa PIN memaksa
  kembali ke PIN; refresh kembali ke PIN. Transisi fade ±300 ms, hormati
  `prefers-reduced-motion`.
- **Menu:** sapaan dengan nama teman dari `data.js`; empat kartu besar
  (Cerita Kita, Ur Birthday, Letter, Lagu Buat Kamu), target sentuh ≥44px,
  grid 2 kolom di HP dan 2×2 di laptop; **tanpa musik**, kembali ke menu
  menghentikan musik.
- **Cerita Kita:** papan detektif versi ungu — polaroid putih miring
  (-4°…+4°), pin merah di tengah atas, kertas tempel pastel kuning/pink
  berisi teks (font tangan). Benang `#D4537E` 2px di SVG di belakang foto,
  dari pin ke pin. Posisi pin dari `getBoundingClientRect()` relatif papan,
  dihitung ulang saat load, foto selesai load, `resize`,
  `orientationchange`, dan `ResizeObserver`. Foto: `aspect-ratio` tetap,
  `loading="lazy"`, `decoding="async"`, `width`/`height`. Kenangan pertama
  = hari pertama bertemu. Ketuk foto = sedikit membesar; muncul perlahan
  saat di-scroll.
- **Ur Birthday:** latar ungu, tulisan besar "Happy Birthday, Nama!",
  balon naik + konfeti jatuh (CSS/canvas sendiri, tanpa library, partikel
  dibatasi maks ±80), kue dengan lilin di tengah — ketuk lilin = padam,
  ledakan konfeti, ucapan singkat dari `data.js`.
- **Letter:** amplop tertutup → ketuk = terbuka dan surat muncul; isi dari
  `data.js` (salam, paragraf, penutup); bisa di-scroll di dalam kertas;
  font terbaca ≥16px di HP; kertas krem/putih di latar ungu lembut.
- **Lagu Buat Kamu:** kartu per lagu (judul, artis, alasan, tombol
  putar/jeda); hanya satu lagu berbunyi pada satu waktu; tanpa musik latar;
  `src` mp3 lokal default, bila `url` diisi kartu membuka link luar (`temp
  tabs baru`) sebagai fallback.
- **Musik:** satu elemen `Audio` bersama; hanya mulai setelah gesture
  pengguna; ganti `src` per menu dan putar dari awal; berhenti di menu;
  tombol mute/unmute terlihat di semua halaman isi dan berlaku selama sesi;
  volume ±0,6; loop; file gagal = tetap jalan tanpa suara, tanpa error.
- **Tema:** palet ungu PRD bagian 6 sebagai CSS variables (`--ungu-900`
  `#26215C` … `--kertas-pink` `#F4C0D1`); font bulat Fredoka/Baloo 2 untuk
  judul/tombol, Caveat/Patrick Hand untuk kertas tempel, dengan fallback
  `system-ui`/`cursive`. Sudut membulat, tombol besar, bayangan lembut.
  Emoji/hiasan secukupnya.
- **Model data:** satu objek global `CONFIG` di `js/data.js` persis skema
  PRD bagian 7 — hanya `pin`, `pinLength`, `namaTeman`, `namaKamu`,
  `musik`, `kenangan[]`, `birthday`, `letter`, `lagu[]` — dengan path aset
  menunjuk ke `data/img/` dan `data/lagu/` (koreksi pemilik di atas).
  Tambah/kurang kenangan menyesuaikan papan dan benang otomatis.
- **Non-fungsional:** mobile-first, breakpoint ±600px dan ±900px, meta
  viewport dengan `viewport-fit=cover`, `dvh`, safe-area; foto dikompres
  ±900px/100–200KB, mp3 ±128kbps maks ±4MB, `preload` none/metadata; izin
  awal (tanpa foto/musik) < ±200KB; `aria-label` tombol ikon, fokus
  keyboard terlihat, kontras cukup, `prefers-reduced-motion`; Chrome/Safari
  HP terbaru dan Chrome laptop; foto/lagu hilang tidak merusak tampilan.

## Diserahkan ke pembuat (builder) — PRD bagian 10

Detail animasi dan transisi, ukuran/jarak persis, nama class CSS, cara
menggambar konfeti, pilihan font final dari daftar saran, dan susunan
internal `app.js` boleh diputuskan pembuat selama sesuai dokumen ini.

## Yang diisi pemilik sebelum publikasi — PRD bagian 11 (path diperbarui)

1. PIN sebenarnya dan nama teman (`CONFIG.pin`, `namaTeman`, `namaKamu`).
2. Foto kenangan di `data/img/` (urut dari hari pertama bertemu) + teks
   tiap kenangan di `CONFIG.kenangan`.
3. Teks surat, ucapan ulang tahun, daftar lagu + alasannya.
4. File mp3 di `data/lagu/` untuk tiga menu dan lagu-lagu di daftar.
5. Bila lagu hanya ada sebagai link YouTube/Spotify, isi `url` pada kartu
   lagu yang bersangkutan.
6. Konfirmasi teman membuka lewat link di HP → hosting statis gratis
   (Netlify Drop / GitHub Pages / Cloudflare Pages).

## Kriteria selesai

Checklist uji PRD bagian 9, dijalankan pada build hasil: PIN salah/benar +
alert, paksa-pergi-ke-PIN tanpa PIN, menu tanpa musik, musik per menu +
mute + berhenti di menu, Back HP kembali ke menu, benang tetap pas setelah
resize/rotasi, lilin bisa dipadamkan, amplop terbuka dan surat terbaca,
hanya satu lagu berbunyi, ubah `data.js` langsung terlihat, dan hosting
diuji dari HP lain (langkah pemilik).
