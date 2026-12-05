import React, { useEffect, useRef, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  BookOpen,
  Upload,
  FileText,
  ArrowLeft,
  Search,
  Loader2,
} from 'lucide-react';
import { renderPdfCoverPreview, renderPdfToPageImages } from '../../utils/pdfConverter';
import { slugifyId, validateBookPayload } from '../../utils/mediaHelpers';
import { uploadMediaFile, saveBookRecord, deleteBookRecord } from '../../services/cmsService';
import DeleteConfirmModal from './DeleteConfirmModal';

const BOOK_THEMES = [
  { category: 'sampah', badge: 'Pilah Sampah', label: '♻️ Pilah Sampah' },
  { category: 'hutan', badge: 'Hutan Lestari', label: '🌲 Hutan & Udara' },
  { category: 'pohon', badge: 'Pohon Rindang', label: '🌳 Pohon & Tanaman' },
  { category: 'air', badge: 'Sungai Bersih', label: '💧 Air & Sungai' },
  { category: 'pantai', badge: 'Pantai Bersih', label: '🏖️ Pantai & Laut' },
  { category: 'bumi', badge: 'Bumi Sejuk', label: '🌍 Bumi Sejuk' },
];

const EMPTY_FORM = {
  id: '',
  judul: '',
  subjudul: '',
  penulis: '',
  usia: 'Semua Usia',
  category: 'bumi',
  badge: 'Bumi Sejuk',
  deskripsi: '',
  cover: '',
  pdf: '',
  pages: [],
  sortOrder: 100,
};

