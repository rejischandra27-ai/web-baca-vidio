-- ============================================================================
-- SETUP DATABASE & STORAGE ECHO GREEN (COPY-PASTE KE SQL EDITOR SUPABASE)
-- ============================================================================
-- Skrip ini aman dijalankan ulang (idempotent).
-- Berisi:
-- 1. Tabel `books`, `videos`, dan `contributors`
-- 2. Aturan Keamanan (RLS): Publik boleh membaca, hanya Admin Login yang boleh Tambah/Ubah/Hapus
-- 3. Bucket Storage `echo-green-media` untuk cover, halaman flipbook, PDF, poster, dan video
-- 4. Data awal 7 Buku, 14 Video, dan 7 Kontributor agar langsung muncul di web & Dashboard

-- 1. TABEL BUKU
create table if not exists public.books (
  id text primary key,
  judul text not null,
  subjudul text default '',
  penulis text not null,
  usia text default 'Semua Usia',
  halaman integer not null default 1,
  badge text default 'Cerita Alam',
  category text default 'bumi',
  deskripsi text default '',
  cover_url text not null,
  pdf_url text default '',
  pages jsonb not null default '[]'::jsonb,
  sort_order integer default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. TABEL VIDEO
create table if not exists public.videos (
  id text primary key,
  judul text not null,
  subjudul text default '',
  pembuat text not null,
  kategori text default 'Video Edukasi Anak',
  tipe text not null check (tipe in ('animasi', 'bercerita')),
  kategori_label text default 'Video Animasi',
  durasi text default '1:00 Menit',
  badge text default 'Video Edukasi',
  deskripsi text default '',
  poster_url text default '',
  video_url text not null,
  source_type text not null default 'mp4' check (source_type in ('mp4', 'youtube', 'gdrive')),
  sort_order integer default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. TABEL KONTRIBUTOR
create table if not exists public.contributors (
  id text primary key,
  nama text not null,
  inisial text default '',
  role text default 'Pendidik PAUD',
  instansi text default '',
  peran_karya text default 'Penulis Buku & Video',
  bio text default '',
  foto_url text default '',
  accent text default 'from-emerald-500 to-teal-700',
  book_id text default '',
  video_id text default '',
  sort_order integer default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. HAK AKSES SCHEMA/TABEL & ROW LEVEL SECURITY (RLS)
grant usage on schema public to anon, authenticated;
grant select on table public.books, public.videos, public.contributors to anon;
grant select, insert, update, delete on table public.books, public.videos, public.contributors to authenticated;

alter table public.books enable row level security;
alter table public.videos enable row level security;
alter table public.contributors enable row level security;

-- Policy Baca Publik (Semua pengunjung dapat melihat buku, video, dan kontributor)
drop policy if exists "Public read books" on public.books;
create policy "Public read books" on public.books for select using (true);

drop policy if exists "Public read videos" on public.videos;
create policy "Public read videos" on public.videos for select using (true);

drop policy if exists "Public read contributors" on public.contributors;
create policy "Public read contributors" on public.contributors for select using (true);

-- Policy Kelola Admin (Hanya akun guru yang login via Supabase Auth)
drop policy if exists "Admin insert books" on public.books;
create policy "Admin insert books" on public.books for insert to authenticated with check (true);
drop policy if exists "Admin update books" on public.books;
create policy "Admin update books" on public.books for update to authenticated using (true) with check (true);
drop policy if exists "Admin delete books" on public.books;
create policy "Admin delete books" on public.books for delete to authenticated using (true);

drop policy if exists "Admin insert videos" on public.videos;
create policy "Admin insert videos" on public.videos for insert to authenticated with check (true);
drop policy if exists "Admin update videos" on public.videos;
create policy "Admin update videos" on public.videos for update to authenticated using (true) with check (true);
drop policy if exists "Admin delete videos" on public.videos;
create policy "Admin delete videos" on public.videos for delete to authenticated using (true);

drop policy if exists "Admin insert contributors" on public.contributors;
create policy "Admin insert contributors" on public.contributors for insert to authenticated with check (true);
drop policy if exists "Admin update contributors" on public.contributors;
create policy "Admin update contributors" on public.contributors for update to authenticated using (true) with check (true);
drop policy if exists "Admin delete contributors" on public.contributors;
create policy "Admin delete contributors" on public.contributors for delete to authenticated using (true);

-- 5. STORAGE BUCKET UNTUK MEDIA (COVER, HALAMAN BUKU, PDF, POSTER, VIDEO)
insert into storage.buckets (id, name, public)
values ('echo-green-media', 'echo-green-media', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read media" on storage.objects;
create policy "Public read media"
  on storage.objects for select
  using (bucket_id = 'echo-green-media');

drop policy if exists "Authenticated upload media" on storage.objects;
create policy "Authenticated upload media"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'echo-green-media');

drop policy if exists "Authenticated update media" on storage.objects;
create policy "Authenticated update media"
  on storage.objects for update to authenticated
  using (bucket_id = 'echo-green-media');

drop policy if exists "Authenticated delete media" on storage.objects;
create policy "Authenticated delete media"
  on storage.objects for delete to authenticated
  using (bucket_id = 'echo-green-media');

-- 6. SEED DATA AWAL: 7 BUKU LAMA AGAR BISA DIEDIT & HAPUS DI DASHBOARD
insert into public.books (id, judul, subjudul, penulis, usia, halaman, badge, category, deskripsi, cover_url, pdf_url, pages, sort_order)
values
  (
    'detektif-sampah',
    'Detektif Cilik Pemilah Sampah',
    'Petualangan Kecil Menyelamatkan Bumi',
    'Evi Noviyah',
    'Usia 5-6 Tahun',
    16,
    'Pilah Sampah',
    'sampah',
    'Aisyah, Bima, dan Nala belajar memilah sampah organik, kertas, dan plastik di sekolah demi bumi yang asri.',
    '/assets/books/cover-detektif-sampah.jpg',
    'https://github.com/rejischandra27-ai/web-baca-vidio/releases/download/v1.0.0/buku-detektif-pemilah-sampah.pdf',
    '["/assets/books/detektif-sampah/page_1.jpg","/assets/books/detektif-sampah/page_2.jpg","/assets/books/detektif-sampah/page_3.jpg","/assets/books/detektif-sampah/page_4.jpg","/assets/books/detektif-sampah/page_5.jpg","/assets/books/detektif-sampah/page_6.jpg","/assets/books/detektif-sampah/page_7.jpg","/assets/books/detektif-sampah/page_8.jpg","/assets/books/detektif-sampah/page_9.jpg","/assets/books/detektif-sampah/page_10.jpg","/assets/books/detektif-sampah/page_11.jpg","/assets/books/detektif-sampah/page_12.jpg","/assets/books/detektif-sampah/page_13.jpg","/assets/books/detektif-sampah/page_14.jpg","/assets/books/detektif-sampah/page_15.jpg","/assets/books/detektif-sampah/page_16.jpg"]'::jsonb,
    1
  ),
  (
    'rara-dan-bimo',
    'Rara dan Bimo Sedih Karena Asap Pekat',
    'Cerita Tentang Udara Bersih & Hutan yang Harus Kita Jaga',
    'Ana Tri Rahayu, S.Pd.',
    'Semua Usia',
    19,
    'Hutan Lestari',
    'hutan',
    'Langit biru berubah kelabu karena kebakaran hutan. Mengajarkan anak pentingnya merawat pohon agar udara tetap sejuk.',
    '/assets/books/cover-rara-bimo.jpg',
    'https://github.com/rejischandra27-ai/web-baca-vidio/releases/download/v1.0.0/buku-rara-dan-bimo.pdf',
    '["/assets/books/rara-bimo/page_1.jpg","/assets/books/rara-bimo/page_2.jpg","/assets/books/rara-bimo/page_3.jpg","/assets/books/rara-bimo/page_4.jpg","/assets/books/rara-bimo/page_5.jpg","/assets/books/rara-bimo/page_6.jpg","/assets/books/rara-bimo/page_7.jpg","/assets/books/rara-bimo/page_8.jpg","/assets/books/rara-bimo/page_9.jpg","/assets/books/rara-bimo/page_10.jpg","/assets/books/rara-bimo/page_11.jpg","/assets/books/rara-bimo/page_12.jpg","/assets/books/rara-bimo/page_13.jpg","/assets/books/rara-bimo/page_14.jpg","/assets/books/rara-bimo/page_15.jpg","/assets/books/rara-bimo/page_16.jpg","/assets/books/rara-bimo/page_17.jpg","/assets/books/rara-bimo/page_18.jpg","/assets/books/rara-bimo/page_19.jpg"]'::jsonb,
    2
  ),
  (
    'rahasia-pohon-jambu',
    'Nail, Alifa, dan Rahasia Pohon Jambu',
    'Bumi Sejuk, Sekolahku Nyaman',
    'Wilda Widya Panji Buwani',
    'Usia 4-7 Tahun',
    16,
    'Pohon Rindang',
    'pohon',
    'Nail dan Alifa bertemu pohon jambu ''Jaja'', belajar rahasia daun yang teduh serta merawat alam di sekolah.',
    '/assets/books/cover-rahasia-pohon-jambu.jpg',
    'https://github.com/rejischandra27-ai/web-baca-vidio/releases/download/v1.0.0/buku-rahasia-pohon-jambu.pdf',
    '["/assets/books/rahasia-pohon-jambu/page_1.jpg","/assets/books/rahasia-pohon-jambu/page_2.jpg","/assets/books/rahasia-pohon-jambu/page_3.jpg","/assets/books/rahasia-pohon-jambu/page_4.jpg","/assets/books/rahasia-pohon-jambu/page_5.jpg","/assets/books/rahasia-pohon-jambu/page_6.jpg","/assets/books/rahasia-pohon-jambu/page_7.jpg","/assets/books/rahasia-pohon-jambu/page_8.jpg","/assets/books/rahasia-pohon-jambu/page_9.jpg","/assets/books/rahasia-pohon-jambu/page_10.jpg","/assets/books/rahasia-pohon-jambu/page_11.jpg","/assets/books/rahasia-pohon-jambu/page_12.jpg","/assets/books/rahasia-pohon-jambu/page_13.jpg","/assets/books/rahasia-pohon-jambu/page_14.jpg","/assets/books/rahasia-pohon-jambu/page_15.jpg","/assets/books/rahasia-pohon-jambu/page_16.jpg"]'::jsonb,
    3
  ),
  (
    'kali-kecil',
    'Kali Kecil, Sahabat Besar',
    'Petualangan Anak-Anak Menjaga Lingkungan',
    'Ria Oktari Pamungkas',
    'Semua Usia',
    15,
    'Sungai Bersih',
    'air',
    'Bu Guru Ria bersama anak-anak bergotong royong membersihkan kali kecil dekat sekolah agar air kembali jernih.',
    '/assets/books/cover-kali-kecil.jpg',
    'https://github.com/rejischandra27-ai/web-baca-vidio/releases/download/v1.0.0/buku-kali-kecil.pdf',
    '["/assets/books/kali-kecil/page_1.jpg","/assets/books/kali-kecil/page_2.jpg","/assets/books/kali-kecil/page_3.jpg","/assets/books/kali-kecil/page_4.jpg","/assets/books/kali-kecil/page_5.jpg","/assets/books/kali-kecil/page_6.jpg","/assets/books/kali-kecil/page_7.jpg","/assets/books/kali-kecil/page_8.jpg","/assets/books/kali-kecil/page_9.jpg","/assets/books/kali-kecil/page_10.jpg","/assets/books/kali-kecil/page_11.jpg","/assets/books/kali-kecil/page_12.jpg","/assets/books/kali-kecil/page_13.jpg","/assets/books/kali-kecil/page_14.jpg","/assets/books/kali-kecil/page_15.jpg"]'::jsonb,
    4
  ),
  (
    'baim-dan-rani',
    'Baim dan Rani',
    'Sedih Melihat Ikan Kecil yang Tidak Bisa Berenang karena Dikelilingi Sampah',
    'Effi Tugiarti, S.Pd',
    'Usia 4-8 Tahun',
    19,
    'Sungai Bersih',
    'air',
    'Baim dan Rani melihat ikan kecil kesulitan berenang di sungai karena tumpukan sampah. Bersama Pak Sungai, mereka belajar menjaga kebersihan air.',
    '/assets/books/cover-baim-dan-rani.jpg',
    '/assets/books/buku-baim-dan-rani.pdf',
    '["/assets/books/baim-dan-rani/page_1.jpg","/assets/books/baim-dan-rani/page_2.jpg","/assets/books/baim-dan-rani/page_3.jpg","/assets/books/baim-dan-rani/page_4.jpg","/assets/books/baim-dan-rani/page_5.jpg","/assets/books/baim-dan-rani/page_6.jpg","/assets/books/baim-dan-rani/page_7.jpg","/assets/books/baim-dan-rani/page_8.jpg","/assets/books/baim-dan-rani/page_9.jpg","/assets/books/baim-dan-rani/page_10.jpg","/assets/books/baim-dan-rani/page_11.jpg","/assets/books/baim-dan-rani/page_12.jpg","/assets/books/baim-dan-rani/page_13.jpg","/assets/books/baim-dan-rani/page_14.jpg","/assets/books/baim-dan-rani/page_15.jpg","/assets/books/baim-dan-rani/page_16.jpg","/assets/books/baim-dan-rani/page_17.jpg","/assets/books/baim-dan-rani/page_18.jpg","/assets/books/baim-dan-rani/page_19.jpg"]'::jsonb,
    5
  ),
  (
    'jejak-kaki-kiki',
    'Jejak Kaki Kiki di Tepi Pantai',
    'Petualangan Kiki & Bimo Menjaga Laut Bersih',
    'Hartati',
    'Semua Usia',
    19,
    'Pantai Bersih',
    'pantai',
    'Kiki dan Bimo bermain di pantai yang indah. Ketika Kiki membuang sampah plastik sembarangan, ia menyadari bahayanya bagi laut dan satwa.',
    '/assets/books/cover-jejak-kaki-kiki.jpg',
    '/assets/books/buku-jejak-kaki-kiki.pdf',
    '["/assets/books/jejak-kaki-kiki/page_1.jpg","/assets/books/jejak-kaki-kiki/page_2.jpg","/assets/books/jejak-kaki-kiki/page_3.jpg","/assets/books/jejak-kaki-kiki/page_4.jpg","/assets/books/jejak-kaki-kiki/page_5.jpg","/assets/books/jejak-kaki-kiki/page_6.jpg","/assets/books/jejak-kaki-kiki/page_7.jpg","/assets/books/jejak-kaki-kiki/page_8.jpg","/assets/books/jejak-kaki-kiki/page_9.jpg","/assets/books/jejak-kaki-kiki/page_10.jpg","/assets/books/jejak-kaki-kiki/page_11.jpg","/assets/books/jejak-kaki-kiki/page_12.jpg","/assets/books/jejak-kaki-kiki/page_13.jpg","/assets/books/jejak-kaki-kiki/page_14.jpg","/assets/books/jejak-kaki-kiki/page_15.jpg","/assets/books/jejak-kaki-kiki/page_16.jpg","/assets/books/jejak-kaki-kiki/page_17.jpg","/assets/books/jejak-kaki-kiki/page_18.jpg","/assets/books/jejak-kaki-kiki/page_19.jpg"]'::jsonb,
    6
  ),
  (
    'bumi-kepanasan',
    'Bumi Sedang Kepanasan',
    'Kisah Lala & Bimo Menjaga Suhu Bumi Tetap Sejuk',
    'Yanike Martinawaty, S.Pd',
    'Usia 4-8 Tahun',
    14,
    'Bumi Sejuk',
    'bumi',
    'Lala dan Bimo merasakan terik matahari yang semakin panas akibat berkurangnya pohon dan banyaknya sampah. Mereka belajar menanam pohon, memilah sampah, dan menghemat energi.',
    '/assets/books/cover-bumi-kepanasan.jpg',
    'https://github.com/rejischandra27-ai/web-baca-vidio/releases/download/v1.0.0/buku-bumi-sedang-kepanasan.pdf',
    '["/assets/books/bumi-kepanasan/page_1.jpg","/assets/books/bumi-kepanasan/page_2.jpg","/assets/books/bumi-kepanasan/page_3.jpg","/assets/books/bumi-kepanasan/page_4.jpg","/assets/books/bumi-kepanasan/page_5.jpg","/assets/books/bumi-kepanasan/page_6.jpg","/assets/books/bumi-kepanasan/page_7.jpg","/assets/books/bumi-kepanasan/page_8.jpg","/assets/books/bumi-kepanasan/page_9.jpg","/assets/books/bumi-kepanasan/page_10.jpg","/assets/books/bumi-kepanasan/page_11.jpg","/assets/books/bumi-kepanasan/page_12.jpg","/assets/books/bumi-kepanasan/page_13.jpg","/assets/books/bumi-kepanasan/page_14.jpg"]'::jsonb,
    7
  ),
  (
    'sahabat-bumi',
    'Sahabat Bumi: Tujuh Cerita, Sejuta Kebaikan',
    'Antologi Cerita Anak Ramah Lingkungan',
    '7 Pena Sahabat Bumi',
    'Semua Usia',
    92,
    'Antologi Alam',
    'bumi',
    'Antologi tujuh kisah kepedulian terhadap bumi, pohon, sampah, kali, sungai, pantai, hutan, dan udara bersih karya tujuh penulis PAUD.',
    '/assets/books/cover-sahabat-bumi.jpg',
    '/assets/books/sahabat-bumi/buku-sahabat-bumi.pdf',
    (select jsonb_agg('/assets/books/sahabat-bumi/page_' || i || '.jpg') from generate_series(1, 92) as i),
    8
  )
on conflict (id) do nothing;

-- 7. SEED DATA AWAL: 14 VIDEO LAMA
insert into public.videos (id, judul, subjudul, pembuat, kategori, tipe, kategori_label, durasi, badge, deskripsi, poster_url, video_url, source_type, sort_order)
values
  ('jaga-bumi-kita', 'Jaga Bumi Kita', 'Lagu Animasi Edukasi Bumi Sejuk & Hemat Energi Bersama Lala dan Bimo', 'Karya Yanike Martinawaty, S.Pd', 'Lagu Animasi Musik 3D', 'animasi', 'Video Animasi', '0:58 Menit', 'Animasi 3D', 'Lagu animasi 3D edukatif kisah Lala dan Bimo. Mengajak anak-anak menanam pohon, mengurangi sampah plastik, dan menghemat energi agar bumi tetap sejuk.', '/assets/videos/video-thumb-jaga-bumi-kita.jpg', 'https://github.com/rejischandra27-ai/web-baca-vidio/releases/download/v1.0.0/animasi-jaga-bumi-kita.mp4', 'mp4', 1),
  ('animasi-rara-bimo', 'Ayo-Ayo Jaga Hutan (Rara dan Bimo)', 'Lagu Animasi Musik 3D Udara Bersih & Bermain Layang-Layang', 'Karya Ana Tri Rahayu, S.Pd.', 'Lagu Animasi Musik 3D', 'animasi', 'Video Animasi', '1:32 Menit', 'Animasi 3D', 'Lagu animasi 3D ceria kisah Rara dan Bimo bermain layang-layang di langit biru yang bersih. Mengajak anak mencintai alam dan menjaga hutan.', '/assets/videos/video-thumb-animasi-rara-bimo.jpg', 'https://github.com/rejischandra27-ai/web-baca-vidio/releases/download/v1.0.0/animasi-rara-dan-bimo.mp4', 'mp4', 2),
  ('animasi-detektif-sampah', 'Detektif Cilik Pemilah Sampah', 'Animasi Edukasi Memilah Sampah Bersama Aisyah, Bima & Nala', 'Karya Evi Noviyah, S.Pd.', 'Animasi Edukasi Anak', 'animasi', 'Video Animasi', '2:20 Menit', 'Animasi 2D', 'Animasi seru dan ceria kisah Detektif Cilik Pemilah Sampah. Mengajak anak memilah sampah organik, anorganik, kertas, dan B3.', '/assets/videos/video-thumb-animasi-evi.jpg', 'https://github.com/rejischandra27-ai/web-baca-vidio/releases/download/v1.0.0/animasi-detektif-sampah.mp4', 'mp4', 3),
  ('kali-kecil-animasi', 'Kali Kecil Sahabat Besar', 'Animasi Cerita Sungai Bersih Sahabat Anak', 'Karya Ria Oktari Pamungkas', 'Animasi Cerita Anak', 'animasi', 'Video Animasi', '2:05 Menit', 'Animasi Cerita', 'Animasi edukatif yang menceritakan keasrian sungai dekat sekolah TK Islam Al Falah, mengajak anak menjaga aliran kali tetap jernih.', '/assets/videos/video-thumb-kali-kecil.jpg', 'https://github.com/rejischandra27-ai/web-baca-vidio/releases/download/v1.0.0/animasi-kali-kecil.mp4', 'mp4', 4),
  ('ikan-kecil', 'Ikan Kecil Riang', 'Lagu Animasi Musik Sungai Jernih & Peduli Ikan', 'Karya Effi Tugiarti, S.Pd', 'Lagu Animasi Musik 3D', 'animasi', 'Video Animasi', '1:11 Menit', 'Animasi 3D', 'Lagu animasi 3D ceria tentang ikan kecil berenang riang di sungai jernih serta ajakan membuang sampah pada tempatnya.', '/assets/videos/video-thumb-ikan-kecil.jpg', '/assets/videos/ikan-kecil-riang.mp4', 'mp4', 5),
  ('jaga-bumi', 'Jaga Bumi', 'Lagu Animasi Musik 3D Cinta Lingkungan', 'Karya Wilda Widya Panji Buwani', 'Lagu Animasi 3D', 'animasi', 'Video Animasi', '1:37 Menit', 'Animasi 3D', 'Lagu animasi 3D edukatif ceria yang mengajak anak membawa botol minum sendiri, mengurangi sampah plastik, dan menjaga keindahan bumi.', '/assets/videos/video-thumb-jaga-bumi.jpg', '/assets/videos/animasi-jaga-bumi.mp4', 'mp4', 6),
  ('pantai', 'Jangan Buang Sampah di Pantai', 'Lagu Animasi Lagu Anak Ramah Lingkungan', 'Karya Hartati', 'Lagu Animasi Musik', 'animasi', 'Video Animasi', '1:55 Menit', 'Lagu Animasi 2D', 'Lagu animasi ceria mengajak anak menjaga kebersihan pantai, memilah sampah plastik, dan melindungi ikan serta penyu.', '/assets/videos/video-thumb-pantai.jpg', 'https://github.com/rejischandra27-ai/web-baca-vidio/releases/download/v1.0.0/jangan-buang-sampah-di-pantai.mp4', 'mp4', 7),
  ('kali-kecil-bercerita', 'Mendongeng: Kali Kecil, Sahabat Besar', 'Praktik Mendongeng Sungai Bersih di Kelas TK Islam Al Falah', 'Karya Ria Oktari Pamungkas', 'Praktik Mendongeng di Kelas', 'bercerita', 'Video Bercerita', '10:08 Menit', 'Praktik Kelas', 'Ibu Guru Ria membacakan buku Kali Kecil, Sahabat Besar di hadapan anak-anak kelas B1 TK Islam Al Falah.', '/assets/videos/video-thumb-kali-kecil-bercerita.jpg', 'https://github.com/rejischandra27-ai/web-baca-vidio/releases/download/v1.0.0/mendongeng-kali-kecil.mp4', 'mp4', 8),
  ('detektif', 'Implementasi Buku: Detektif Cilik Pemilah Sampah', 'Praktik Belajar Memilah Sampah Bersama Murid', 'Karya Evi Noviyah', 'Praktik Belajar di Kelas', 'bercerita', 'Video Bercerita', '4:45 Menit', 'Praktik Kelas', 'Dokumentasi kegiatan belajar mengajar dan mendongeng interaktif buku Detektif Cilik Pemilah Sampah bersama anak-anak di kelas.', '/assets/videos/video-thumb-detektif.jpg', 'https://github.com/rejischandra27-ai/web-baca-vidio/releases/download/v1.0.0/implementasi-detektif-sampah.mp4', 'mp4', 9),
  ('rara-bimo', 'Mendongeng: Rara dan Bimo Sedih', 'Cerita Edukasi Udara Bersih & Cegah Karhutla di Gazebo', 'Karya Ana Tri Rahayu, S.Pd.', 'Kegiatan Mendongeng di Gazebo', 'bercerita', 'Video Bercerita', '8:16 Menit', 'Mendongeng', 'Kegiatan mendongeng interaktif di gazebo sekolah bersama Ibu Ana Tri Rahayu tentang pentingnya menjaga hutan agar tetap lestari.', '/assets/videos/video-thumb-rara-bimo.jpg', 'https://github.com/rejischandra27-ai/web-baca-vidio/releases/download/v1.0.0/mendongeng-rara-dan-bimo.mp4', 'mp4', 10),
  ('pohon-jambu', 'Mendongeng: Nail, Alifa, dan Rahasia Pohon Jambu', 'Cerita Edukasi Merawat Pohon di TK Putra Pertiwi', 'Karya Ibu Wilda', 'Mendongeng TK Putra Pertiwi', 'bercerita', 'Video Bercerita', '12:58 Menit', 'TK Putra Pertiwi', 'Keseruan mendongeng di TK Putra Pertiwi bersama Ibu Wilda tentang rahasia keteduhan pohon jambu Jamaika serta merawat tanaman sekolah.', '/assets/videos/video-thumb-pohon-jambu.jpg', 'https://github.com/rejischandra27-ai/web-baca-vidio/releases/download/v1.0.0/mendongeng-rahasia-pohon-jambu.mp4', 'mp4', 11),
  ('baim-rani-video', 'Mendongeng: Baim dan Rani Sedih Melihat Ikan Kecil', 'Praktik Mendongeng Sungai Bersih Bersama Murid TK', 'Karya Effi Tugiarti, S.Pd', 'Mendongeng TK Islam', 'bercerita', 'Video Bercerita', '6:19 Menit', 'Mendongeng Kelas', 'Ibu Guru Effi membacakan buku cerita Baim dan Rani di depan anak-anak di kelas tentang menjaga kebersihan air dan satwa sungai.', '/assets/videos/video-thumb-baim-rani.jpg', 'https://github.com/rejischandra27-ai/web-baca-vidio/releases/download/v1.0.0/mendongeng-baim-dan-rani.mp4', 'mp4', 12),
  ('kiki-pantai-video', 'Mendongeng: Jejak Kaki Kiki di Tepi Pantai', 'Kegiatan Mendongeng di Bawah Pohon Rindang RA Ash-Shafa', 'Karya Hartati', 'Mendongeng RA Ash-Shafa', 'bercerita', 'Video Bercerita', '10:26 Menit', 'Mendongeng Outdoor', 'Ibu Hartati mendongeng buku Jejak Kaki Kiki di Tepi Pantai bersama murid-murid di RA Ash-Shafa.', '/assets/videos/video-thumb-kiki-pantai.jpg', 'https://github.com/rejischandra27-ai/web-baca-vidio/releases/download/v1.0.0/mendongeng-jejak-kaki-kiki.mp4', 'mp4', 13),
  ('bumi-kepanasan-bercerita', 'Bercerita & Bernyanyi: Bumi Sedang Kepanasan', 'Praktik Bercerita & Bernyanyi Bersama PAUD Ummi Greged', 'Karya Yanike Martinawaty, S.Pd', 'Bercerita PAUD Ummi Greged', 'bercerita', 'Video Bercerita', '5:31 Menit', 'Praktik Kelas', 'Ibu Yanike Martinawaty bercerita interaktif kisah Bumi Sedang Kepanasan bersama murid-murid PAUD Ummi Greged.', '/assets/videos/video-thumb-bumi-kepanasan-bercerita.jpg', 'https://github.com/rejischandra27-ai/web-baca-vidio/releases/download/v1.0.0/bercerita-bumi-sedang-kepanasan.mp4', 'mp4', 14)
on conflict (id) do nothing;

-- 8. SEED DATA AWAL: 8 KONTRIBUTOR (DOSEN PEMBINA DI AWAL, DIIKUTI 7 PENULIS BUKU & PEMBUAT VIDEO)
insert into public.contributors (id, nama, inisial, role, instansi, peran_karya, bio, foto_url, accent, book_id, video_id, sort_order)
values
  ('dr-ajat', 'Dr. Ajat, S.H., M.Pd.', 'AW', 'Adjat Wiratma • Dosen Pascasarjana', 'Universitas Panca Sakti Bekasi • IG: @kangadjatwiratma', 'Dosen Pengampu & Pembina', 'Dr. Ajat, S.H., M.Pd. (sering dikenal sebagai Adjat Wiratma) adalah dosen tetap di lingkungan Pascasarjana Universitas Panca Sakti Bekasi (sejak Desember 2022), khususnya terkait bidang Manajemen Pendidikan dan Pendidikan Anak Usia Dini (PAUD). Bidang keahlian & riset: Manajemen Pendidikan, PAUD, Kebijakan Publik, Literasi Media, serta Komunikasi Sains / Media Pembelajaran Digital. Akademik: Mengampu mata kuliah terkait Media Pembelajaran Digital di program Magister PAUD serta mengajar di jenjang pendidikan Universitas Panca Sakti Bekasi (termasuk kelas PAUD). Media, komunikasi & kebijakan: Berpengalaman sebagai praktisi dan konsultan media/komunikasi (termasuk pernah berkarier di dunia penyiaran berita/MNC News dan aktif menulis opini serta mengelola konten komunikasi). Pengabdian & organisasi: Tenaga ahli/analis kebijakan publik, pengurus organisasi profesi/sosial (seperti Masyarakat Transportasi Indonesia dan kegiatan pendidikan/sosial seperti Sekolah Darurat Kartini). Instagram: @kangadjatwiratma.', '/assets/contributors/dr-ajat-portrait.jpg', 'from-emerald-700 to-slate-800', '', '', 0),
  ('evi', 'Evi Noviyah, S.Pd.', 'EN', 'Praktisi PAUD & Kurikulum', 'Magister PAUD Universitas Pancasakti', 'Penulis Buku & Video', 'Praktisi pendidikan anak usia dini (PAUD) yang sedang menempuh pendidikan Magister PAUD di Universitas Pancasakti. Berpengalaman mengelola lembaga PAUD, menyusun kurikulum, mendampingi pembelajaran di taman kanak-kanak, serta mengembangkan media belajar kreatif seperti Detektif Cilik Pemilah Sampah.', '/assets/contributors/evi-noviyah.jpg', 'from-emerald-500 to-teal-700', 'detektif-sampah', 'animasi-detektif-sampah', 1),
  ('ana', 'Ana Tri Rahayu, S.Pd.', 'AT', 'Pendidik PAUD (15 Tahun Pengalaman)', 'Wisudawan Terbaik Univ. Muhammadiyah Bandung 2025', 'Penulis Buku & Video', 'Ana Tri Rahayu, S.Pd. lahir di Malang, 30 Maret 1981. Merupakan pendidik anak usia dini sekitar 15 tahun dan meraih predikat wisudawan terbaik di Universitas Muhammadiyah Bandung pada tahun 2025. Melalui buku Rara dan Bimo serta lagu animasi dan mendongeng, ia mengajak anak peduli udara bersih dan kelestarian hutan.', '/assets/contributors/ana-tri-rahayu.jpg', 'from-amber-500 to-emerald-700', 'rara-dan-bimo', 'animasi-rara-bimo', 2),
  ('wilda', 'Wilda Widya Panji Buwani, S.Pd.', 'WW', 'Kepala TK Putra Pertiwi', 'Ketua PKG Kec. Ciputat Timur, Tangerang Selatan', 'Penulis Buku & Video', 'Wilda Widya Panji Buwani adalah pendidik sekaligus Kepala TK Putra Pertiwi di Kecamatan Ciputat Timur, Kota Tangerang Selatan, serta aktif sebagai Ketua PKG Kecamatan Ciputat Timur. Melalui cerita Nail, Alifa, dan Rahasia Pohon Jambu yang terinspirasi lingkungan dekat Setu Bungur, beliau mengajak anak merawat alam, bekerja sama, dan berbicara ramah.', '/assets/contributors/wilda-widya.jpg', 'from-teal-500 to-green-700', 'rahasia-pohon-jambu', 'jaga-bumi', 3),
  ('ria', 'Ria Oktari Pamungkas, S.Pd.', 'RO', 'Pendidik Anak Usia Dini', 'TK Islam Al Falah, Jakarta Pusat', 'Penulis Buku & Video', 'Ria Oktari Pamungkas, S.Pd. adalah guru di TK Islam Al Falah, Jakarta Pusat, yang mencintai dunia anak, pendidikan, dan lingkungan. Melalui cerita Kali Kecil, Sahabat Besar dan praktik mendongeng di kelas, ia mengajak anak mencintai lingkungan sejak dini, memilah sampah, menghemat air, dan menumbuhkan harapan bagi bumi.', '/assets/contributors/ria-oktari.jpg', 'from-cyan-500 to-emerald-700', 'kali-kecil', 'kali-kecil-animasi', 4),
  ('effi', 'Effi Tugiarti, S.Pd.', 'ET', 'Pendidik PAUD (7 Tahun Pengalaman)', 'Pendidik PAUD & Penggiat Lingkungan', 'Penulis Buku & Video', 'Effi Tugiarti, S.Pd. lahir di Klaten pada 20 September 1981 dan telah menjadi pendidik anak usia dini selama tujuh tahun. Effi mencintai lingkungan serta memiliki hobi berolahraga dan mendaki gunung. Melalui buku Baim dan Rani serta lagu animasi Ikan Kecil Riang, ia berharap menginspirasi anak menjaga kebersihan sungai dan alam.', '/assets/contributors/effi-tugiarti.jpg', 'from-blue-500 to-teal-700', 'baim-dan-rani', 'ikan-kecil', 5),
  ('hartati', 'Hartati, S.Kom.', 'HT', 'Kepala Sekolah RA Ash-Shafa', 'Magister PAUD Universitas Pancasakti Bekasi', 'Penulis Buku & Video', 'Hartati lahir di Tambelan, Kepulauan Riau, menyelesaikan sarjana Teknik Informatika di IST AKPRIND Yogyakarta, mengajar di SIT Nurul Fajri (2002–2010), dan menjabat Kepala Sekolah RA Ash-Shafa di Cibitung sejak 2010 sambil menempuh Magister PAUD di Universitas Pancasakti Bekasi. Lewat buku Jejak Kaki Kiki di Tepi Pantai, ia mengajak anak menjaga laut bebas plastik.', '/assets/contributors/hartati.jpg', 'from-lime-500 to-emerald-700', 'jejak-kaki-kiki', 'pantai', 6),
  ('yanike', 'Yanike Martinawaty, S.Pd.', 'YM', 'Kepala Sekolah & Pendidik PAUD', 'PAUD Ummi Greged (NIM: 4862560113)', 'Penulis Buku & Video', 'Yanike Martinawaty, S.Pd. adalah kepala sekolah dan pendidik anak usia dini yang berfokus pada pembelajaran kreatif, inovatif, dan menyenangkan bagi anak usia 4–6 tahun. Melalui buku Bumi Sedang Kepanasan dan animasi 3D Jaga Bumi Kita, ia mengajak anak menjaga lingkungan, mengurangi sampah, menanam pohon, dan menghemat energi.', '/assets/contributors/yanike-martinawaty.jpg', 'from-emerald-400 to-green-600', 'bumi-kepanasan', 'bumi-kepanasan-bercerita', 7)
on conflict (id) do nothing;

-- Lengkapi foto profil & bio 8 kontributor jika baris sudah ada namun foto_url masih kosong atau masih memakai siluet lama
update public.contributors as c
set
  foto_url = v.foto_url,
  role = v.role,
  instansi = v.instansi,
  bio = v.bio,
  sort_order = case when c.id = 'dr-ajat' then 0 else c.sort_order end
from (values
  ('dr-ajat', '/assets/contributors/dr-ajat-portrait.jpg', 'Adjat Wiratma • Dosen Pascasarjana', 'Universitas Panca Sakti Bekasi • IG: @kangadjatwiratma', 'Dr. Ajat, S.H., M.Pd. (sering dikenal sebagai Adjat Wiratma) adalah dosen tetap di lingkungan Pascasarjana Universitas Panca Sakti Bekasi (sejak Desember 2022), khususnya terkait bidang Manajemen Pendidikan dan Pendidikan Anak Usia Dini (PAUD). Bidang keahlian & riset: Manajemen Pendidikan, PAUD, Kebijakan Publik, Literasi Media, serta Komunikasi Sains / Media Pembelajaran Digital. Akademik: Mengampu mata kuliah terkait Media Pembelajaran Digital di program Magister PAUD serta mengajar di jenjang pendidikan Universitas Panca Sakti Bekasi (termasuk kelas PAUD). Media, komunikasi & kebijakan: Berpengalaman sebagai praktisi dan konsultan media/komunikasi (termasuk pernah berkarier di dunia penyiaran berita/MNC News dan aktif menulis opini serta mengelola konten komunikasi). Pengabdian & organisasi: Tenaga ahli/analis kebijakan publik, pengurus organisasi profesi/sosial (seperti Masyarakat Transportasi Indonesia dan kegiatan pendidikan/sosial seperti Sekolah Darurat Kartini). Instagram: @kangadjatwiratma.'),
  ('evi', '/assets/contributors/evi-noviyah.jpg', 'Praktisi PAUD & Kurikulum', 'Magister PAUD Universitas Pancasakti', 'Praktisi pendidikan anak usia dini (PAUD) yang sedang menempuh pendidikan Magister PAUD di Universitas Pancasakti. Berpengalaman mengelola lembaga PAUD, menyusun kurikulum, mendampingi pembelajaran di taman kanak-kanak, serta mengembangkan media belajar kreatif seperti Detektif Cilik Pemilah Sampah.'),
  ('ana', '/assets/contributors/ana-tri-rahayu.jpg', 'Pendidik PAUD (15 Tahun Pengalaman)', 'Wisudawan Terbaik Univ. Muhammadiyah Bandung 2025', 'Ana Tri Rahayu, S.Pd. lahir di Malang, 30 Maret 1981. Merupakan pendidik anak usia dini sekitar 15 tahun dan meraih predikat wisudawan terbaik di Universitas Muhammadiyah Bandung pada tahun 2025. Melalui buku Rara dan Bimo serta lagu animasi dan mendongeng, ia mengajak anak peduli udara bersih dan kelestarian hutan.'),
  ('wilda', '/assets/contributors/wilda-widya.jpg', 'Kepala TK Putra Pertiwi', 'Ketua PKG Kec. Ciputat Timur, Tangerang Selatan', 'Wilda Widya Panji Buwani adalah pendidik sekaligus Kepala TK Putra Pertiwi di Kecamatan Ciputat Timur, Kota Tangerang Selatan, serta aktif sebagai Ketua PKG Kecamatan Ciputat Timur. Melalui cerita Nail, Alifa, dan Rahasia Pohon Jambu yang terinspirasi lingkungan dekat Setu Bungur, beliau mengajak anak merawat alam, bekerja sama, dan berbicara ramah.'),
  ('ria', '/assets/contributors/ria-oktari.jpg', 'Pendidik Anak Usia Dini', 'TK Islam Al Falah, Jakarta Pusat', 'Ria Oktari Pamungkas, S.Pd. adalah guru di TK Islam Al Falah, Jakarta Pusat, yang mencintai dunia anak, pendidikan, dan lingkungan. Melalui cerita Kali Kecil, Sahabat Besar dan praktik mendongeng di kelas, ia mengajak anak mencintai lingkungan sejak dini, memilah sampah, menghemat air, dan menumbuhkan harapan bagi bumi.'),
  ('effi', '/assets/contributors/effi-tugiarti.jpg', 'Pendidik PAUD (7 Tahun Pengalaman)', 'Pendidik PAUD & Penggiat Lingkungan', 'Effi Tugiarti, S.Pd. lahir di Klaten pada 20 September 1981 dan telah menjadi pendidik anak usia dini selama tujuh tahun. Effi mencintai lingkungan serta memiliki hobi berolahraga dan mendaki gunung. Melalui buku Baim dan Rani serta lagu animasi Ikan Kecil Riang, ia berharap menginspirasi anak menjaga kebersihan sungai dan alam.'),
  ('hartati', '/assets/contributors/hartati.jpg', 'Kepala Sekolah RA Ash-Shafa', 'Magister PAUD Universitas Pancasakti Bekasi', 'Hartati lahir di Tambelan, Kepulauan Riau, menyelesaikan sarjana Teknik Informatika di IST AKPRIND Yogyakarta, mengajar di SIT Nurul Fajri (2002–2010), dan menjabat Kepala Sekolah RA Ash-Shafa di Cibitung sejak 2010 sambil menempuh Magister PAUD di Universitas Pancasakti Bekasi. Lewat buku Jejak Kaki Kiki di Tepi Pantai, ia mengajak anak menjaga laut bebas plastik.'),
  ('yanike', '/assets/contributors/yanike-martinawaty.jpg', 'Kepala Sekolah & Pendidik PAUD', 'PAUD Ummi Greged (NIM: 4862560113)', 'Yanike Martinawaty, S.Pd. adalah kepala sekolah dan pendidik anak usia dini yang berfokus pada pembelajaran kreatif, inovatif, dan menyenangkan bagi anak usia 4–6 tahun. Melalui buku Bumi Sedang Kepanasan dan animasi 3D Jaga Bumi Kita, ia mengajak anak menjaga lingkungan, mengurangi sampah, menanam pohon, dan menghemat energi.')
) as v(id, foto_url, role, instansi, bio)
where c.id = v.id
  and (coalesce(c.foto_url, '') = '' or c.foto_url = '/assets/contributors/dr-ajat-silhouette.svg');
