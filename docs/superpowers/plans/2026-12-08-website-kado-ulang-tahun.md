# Website Kado Ulang Tahun Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Membangun website kado ulang tahun satu halaman (PIN → Menu → Cerita Kita, Ur Birthday, Letter, Lagu Buat Kamu) sesuai `prd.md`, dengan semua konten di `js/data.js` dan aset di `data/img/` + `data/lagu/`.

**Architecture:** Satu `index.html` berisi lima layar `<section>` yang diganti lewat hash routing di `js/app.js`; status unlock hanya di memori. Satu elemen `Audio` bersama untuk musik latar per menu dan daftar lagu. Benang Cerita Kita digambar sebagai path SVG dari pusat pin, dihitung ulang pada load/resize/orientasi/ResizeObserver/foto selesai dimuat.

**Tech Stack:** HTML, CSS, JavaScript biasa (tanpa framework/bundler/npm), Google Fonts (Fredoka, Caveat) dengan fallback `system-ui`/`cursive`.

**Spec:** `docs/superpowers/specs/2026-12-08-website-kado-ulang-tahun-design.md` (dan `prd.md` sebagai sumber aslinya)

## Global Constraints

- Tanpa framework, bundler, npm, backend, database, login, atau CMS; hanya HTML/CSS/JS biasa.
- Warna dari CSS variables PRD §6 persis: `--ungu-900:#26215C; --ungu-600:#534AB7; --ungu-400:#7F77DD; --ungu-200:#AFA9EC; --ungu-100:#CECBF6; --ungu-50:#EEEDFE; --pink-benang:#D4537E; --pin-merah:#A32D2D; --kertas-kuning:#FAC775; --kertas-pink:#F4C0D1; --putih:#FFFFFF`.
- PIN salah menampilkan `alert("PIN salah")` persis; PIN hanya dari `CONFIG.pin` di `js/data.js`, tidak hardcode di `app.js`.
- Musik hanya setelah gesture pengguna; volume default `0.6`; `loop` aktif; satu lagu berbunyi pada satu waktu; tombol mute terlihat di semua halaman isi; file gagal dimuat = tetap jalan tanpa suara dan tanpa error terlihat.
- Layar menu tanpa musik; kembali ke menu menghentikan musik.
- Benang: warna `--pink-benang` (`#D4537E`), tebal `2px`, di belakang foto dan di atas papan, satu `<svg>` menutupi papan; posisi pin dari `getBoundingClientRect()` relatif terhadap papan.
- Foto wajib `aspect-ratio: 4/5`, `loading="lazy"`, `decoding="async"`, atribut `width`/`height`; rotasi polaroid deterministik antara `-4` dan `4` derajat.
- Konfeti dibatasi maks 80 partikel; hormati `prefers-reduced-motion` (animasi dimatikan, fungsi tetap jalan).
- Target sentuh minimum `44x44px`; breakpoint sekitar `600px` dan `900px`; meta viewport: `width=device-width, initial-scale=1, viewport-fit=cover`; tinggi layar penuh memakai `dvh`; hormati safe-area HP.
- Surat terbaca minimal `16px` di HP dan bisa di-scroll di dalam kertas.
- Aset pemilik: foto di `data/img/`, lagu di `data/lagu/`; semua path hanya di `CONFIG` pada `js/data.js`.
- Hash routing: `#pin #menu #cerita #birthday #letter #lagu`; belum unlock membuka hash isi memaksa kembali ke `#pin`; refresh kembali ke PIN; transisi layar ±300ms.

## Review Focus

- Foto belum di-upload / nama file tidak cocok: polaroid tetap `aspect-ratio` 4/5 dengan placeholder lucu, pin dan benang tetap pas, tidak ada ikon gambar rusak atau layout melompat (diuji Task 4).
- Lagu belum ada / autoplay diblokir Safari iOS: tidak ada error terlihat, musik hanya mulai dari klik "Buka"/menu, kegagalan `play()` ditelan diam-diam (diuji Task 3 dan 5).
- Membuka `#cerita` langsung tanpa PIN atau me-refresh halaman isi: selalu kembali ke layar PIN, konten isi tidak bocor (diuji Task 3).
- Rotasi/resize HP saat di Cerita Kita: benang digambar ulang dari posisi pin terbaru lewat `resize`, `orientationchange`, `ResizeObserver`, dan event `load` foto (diuji Task 4).
- Memutar lagu bergantian dengan cepat di daftar lagu: hanya satu yang berbunyi, lagu lama berhenti dan status tombol berputar sinkron; pengguna `prefers-reduced-motion` tetap bisa memadamkan lilin dan membuka amplop (diuji Task 5).

---

## File Structure

