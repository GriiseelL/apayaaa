# Website Kado Ulang Tahun 🎁

Website satu halaman untuk kado ulang tahun: layar PIN → Menu (Cerita Kita,
Ur Birthday, Letter, Lagu Buat Kamu). Tanpa framework — murni HTML, CSS, JS.

## Cara mengganti isi (semua dari `js/data.js`)

Buka **`js/data.js`** saja. Di sana kamu bisa mengganti:

| Yang diganti | Field di `CONFIG` |
|---|---|
| PIN kejutan | `pin` (ganti dari `"0000"`) |
| Nama teman / nama kamu | `namaTeman`, `namaKamu` |
| Lagu latar tiap menu | `musik.cerita`, `musik.birthday`, `musik.letter` |
| Kenangan di papan Cerita Kita | daftar `kenangan` (yang pertama = hari pertama bertemu) |
| Ucapan ulang tahun | `birthday.judulUcapan`, `birthday.teksPembuka`, `birthday.harapan` (isi balon), `birthday.ucapanSetelahLilinPadam`, `birthday.fotoPenutup` |
| Isi surat | `letter.salam`, `letter.paragraf`, `letter.penutup` |
| Daftar lagu + alasannya | daftar `lagu` |

Tidak perlu menyentuh `index.html`, `css/style.css`, atau `js/app.js`.

## Menaruh foto dan lagu

- **Foto kenangan** → folder **`data/img/`**, misalnya `data/img/01.jpg`.
  Nama file di `CONFIG.kenangan[].foto` harus sama dengan nama file aslinya
  (atau ubah path-nya di `data.js`). Kecilkan foto dulu supaya ringan di HP:
  lebar ±900px, ukuran ±100–200 KB per foto (JPG/WebP).
- **File mp3** → folder **`data/lagu/`**, misalnya `data/lagu/cerita.mp3`.
  Path-nya diatur di `CONFIG.musik` dan `CONFIG.lagu[].src`.
  Usahakan mp3 ±128 kbps dan di bawah ±4 MB per lagu.
- **Lagu dari YouTube/Spotify** → kosongkan `src` pada lagu itu, lalu isi
  `url` dengan link lagunya. Kartu lagunya akan menjadi tombol "Buka lagu".

Foto/lagu yang belum di-upload tidak merusak tampilan: polaroid menampilkan
placeholder lucu dan musiknya tetap sunyi tanpa error.

## Menjalankan & hosting

- **Coba di komputer:** jalankan server statis di folder ini, misalnya
  `python -m http.server 8000`, lalu buka `http://localhost:8000`.
  (Hindari membuka langsung dari `file://` supaya musik & hash berfungsi normal.)
- **Hosting gratis (untuk link ke HP teman):** upload seluruh folder ini ke
  **Netlify Drop**, **GitHub Pages**, atau **Cloudflare Pages**, lalu bagikan
  link-nya. Uji link itu dari HP lain sebelum dibagikan.

## Catatan PIN

PIN hanya tersimpan di `js/data.js` (bisa dilihat lewat View Source). PIN di
sini hanya pemicu momen "membuka kado", bukan pengaman sungguhan — memang
disengaja begitu. Jangan lupa mengganti PIN default `"0000"` sebelum dibagikan.

## Verifikasi

Checklist kelengkapan ada di `prd.md` bagian 9. Cek otomatis statisnya:

```
node tests/check-site.mjs
node --check js/data.js
node --check js/app.js
```
