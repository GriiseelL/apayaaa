# PRD: Website Kado Ulang Tahun (PIN, Menu, Cerita Kita, Birthday, Letter, Lagu)

Tanggal: 8 Desember 2026. Deadline: besok (9 Desember 2026), hari ulang tahun temannya.

Dokumen ini ditulis supaya bisa langsung dipakai untuk vibecoding. Setiap keputusan ditandai:

- **[Keputusan]** = sudah disepakati pemilik proyek dalam diskusi.
- **[Usulan]** = pilihan default dari perancang. Boleh diubah, tapi kalau tidak ada instruksi lain, pakai ini.

---

## 1. Tujuan dan alasan

Ini kado ulang tahun untuk seorang teman. Besok hari ulang tahunnya dan pemilik proyek ingin kadonya terasa **istimewa dan personal**, bukan sekadar website biasa.

Teman akan membuka website ini lewat **link yang dikirim ke HP-nya** [Usulan, asumsi: perlu dikonfirmasi pemilik]. Halaman PIN berfungsi sebagai momen "membuka kado", bukan sebagai pengaman sungguhan.

Keberhasilan proyek: teman membuka link, memasukkan PIN, menjelajahi keempat menu dengan senang, dan merasa kenangan dan perhatian dari pemilik proyek sampai kepadanya.

### Tujuan (goals)

1. Alur lengkap berjalan mulus di HP: PIN, menu, keempat isi, kembali ke menu.
2. Tampilan lucu dengan warna dominan ungu, terasa seperti dibuat khusus untuk satu orang.
3. Pemilik proyek bisa **mengganti semua teks, foto, dan lagu sendiri** tanpa menyentuh kode tampilan.
4. Responsif: enak di HP (utama) dan laptop.
5. Siap dipakai besok, jadi lebih baik kecil dan rapi daripada banyak fitur setengah jadi.

### Bukan tujuan (non-goals)

- Tidak ada backend, database, login akun, atau CMS.
- Tidak ada keamanan sungguhan. PIN hanya tersimpan di JavaScript, jadi bisa dilihat lewat "View Source". Ini disengaja dan tidak perlu "diperbaiki".
- Tidak ada multi-bahasa, analitik, atau mode gelap.
- Tidak memakai framework, bundler, atau npm. Hanya HTML, CSS, JS biasa.

### Anti-tujuan (hal yang membuat proyek gagal walau secara teknis jalan)

- Terlihat seperti template generik yang dingin.
- Musik tiba-tiba berbunyi keras tanpa tombol mute.
- Benang di Cerita Kita meleset dari foto di ukuran layar tertentu.
- Pemilik proyek kesulitan mengedit teks kenangan atau surat.
- Halaman berat dan lama dimuat di HP teman.

---

## 2. Keputusan teknis

| Hal | Keputusan |
|---|---|
| Teknologi | HTML, CSS, JavaScript biasa **[Keputusan]** |
| Arsitektur | **Satu halaman (single page)**, layar bergantian lewat JavaScript **[Keputusan]** |
| Responsif | Wajib, HP sebagai prioritas **[Keputusan]** |
| Musik | Beda lagu untuk tiap menu yang dipilih; layar menu **tanpa** lagu **[Keputusan]** |
| Benang Cerita Kita | Digambar otomatis oleh JS dari posisi pin, dihitung ulang saat ukuran layar berubah **[Keputusan]** |
| Konten | Semua teks, surat, daftar lagu, dan daftar foto ada di satu file data **[Keputusan]** |
| Hosting | Hosting statis gratis (Netlify Drop, GitHub Pages, atau Cloudflare Pages) **[Usulan]** |

### Struktur file [Usulan]

```
/
  index.html
  css/
    style.css
  js/
    data.js        <- SEMUA konten dan konfigurasi (PIN, nama, teks, foto, lagu)
    app.js         <- logika layar, PIN, musik, benang, animasi
  assets/
    photos/        <- foto kenangan (sudah dikompres)
    music/         <- file mp3
```

---

## 3. Alur layar

```
[Layar PIN] --PIN benar--> [Menu]
   |                         |-- Cerita Kita  -> papan foto + benang   (lagu A)
   | PIN salah               |-- Ur Birthday  -> animasi ulang tahun   (lagu B)
   v                         |-- Letter       -> surat                 (lagu C)
 alert "PIN salah"           '-- Lagu Buat Kamu -> daftar lagu         (pemutar sendiri)

 Setiap halaman isi punya: tombol kembali ke menu + tombol mute.
```

### Aturan navigasi [Usulan]

