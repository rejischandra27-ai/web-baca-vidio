import { supabase, isSupabaseConfigured, MEDIA_BUCKET } from '../lib/supabaseClient';
import {
  slugifyId,
  getInitials,
  detectVideoSource,
  normalizeVideoUrl,
} from '../utils/mediaHelpers';

const ACCENT_PALETTE = [
  'from-emerald-500 to-teal-700',
  'from-amber-500 to-emerald-700',
  'from-teal-500 to-green-700',
  'from-cyan-500 to-emerald-700',
  'from-lime-500 to-emerald-700',
  'from-emerald-400 to-green-600',
];

// Halaman hasil konversi PDF sebelum dukungan WASM (CCITTFax SMask) yang perlu dialihkan ke aset lokal utuh.
const REPAIRED_BOOK_PAGE_URLS = {
  'https://ejwptoazkldxzhlnnngt.supabase.co/storage/v1/object/public/echo-green-media/books/rara-dan-bimo/pages/1796782492081-page_18.jpg':
    '/assets/books/rara-bimo/page_18.jpg',
};

export function repairBookPageUrl(url) {
  return REPAIRED_BOOK_PAGE_URLS[url] || url;
}

export function mapBookRowToUi(row = {}) {
  const rawPages = Array.isArray(row.pages) ? row.pages : [];
  const pages = rawPages.map(repairBookPageUrl);
  const total = pages.length || Number(row.halaman) || 1;
  const deskripsi = row.deskripsi || '';
  return {
    id: row.id,
    judul: row.judul || 'Tanpa Judul',
    subjudul: row.subjudul || '',
    penulis: row.penulis || 'Tim Echo Green',
    usia: row.usia || 'Semua Usia',
    halaman: total,
    total,
    badge: row.badge || 'Cerita Alam',
    category: row.category || 'bumi',
    deskripsi,
    sinopsis: deskripsi,
    pillTheme: row.badge || 'Cerita Sahabat Alam',
    cta: `Baca ${row.judul || 'Buku'} Sekarang`,
    cover: row.cover_url || pages[0] || '/assets/books/cover-detektif-sampah.jpg',
    pdf: row.pdf_url || '',
    pages,
    sortOrder: Number(row.sort_order) || 100,
  };
}

export function mapVideoRowToUi(row = {}) {
  const tipe = row.tipe === 'bercerita' ? 'bercerita' : 'animasi';
  const rawUrl = row.video_url || '';
  const sourceType = row.source_type || detectVideoSource(rawUrl);
  return {
    id: row.id,
    judul: row.judul || 'Video Edukasi',
    subjudul: row.subjudul || '',
    pembuat: row.pembuat || 'Tim Echo Green',
    kategori: row.kategori || (tipe === 'animasi' ? 'Animasi Edukasi Anak' : 'Praktik Mendongeng'),
    tipe,
    kategoriLabel: row.kategori_label || (tipe === 'animasi' ? 'Video Animasi' : 'Video Bercerita'),
    durasi: row.durasi || '1:00 Menit',
    badge: row.badge || (tipe === 'animasi' ? 'Animasi' : 'Mendongeng'),
    deskripsi: row.deskripsi || '',
    poster: row.poster_url || '/assets/videos/video-thumb-jaga-bumi-kita.jpg',
    src: normalizeVideoUrl(rawUrl),
    localSrc: rawUrl,
    sourceType,
    sortOrder: Number(row.sort_order) || 100,
  };
}

export function mapContributorRowToUi(row = {}) {
  const nama = row.nama || 'Kontributor Echo Green';
  return {
    id: row.id,
    nama,
    inisial: row.inisial || getInitials(nama),
    role: row.role || 'Pendidik PAUD',
    instansi: row.instansi || '',
    peranKarya: row.peran_karya || 'Penulis Buku & Video',
    bio: row.bio || '',
    fotoUrl: row.foto_url || '',
    accent: row.accent || ACCENT_PALETTE[0],
    bookId: row.book_id || '',
    videoId: row.video_id || '',
    sortOrder: Number(row.sort_order) || 100,
  };
}

export function buildBookDbPayload(input = {}) {
  const judul = String(input.judul || '').trim();
  const pages = Array.isArray(input.pages) ? input.pages.filter(Boolean) : [];
  const id = input.id ? slugifyId(input.id) : slugifyId(judul);
  return {
    id,
    judul,
    subjudul: String(input.subjudul || '').trim(),
    penulis: String(input.penulis || '').trim(),
    usia: String(input.usia || 'Semua Usia').trim(),
    halaman: pages.length || Number(input.halaman) || 1,
    badge: String(input.badge || 'Cerita Alam').trim(),
    category: String(input.category || 'bumi').trim(),
    deskripsi: String(input.deskripsi || '').trim(),
    cover_url: String(input.cover || input.cover_url || pages[0] || '').trim(),
    pdf_url: String(input.pdf || input.pdf_url || '').trim(),
    pages,
    sort_order: Number(input.sortOrder ?? input.sort_order ?? 100),
    updated_at: new Date().toISOString(),
  };
}