export default function BookManager({ books, onRefresh, onNotify }) {
  const [search, setSearch] = useState('');
  const [editingBook, setEditingBook] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [pdfFile, setPdfFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState('');
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const previewSeqRef = useRef(0);
  const blobUrlRef = useRef('');
  const [isSaving, setIsSaving] = useState(false);
  const [progressText, setProgressText] = useState('');
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const revokeBlobPreview = () => {
    if (blobUrlRef.current) {
      URL.revokeObjectURL(blobUrlRef.current);
      blobUrlRef.current = '';
    }
  };

  useEffect(() => () => revokeBlobPreview(), []);

  const openCreateForm = () => {
    revokeBlobPreview();
    previewSeqRef.current += 1;
    setEditingBook({ isNew: true });
    setForm({ ...EMPTY_FORM, sortOrder: books.length + 1 });
    setPdfFile(null);
    setCoverPreview('');
    setIsPreviewLoading(false);
    setFormError('');
    setProgressText('');
  };

  const openEditForm = (book) => {
    revokeBlobPreview();
    previewSeqRef.current += 1;
    setEditingBook({ isNew: false, id: book.id });
    setForm({
      id: book.id,
      judul: book.judul || '',
      subjudul: book.subjudul || '',
      penulis: book.penulis || '',
      usia: book.usia || 'Semua Usia',
      category: book.category || 'bumi',
      badge: book.badge || 'Bumi Sejuk',
      deskripsi: book.deskripsi || '',
      cover: book.cover || '',
      pdf: book.pdf || '',
      pages: Array.isArray(book.pages) ? book.pages : [],
      sortOrder: book.sortOrder || 100,
    });
    setPdfFile(null);
    setCoverPreview(book.cover || '');
    setIsPreviewLoading(false);
    setFormError('');
    setProgressText('');
  };

  const handleCloseForm = () => {
    if (isSaving) return;
    revokeBlobPreview();
    previewSeqRef.current += 1;
    setEditingBook(null);
    setIsPreviewLoading(false);
    setFormError('');
    setProgressText('');
  };

  const handlePdfChange = async (e) => {
    const file = e.target.files?.[0] || null;
    const seq = previewSeqRef.current + 1;
    previewSeqRef.current = seq;
    setPdfFile(file);
    setFormError('');

    if (!file) {
      revokeBlobPreview();
      setCoverPreview(editingBook?.isNew ? '' : form.cover || '');
      setIsPreviewLoading(false);
      return;
    }

    setIsPreviewLoading(true);
    try {
      const nextPreviewUrl = await renderPdfCoverPreview(file);
      if (previewSeqRef.current !== seq) {
        URL.revokeObjectURL(nextPreviewUrl);
        return;
      }
      revokeBlobPreview();
      blobUrlRef.current = nextPreviewUrl;
      setCoverPreview(nextPreviewUrl);
    } catch {
      if (previewSeqRef.current === seq) {
        setFormError('File PDF tidak dapat dibaca. Pastikan file PDF tidak rusak atau terkunci.');
      }
    } finally {
      if (previewSeqRef.current === seq) {
        setIsPreviewLoading(false);
      }
    }
  };

  const handleThemeSelect = (category) => {
    const found = BOOK_THEMES.find((t) => t.category === category);
    setForm((prev) => ({
      ...prev,
      category,
      badge: found ? found.badge : prev.badge,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const bookId = editingBook?.isNew ? slugifyId(form.judul) : form.id;
    let nextPages = [...form.pages];
    let nextCover = form.cover;
    let nextPdf = form.pdf;

    if (editingBook?.isNew && !pdfFile) {
      setFormError('Silakan pilih file PDF buku cerita terlebih dahulu.');
      return;
    }

    setIsSaving(true);
    try {
      if (pdfFile) {
        setProgressText('Langkah 1/3: Membaca halaman file PDF...');
        const pageImages = await renderPdfToPageImages(pdfFile, ({ current, total }) => {
          setProgressText(`Langkah 1/3: Menyiapkan halaman ${current} dari ${total} untuk tampilan per lembar...`);
        });

        const uploadedPages = [];
        for (let i = 0; i < pageImages.length; i += 1) {
          const item = pageImages[i];
          setProgressText(`Langkah 2/3: Mengunggah halaman ${i + 1} dari ${pageImages.length}...`);
          const pageUrl = await uploadMediaFile(
            `books/${bookId}/pages`,
            item.blob,
            item.fileName
          );
          uploadedPages.push(pageUrl);
        }
        nextPages = uploadedPages;

        setProgressText('Langkah 3/3: Mengunggah file PDF asli...');
        if (pdfFile.size <= 48 * 1024 * 1024) {
          nextPdf = await uploadMediaFile(`books/${bookId}/pdf`, pdfFile, pdfFile.name);
        }

        if (uploadedPages.length > 0) {
          nextCover = uploadedPages[0];
        }
      }

      const payload = {
        ...form,
        id: bookId,
        cover: nextCover || nextPages[0],
        pdf: nextPdf,
        pages: nextPages,
        halaman: nextPages.length,
      };

      const check = validateBookPayload(payload);
      if (!check.valid) {
        setFormError(check.errors.join(' '));
        setIsSaving(false);
        return;
      }

      setProgressText('Menyimpan data buku ke database...');
      await saveBookRecord(payload);
      await onRefresh();
      onNotify(
        editingBook?.isNew
          ? `Buku "${payload.judul}" berhasil ditambahkan dan siap dibaca per lembar!`
          : `Perubahan buku "${payload.judul}" berhasil disimpan!`
      );
      setEditingBook(null);
    } catch (err) {
      setFormError(err?.message || 'Maaf, gagal menyimpan buku. Silakan coba lagi.');
    } finally {
      setIsSaving(false);
      setProgressText('');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteBookRecord(deleteTarget.id);
      await onRefresh();
      onNotify(`Buku "${deleteTarget.judul}" berhasil dihapus.`);
      setDeleteTarget(null);
    } catch (err) {
      onNotify(err?.message || 'Gagal menghapus buku.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredBooks = books.filter((b) =>
    `${b.judul} ${b.penulis}`.toLowerCase().includes(search.toLowerCase())
  );

  if (editingBook) {
    return (
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#d5ead3] shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#e8f2e8] mb-6">
          <div>
            <h2 className="font-storybook text-2xl font-bold text-[#0e2b17]">
              {editingBook.isNew ? 'Tambah Buku Cerita Baru' : 'Ubah Data Buku'}
            </h2>
            <p className="text-sm text-[#406349] mt-1">
              Isi keterangan buku lalu unggah 1 file PDF. Halaman ke-1 otomatis jadi sampul dan tiap lembar siap dibaca.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCloseForm}
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#f1f6f1] hover:bg-[#e3efe3] text-[#1b4d24] text-sm font-bold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Kembali ke Daftar</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {formError && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-base font-bold text-[#0e2b17] mb-2">
                Judul Buku <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.judul}
                onChange={(e) => setForm({ ...form, judul: e.target.value })}
                placeholder="Contoh: Petualangan Menanam Pohon"
                className="w-full px-4 py-3.5 rounded-2xl border-2 border-[#d5ead3] focus:border-[#2e7d32] focus:outline-none text-base bg-[#f9fcf9]"
              />
            </div>

            <div>
              <label className="block text-base font-bold text-[#0e2b17] mb-2">
                Nama Penulis / Ibu Guru <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.penulis}
                onChange={(e) => setForm({ ...form, penulis: e.target.value })}
                placeholder="Contoh: Siti Aminah, S.Pd."
                className="w-full px-4 py-3.5 rounded-2xl border-2 border-[#d5ead3] focus:border-[#2e7d32] focus:outline-none text-base bg-[#f9fcf9]"
              />
            </div>

            <div>
              <label className="block text-base font-bold text-[#0e2b17] mb-2">
                Subjudul / Kalimat Singkat
              </label>
              <input
                type="text"
                value={form.subjudul}
                onChange={(e) => setForm({ ...form, subjudul: e.target.value })}
                placeholder="Contoh: Kisah Seru Menjaga Hutan Sekolah"
                className="w-full px-4 py-3.5 rounded-2xl border-2 border-[#d5ead3] focus:border-[#2e7d32] focus:outline-none text-base bg-[#f9fcf9]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-base font-bold text-[#0e2b17] mb-2">Tema Cerita</label>
                <select
                  value={form.category}
                  onChange={(e) => handleThemeSelect(e.target.value)}
                  className="w-full px-3.5 py-3.5 rounded-2xl border-2 border-[#d5ead3] focus:border-[#2e7d32] focus:outline-none text-base bg-[#f9fcf9]"
                >
                  {BOOK_THEMES.map((t) => (
                    <option key={t.category} value={t.category}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-base font-bold text-[#0e2b17] mb-2">Usia Anak</label>
                <input
                  type="text"
                  value={form.usia}
                  onChange={(e) => setForm({ ...form, usia: e.target.value })}
                  placeholder="Semua Usia"
                  className="w-full px-3.5 py-3.5 rounded-2xl border-2 border-[#d5ead3] focus:border-[#2e7d32] focus:outline-none text-base bg-[#f9fcf9]"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-base font-bold text-[#0e2b17] mb-2">
              Cerita Singkat / Sinopsis Buku
            </label>
            <textarea
              rows={3}
              value={form.deskripsi}
              onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
              placeholder="Tuliskan ringkasan isi buku agar anak dan guru tertarik membaca..."
              className="w-full px-4 py-3 rounded-2xl border-2 border-[#d5ead3] focus:border-[#2e7d32] focus:outline-none text-base bg-[#f9fcf9]"
            />
          </div>

          {/* FILE UPLOAD BOX (1x UPLOAD PDF -> HALAMAN 1 OTOMATIS JADI SAMPUL) */}
          <label className="block p-5 sm:p-6 rounded-2xl border-2 border-dashed border-[#81c784] bg-[#f4f9f4] hover:bg-[#eaf5ea] transition-colors cursor-pointer">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-3 text-[#1b5e20] font-bold text-base">
                  <FileText size={22} />
                  <span>
                    {editingBook.isNew ? 'Upload File PDF Buku *' : 'Ganti File PDF (Opsional)'}
                  </span>
                </div>
                <p className="text-sm text-[#406349] leading-relaxed">
                  {editingBook.isNew
                    ? 'Cukup unggah 1 file PDF. Halaman ke-1 otomatis dijadikan gambar sampul, dan semua halaman langsung disiapkan untuk dibaca per lembar.'
                    : `Saat ini ada ${form.pages.length} halaman. Biarkan kosong jika tidak mengganti isi buku. Jika mengunggah PDF baru, halaman ke-1 otomatis menjadi sampul baru.`}
                </p>
                <div className="pt-1 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#c8e6c9] text-sm font-semibold text-[#2e7d32] shadow-sm">
                  <Upload size={16} />
                  <span>{pdfFile ? pdfFile.name : 'Pilih File PDF dari Perangkat'}</span>
                </div>
              </div>

              {(coverPreview || isPreviewLoading) && (
                <div className="flex sm:flex-col items-center gap-2.5 shrink-0 bg-white p-2.5 rounded-2xl border border-[#c8e6c9] shadow-sm">
                  {isPreviewLoading ? (
                    <div className="w-20 h-24 rounded-xl bg-[#f4f9f4] flex items-center justify-center text-[#2e7d32]">
                      <Loader2 size={22} className="animate-spin" />
                    </div>
                  ) : (
                    <img
                      src={coverPreview}
                      alt="Preview sampul dari halaman 1 PDF"
                      className="w-20 h-24 object-cover rounded-xl border border-[#e0efe0]"
                    />
                  )}
                  <span className="text-[11px] font-bold text-[#1b5e20] text-center">
                    {pdfFile ? 'Sampul (Hal. 1 PDF)' : 'Sampul Saat Ini'}
                  </span>
                </div>
              )}
            </div>
            <input
              type="file"
              accept="application/pdf"
              onChange={handlePdfChange}
              className="hidden"
            />
          </label>

          {progressText && (
            <div className="p-4 rounded-2xl bg-[#e8f5e9] border border-[#81c784] flex items-center gap-3 text-[#1b5e20] font-semibold text-base">
              <Loader2 size={22} className="animate-spin shrink-0" />
              <span>{progressText}</span>
            </div>
          )}

          <div className="pt-2 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleCloseForm}
              disabled={isSaving}
              className="px-6 py-3.5 rounded-2xl bg-[#f1f6f1] hover:bg-[#e3efe3] text-[#1b4d24] font-bold text-base cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-8 py-3.5 rounded-2xl bg-[#2e7d32] hover:bg-[#1b5e20] text-white font-bold text-base shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-60"
            >
              {isSaving ? 'Sedang Menyimpan...' : 'Simpan Buku Sekarang'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ACTION BAR */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#d5ead3] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-storybook text-2xl font-bold text-[#0e2b17]">
            Daftar Buku Cerita ({books.length})
          </h2>
          <p className="text-sm text-[#406349] mt-0.5">
            Klik <b>Tambah Buku Baru</b> untuk memasukkan buku PDF, atau pilih <b>Ubah / Hapus</b> pada buku yang ada.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#2e7d32] hover:bg-[#1b5e20] text-white font-bold text-base shadow-md hover:shadow-lg transition-all cursor-pointer shrink-0"
        >
          <Plus size={20} />
          <span>Tambah Buku Baru</span>
        </button>
      </div>

      {/* SEARCH BAR */}
      <div className="relative">
        <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#406349]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari judul buku atau nama penulis..."
          className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-white border border-[#d5ead3] focus:border-[#2e7d32] focus:outline-none text-base text-[#0e2b17]"
        />
      </div>

      {/* BOOK CARDS LIST */}
      {filteredBooks.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center border border-[#d5ead3]">
          <BookOpen size={40} className="mx-auto text-[#81c784] mb-3" />
          <p className="text-lg font-bold text-[#0e2b17]">Belum ada buku yang cocok</p>
          <p className="text-sm text-[#406349] mt-1">
            Silakan ubah kata kunci pencarian atau klik tombol Tambah Buku Baru di atas.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredBooks.map((book) => (
            <div
              key={book.id}
              className="bg-white rounded-3xl p-4 sm:p-5 border border-[#d5ead3] shadow-sm flex flex-col sm:flex-row gap-4 justify-between"
            >
              <div className="flex gap-4 min-w-0">
                <img
                  src={book.cover}
                  alt={book.judul}
                  className="w-24 h-24 sm:w-28 sm:h-24 rounded-2xl object-cover border border-[#e0efe0] shrink-0 bg-[#f4f9f4]"
                />
                <div className="min-w-0">
                  <span className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#e8f5e9] text-[#2e7d32] mb-1">
                    {book.badge} • {book.halaman || book.pages?.length || 1} Hal
                  </span>
                  <h3 className="font-storybook font-bold text-lg text-[#0e2b17] leading-snug line-clamp-2">
                    {book.judul}
                  </h3>
                  <p className="text-sm text-[#406349] mt-1 truncate">Penulis: {book.penulis}</p>
                </div>
              </div>

              <div className="flex sm:flex-col gap-2 justify-end shrink-0">
                <button
                  type="button"
                  onClick={() => openEditForm(book)}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#e8f5e9] hover:bg-[#c8e6c9] text-[#1b5e20] font-bold text-sm transition-colors cursor-pointer"
                >
                  <Pencil size={16} />
                  <span>Ubah</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(book)}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 font-bold text-sm transition-colors cursor-pointer"
                >
                  <Trash2 size={16} />
                  <span>Hapus</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <DeleteConfirmModal
        isOpen={Boolean(deleteTarget)}
        itemType="Buku"
        itemTitle={deleteTarget?.judul || ''}
        isDeleting={isDeleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
