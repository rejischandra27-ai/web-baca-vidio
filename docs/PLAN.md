# Implementation Plan: Echo Green Interactive Landing Page

## 1. Scope & Objective
Mengintegrasikan 4 buku cerita anak bertema lingkungan hidup (Echo Green):
1. `Detektif Pemilah SampH (29.7 x 21 cm) (1).pdf` (16 Halaman, Evi Noviyah)
2. `Ana Tri Rahayu_Buku Cerita Rara dan Bimo Sedih.pdf` (19 Halaman, Ana Tri Rahayu, S.Pd.)
3. `Wilda Widya PB_4862560109_Nail, Alifa, dan Rahasia Pohon Jambu (2).pdf` (16 Halaman, Wilda Widya Panji Buwani)
4. `Ria Oktari Pamungkas_4862560112_Kali Kecil, Sahabat Besar.pdf` (15 Halaman, Ria Oktari Pamungkas)

## 2. Aset & Koleksi 4 Buku Baru yang Diimplementasikan:
1. **Detektif Cilik Pemilah Sampah:**
   - Penulis: Evi Noviyah (Usia 5-6 Tahun, 16 Halaman)
   - Tema: Petualangan memilah sampah organik, kertas, dan plastik demi bumi asri.
   - Cover: `public/assets/books/cover-detektif-sampah.jpg`
   - PDF: `public/assets/books/buku-detektif-pemilah-sampah.pdf`
   - Halaman Baca: `public/assets/books/detektif-sampah/page_1.jpg` s/d `page_16.jpg`
2. **Rara dan Bimo Sedih Karena Asap Pekat:**
   - Penulis: Ana Tri Rahayu, S.Pd. (Semua Usia, 19 Halaman)
   - Tema: Dampak kebakaran hutan & polusi asap, pentingnya merawat pohon agar udara tetap segar.
   - Cover: `public/assets/books/cover-rara-bimo.jpg`
   - PDF: `public/assets/books/buku-rara-dan-bimo.pdf`
   - Halaman Baca: `public/assets/books/rara-bimo/page_1.jpg` s/d `page_19.jpg`
3. **Nail, Alifa, dan Rahasia Pohon Jambu:**
   - Penulis: Wilda Widya Panji Buwani (Usia 4-7 Tahun, 16 Halaman)
   - Tema: Rahasia keteduhan pohon jambu Jamaika "Jaja", merawat tanaman sekolah, dan menjaga kebersihan Setu Bungur.
   - Cover: `public/assets/books/cover-rahasia-pohon-jambu.jpg`
   - PDF: `public/assets/books/buku-rahasia-pohon-jambu.pdf`
   - Halaman Baca: `public/assets/books/rahasia-pohon-jambu/page_1.jpg` s/d `page_16.jpg`
4. **Kali Kecil, Sahabat Besar:**
   - Penulis: Ria Oktari Pamungkas (Semua Usia, 15 Halaman)
   - Tema: Bu Guru Ria bersama anak-anak bergotong royong membersihkan kali kecil dekat sekolah agar aliran air bersih dan jernih.
   - Cover: `public/assets/books/cover-kali-kecil.jpg`
   - PDF: `public/assets/books/buku-kali-kecil.pdf`
   - Halaman Baca: `public/assets/books/kali-kecil/page_1.jpg` s/d `page_15.jpg`

## 3. Fitur Interaktif Pembaca Buku (Flipbook / Page Curl Effect):
- **Tampilan Bersih Bebas Obstruksi (100% Unobstructed):**
  * Tombol panah bulat mengambang di tengah yang menutupi konten/foto telah **dihapus sepenuhnya**.
  * Pengguna bernavigasi menggunakan tombol dedicated di bilah bawah: `[ < Sebelumnya ]` dan `[ Selanjutnya > ]`, titik slider halaman, tombol panah keyboard, atau langsung menarik sudut kertas (Page Curl).
- **Arsitektur Header Skalabel (Scalable Book Switcher):**
  * Tab horizontal yang sebelumnya berpotensi bertumpuk jika bukunya banyak telah diganti dengan **Dropdown Menu Elegan ("Ganti Buku ▾")**.
  * Mampu menampung 2, 10, hingga ratusan buku tanpa pernah menumpuk atau merusak tata letak header.
  * Judul dan penulis buku yang sedang dibaca ditampilkan dengan jelas dan rapi.
