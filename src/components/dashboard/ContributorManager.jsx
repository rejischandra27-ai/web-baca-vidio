import React, { useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Users,
  Upload,
  ArrowLeft,
  Search,
  Loader2,
  Image as ImageIcon,
} from 'lucide-react';
import { slugifyId, getInitials, validateContributorPayload } from '../../utils/mediaHelpers';
import {
  uploadMediaFile,
  saveContributorRecord,
  deleteContributorRecord,
} from '../../services/cmsService';
import DeleteConfirmModal from './DeleteConfirmModal';

const EMPTY_CONTRIBUTOR = {
  id: '',
  nama: '',
  role: '',
  instansi: '',
  peranKarya: 'Penulis Buku & Video',
  bio: '',
  fotoUrl: '',
  bookId: '',
  videoId: '',
  sortOrder: 100,
};

export default function ContributorManager({ contributors, books, videos, onRefresh, onNotify }) {
  const [search, setSearch] = useState('');
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(EMPTY_CONTRIBUTOR);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const openCreateForm = () => {
    setEditingItem({ isNew: true });
    setForm({ ...EMPTY_CONTRIBUTOR, sortOrder: contributors.length + 1 });
    setPhotoFile(null);
    setPhotoPreview('');
    setFormError('');
  };

  const openEditForm = (person) => {
    setEditingItem({ isNew: false, id: person.id });
    setForm({
      id: person.id,
      nama: person.nama || '',
      role: person.role || '',
      instansi: person.instansi || '',
      peranKarya: person.peranKarya || 'Penulis Buku & Video',
      bio: person.bio || '',
      fotoUrl: person.fotoUrl || '',
      bookId: person.bookId || '',
      videoId: person.videoId || '',
      sortOrder: person.sortOrder || 100,
    });
    setPhotoFile(null);
    setPhotoPreview(person.fotoUrl || '');
    setFormError('');
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const check = validateContributorPayload(form);
    if (!check.valid) {
      setFormError(check.errors.join(' '));
      return;
    }

    const contribId = editingItem?.isNew ? slugifyId(form.nama) : form.id;
    setIsSaving(true);
    try {
      let nextFotoUrl = form.fotoUrl;
      if (photoFile) {
        nextFotoUrl = await uploadMediaFile(
          `contributors/${contribId}`,
          photoFile,
          photoFile.name
        );
      }

      const payload = {
        ...form,
        id: contribId,
        inisial: getInitials(form.nama),
        fotoUrl: nextFotoUrl,
      };

      await saveContributorRecord(payload);
      await onRefresh();
      onNotify(
        editingItem?.isNew
          ? `Kontributor "${payload.nama}" berhasil ditambahkan!`
          : `Profil "${payload.nama}" berhasil diperbarui!`
      );
      setEditingItem(null);
    } catch (err) {
      setFormError(err?.message || 'Gagal menyimpan data kontributor.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteContributorRecord(deleteTarget.id);
      await onRefresh();
      onNotify(`Kontributor "${deleteTarget.nama}" berhasil dihapus.`);
      setDeleteTarget(null);
    } catch (err) {
      onNotify(err?.message || 'Gagal menghapus kontributor.', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  const filtered = contributors.filter((c) =>
    `${c.nama} ${c.instansi} ${c.role}`.toLowerCase().includes(search.toLowerCase())
  );

  if (editingItem) {
    return (
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#d5ead3] shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#e8f2e8] mb-6">
          <div>
            <h2 className="font-storybook text-2xl font-bold text-[#0e2b17]">
              {editingItem.isNew ? 'Tambah Kontributor Baru' : 'Ubah Profil Kontributor'}
            </h2>
            <p className="text-sm text-[#406349] mt-1">
              Profil ini akan tampil di Halaman Kontributor (penulis buku dan pembuat video).
            </p>
          </div>
          <button
            type="button"
            onClick={() => !isSaving && setEditingItem(null)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#f1f6f1] hover:bg-[#e3efe3] text-[#1b4d24] text-sm font-bold cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Kembali ke Daftar</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {formError && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-sm font-semibold">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-base font-bold text-[#0e2b17] mb-2">
                Nama Lengkap &amp; Gelar <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.nama}
                onChange={(e) => setForm({ ...form, nama: e.target.value })}
                placeholder="Contoh: Siti Aminah, S.Pd."
                className="w-full px-4 py-3.5 rounded-2xl border-2 border-[#d5ead3] focus:border-[#2e7d32] focus:outline-none text-base bg-[#f9fcf9]"
              />
            </div>

            <div>
              <label className="block text-base font-bold text-[#0e2b17] mb-2">
                Jabatan / Peran Pendidik <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                placeholder="Contoh: Guru TK B / Kepala Sekolah"
                className="w-full px-4 py-3.5 rounded-2xl border-2 border-[#d5ead3] focus:border-[#2e7d32] focus:outline-none text-base bg-[#f9fcf9]"
              />
            </div>

            <div>
              <label className="block text-base font-bold text-[#0e2b17] mb-2">
                Sekolah / Instansi
              </label>
              <input
                type="text"
                value={form.instansi}
                onChange={(e) => setForm({ ...form, instansi: e.target.value })}
                placeholder="Contoh: TK Islam Al Falah"
                className="w-full px-4 py-3.5 rounded-2xl border-2 border-[#d5ead3] focus:border-[#2e7d32] focus:outline-none text-base bg-[#f9fcf9]"
              />
            </div>

            <div>
              <label className="block text-base font-bold text-[#0e2b17] mb-2">
                Kontribusi Karya
              </label>
              <select
                value={form.peranKarya}
                onChange={(e) => setForm({ ...form, peranKarya: e.target.value })}
                className="w-full px-4 py-3.5 rounded-2xl border-2 border-[#d5ead3] focus:border-[#2e7d32] focus:outline-none text-base bg-[#f9fcf9]"
              >
                <option value="Penulis Buku & Video">Penulis Buku &amp; Video</option>
                <option value="Penulis Buku">Penulis Buku</option>
                <option value="Pembuat Video">Pembuat Video</option>
                <option value="Dosen Pengampu & Pembina">Dosen Pengampu &amp; Pembina</option>
              </select>
            </div>

            <div>
              <label className="block text-base font-bold text-[#0e2b17] mb-2">
                Tautkan Buku Karya Utama (Opsional)
              </label>
              <select
                value={form.bookId}
                onChange={(e) => setForm({ ...form, bookId: e.target.value })}
                className="w-full px-4 py-3.5 rounded-2xl border-2 border-[#d5ead3] focus:border-[#2e7d32] focus:outline-none text-base bg-[#f9fcf9]"
              >
                <option value="">-- Tidak dipilih / Otomatis sesuai nama --</option>
                {books.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.judul}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-base font-bold text-[#0e2b17] mb-2">
                Tautkan Video Karya Utama (Opsional)
              </label>
              <select
                value={form.videoId}
                onChange={(e) => setForm({ ...form, videoId: e.target.value })}
                className="w-full px-4 py-3.5 rounded-2xl border-2 border-[#d5ead3] focus:border-[#2e7d32] focus:outline-none text-base bg-[#f9fcf9]"
              >
                <option value="">-- Tidak dipilih / Otomatis sesuai nama --</option>
                {videos.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.judul}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-base font-bold text-[#0e2b17] mb-2">
              Profil / Bio Singkat
            </label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Tuliskan deskripsi singkat pengalaman atau karya pendidik..."
              className="w-full px-4 py-3 rounded-2xl border-2 border-[#d5ead3] focus:border-[#2e7d32] focus:outline-none text-base bg-[#f9fcf9]"
            />
          </div>

          <label className="block p-5 rounded-2xl border-2 border-dashed border-[#c8e6c9] bg-[#f9fcf9] hover:bg-[#f1f6f1] cursor-pointer">
            <div className="flex items-center gap-2 text-base font-bold text-[#1b5e20] mb-1">
              <ImageIcon size={20} />
              <span>Foto Profil (Opsional)</span>
            </div>
            <p className="text-sm text-[#406349] mb-3">
              Jika tidak mengunggah foto, akan tampil inisial nama yang rapi secara otomatis.
            </p>
            <div className="flex items-center gap-3">
              {photoPreview && (
                <img
                  src={photoPreview}
                  alt="Preview profil"
                  className="w-14 h-14 object-cover object-top rounded-xl border border-[#c8e6c9]"
                />
              )}
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#c8e6c9] text-sm font-semibold text-[#2e7d32]">
                <Upload size={16} />
                <span>{photoFile ? photoFile.name : 'Pilih Foto JPG/PNG'}</span>
              </span>
            </div>
            <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
          </label>

          <div className="pt-2 flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={() => !isSaving && setEditingItem(null)}
              className="px-6 py-3.5 rounded-2xl bg-[#f1f6f1] hover:bg-[#e3efe3] text-[#1b4d24] font-bold text-base cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-[#2e7d32] hover:bg-[#1b5e20] text-white font-bold text-base shadow-md cursor-pointer disabled:opacity-60"
            >
              {isSaving && <Loader2 size={18} className="animate-spin" />}
              <span>{isSaving ? 'Menyimpan...' : 'Simpan Kontributor'}</span>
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
            Daftar Kontributor ({contributors.length})
          </h2>
          <p className="text-sm text-[#406349] mt-0.5">
            Daftar penulis buku dan pembuat video yang tampil di Halaman Kontributor.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#2e7d32] hover:bg-[#1b5e20] text-white font-bold text-base shadow-md cursor-pointer shrink-0"
        >
          <Plus size={20} />
          <span>Tambah Kontributor</span>
        </button>
      </div>

      <div className="relative">
        <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#406349]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari nama guru atau instansi..."
          className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-white border border-[#d5ead3] focus:border-[#2e7d32] focus:outline-none text-base"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center border border-[#d5ead3]">
          <Users size={40} className="mx-auto text-[#81c784] mb-3" />
          <p className="text-lg font-bold text-[#0e2b17]">Belum ada kontributor yang cocok</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((person) => (
            <div
              key={person.id}
              className="bg-white rounded-3xl p-5 border border-[#d5ead3] shadow-sm flex flex-col sm:flex-row gap-4 justify-between"
            >
              <div className="flex gap-4 min-w-0">
                {person.fotoUrl ? (
                  <img
                    src={person.fotoUrl}
                    alt={person.nama}
                    className="w-16 h-16 rounded-2xl object-cover object-top border border-[#c8e6c9] shrink-0"
                  />
                ) : (
                  <div
                    className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${person.accent || 'from-emerald-500 to-teal-700'} text-white font-bold flex items-center justify-center text-xl shrink-0`}
                  >
                    {person.inisial}
                  </div>
                )}
                <div className="min-w-0">
                  <span className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#e8f5e9] text-[#2e7d32] mb-1">
                    {person.peranKarya}
                  </span>
                  <h3 className="font-storybook font-bold text-lg text-[#0e2b17] leading-snug truncate">
                    {person.nama}
                  </h3>
                  <p className="text-sm text-[#406349] truncate">{person.role}</p>
                  {person.instansi && (
                    <p className="text-xs text-[#5c8567] truncate mt-0.5">{person.instansi}</p>
                  )}
                </div>
              </div>

              <div className="flex sm:flex-col gap-2 justify-end shrink-0">
                <button
                  type="button"
                  onClick={() => openEditForm(person)}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#e8f5e9] hover:bg-[#c8e6c9] text-[#1b5e20] font-bold text-sm cursor-pointer"
                >
                  <Pencil size={16} />
                  <span>Ubah</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(person)}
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
        itemType="Kontributor"
        itemTitle={deleteTarget?.nama || ''}
        isDeleting={isDeleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