- Pakai hash di URL (`#menu`, `#cerita`, `#birthday`, `#letter`, `#lagu`) supaya tombol **Back di HP** kembali ke menu, bukan keluar dari website.
- Status "sudah buka PIN" hanya disimpan di variabel memori. Kalau seseorang membuka `#menu` langsung tanpa PIN, JS **memaksa kembali ke layar PIN**.
- Refresh halaman kembali ke layar PIN. Tidak ada ingatan sesi.
- Perpindahan layar memakai transisi pendek (fade, sekitar 300 ms). Hormati `prefers-reduced-motion`.

---

## 4. Spesifikasi per layar

### 4.1 Layar PIN **[Keputusan: alurnya]**

- Tampilan: judul lucu (misalnya "Ada kado buat kamu"), kolom PIN, tombol "Buka".
- Kolom PIN numerik (`inputmode="numeric"`), panjang PIN ditentukan di `data.js` (default 4 digit). Tombol Enter juga memicu "Buka".
- **PIN benar:** lanjut ke menu dan musik diizinkan berbunyi (klik "Buka" adalah gerakan pengguna yang membuka izin audio di browser).
- **PIN salah:** tampil `alert("PIN salah")` **[Keputusan]**. Setelah alert ditutup, kolom dikosongkan dan fokus kembali ke kolom. [Usulan: tambahkan animasi getar kecil pada kolom.]
- Nilai PIN diambil dari `data.js`. Nilai PIN sebenarnya **diisi pemilik proyek**; jangan hardcode di `app.js`.

### 4.2 Menu

- Sapaan memakai nama teman dari `data.js`, misalnya "Untuk Nama".
- Empat tombol/kartu besar: **Cerita Kita**, **Ur Birthday**, **Letter**, **Lagu Buat Kamu** **[Keputusan]**.
- Layar menu **tidak ada lagu** **[Keputusan]**. Saat kembali ke menu, musik latar halaman sebelumnya berhenti.
- Target sentuh minimal 44x44 px. Di HP: tombol tersusun vertikal atau grid 2 kolom. Di laptop: grid 2x2.

### 4.3 Cerita Kita (papan detektif ungu) **[Keputusan: gaya]**

Referensi gaya: papan detektif, foto ditempel dengan pin dan disambung benang. Versi ini berwarna **ungu** dan lucu, bukan gabus coklat.

**Isi:** daftar kenangan dari `data.js`, berurutan. Kenangan pertama = **hari pertama kita bertemu** **[Keputusan]**. Tiap kenangan berisi:

- foto (polaroid putih, agak miring, rotasi acak kecil antara -4 dan +4 derajat),
- pin merah di tengah atas polaroid,
- kertas tempel kecil berisi teks kenangan (tulisan tangan, warna kuning atau pink pastel).

**Benang:** garis merah muda tua (`#D4537E`, tebal 2 px) dari pin ke pin berikutnya, **di belakang foto, di atas papan**, digambar di satu elemen `<svg>` yang menutupi papan **[Keputusan]**.

**Tata letak responsif [Usulan]:**

- **HP:** papan memanjang ke bawah (scroll vertikal). Foto bergantian kiri dan kanan (zig-zag), benang menyambung zig-zag antar pin.
- **Laptop:** papan lebih lebar, foto bergantian kiri dan kanan dengan jarak lebih longgar. Tetap scroll vertikal, jangan dipaksa satu layar penuh.

**Aturan benang (penting):**

1. Posisi pin diambil dari `getBoundingClientRect()` relatif terhadap papan, lalu path SVG dihitung dari situ.
2. Hitung ulang saat: halaman selesai dimuat, setiap foto selesai dimuat, `resize`, `orientationchange`, dan saat `ResizeObserver` pada papan berubah.
3. Foto **wajib punya `aspect-ratio` tetap** di CSS (misalnya 4/5) supaya tinggi tidak melompat saat foto dimuat, agar posisi pin stabil.
4. Foto memakai `loading="lazy"`, `decoding="async"`, dan atribut `width`/`height`.
5. Tinggi SVG mengikuti tinggi papan.

**Interaksi [Usulan]:** ketuk foto = sedikit membesar dan kertas tempelnya terlihat jelas. Cukup animasi ringan; tidak perlu modal besar. Muncul perlahan saat di-scroll (fade/slide ringan).

**Musik:** lagu A mulai saat halaman dibuka (lihat bagian 5).

### 4.4 Ur Birthday **[Keputusan: ada animasi ulang tahun yang lucu]**

Detail animasi adalah **[Usulan]** karena belum dirinci pemilik:

- Latar ungu, tulisan besar "Happy Birthday, Nama!" muncul dengan animasi.
- Balon warna-warni naik perlahan dan konfeti jatuh (digambar sendiri dengan CSS atau `<canvas>`, tanpa library luar).
- Kue dengan lilin di tengah layar. Ketuk lilin = lilin padam, lalu ledakan konfeti dan ucapan singkat muncul (teks dari `data.js`).
- Animasi harus ringan untuk HP lama. Jumlah partikel dibatasi (misalnya maksimal 80).