- **True Page Flip / Page Curl Engine (`page-flip`):**
  * Efek lipatan ujung kertas (*page curl*) nyata berbasis kalkulasi geometri dan bayangan lengkung (*curved shadow*).
  * Pengguna dapat mengarahkan kursor/jari ke ujung sudut kertas (atas/bawah), menarik (*drag & peel*), dan melipat kertas secara realistis.
  * Suara kertas membalik akustik via Web Audio API.
  * Selebrasi confetti di halaman akhir saat anak selesai membaca.

## 4. Status Verifikasi & Akses Demo:
- `npm run build`: **LULUS** (Bundle sukses di-generate di `dist/`)
- Dev Server Lokal: `http://localhost:3000/`
- **Cloudflare Public Tunnel (Demo Online):** `https://cycles-stat-set-hold.trycloudflare.com` (Status: **Aktif & Terverifikasi HTTP 200**)

---

## 5. Rencana Pengembangan Baru: Dashboard CMS (Buku, Video, Kontributor), Revisi "Video", & Panduan
- **Status:** `done` (Implementasi selesai dan terverifikasi lewat `npm test`, `npm run build`, serta preview HTTP 200; menunggu kredensial Supabase dan persetujuan `DEPLOY` dari pengguna)
- **Keputusan Terkonfirmasi:**
  - Penyimpanan online menggunakan **Supabase** (Database PostgreSQL + Storage + Auth).
  - Login Dashboard menggunakan **Email & Kata Sandi (Supabase Auth)**.
  - **7 buku lama**, **14 video lama**, dan **7 kontributor awal** ikut dimigrasi ke Supabase agar tampil dan dapat diedit/dihapus melalui Dashboard.
  - **Dashboard CMS (`/dashboard`)** mencakup pengelolaan **Buku** (Tambah, Edit, Hapus + konversi PDF ke halaman flipbook otomatis), **Video** (Tambah, Ubah, Hapus via upload MP4 `<= 50 MB` atau tempel link YouTube/Google Drive), dan **Kontributor** (Tambah, Edit, Hapus profil penulis buku & pembuat video).
  - **Revisi Ejaan & Navigasi:** Seluruh istilah `Vidio` diubah menjadi **`Video`** (*Video Animasi*, *Video Bercerita*, dll.), dan menu **`Kontributor`** ditambahkan di Navbar (rute `/kontributor`). `AGENTS.md` telah diperbarui.
  - Desain Dashboard **minimalis, cantik (tema Echo Green), dan ramah orang tua / guru TK**, dilengkapi **Panduan Penggunaan** interaktif di Dashboard serta dokumen `docs/PANDUAN_DASHBOARD.md` untuk dosen.
- **Keputusan Terbuka / Menunggu Input Pengaturan Produksi (`TBD`):**
  - Kredensial proyek Supabase (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) diisi pengguna pada `.env` lokal dan Environment Variables Vercel saat akan menjalankan mode online penuh (website tetap berjalan dengan data default bila `.env` belum diisi).

### Urutan Task Implementasi (`BUILD`)
1. Finalisasi `docs/ARCHITECTURE.md` dan `docs/SECURITY.md`.
2. Buat skema & seed database di `supabase/setup.sql`.
3. Pasang `@supabase/supabase-js`, `pdfjs-dist`, dan `vitest`; terapkan TDD (`RED → GREEN`) untuk `src/utils/mediaHelpers.js` dan `src/services/cmsService.js`.
4. Bangun `src/data/defaultBooks.js`, `src/data/defaultContributors.js`, perbarui `src/data/videosData.js`, dan buat `src/context/ContentContext.jsx`.
5. Perbarui seluruh ejaan `Vidio` → `Video` dan hubungkan komponen publik (`Navbar`, `HeroSection`, `MeadowSection`, `ActionSection`, `NightSection`, `NightDevicesMockup`, `StoryReaderModal`, `VideoModal`, `Footer`) ke `ContentContext`.
6. Bangun Halaman Kontributor (`src/pages/ContributorsPage.jsx`) di rute `/kontributor`.
7. Bangun Halaman Dashboard Guru TK (`src/pages/DashboardPage.jsx`) di rute `/dashboard` (Login, CRUD Buku + PDF page renderer, CRUD Video, CRUD Kontributor, Panduan cetak).
8. Tulis `docs/PANDUAN_DASHBOARD.md` dan jalankan verifikasi `npm test` + `npm run build`.
