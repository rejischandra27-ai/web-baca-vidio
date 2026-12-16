/**
 * Utilitas validasi, slug, inisial, dan normalisasi URL media untuk Echo Green.
 */

export function slugifyId(text = '') {
  const slug = String(text)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return slug || `item-${Date.now()}`;
}

export function getInitials(name = '') {
  const cleaned = String(name)
    .replace(/,.*$/, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (cleaned.length === 0) return 'EG';
  if (cleaned.length === 1) return cleaned[0].slice(0, 2).toUpperCase();
  return `${cleaned[0][0]}${cleaned[1][0]}`.toUpperCase();
}

export function detectVideoSource(url = '') {
  const trimmed = String(url).trim();
  if (/youtube\.com|youtu\.be/i.test(trimmed)) return 'youtube';
  if (/drive\.google\.com/i.test(trimmed)) return 'gdrive';
  return 'mp4';
}

export function normalizeVideoUrl(url = '') {
  const trimmed = String(url).trim();
  if (!trimmed) return '';

  const source = detectVideoSource(trimmed);
  if (source === 'youtube') {
    const patterns = [
      /youtu\.be\/([a-zA-Z0-9_-]+)/,
      /youtube\.com\/watch\?.*v=([a-zA-Z0-9_-]+)/,
      /youtube\.com\/embed\/([a-zA-Z0-9_-]+)/,
      /youtube\.com\/shorts\/([a-zA-Z0-9_-]+)/,
    ];
    for (const pattern of patterns) {
      const match = trimmed.match(pattern);
      if (match?.[1]) {
        return `https://www.youtube.com/embed/${match[1]}`;
      }
    }
  }

  if (source === 'gdrive') {
    const match = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
    if (match?.[1]) {
      return `https://drive.google.com/file/d/${match[1]}/preview`;
    }
    const idParam = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (idParam?.[1]) {
      return `https://drive.google.com/file/d/${idParam[1]}/preview`;
    }
  }

  return trimmed;
}

export function validateBookPayload(book = {}) {
  const errors = [];
  if (!String(book.judul || '').trim()) {
    errors.push('Judul buku wajib diisi.');
  }
  if (!String(book.penulis || '').trim()) {
    errors.push('Nama penulis / guru wajib diisi.');
  }
  const hasPages = Array.isArray(book.pages) && book.pages.length > 0;
  if (!hasPages) {
    errors.push('File PDF atau halaman buku wajib tersedia minimal 1 halaman.');
  }
  if (!String(book.cover || book.cover_url || '').trim() && !hasPages) {
    errors.push('Gambar sampul (cover) wajib tersedia.');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function validateVideoPayload(video = {}) {
  const errors = [];
  if (!String(video.judul || '').trim()) {
    errors.push('Judul video wajib diisi.');
  }
  if (!String(video.pembuat || '').trim()) {
    errors.push('Nama pembuat / guru wajib diisi.');
  }
  if (!['animasi', 'bercerita'].includes(video.tipe)) {
    errors.push('Kategori video harus Video Animasi atau Video Bercerita.');
  }
  if (!String(video.src || video.video_url || '').trim()) {
    errors.push('File video atau link video wajib diisi.');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

export function matchesCreatorName(sourceName = '', creatorName = '') {
  const cleanCreator = String(creatorName)
    .toLowerCase()
    .replace(/,.*$/, '')
    .replace(/^(ibu|bapak|karya)\s+/i, '')
    .trim();
  if (!cleanCreator) return false;
  const firstTwoWords = cleanCreator.split(/\s+/).slice(0, 2).join(' ');
  return String(sourceName).toLowerCase().includes(firstTwoWords);
}

export function enrichContributorWithWorks(person = {}, books = [], videos = []) {
  const personBooks = books.filter(
    (b) => b.id === person.bookId || matchesCreatorName(b.penulis, person.nama)
  );
  const personVideos = videos.filter(
    (v) => v.id === person.videoId || matchesCreatorName(v.pembuat, person.nama)
  );

  return {
    ...person,
    personBooks,
    personVideos,
  };
}

export function isLeadContributor(person = {}) {
  return (
    person?.id === 'dr-ajat' ||
    /dosen|pembina/i.test(String(person?.peranKarya || person?.peran_karya || ''))
  );
}

export function sortContributorsForDisplay(contributors = []) {
  return [...contributors]
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      const aLead = isLeadContributor(a.item) ? 0 : 1;
      const bLead = isLeadContributor(b.item) ? 0 : 1;
      if (aLead !== bLead) return aLead - bLead;

      const aOrder = Number(a.item?.sortOrder ?? 100);
      const bOrder = Number(b.item?.sortOrder ?? 100);
      if (aOrder !== bOrder) return aOrder - bOrder;

      return a.index - b.index;
    })
    .map(({ item }) => item);
}

export function splitLeadAndOtherContributors(contributors = []) {
  const sorted = sortContributorsForDisplay(contributors);
  return {
    leadContributors: sorted.filter((person) => isLeadContributor(person)),
    otherContributors: sorted.filter((person) => !isLeadContributor(person)),
  };
}

export function validateContributorPayload(contributor = {}) {
  const errors = [];
  if (!String(contributor.nama || '').trim()) {
    errors.push('Nama lengkap kontributor wajib diisi.');
  }
  if (!String(contributor.role || '').trim()) {
    errors.push('Jabatan atau peran pendidik wajib diisi.');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
