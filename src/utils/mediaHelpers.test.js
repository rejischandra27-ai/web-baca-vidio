import { describe, it, expect } from 'vitest';
import {
  slugifyId,
  detectVideoSource,
  normalizeVideoUrl,
  validateBookPayload,
  validateVideoPayload,
  validateContributorPayload,
  getInitials,
  enrichContributorWithWorks,
  isLeadContributor,
  sortContributorsForDisplay,
  splitLeadAndOtherContributors,
} from './mediaHelpers';

describe('mediaHelpers', () => {
  it('membuat slug ID aman dari judul buku atau video', () => {
    expect(slugifyId('Detektif Cilik: Pemilah Sampah!')).toBe('detektif-cilik-pemilah-sampah');
    expect(slugifyId('   ')).toMatch(/^item-\d+$/);
  });

  it('mendeteksi sumber video YouTube, Google Drive, atau MP4 langsung', () => {
    expect(detectVideoSource('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe('youtube');
    expect(detectVideoSource('https://youtu.be/dQw4w9WgXcQ?si=abc')).toBe('youtube');
    expect(detectVideoSource('https://drive.google.com/file/d/1AbCdEfGhIjK/view?usp=sharing')).toBe('gdrive');
    expect(detectVideoSource('/assets/videos/ikan-kecil-riang.mp4')).toBe('mp4');
  });

  it('mengubah link YouTube dan Google Drive menjadi URL embed yang dapat diputar', () => {
    expect(normalizeVideoUrl('https://www.youtube.com/watch?v=abc123XYZ')).toBe(
      'https://www.youtube.com/embed/abc123XYZ'
    );
    expect(normalizeVideoUrl('https://youtu.be/abc123XYZ?t=12')).toBe(
      'https://www.youtube.com/embed/abc123XYZ'
    );
    expect(normalizeVideoUrl('https://www.youtube.com/shorts/xyz987')).toBe(
      'https://www.youtube.com/embed/xyz987'
    );
    expect(
      normalizeVideoUrl('https://drive.google.com/file/d/1AbCdEfGhIjKlMnOp/view?usp=sharing')
    ).toBe('https://drive.google.com/file/d/1AbCdEfGhIjKlMnOp/preview');
    expect(normalizeVideoUrl('https://example.com/video.mp4')).toBe(
      'https://example.com/video.mp4'
    );
  });

  it('memvalidasi form buku wajib memiliki judul, penulis, cover, dan minimal 1 halaman', () => {
    expect(validateBookPayload({ judul: '', penulis: 'Bu Evi', pages: ['/p1.jpg'] }).valid).toBe(false);
    expect(validateBookPayload({ judul: 'Judul', penulis: '', pages: ['/p1.jpg'] }).valid).toBe(false);
    expect(validateBookPayload({ judul: 'Judul', penulis: 'Bu Evi', pages: [] }).valid).toBe(false);
    expect(
      validateBookPayload({
        judul: 'Judul',
        penulis: 'Bu Evi',
        cover: '/cover.jpg',
        pages: ['/p1.jpg'],
      }).valid
    ).toBe(true);
  });

  it('memvalidasi form video wajib memiliki judul, pembuat, tipe valid, dan URL video', () => {
    expect(
      validateVideoPayload({ judul: 'Video 1', pembuat: 'Ibu Ana', tipe: 'animasi', src: '' }).valid
    ).toBe(false);
    expect(
      validateVideoPayload({
        judul: 'Video 1',
        pembuat: 'Ibu Ana',
        tipe: 'salah',
        src: 'https://youtu.be/123',
      }).valid
    ).toBe(false);
    expect(
      validateVideoPayload({
        judul: 'Video 1',
        pembuat: 'Ibu Ana',
        tipe: 'bercerita',
        src: 'https://youtu.be/123',
      }).valid
    ).toBe(true);
  });

  it('memvalidasi form kontributor dan membuat inisial nama dengan benar', () => {
    expect(validateContributorPayload({ nama: '', role: 'Guru TK' }).valid).toBe(false);
    expect(validateContributorPayload({ nama: 'Evi Noviyah, S.Pd.', role: 'Guru TK' }).valid).toBe(true);
    expect(getInitials('Evi Noviyah, S.Pd.')).toBe('EN');
    expect(getInitials('Hartati')).toBe('HA');
  });

  it('menghubungkan kontributor dengan buku dan video karyanya berdasarkan ID atau nama', () => {
    const enriched = enrichContributorWithWorks(
      { id: 'evi', nama: 'Evi Noviyah, S.Pd.', bookId: 'detektif-sampah', videoId: 'animasi-detektif-sampah' },
      [{ id: 'detektif-sampah', judul: 'Detektif Cilik', penulis: 'Evi Noviyah' }],
      [
        { id: 'animasi-detektif-sampah', judul: 'Animasi', pembuat: 'Karya Evi Noviyah, S.Pd.' },
        { id: 'detektif', judul: 'Implementasi', pembuat: 'Karya Evi Noviyah' },
      ]
    );
    expect(enriched.personBooks).toHaveLength(1);
    expect(enriched.personVideos).toHaveLength(2);
  });

  it('memposisikan dosen pembina di awal dan memisahkannya dari daftar penulis lain', () => {
    const sample = [
      { id: 'evi', nama: 'Evi Noviyah, S.Pd.', peranKarya: 'Penulis Buku & Video', sortOrder: 1 },
      { id: 'ana', nama: 'Ana Tri Rahayu, S.Pd.', peranKarya: 'Penulis Buku & Video', sortOrder: 2 },
      { id: 'dr-ajat', nama: 'Dr. Ajat, S.H., M.Pd.', peranKarya: 'Dosen Pengampu & Pembina', sortOrder: 8 },
    ];

    expect(isLeadContributor(sample[2])).toBe(true);
    expect(isLeadContributor(sample[0])).toBe(false);

    const sorted = sortContributorsForDisplay(sample);
    expect(sorted.map((item) => item.id)).toEqual(['dr-ajat', 'evi', 'ana']);

    const { leadContributors, otherContributors } = splitLeadAndOtherContributors(sample);
    expect(leadContributors).toHaveLength(1);
    expect(leadContributors[0].id).toBe('dr-ajat');
    expect(otherContributors.map((item) => item.id)).toEqual(['evi', 'ana']);
  });
});
