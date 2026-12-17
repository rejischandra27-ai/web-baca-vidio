# AGENTS.md - Kontrak Navigasi & Operasi Proyek

## 1. Identitas Proyek & Status Saat Ini
- **Nama Proyek:** Echo Green (Web Cerita, Video Edukasi, & Dashboard CMS Ramah Lingkungan)
- **Jenis Produk:** Website & Aplikasi CMS Ringan (Vite + React 18 + Tailwind CSS + Supabase)
- **Fase Saat Ini:** `DEPLOY` (Produksi online aktif di `https://echo-green-edu.vercel.app`, terhubung ke Supabase & GitHub `origin/main`; `https://web-baca-vidio.vercel.app` redirect ke alamat utama)

## 2. Peta Dokumen & Tanggung Jawab Subjek
| Subjek | Dokumen Utama | Status |
| --- | --- | --- |
| Rencana fitur, tugas, & scope | [docs/PLAN.md](docs/PLAN.md) | `done` |
| Panduan visual & tema hijau | `docs/DESIGN.md` (rujukan desain di komponen Tailwind) | `draft` |
| Arsitektur sistem, Supabase, & alur data | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | `active` |
| Keamanan, Auth, RLS, & privasi | [docs/SECURITY.md](docs/SECURITY.md) | `active` |
| Panduan pengguna Dashboard (Dosen & Guru TK) | [docs/PANDUAN_DASHBOARD.md](docs/PANDUAN_DASHBOARD.md) | `active` |
| Skema & seed database Supabase | [supabase/setup.sql](supabase/setup.sql) | `active` |

## 3. Bacaan Wajib Sesuai Jenis Tugas
- **Perubahan Tampilan / Copy / UI:** Baca `AGENTS.md` dan komponen terkait di `src/components/`.
- **Perubahan Data / Integrasi Supabase / Upload PDF & Video:** Baca `docs/ARCHITECTURE.md` dan `supabase/setup.sql`.
- **Perubahan Autentikasi / Hak Akses Dashboard:** Baca `docs/SECURITY.md`.

## 4. Aturan Non-Negotiable
- **Menu Navigasi Utama:** `Beranda`, `Tentang Kami`, `Buku`, `Video Animasi`, `Video Bercerita`, `Kontributor`. (Istilah resmi memakai **"Video"**, bukan "Vidio").
- **Tema Visual:** Bernuansa alam hijau segar (Echo Green), ramah anak untuk halaman publik, serta minimalis, kontras jelas, dan ramah orang tua/guru TK untuk halaman `/dashboard`.
- **Pembaca Buku:** Buku baru yang diunggah lewat Dashboard (PDF) harus otomatis dikonversi menjadi halaman gambar per lembar agar tetap dapat dibaca menggunakan efek flipbook (`page-flip`) di `StoryReaderModal.jsx`.
- **Pengelolaan Konten:** Dashboard `/dashboard` mendukung Tambah, Ubah (Edit), dan Hapus untuk **Buku**, **Video**, dan **Kontributor**, dilengkapi **Panduan Penggunaan**.
- **Keamanan Akses:** Pengunjung umum hanya dapat membaca konten; ubah/tambah/hapus wajib login via Supabase Auth (`authenticated`).
- **Stack Teknologi Canonical:** Vite + React 18 + Tailwind CSS + Framer Motion + Supabase (`@supabase/supabase-js`) + `pdfjs-dist` + Vitest.

## 5. Lifecycle & Verifikasi (Definition of Done)
- Patuhi alur: `PLAN → ARCHITECTURE → BUILD → TEST → DEPLOY`.
- Pekerjaan ini berstatus **Complex** (Auth, Supabase DB & Storage, PDF-to-image, CRUD lintas komponen).
- Tidak ada klaim selesai (`DONE`) sebelum seluruh unit test (`npm test`) dan production build (`npm run build`) lulus setelah edit terakhir, serta hasil dicek di browser.
- **Auto-Deploy Online (Otorisasi Permanen Pengguna):** Pengguna telah memberikan persetujuan eksplisit permanen bahwa setiap perubahan kode/konten yang selesai diverifikasi (`npm test` dan `npm run build` lulus) harus langsung di-commit, di-push ke `origin/main`, dan dipastikan tayang online di `https://echo-green-edu.vercel.app`.

## 6. Perintah Canonical
- Install: `npm install`
- Dev Server: `npm run dev` (Aktif di `http://localhost:3000/`)
- Unit Test: `npm test` (Vitest)
- Build Produksi: `npm run build` (Output di `dist/`)
- Preview Produksi: `npm run preview`
