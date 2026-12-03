# Panduan Penggunaan Dashboard Echo Green (Guru TK & Admin)

- **Status:** `active`
- **Target Pengguna:** Guru TK / Orang Tua / Pengelola Konten Echo Green
- **Alamat Halaman Dashboard:** `/dashboard` (atau klik tombol **Dashboard Guru** di bagian bawah website)

---

## Bagian 1: Pengaturan Awal Supabase (Dilakukan Sekali Saja oleh Admin Proyek)

Agar seluruh penambahan, perubahan, dan penghapusan Buku, Video, dan Kontributor tersimpan online dan langsung tampil di website Vercel:

1. Buka [https://supabase.com](https://supabase.com) lalu buat proyek baru (gratis).
2. Di menu kiri Supabase, buka **SQL Editor → New Query**.
3. Salin seluruh isi file [supabase/setup.sql](../supabase/setup.sql) dari proyek ini, tempel ke SQL Editor, lalu klik **Run**.
   - Langkah ini otomatis membuat tabel `books`, `videos`, `contributors`, ruang penyimpanan file `echo-green-media`, serta memasukkan 7 buku, 14 video, dan 7 kontributor awal.
4. Di menu kiri Supabase, buka **Authentication → Users → Add User → Create new user**, lalu masukkan **Email** dan **Password** akun Guru TK yang akan dipakai login.
5. Di menu **Project Settings → API**, salin:
   - **Project URL** → simpan sebagai `VITE_SUPABASE_URL`
   - **anon public key** → simpan sebagai `VITE_SUPABASE_ANON_KEY`
6. Masukkan kedua variabel tersebut ke file `.env` (untuk lokal) dan ke **Vercel → Project Settings → Environment Variables** (lalu lakukan redeploy).

---

## Bagian 2: Cara Masuk ke Dashboard

1. Buka alamat website Echo Green lalu tambahkan `/dashboard` di belakangnya (contoh: `https://nama-web-anda.vercel.app/dashboard`), atau gulir ke bagian paling bawah website lalu klik tombol **Dashboard Guru**.
2. Masukkan **Email** dan **Kata Sandi** yang sudah dibuat.
3. Jika ragu salah ketik kata sandi, klik **ikon mata** di sebelah kanan kotak kata sandi untuk melihat hurufnya.
4. Klik tombol hijau **Masuk ke Dashboard**.

---

## Bagian 3: Cara Memasukkan, Mengedit, dan Menghapus Buku

### A. Memasukkan Buku Baru
1. Klik tab **Kelola Buku** di bagian atas Dashboard.
2. Klik tombol **+ Tambah Buku Baru**.
3. Isi **Judul Buku**, **Nama Penulis / Ibu Guru**, **Tema Cerita**, **Usia Anak**, dan **Cerita Singkat**.
4. Pada kotak **Upload File PDF Buku**, pilih 1 file `.pdf` cerita anak dari laptop atau HP.
5. *(Opsional)* Pilih gambar sampul (*cover*). Jika dikosongkan, sistem otomatis memakai halaman ke-1 dari PDF sebagai sampul.
6. Klik **Simpan Buku Sekarang**.
7. Tunggu proses otomatis memotong setiap halaman PDF menjadi gambar per lembar hingga selesai. Setelah tersimpan, buku baru langsung muncul di halaman utama dan **langsung bisa dibaca per lembar (*flipbook*)**.

### B. Mengedit (Mengubah) Buku
1. Pada tab **Kelola Buku**, cari buku yang ingin diubah (bisa pakai kotak pencarian).
2. Klik tombol **Ubah** di kartu buku tersebut.
3. Perbaiki judul, nama penulis, deskripsi, atau tema cerita.
   - *Catatan:* Jika hanya mengubah tulisan dan tidak mengganti isi halaman buku, **biarkan kotak Upload PDF kosong**.
4. Klik **Simpan Buku Sekarang**.

### C. Menghapus Buku
1. Pada kartu buku yang ingin dihapus, klik tombol merah **Hapus**.
2. Kotak konfirmasi akan muncul bertuliskan judul buku tersebut agar tidak salah hapus.
3. Klik **Ya, Hapus** jika sudah yakin, atau **Batal (Aman)** untuk membatalkan.

---

## Bagian 4: Cara Memasukkan, Mengedit, dan Menghapus Video

### A. Memasukkan Video Baru
1. Klik tab **Kelola Video**, lalu tekan **+ Tambah Video Baru**.
2. Isi **Judul Video**, **Nama Pembuat**, **Durasi**, dan pilih kategori (**Video Animasi** atau **Video Bercerita**).
3. Pilih salah satu sumber video:
   - **Cara 1 — Tempel Link Video (Disarankan untuk video panjang > 50 MB):** Salin link video YouTube atau Google Drive (pastikan akses file Google Drive disetel *"Siapa saja yang memiliki link dapat melihat"*).
   - **Cara 2 — Upload File MP4:** Pilih file `.mp4` dari perangkat (maksimal ukuran 50 MB per file).
4. *(Opsional)* Unggah gambar sampul (*thumbnail*) video.
5. Klik **Simpan Video Sekarang**.

### B. Mengedit & Menghapus Video
- Klik **Ubah** pada kartu video untuk mengganti judul, pembuat, kategori, atau link video.
- Klik **Hapus** lalu konfirmasi **Ya, Hapus** untuk menghapus video dari galeri.

---

## Bagian 5: Cara Mengelola Halaman Kontributor

1. Klik tab **Kontributor** di Dashboard.
2. Klik **+ Tambah Kontributor** untuk menambahkan profil penulis buku atau pembuat video baru, atau klik **Ubah** / **Hapus** pada profil yang sudah ada.
3. Anda dapat menautkan **Buku Karya Utama** dan **Video Karya Utama** sehingga pengunjung di halaman `/kontributor` bisa langsung mengklik dan membaca/menonton karyanya.