- Create: `index.html` — kerangka lima layar (PIN, menu, cerita, birthday, letter, lagu), topbar kembali+mute, canvas konfeti, tautan CSS/JS dan Google Fonts.
- Create: `css/style.css` — tema ungu, layout responsif mobile-first, polaroid/pin/kertas tempel, amplop/surat, kartu lagu, animasi dan `prefers-reduced-motion`.
- Create: `js/data.js` — satu-satunya tempat konten: `CONFIG` persis skema PRD §7 dengan path `data/img/…` dan `data/lagu/…`.
- Create: `js/app.js` — logika: render dari `CONFIG`, PIN, hash router, musik, benang SVG, birthday, letter, daftar lagu. Fungsi utama: `showScreen(route)`, `handleRoute()`, `submitPin(event)`, `playMenuMusic(key)`, `stopMusic()`, `toggleMute()`, `renderMemories()`, `drawThread()`, `initBirthday()`, `burstConfetti(n)`, `blowCandle()`, `initLetter()`, `renderSongs()`, `toggleSong(index, btn)`.
- Create: `data/img/.gitkeep`, `data/lagu/.gitkeep` — folder upload pemilik.
- Create: `README.md` — cara pemilik mengganti PIN/teks, menaruh foto di `data/img/` dan mp3 di `data/lagu/`, serta hosting statis.

### Task 1: Skeleton HTML + `CONFIG` + folder aset

**Files:**
- Create: `index.html`
- Create: `js/data.js`
- Create: `data/img/.gitkeep`, `data/lagu/.gitkeep`

**Interfaces:**
- Consumes: skema `CONFIG` PRD §7.
- Produces: `window.CONFIG` dengan `pin, pinLength, namaTeman, namaKamu, musik{cerita,birthday,letter}, kenangan[], birthday{judulUcapan,ucapanSetelahLilinPadam}, letter{salam,paragraf[],penutup}, lagu[]`; kelima section layar dengan id `layar-pin, layar-menu, layar-cerita, layar-birthday, layar-letter, layar-lagu` — hmm, enam id termasuk lagu terdaftar di sini secara eksplisit: `layar-pin`, `layar-menu`, `layar-cerita`, `layar-birthday`, `layar-letter`, `layar-lagu`; topbar berisi tombol kembali dan mute pada tiap layar isi.

- [ ] **Step 1: Tulis test gagal**
  Buat `index.html` minimal dengan keenam section, lalu `js/data.js` dengan `CONFIG` placeholder yang jelas bertanda `GANTI:` pada teks (PIN default `"0000"`, nama `"Nama Teman"`, kenangan pertama berjudul "Hari pertama kita bertemu", path `data/img/01.jpg`, musik `data/lagu/cerita.mp3` dst.), dan kedua `.gitkeep`.
- [ ] **Step 2: Verifikasi**
  Jalankan `node --check js/data.js` → PASS; `grep -c "data/img" js/data.js` dan `grep -c "data/lagu" js/data.js` keduanya > 0; tidak ada teks `assets/photos`/`assets/music` yang tersisa di file proyek (kecuali `prd.md` dan dokumen spec/plan).
- [ ] **Step 3: Commit** — bukan repo git; lewati commit, lanjut Task 2.

### Task 2: Tema CSS responsif

**Files:**
- Create: `css/style.css`

**Interfaces:**
- Consumes: nama class dari Task 1 (`screen`, `topbar`, `btn-back`, `btn-mute`, `pin-card`, `menu-grid`, `menu-card`, `board`, `thread-svg`, `memory`, `polaroid`, `pin-dot`, `sticky-note`, `photo-fallback`, `cake`, `candle`, `balloon`, `envelope`, `letter-paper`, `song-list`, `song-card`).
- Produces: CSS variables persis Global Constraints; `.screen` tersembunyi kecuali `.active`; grid menu 2 kolom (HP) dan 2×2 (`≥900px`); papan Cerita Kita zig-zag kiri/kanan dengan scroll vertikal; `.polaroid` `aspect-ratio:4/5`; tombol ≥44px; `@media (prefers-reduced-motion: reduce)` mematikan animasi; breakpoint 600px dan 900px.

- [ ] **Step 1: Tulis CSS lengkap** sesuai palet, tipografi (Fredoka untuk judul/tombol, Caveat untuk kertas tempel, fallback `system-ui, sans-serif`/`cursive`), sudut membulat, bayangan lembut.
- [ ] **Step 2: Verifikasi**
  `grep -q -- "--pink-benang:#D4537E" css/style.css` dan `grep -q "aspect-ratio" css/style.css` dan `grep -q "prefers-reduced-motion" css/style.css` → semua PASS.
- [ ] **Step 3: Commit** — bukan repo git; lewati.

### Task 3: PIN, hash router, musik latar

