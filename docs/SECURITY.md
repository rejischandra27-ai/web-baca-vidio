# Keamanan & Kontrol Akses - Echo Green CMS

- **Status:** `active`
- **Owner:** Tim Echo Green
- **Source Responsibility:** Autentikasi admin Dashboard, Row Level Security (RLS), kebijakan bucket Storage, dan pengelolaan secrets.

## 1. Model Aktor & Hak Akses
| Aktor | Cara Akses | Hak Baca (`SELECT`) | Hak Ubah (`INSERT/UPDATE/DELETE`) |
| --- | --- | --- | --- |
| Pengunjung / Siswa / Dosen | Publik (tanpa login) | Buku, Video, Kontributor | Tidak ada |
| Guru TK / Admin | Login Email + Password (Supabase Auth) di `/dashboard` | Buku, Video, Kontributor | Penuh (Buku, Video, Kontributor, Storage) |

## 2. Kontrol Teknis (Wajib di Supabase)
1. **Row Level Security (RLS):** Aktif pada tabel `books`, `videos`, dan `contributors`.
   - Policy `SELECT`: `using (true)` untuk publik.
   - Policy `INSERT`, `UPDATE`, `DELETE`: `to authenticated` dengan `auth.role() = 'authenticated'`.
2. **Storage Bucket (`echo-green-media`):**
   - Publik hanya boleh membaca objek (`SELECT`).
   - Upload, timpa, dan hapus file hanya diizinkan untuk pengguna `authenticated`.
3. **Pengelolaan Secrets:**
   - Hanya `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY` (kunci publik klien yang aman di frontend bila RLS aktif) yang disimpan di `.env` / Vercel Environment Variables.
   - **Dilarang keras** menyimpan `service_role` key atau password admin di dalam kode repository maupun `.env` frontend.
   - `.env` dan `.env.local` harus selalu tercantum di `.gitignore` agar tidak ter-commit ke GitHub.

## 3. Mitigasi Risiko Penggunaan oleh Orang Tua / Guru TK
- **Tombol Konfirmasi Hapus:** Operasi hapus selalu meminta konfirmasi modal eksplisit dengan menampilkan judul item yang akan dihapus untuk mencegah klik tidak sengaja.
- **Visibilitas Kata Sandi:** Form login menyediakan tombol lihat/sembunyikan kata sandi untuk mengurangi salah ketik berulang.
- **Session Handling:** Sesi login ditangani aman oleh SDK `@supabase/supabase-js` dan menyediakan tombol **Keluar (Logout)** yang jelas di header Dashboard.