### 4.5 Letter

- Tampilan awal: amplop tertutup. Ketuk amplop = amplop terbuka dan surat muncul **[Usulan]**.
- Isi surat diambil dari `data.js` (daftar paragraf, salam pembuka, dan penutup/tanda tangan).
- Surat bisa di-scroll di dalam kertas jika panjang. Font terbaca, ukuran minimal 16 px di HP.
- Latar ungu lembut, kertas surat krem atau putih.

### 4.6 Lagu Buat Kamu

- Daftar kartu lagu. Tiap kartu: judul, nama artis, **alasan kenapa lagu ini dipilih** (teks pemilik), dan tombol putar/jeda.
- Hanya satu lagu yang bisa berbunyi pada satu waktu. Memutar lagu baru menghentikan yang lama.
- Halaman ini **tidak punya musik latar sendiri**, karena isinya memang daftar lagu **[Usulan]**.
- Sumber lagu: file mp3 lokal di `assets/music/` (default). Jika pemilik hanya punya link YouTube atau Spotify, kartu memakai tombol "Buka lagu" yang membuka tab baru **[Usulan, belum dikonfirmasi pemilik]**.

---

## 5. Aturan musik

- Musik **hanya mulai setelah ada gerakan pengguna** (klik "Buka" atau klik menu), karena browser memblokir audio otomatis.
- Satu elemen `Audio` utama dipakai bersama. Saat pindah menu, ganti `src` dan putar dari awal; saat kembali ke menu, hentikan.
- Ada tombol **mute/unmute** yang terlihat di semua halaman isi. Pengaturan mute berlaku selama sesi.
- Volume default sedang (sekitar 0,6) dan tidak boleh tiba-tiba keras.
- Lagu diulang (loop) selama halaman terbuka.
- Pemetaan lagu per menu didefinisikan di `data.js` (lihat bagian 7).
- Kalau file lagu gagal dimuat, website **tetap jalan tanpa suara** dan tidak menampilkan error ke teman.

---

## 6. Tema dan tampilan [Usulan, kecuali "ungu dominan dan lucu"]

**[Keputusan]** Lucu, warna dominan ungu.

### Palet (CSS variables di `:root`)

| Nama | Warna | Pakai untuk |
|---|---|---|
| `--ungu-900` | `#26215C` | teks judul, kontras |
| `--ungu-600` | `#534AB7` | tombol, aksen |
| `--ungu-400` | `#7F77DD` | hover, hiasan |
| `--ungu-200` | `#AFA9EC` | latar kartu |
| `--ungu-100` | `#CECBF6` | papan Cerita Kita |
| `--ungu-50` | `#EEEDFE` | latar halaman |
| `--pink-benang` | `#D4537E` | benang, aksen lucu |
| `--pin-merah` | `#A32D2D` | pin |
| `--kertas-kuning` | `#FAC775` | kertas tempel |
| `--kertas-pink` | `#F4C0D1` | kertas tempel |
| `--putih` | `#FFFFFF` | polaroid, surat |

### Tipografi

- Judul dan tombol: font bulat yang lucu, misalnya **Fredoka** atau **Baloo 2** (Google Fonts).
- Tulisan di kertas tempel: font tulisan tangan, misalnya **Caveat** atau **Patrick Hand**.
- Wajib ada fallback (`system-ui, sans-serif` dan `cursive`) agar tetap terbaca jika font gagal dimuat.

### Gaya

- Sudut membulat, tombol besar dan "gemuk", bayangan lembut, sedikit miring dan acak pada elemen tempelan.
- Emoji dan hiasan kecil (bintang, hati, konfeti) boleh dipakai secukupnya supaya lucu, tidak ramai.

---

## 7. Model data (`js/data.js`)

Semua konten ada di satu objek global `CONFIG`. Pemilik cukup mengubah file ini. Isi di bawah adalah **contoh dan placeholder**; pemilik **wajib menggantinya**.