**Files:**
- Create: `js/app.js` (bagian ini: `showScreen`, `handleRoute`, `submitPin`, `playMenuMusic`, `stopMusic`, `toggleMute`)

**Interfaces:**
- Consumes: `CONFIG` (Task 1), elemen layar dan tombol dari Task 1/2.
- Produces: `let unlocked=false` (memori saja); route→layar: `pin→layar-pin, menu→layar-menu, cerita→layar-cerita, birthday→layar-birthday, letter→layar-letter, lagu→layar-lagu`; `playMenuMusic(key)` memakai satu `Audio` (`volume=0.6`, `loop=true`, `preload="metadata"`), mengganti `src` dari `CONFIG.musik[key]`, `catch` pada `play()` ditelan diam-diam; `stopMusic()` = `pause()` + `currentTime=0` + lepas `src`; mute disimpan di variabel sesi dan diterapkan ke `Audio.muted`.

- [ ] **Step 1: Tulis test gagal (manual terencana)**
  Ekspektasi: buka langsung `index.html#cerita` → layar PIN yang tampil; PIN salah → alert `PIN salah`; PIN benar → menu tanpa musik.
- [ ] **Step 2: Implementasikan** logika di atas: `submitPin(event)` mencegah submit form, membandingkan input dengan `CONFIG.pin` (hormati `CONFIG.pinLength` via `maxlength`), benar → `unlocked=true`, `location.hash="#menu"`; salah → `alert("PIN salah")`, kosongkan input, fokus kembali, class getar sesaat. `handleRoute()` membaca `location.hash` dan memaksa `#pin` bila `!unlocked && route!=="pin"`. Pasang listener `hashchange`, klik kartu menu, tombol kembali (ke `#menu`), dan tombol mute (`aria-label` dinamis "Bisukan musik"/"Nyalakan musik").
- [ ] **Step 3: Verifikasi**
  `node --check js/app.js` → PASS. Uji manual di browser (Task 6): kasus Review Focus router dan audio.
- [ ] **Step 4: Commit** — bukan repo git; lewati.

### Task 4: Cerita Kita — render polaroid + benang SVG

**Files:**
- Modify: `js/app.js` (tambah `renderMemories()`, `drawThread()`)
- Modify: `index.html` bila perlu (elemen `<svg id="threadSvg" class="thread-svg">` dan wadah `#board`)

**Interfaces:**
- Consumes: `CONFIG.kenangan[]` (`tanggal, judul, teks, foto`), `#board`, `#threadSvg`.
- Produces: `renderMemories()` membuat satu `.memory` per kenangan berurutan — `.polaroid` miring deterministik `((i*37)%9)-4` derajat, `img` src `foto` dengan `width=900 height=1125 loading=lazy decoding=async`, handler `error` yang menyembunyikan `img` dan menampilkan `.photo-fallback`, `.pin-dot` di tengah atas, `.sticky-note` berganti `--kertas-kuning`/`--kertas-pink` berisi tanggal+judul+teks; setiap `img` selesai/error memanggil `drawThread()`. `drawThread()` menghitung pusat tiap `.pin-dot` relatif terhadap papan, membangun path `M x0 y0 L x1 y1 …` pada `#threadSvg` (lebar/tinggi = papan), stroke `2px` var `--pink-benang`. Dipanggil saat render, `window load`, `resize`, `orientationchange`, `ResizeObserver` pada papan, dan tiap foto selesai dimuat; juga animasi reveal via `IntersectionObserver` (dimatikan bila reduced-motion).

- [ ] **Step 1: Implementasikan** kedua fungsi persis interface di atas; posisi pin wajib dari `getBoundingClientRect()` dikurangi rect papan, bukan koordinat hardcode.
- [ ] **Step 2: Verifikasi**
  `node --check js/app.js` PASS; uji manual: ubah ukuran jendela dan rotasi → benang tetap menyambung antar pin; samarkan satu path foto → placeholder tampil dan benang tetap pas di pin (Review Focus foto).
- [ ] **Step 3: Commit** — bukan repo git; lewati.

### Task 5: Birthday, Letter, dan Lagu Buat Kamu

**Files:**
- Modify: `js/app.js` (tambah `initBirthday()`, `burstConfetti(n)`, `blowCandle()`, `initLetter()`, `renderSongs()`, `toggleSong(index, btn)`)