export function buildVideoDbPayload(input = {}) {
  const judul = String(input.judul || '').trim();
  const tipe = input.tipe === 'bercerita' ? 'bercerita' : 'animasi';
  const rawUrl = String(input.src || input.video_url || '').trim();
  const sourceType = detectVideoSource(rawUrl);
  const id = input.id ? slugifyId(input.id) : slugifyId(judul);

  return {
    id,
    judul,
    subjudul: String(input.subjudul || '').trim(),
    pembuat: String(input.pembuat || '').trim(),
    kategori: String(
      input.kategori || (tipe === 'animasi' ? 'Animasi Edukasi Anak' : 'Praktik Mendongeng')
    ).trim(),
    tipe,
    kategori_label: tipe === 'animasi' ? 'Video Animasi' : 'Video Bercerita',
    durasi: String(input.durasi || '1:00 Menit').trim(),
    badge: String(input.badge || (tipe === 'animasi' ? 'Animasi' : 'Mendongeng')).trim(),
    deskripsi: String(input.deskripsi || '').trim(),
    poster_url: String(input.poster || input.poster_url || '').trim(),
    video_url: normalizeVideoUrl(rawUrl),
    source_type: sourceType,
    sort_order: Number(input.sortOrder ?? input.sort_order ?? 100),
    updated_at: new Date().toISOString(),
  };
}

export function buildContributorDbPayload(input = {}) {
  const nama = String(input.nama || '').trim();
  const id = input.id ? slugifyId(input.id) : slugifyId(nama);
  const inisial = String(input.inisial || getInitials(nama)).trim().toUpperCase();
  return {
    id,
    nama,
    inisial,
    role: String(input.role || 'Pendidik PAUD').trim(),
    instansi: String(input.instansi || '').trim(),
    peran_karya: String(input.peranKarya || input.peran_karya || 'Penulis Buku & Video').trim(),
    bio: String(input.bio || '').trim(),
    foto_url: String(input.fotoUrl || input.foto_url || '').trim(),
    accent: String(input.accent || ACCENT_PALETTE[Math.floor(Math.random() * ACCENT_PALETTE.length)]).trim(),
    book_id: String(input.bookId || input.book_id || '').trim(),
    video_id: String(input.videoId || input.video_id || '').trim(),
    sort_order: Number(input.sortOrder ?? input.sort_order ?? 100),
    updated_at: new Date().toISOString(),
  };
}

function assertSupabaseReady() {
  if (!isSupabaseConfigured() || !supabase) {
    throw new Error('Supabase belum dikonfigurasi. Mohon isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY.');
  }
}

export async function uploadMediaFile(folderPath, fileOrBlob, fileName) {
  assertSupabaseReady();
  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
  const fullPath = `${folderPath}/${Date.now()}-${safeName}`;
  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(fullPath, fileOrBlob, {
    upsert: true,
    contentType: fileOrBlob.type || undefined,
  });

  if (error) {
    throw new Error(`Gagal mengunggah file (${safeName}): ${error.message}`);
  }

  const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(fullPath);
  return data.publicUrl;
}

export async function fetchAllContent() {
  assertSupabaseReady();
  const [booksRes, videosRes, contribRes] = await Promise.all([
    supabase.from('books').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
    supabase.from('videos').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
    supabase.from('contributors').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
  ]);

  if (booksRes.error) throw booksRes.error;
  if (videosRes.error) throw videosRes.error;
  if (contribRes.error) throw contribRes.error;

  return {
    books: (booksRes.data || []).map(mapBookRowToUi),
    videos: (videosRes.data || []).map(mapVideoRowToUi),
    contributors: (contribRes.data || []).map(mapContributorRowToUi),
  };
}

async function upsertRow(table, payload) {
  assertSupabaseReady();
  const { data, error } = await supabase.from(table).upsert(payload, { onConflict: 'id' }).select().single();
  if (error) throw new Error(error.message);
  return data;
}

async function deleteRow(table, id) {
  assertSupabaseReady();
  const { error } = await supabase.from(table).delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function saveBookRecord(input) {
  const payload = buildBookDbPayload(input);
  const row = await upsertRow('books', payload);
  return mapBookRowToUi(row);
}

export async function deleteBookRecord(id) {
  await deleteRow('books', id);
}

export async function saveVideoRecord(input) {
  const payload = buildVideoDbPayload(input);
  const row = await upsertRow('videos', payload);
  return mapVideoRowToUi(row);
}

export async function deleteVideoRecord(id) {
  await deleteRow('videos', id);
}

export async function saveContributorRecord(input) {
  const payload = buildContributorDbPayload(input);
  const row = await upsertRow('contributors', payload);
  return mapContributorRowToUi(row);
}

export async function deleteContributorRecord(id) {
  await deleteRow('contributors', id);
}
