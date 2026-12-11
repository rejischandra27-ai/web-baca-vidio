import { describe, it, expect } from 'vitest';
import {
  mapBookRowToUi,
  mapVideoRowToUi,
  mapContributorRowToUi,
  buildBookDbPayload,
  buildVideoDbPayload,
  buildContributorDbPayload,
  repairBookPageUrl,
} from './cmsService';

describe('cmsService data mapping', () => {
  it('memetakan baris database buku ke format UI dengan aman', () => {
    const ui = mapBookRowToUi({
      id: 'uji-buku',
      judul: 'Buku Uji',
      subjudul: 'Subjudul Uji',
      penulis: 'Ibu Guru',
      usia: 'Usia 4-6 Tahun',
      halaman: 10,
      badge: 'Pohon Rindang',
      category: 'pohon',
      deskripsi: 'Deskripsi singkat',
      cover_url: 'https://cdn.example.com/cover.jpg',
      pdf_url: 'https://cdn.example.com/book.pdf',
      pages: ['https://cdn.example.com/p1.jpg', 'https://cdn.example.com/p2.jpg'],
      sort_order: 8,
    });

    expect(ui.id).toBe('uji-buku');
    expect(ui.cover).toBe('https://cdn.example.com/cover.jpg');
    expect(ui.pdf).toBe('https://cdn.example.com/book.pdf');
    expect(ui.total).toBe(2);
    expect(ui.pages).toHaveLength(2);
    expect(ui.sinopsis).toBe('Deskripsi singkat');
  });

  it('memetakan baris database video ke format UI termasuk sumber YouTube/Drive', () => {
    const ui = mapVideoRowToUi({
      id: 'video-yt',
      judul: 'Video Alam',
      subjudul: 'Belajar Menanam',
      pembuat: 'Ibu Wilda',
      kategori: 'Mendongeng',
      tipe: 'bercerita',
      kategori_label: 'Video Bercerita',
      durasi: '5:00 Menit',
      badge: 'Mendongeng',
      deskripsi: 'Video mendongeng di taman.',
      poster_url: 'https://cdn.example.com/poster.jpg',
      video_url: 'https://www.youtube.com/watch?v=abc123XYZ',
      source_type: 'youtube',
      sort_order: 15,
    });

    expect(ui.src).toBe('https://www.youtube.com/embed/abc123XYZ');
    expect(ui.sourceType).toBe('youtube');
    expect(ui.kategoriLabel).toBe('Video Bercerita');
    expect(ui.poster).toBe('https://cdn.example.com/poster.jpg');
  });

  it('memetakan baris database kontributor ke format UI dengan inisial otomatis', () => {
    const ui = mapContributorRowToUi({
      id: 'guru-baru',
      nama: 'Siti Aminah, S.Pd.',
      inisial: '',
      role: 'Guru TK B',
      instansi: 'TK Melati',
      peran_karya: 'Penulis Buku',
      bio: 'Aktif membuat buku anak.',
      foto_url: '',
      accent: '',
      book_id: 'uji-buku',
      video_id: '',
      sort_order: 8,
    });

    expect(ui.inisial).toBe('SA');
    expect(ui.peranKarya).toBe('Penulis Buku');
    expect(ui.bookId).toBe('uji-buku');
    expect(ui.accent).toContain('from-');
  });

  it('membentuk payload insert/update ke database dengan field yang bersih', () => {
    const bookPayload = buildBookDbPayload({
      id: 'cerita-pohon',
      judul: ' Cerita Pohon ',
      penulis: ' Ibu Ani ',
      cover: 'https://cdn/cover.jpg',
      pages: ['https://cdn/1.jpg', 'https://cdn/2.jpg'],
    });
    expect(bookPayload.id).toBe('cerita-pohon');
    expect(bookPayload.judul).toBe('Cerita Pohon');
    expect(bookPayload.halaman).toBe(2);
    expect(bookPayload.cover_url).toBe('https://cdn/cover.jpg');

    const videoPayload = buildVideoDbPayload({
      id: 'vid-1',
      judul: 'Video Baru',
      pembuat: 'Ibu Ani',
      tipe: 'animasi',
      src: 'https://youtu.be/xyz789',
    });
    expect(videoPayload.source_type).toBe('youtube');
    expect(videoPayload.video_url).toBe('https://www.youtube.com/embed/xyz789');
    expect(videoPayload.kategori_label).toBe('Video Animasi');

    const contribPayload = buildContributorDbPayload({
      nama: 'Budi Santoso',
      role: 'Ilustrator',
    });
    expect(contribPayload.id).toBe('budi-santoso');
    expect(contribPayload.inisial).toBe('BS');
  });

  it('mengalihkan URL halaman 18 Rara & Bimo yang rusak ke aset lokal utuh tanpa mengubah halaman lain', () => {
    const brokenPage18 =
      'https://ejwptoazkldxzhlnnngt.supabase.co/storage/v1/object/public/echo-green-media/books/rara-dan-bimo/pages/1796782492081-page_18.jpg';
    const normalPage17 =
      'https://ejwptoazkldxzhlnnngt.supabase.co/storage/v1/object/public/echo-green-media/books/rara-dan-bimo/pages/1796782491731-page_17.jpg';

    expect(repairBookPageUrl(brokenPage18)).toBe('/assets/books/rara-bimo/page_18.jpg');
    expect(repairBookPageUrl(normalPage17)).toBe(normalPage17);

    const ui = mapBookRowToUi({
      id: 'rara-dan-bimo',
      judul: 'Rara dan Bimo Sedih Karena Asap Pekat',
      penulis: 'Ana Tri Rahayu, S.Pd.',
      pages: [normalPage17, brokenPage18],
    });
    expect(ui.pages).toEqual([normalPage17, '/assets/books/rara-bimo/page_18.jpg']);
  });
});
