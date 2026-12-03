import React, { useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Video as VideoIcon,
  Upload,
  Link2,
  Image as ImageIcon,
  ArrowLeft,
  Search,
  Loader2,
} from 'lucide-react';
import { detectVideoSource, validateVideoPayload, slugifyId } from '../../utils/mediaHelpers';
import { uploadMediaFile, saveVideoRecord, deleteVideoRecord } from '../../services/cmsService';
import DeleteConfirmModal from './DeleteConfirmModal';

const EMPTY_VIDEO = {
  id: '',
  judul: '',
  subjudul: '',
  pembuat: '',
  tipe: 'animasi',
  durasi: '1:30 Menit',
  badge: 'Animasi 3D',
  deskripsi: '',
  poster: '',
  src: '',
  sortOrder: 100,
};

export default function VideoManager({ videos, onRefresh, onNotify }) {
  const [filterTipe, setFilterTipe] = useState('all');
  const [search, setSearch] = useState('');
  const [editingVideo, setEditingVideo] = useState(null);
  const [form, setForm] = useState(EMPTY_VIDEO);
  const [inputMode, setInputMode] = useState('link'); // 'upload' | 'link'
  const [videoFile, setVideoFile] = useState(null);
  const [posterFile, setPosterFile] = useState(null);
  const [posterPreview, setPosterPreview] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [progressText, setProgressText] = useState('');
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const openCreateForm = () => {
    setEditingVideo({ isNew: true });
    setForm({ ...EMPTY_VIDEO, sortOrder: videos.length + 1 });
    setInputMode('link');
    setVideoFile(null);
    setPosterFile(null);
    setPosterPreview('');
    setFormError('');
  };

  const openEditForm = (video) => {
    setEditingVideo({ isNew: false, id: video.id });
    setForm({
      id: video.id,
      judul: video.judul || '',
      subjudul: video.subjudul || '',
      pembuat: video.pembuat || '',
      tipe: video.tipe === 'bercerita' ? 'bercerita' : 'animasi',
      durasi: video.durasi || '1:30 Menit',
      badge: video.badge || '',
      deskripsi: video.deskripsi || '',
      poster: video.poster || '',
      src: video.src || '',
      sortOrder: video.sortOrder || 100,
    });
    setInputMode(detectVideoSource(video.src) === 'mp4' ? 'upload' : 'link');
    setVideoFile(null);
    setPosterFile(null);
    setPosterPreview(video.poster || '');
    setFormError('');
  };

  const handlePosterChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPosterFile(file);
    setPosterPreview(URL.createObjectURL(file));
  };

  const handleVideoFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) {
      setFormError(
        'Ukuran file video lebih dari 50 MB. Untuk video panjang, silakan unggah ke YouTube/Google Drive lalu pilih menu "Tempel Link Video".'
      );
      return;
    }
    setFormError('');
    setVideoFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const videoId = editingVideo?.isNew ? slugifyId(form.judul) : form.id;
    let finalVideoUrl = form.src;
    let finalPosterUrl = form.poster;

    setIsSaving(true);
    try {
      if (inputMode === 'upload' && videoFile) {
        setProgressText('Mengunggah file video MP4 ke server...');
        finalVideoUrl = await uploadMediaFile(`videos/${videoId}`, videoFile, videoFile.name);
      }

      if (posterFile) {
        setProgressText('Mengunggah gambar sampul video...');
        finalPosterUrl = await uploadMediaFile(`videos/${videoId}/poster`, posterFile, posterFile.name);
      }

      if (!finalPosterUrl) {
        finalPosterUrl = '/assets/videos/video-thumb-jaga-bumi-kita.jpg';
      }

      const payload = {
        ...form,
        id: videoId,
        src: finalVideoUrl,
        poster: finalPosterUrl,
        badge: form.badge || (form.tipe === 'animasi' ? 'Video Animasi' : 'Mendongeng'),
      };

      const check = validateVideoPayload(payload);
      if (!check.valid) {
        setFormError(check.errors.join(' '));
        setIsSaving(false);
        return;
      }

      setProgressText('Menyimpan data video...');
      await saveVideoRecord(payload);
      await onRefresh();
      onNotify(
        editingVideo?.isNew
          ? `Video "${payload.judul}" berhasil ditambahkan!`
          : `Perubahan video "${payload.judul}" berhasil disimpan!`
      );
      setEditingVideo(null);
    } catch (err) {
      setFormError(err?.message || 'Gagal menyimpan video. Silakan periksa kembali isian Anda.');
    } finally {
      setIsSaving(false);
      setProgressText('');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteVideoRecord(deleteTarget.id);
      await onRefresh();
      onNotify(`Video "${deleteTarget.judul}" berhasil dihapus.`);
      setDeleteTarget(null);
    } catch (err) {
      onNotify(err?.message || 'Gagal menghapus video.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredVideos = videos.filter((v) => {
    const matchType = filterTipe === 'all' || v.tipe === filterTipe;
    const matchQuery = `${v.judul} ${v.pembuat}`.toLowerCase().includes(search.toLowerCase());
    return matchType && matchQuery;
  });

  if (editingVideo) {
    return (
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#d5ead3] shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#e8f2e8] mb-6">
          <div>
            <h2 className="font-storybook text-2xl font-bold text-[#0e2b17]">
              {editingVideo.isNew ? 'Tambah Video Edukasi Baru' : 'Ubah Data Video'}
            </h2>
            <p className="text-sm text-[#406349] mt-1">
              Pilih jenis video (Animasi atau Bercerita), lalu tempel link YouTube/Google Drive atau upload file MP4.
            </p>
          </div>
          <button
            type="button"
            onClick={() => !isSaving && setEditingVideo(null)}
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
                Judul Video <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.judul}
                onChange={(e) => setForm({ ...form, judul: e.target.value })}
                placeholder="Contoh: Mendongeng Bersama Anak PAUD"
                className="w-full px-4 py-3.5 rounded-2xl border-2 border-[#d5ead3] focus:border-[#2e7d32] focus:outline-none text-base bg-[#f9fcf9]"
              />
            </div>

            <div>
              <label className="block text-base font-bold text-[#0e2b17] mb-2">
                Nama Pembuat / Ibu Guru <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.pembuat}
                onChange={(e) => setForm({ ...form, pembuat: e.target.value })}
                placeholder="Contoh: Karya Ibu Hartati"
                className="w-full px-4 py-3.5 rounded-2xl border-2 border-[#d5ead3] focus:border-[#2e7d32] focus:outline-none text-base bg-[#f9fcf9]"
              />
            </div>

            <div>
              <label className="block text-base font-bold text-[#0e2b17] mb-2">
                Kategori Video <span className="text-red-500">*</span>
              </label>
              <select
                value={form.tipe}
                onChange={(e) => setForm({ ...form, tipe: e.target.value })}
                className="w-full px-4 py-3.5 rounded-2xl border-2 border-[#d5ead3] focus:border-[#2e7d32] focus:outline-none text-base bg-[#f9fcf9]"
              >
                <option value="animasi">Video Animasi</option>
                <option value="bercerita">Video Bercerita / Mendongeng</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-base font-bold text-[#0e2b17] mb-2">Durasi</label>
                <input
                  type="text"
                  value={form.durasi}
                  onChange={(e) => setForm({ ...form, durasi: e.target.value })}
                  placeholder="Contoh: 2:15 Menit"
                  className="w-full px-3.5 py-3.5 rounded-2xl border-2 border-[#d5ead3] focus:border-[#2e7d32] focus:outline-none text-base bg-[#f9fcf9]"
                />
              </div>

              <div>
                <label className="block text-base font-bold text-[#0e2b17] mb-2">Label Singkat</label>
                <input
                  type="text"
                  value={form.badge}
                  onChange={(e) => setForm({ ...form, badge: e.target.value })}
                  placeholder="Animasi 3D / Praktik Kelas"
                  className="w-full px-3.5 py-3.5 rounded-2xl border-2 border-[#d5ead3] focus:border-[#2e7d32] focus:outline-none text-base bg-[#f9fcf9]"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-base font-bold text-[#0e2b17] mb-2">
              Deskripsi Singkat Video
            </label>
            <textarea
              rows={2}
              value={form.deskripsi}
              onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
              placeholder="Ceritakan isi kegiatan atau pesan moral di dalam video..."
              className="w-full px-4 py-3 rounded-2xl border-2 border-[#d5ead3] focus:border-[#2e7d32] focus:outline-none text-base bg-[#f9fcf9]"
            />
          </div>

          {/* 2 CARA MASUKKAN VIDEO */}
          <div className="p-5 rounded-2xl bg-[#f4f9f4] border border-[#d5ead3] space-y-4">
            <label className="block text-base font-bold text-[#0e2b17]">
              Sumber Video <span className="text-red-500">*</span>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setInputMode('link')}
                className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                  inputMode === 'link'
                    ? 'bg-white border-[#2e7d32] shadow-sm'
                    : 'bg-white/60 border-[#d5ead3] hover:bg-white'
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-[#0e2b17] text-base">
                  <Link2 size={18} className="text-[#2e7d32]" />
                  <span>Cara 1: Tempel Link Video</span>
                </div>
                <p className="text-xs text-[#406349] mt-1">
                  Cocok untuk video panjang (&gt; 50 MB) dari YouTube atau Google Drive.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setInputMode('upload')}
                className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                  inputMode === 'upload'
                    ? 'bg-white border-[#2e7d32] shadow-sm'
                    : 'bg-white/60 border-[#d5ead3] hover:bg-white'
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-[#0e2b17] text-base">
                  <Upload size={18} className="text-[#2e7d32]" />
                  <span>Cara 2: Upload File MP4</span>
                </div>
                <p className="text-xs text-[#406349] mt-1">
                  Cocok untuk video pendek dari HP/laptop (maksimal 50 MB).
                </p>
              </button>
            </div>

            {inputMode === 'link' ? (
              <div>
                <input
                  type="url"
                  value={form.src}
                  onChange={(e) => setForm({ ...form, src: e.target.value })}
                  placeholder="Tempel link YouTube (https://youtu.be/...) atau Google Drive di sini"
                  className="w-full px-4 py-3.5 rounded-2xl border-2 border-[#d5ead3] focus:border-[#2e7d32] focus:outline-none text-base bg-white"
                />
              </div>
            ) : (
              <label className="block p-4 rounded-2xl border-2 border-dashed border-[#81c784] bg-white cursor-pointer">
                <div className="flex items-center gap-2 text-sm font-bold text-[#2e7d32]">
                  <Upload size={18} />
                  <span>
                    {videoFile
                      ? `File terpilih: ${videoFile.name}`
                      : form.src
                      ? 'Video MP4 sudah tersimpan (klik jika ingin mengganti)'
                      : 'Klik untuk memilih file video (.mp4)'}
                  </span>
                </div>
                <input
                  type="file"
                  accept="video/mp4,video/webm"
                  onChange={handleVideoFileChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          {/* THUMBNAIL OPSIONAL */}
          <label className="block p-5 rounded-2xl border-2 border-dashed border-[#c8e6c9] bg-[#f9fcf9] hover:bg-[#f1f6f1] cursor-pointer">
            <div className="flex items-center gap-2 text-base font-bold text-[#1b5e20] mb-1">
              <ImageIcon size={20} />
              <span>Gambar Sampul / Thumbnail Video (Opsional)</span>
            </div>
            <p className="text-sm text-[#406349] mb-3">
              Jika belum punya gambar thumbnail, sistem otomatis memakai gambar default Echo Green.
            </p>
            <div className="flex items-center gap-3">
              {posterPreview && (
                <img
                  src={posterPreview}
                  alt="Preview poster"
                  className="w-20 h-12 object-cover rounded-lg border border-[#c8e6c9]"
                />
              )}
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#c8e6c9] text-sm font-semibold text-[#2e7d32]">
                <Upload size={16} />
                <span>{posterFile ? posterFile.name : 'Pilih Gambar JPG/PNG'}</span>
              </span>
            </div>
            <input type="file" accept="image/*" onChange={handlePosterChange} className="hidden" />
          </label>

          {progressText && (
            <div className="p-4 rounded-2xl bg-[#e8f5e9] border border-[#81c784] flex items-center gap-3 text-[#1b5e20] font-semibold">
              <Loader2 size={20} className="animate-spin shrink-0" />
              <span>{progressText}</span>
            </div>
          )}

          <div className="pt-2 flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={() => !isSaving && setEditingVideo(null)}
              className="px-6 py-3.5 rounded-2xl bg-[#f1f6f1] hover:bg-[#e3efe3] text-[#1b4d24] font-bold text-base cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-8 py-3.5 rounded-2xl bg-[#2e7d32] hover:bg-[#1b5e20] text-white font-bold text-base shadow-md cursor-pointer disabled:opacity-60"
            >
              {isSaving ? 'Sedang Menyimpan...' : 'Simpan Video Sekarang'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#d5ead3] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-storybook text-2xl font-bold text-[#0e2b17]">
            Daftar Video Edukasi ({videos.length})
          </h2>
          <p className="text-sm text-[#406349] mt-0.5">
            Kelola koleksi <b>Video Animasi</b> dan <b>Video Bercerita</b> dengan mudah.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#2e7d32] hover:bg-[#1b5e20] text-white font-bold text-base shadow-md cursor-pointer shrink-0"
        >
          <Plus size={20} />
          <span>Tambah Video Baru</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#406349]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari judul video atau nama pembuat..."
            className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-white border border-[#d5ead3] focus:border-[#2e7d32] focus:outline-none text-base"
          />
        </div>

        <div className="inline-flex p-1.5 rounded-2xl bg-white border border-[#d5ead3] gap-1">
          {[
            { id: 'all', label: 'Semua' },
            { id: 'animasi', label: 'Video Animasi' },
            { id: 'bercerita', label: 'Video Bercerita' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterTipe(tab.id)}
              className={`px-4 py-2 rounded-xl text-sm font-bold cursor-pointer transition-colors ${
                filterTipe === tab.id
                  ? 'bg-[#2e7d32] text-white'
                  : 'text-[#1b4d24] hover:bg-[#f1f6f1]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {filteredVideos.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center border border-[#d5ead3]">
          <VideoIcon size={40} className="mx-auto text-[#81c784] mb-3" />
          <p className="text-lg font-bold text-[#0e2b17]">Belum ada video yang cocok</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredVideos.map((video) => (
            <div
              key={video.id}
              className="bg-white rounded-3xl p-4 sm:p-5 border border-[#d5ead3] shadow-sm flex flex-col sm:flex-row gap-4 justify-between"
            >
              <div className="flex gap-4 min-w-0">
                <img
                  src={video.poster}
                  alt={video.judul}
                  className="w-28 h-20 rounded-2xl object-cover border border-[#e0efe0] shrink-0 bg-black"
                />
                <div className="min-w-0">
                  <span className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#e8f5e9] text-[#2e7d32] mb-1">
                    {video.tipe === 'animasi' ? 'Video Animasi' : 'Video Bercerita'} • {video.durasi}
                  </span>
                  <h3 className="font-storybook font-bold text-base text-[#0e2b17] leading-snug line-clamp-2">
                    {video.judul}
                  </h3>
                  <p className="text-sm text-[#406349] mt-1 truncate">{video.pembuat}</p>
                </div>
              </div>

              <div className="flex sm:flex-col gap-2 justify-end shrink-0">
                <button
                  type="button"
                  onClick={() => openEditForm(video)}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#e8f5e9] hover:bg-[#c8e6c9] text-[#1b5e20] font-bold text-sm cursor-pointer"
                >
                  <Pencil size={16} />
                  <span>Ubah</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(video)}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 font-bold text-sm cursor-pointer"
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
        itemType="Video"
        itemTitle={deleteTarget?.judul || ''}
        isDeleting={isDeleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