**Interfaces:**
- Consumes: `CONFIG.birthday`, `CONFIG.letter`, `CONFIG.lagu[]`, canvas `#confettiCanvas`, tombol `#candle`, elemen `#envelopeBtn`/`#letterPaper`, wadah `#songList`, dan `Audio` bersama dari Task 3.
- Produces: `initBirthday()` merender judul dari `CONFIG.birthday.judulUcapan` + `CONFIG.namaTeman`, balon CSS, dan lilin yang bisa diketuk; `blowCandle()` menandai lilin padam (`class blown`, api hilang), menampilkan `CONFIG.birthday.ucapanSetelahLilinPadam`, lalu `burstConfetti(80)` (maksimum 80 partikel di canvas, tanpa library; bila reduced-motion, konfeti tidak dianimasikan namun ucapan tetap muncul). `initLetter()` mengisi `#letterPaper` dari `CONFIG.letter` dan klik amplop menambah class `open` untuk menampilkan surat. `renderSongs()` membuat kartu per lagu (judul, artis, alasan); lagu dengan `src` berisi → tombol putar/jeda, lagu dengan `src` kosong dan `url` berisi → tautan "Buka lagu" `target="_blank" rel="noopener"`. `toggleSong(index, btn)` memakai `Audio` yang sama: lagu lain yang berbunyi dihentikan dulu, lagu sama meng-toggle pause/resume; label tombol sinkron ("Putar"/"Jeda", `aria-pressed`).

- [ ] **Step 1: Implementasikan** ketiga interaksi persis interface di atas.
- [ ] **Step 2: Verifikasi**
  `node --check js/app.js` PASS; uji manual: ketuk lilin → padam + ucapan muncul; ketuk amplop → surat terbuka dan terbaca; putar lagu kedua saat lagu pertama berbunyi → hanya lagu kedua yang berbunyi (Review Focus lagu).
- [ ] **Step 3: Commit** — bukan repo git; lewati.

### Task 6: Verifikasi akhir terhadap checklist PRD §9 + README pemilik

**Files:**
- Create: `README.md`

**Interfaces:**
- Consumes: seluruh build Task 1–5.
- Produces: `README.md` berisi cara mengganti PIN/teks di `js/data.js`, menaruh foto di `data/img/` dan mp3 di `data/lagu/`, memakai `url` untuk link luar, dan hosting statis gratis; hasil uji checklist §9 yang dicatat di laporan akhir (baris hosting = langkah pemilik).

- [ ] **Step 1: Uji otomatis ringan**
  `node --check js/data.js && node --check js/app.js` PASS; `grep -rn "assets/photos\|assets/music" index.html css js` kosong; jalankan server statis (`npx serve` tidak dipakai — tanpa npm, gunakan `python -m http.server` bila tersedia atau server bawaan lain) dan ambil `index.html`, `css/style.css`, `js/data.js`, `js/app.js` dengan HTTP 200.
- [ ] **Step 2: Jalankan checklist PRD §9 secara manual di browser** (tampilan HP/emulasi sempit, PIN salah/benar, akses langsung tanpa PIN, menu tanpa musik, musik per menu + mute, Back ke menu, benang setelah resize/rotasi, lilin padam, amplop terbuka, satu lagu pada satu waktu, ubah teks `data.js` terlihat tanpa edit lain). Catat hasil apa adanya; perbaiki kegagalan lalu ulangi langkah terkait.
- [ ] **Step 3: Tulis `README.md`** dan serahkan ringkasan ke pemilik: file yang dibuat, yang masih perlu diisi pemilik (PIN asli, nama, foto, teks, mp3, hosting) beserta path persisnya.

## Self-review

1. **Spec coverage:** Semua bagian PRD terpetakan — PIN Task 3, menu Task 1–3, Cerita Kita Task 4, Birthday/Letter/Lagu Task 5, musik Task 3+5, tema Task 2, model data Task 1, non-fungsional tersebar di Global Constraints dan diverifikasi Task 6, checklist §9 menjadi Task 6, hal pemilik §11 menjadi README di Task 6.
2. **Step scan:** Tiap langkah adalah satu tindakan dengan hasil terperiksa (tulis kode sesuai interface, jalankan perintah, verifikasi manual terencana). Langkah "commit" dinyatakan eksplisit dilewati karena bukan repo git, bukan langkah kosong.
3. **Type consistency:** Nama fungsi `drawThread`, `toggleSong`, dst. sama di Interfaces dan langkah; route hash (`#cerita`, `#birthday`, `#letter`, `#lagu`) konsisten Task 1–5; `CONFIG.musik` kunci `cerita/birthday/letter` konsisten.
4. **Review Focus:** Kelima butir masing-masing punya pengujian manual yang dinamai di task pemiliknya (Task 4 foto, Task 3+5 audio, Task 3 router, Task 4 resize, Task 5 lagu/reduced-motion).
5. **Proportion:** Plan ini lebih pendek dari kode yang akan ditulis dan dari PRD; badan kode lengkap sengaja tidak ditranskripsikan — yang dikunci hanya signature, interface, dan nilai persis dari spec.
