# Arsitektur Sistem - Echo Green CMS & Web Literasi

- **Status:** `active`
- **Owner:** Tim Echo Green
- **Source Responsibility:** Struktur modul, alur data Supabase ↔ Frontend, konversi PDF flipbook di browser, routing client-side, dan batasan teknis.

## 1. Gambaran Umum
Aplikasi tetap berjalan sebagai Single Page Application (SPA) berbasis **Vite + React 18** yang di-host di **Vercel**, dengan **Supabase** sebagai backend terkelola (Auth, PostgreSQL, dan Storage).

```text
Pengunjung / Guru TK
       │
       ▼
  [Vercel SPA] ──(routing client-side via History API)──► / (Beranda)
       │                                                  /kontributor
       │                                                  /dashboard (Auth)
       ▼
[ContentContext] ──(VITE_SUPABASE_URL tersedia?)──► YA: Ambil & simpan ke Supabase
                                                ──► TIDAK: Fallback data bawaan
```

## 2. Routing Client-Side
`vercel.json` sudah memiliki rewrite `/(.*) -> /index.html`. Navigasi ditangani di `src/App.jsx` menggunakan `window.location.pathname` + `pushState` + listener `popstate`:
- `/` : Halaman utama (Hero, Rak Buku, Galeri Video, Tentang Kami).
- `/kontributor` : Halaman Kontributor berisi profil penulis buku dan pembuat video dengan tautan langsung ke karya mereka.
- `/dashboard` (dan alias `/admin`) : Halaman Dashboard pengelolaan Buku, Video, Kontributor, serta tab Panduan Penggunaan.

## 3. Model Data (Supabase PostgreSQL)
Skema lengkap tersedia di [supabase/setup.sql](../supabase/setup.sql):
- **`books`**: `id`, `judul`, `subjudul`, `penulis`, `usia`, `halaman`, `badge`, `category`, `deskripsi`, `cover_url`, `pdf_url`, `pages` (JSONB array URL gambar halaman), `sort_order`, `created_at`, `updated_at`.
- **`videos`**: `id`, `judul`, `subjudul`, `pembuat`, `kategori`, `tipe` (`animasi` | `bercerita`), `kategori_label`, `durasi`, `badge`, `deskripsi`, `poster_url`, `video_url`, `source_type` (`mp4` | `youtube` | `gdrive`), `sort_order`, `created_at`, `updated_at`.
- **`contributors`**: `id`, `nama`, `inisial`, `role`, `instansi`, `peran_karya`, `bio`, `foto_url`, `accent`, `book_id`, `video_id`, `sort_order`, `created_at`, `updated_at`.

## 4. Alur Upload Buku PDF → Flipbook Per Lembar
1. Guru TK memilih file PDF di form Tambah/Edit Buku pada `/dashboard`.
2. Helper `src/utils/pdfConverter.js` memakai `pdfjs-dist` di browser untuk merender setiap halaman PDF ke `<canvas>` (format JPEG terkompresi agar ringan dan cepat dimuat).
3. Halaman pertama dapat otomatis dipakai sebagai sampul (*cover*) apabila guru tidak mengunggah gambar cover terpisah.
4. File PDF asli (jika ukuran wajar) dan seluruh gambar `page_1.jpg ... page_N.jpg` diunggah ke bucket publik Supabase Storage `echo-green-media`.
5. Array URL gambar halaman disimpan di kolom `books.pages`, sehingga `StoryReaderModal.jsx` (`PageFlip`) langsung membalik halaman persis seperti 7 buku bawaan.

## 5. Alur Input Video (MP4 vs Link Eksternal)
Karena Supabase Storage gratis membatasi ukuran per file (`50 MB`), form Video di `/dashboard` mendukung:
- **Upload MP4:** File video diunggah ke `echo-green-media/videos/`.
- **Tempel Link (YouTube / Google Drive / URL MP4):** `src/utils/mediaHelpers.js` otomatis mengubah link watch/share menjadi URL embed (`youtube.com/embed/...` atau `drive.google.com/file/d/.../preview`) yang diputar rapi di `VideoModal.jsx`.

## 6. Batasan & Fallback
- Jika `.env` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) belum diisi, `ContentContext` otomatis memakai data default (`defaultBooks.js`, `videosData.js`, `defaultContributors.js`) agar tampilan publik tidak pernah kosong/rusak, dan halaman `/dashboard` menampilkan panduan singkat cara menghubungkan Supabase.