```js
const CONFIG = {
  pin: "0000",                 // GANTI: PIN kejutan
  pinLength: 4,
  namaTeman: "Nama Teman",     // GANTI
  namaKamu: "Nama Kamu",       // GANTI (untuk tanda tangan)

  musik: {                     // lagu per menu (path file mp3)
    cerita:   "assets/music/cerita.mp3",
    birthday: "assets/music/birthday.mp3",
    letter:   "assets/music/letter.mp3"
    // halaman "lagu" tidak punya musik latar
  },

  kenangan: [                  // urutan = urutan di papan. Yang pertama = hari pertama bertemu
    { tanggal: "Tanggal pertama bertemu", judul: "Hari pertama kita bertemu",
      teks: "GANTI: tulis kenangan di sini.", foto: "assets/photos/01.jpg" },
    { tanggal: "...", judul: "...", teks: "...", foto: "assets/photos/02.jpg" }
  ],

  birthday: {
    judulUcapan: "Happy Birthday!",
    ucapanSetelahLilinPadam: "GANTI: ucapan singkat."
  },

  letter: {
    salam: "Untuk kamu,",
    paragraf: ["GANTI: paragraf 1.", "GANTI: paragraf 2."],
    penutup: "Dari aku"
  },

  lagu: [
    { judul: "Judul Lagu", artis: "Nama Artis",
      alasan: "GANTI: kenapa lagu ini untuk dia.",
      src: "assets/music/lagu1.mp3",   // atau pakai url: "https://..." untuk link luar
      url: "" }
  ]
};
```

Aturan: kalau `kenangan` bertambah atau berkurang, papan dan benang menyesuaikan otomatis tanpa ubah kode lain.

---

## 8. Persyaratan non-fungsional

- **Responsif:** mobile-first. Titik patah di sekitar 600 px dan 900 px. Gunakan `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`, satuan relatif, dan `dvh` untuk tinggi layar penuh. Hormati safe area (notch) di HP.
- **Performa:**
  - Foto dikompres: lebar maksimal sekitar 900 px, ukuran sekitar 100-200 KB per foto, format JPG atau WebP.
  - File mp3 sekitar 128 kbps dan maksimal sekitar 4 MB per lagu. Gunakan `preload="none"` atau `preload="metadata"`.
  - Target: total awal (tanpa foto dan musik) di bawah sekitar 200 KB.
- **Aksesibilitas dasar:** tombol punya label (`aria-label` untuk tombol ikon), kontras teks cukup, fokus keyboard terlihat, hormati `prefers-reduced-motion`.
- **Kompatibilitas:** Chrome dan Safari di HP (Android dan iOS) terbaru, serta Chrome di laptop. Perhatikan Safari iOS: audio harus dimulai dari sentuhan pengguna.
- **Tanpa error terlihat:** foto atau lagu yang hilang tidak boleh merusak tampilan (sembunyikan elemen atau tampilkan placeholder lucu).

---

## 9. Kriteria selesai (checklist uji)

- [ ] Buka di HP (layar kecil): layar PIN tampil benar, tidak ada scroll samping.
- [ ] PIN salah memunculkan alert "PIN salah"; PIN benar masuk ke menu.
- [ ] Membuka `#menu` langsung tanpa PIN mengembalikan ke layar PIN.
- [ ] Menu punya empat pilihan dan **tanpa** musik.
- [ ] Tiap menu isi memutar lagu yang berbeda; tombol mute berfungsi; kembali ke menu menghentikan musik.
- [ ] Tombol Back di HP dari halaman isi kembali ke menu, bukan keluar dari website.
- [ ] Cerita Kita: kenangan berurutan dengan "hari pertama" di atas, benang menyambung antar pin, dan **tetap pas setelah rotasi layar atau resize**.
- [ ] Ur Birthday: animasi berjalan lancar di HP, lilin bisa dipadamkan.
- [ ] Letter: amplop terbuka dan surat terbaca nyaman.
- [ ] Lagu Buat Kamu: hanya satu lagu berbunyi pada satu waktu.
- [ ] Mengubah teks di `data.js` langsung terlihat di website tanpa mengedit file lain.
- [ ] Sudah di-hosting dan link diuji dari HP yang bukan milik pemilik.

---

## 10. Hal yang diserahkan ke pembuat (builder)

Hal-hal berikut boleh diputuskan pembuat selama sesuai dokumen ini: detail animasi dan transisi, ukuran dan jarak yang tepat, nama class CSS, cara menggambar konfeti, pilihan font final dari daftar yang disarankan, dan susunan kode internal `app.js`.

## 11. Yang harus diisi pemilik proyek sebelum website dipublikasikan

1. PIN sebenarnya dan nama teman.
2. Foto kenangan (urut dari hari pertama bertemu), beserta teks tiap kenangan.
3. Teks surat, ucapan ulang tahun, dan daftar lagu beserta alasannya.
4. File mp3 untuk tiga menu (Cerita Kita, Ur Birthday, Letter) dan lagu-lagu di daftar.
5. Konfirmasi cara lagu di halaman "Lagu Buat Kamu": file mp3 atau link luar.
6. Konfirmasi bahwa teman akan membuka lewat link di HP-nya (kalau tidak, hosting bisa dilewati).
