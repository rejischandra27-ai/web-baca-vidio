import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

export default function DeleteConfirmModal({
  isOpen,
  itemTitle,
  itemType = 'data',
  isDeleting = false,
  onCancel,
  onConfirm,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-7 shadow-2xl border-2 border-red-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
            <AlertTriangle size={26} />
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
            aria-label="Tutup konfirmasi"
          >
            <X size={20} />
          </button>
        </div>

        <h3 className="font-storybook text-xl font-bold text-[#0e2b17]">
          Konfirmasi Hapus {itemType}
        </h3>
        <p className="mt-2 text-base text-[#335e3d] leading-relaxed">
          Apakah Ibu/Bapak yakin ingin menghapus {itemType.toLowerCase()}{' '}
          <span className="font-bold text-[#0e2b17]">"{itemTitle}"</span>?
        </p>
        <p className="mt-2 text-sm text-red-600 bg-red-50 px-3.5 py-2.5 rounded-xl border border-red-100">
          Perhatian: Data yang sudah dihapus tidak dapat dikembalikan lagi.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isDeleting}
            className="py-3 px-4 rounded-2xl bg-[#f1f6f1] hover:bg-[#e3efe3] text-[#1b4d24] font-bold text-base transition-colors cursor-pointer"
          >
            Batal (Aman)
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="py-3 px-4 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-base transition-colors cursor-pointer disabled:opacity-60"
          >
            {isDeleting ? 'Menghapus...' : 'Ya, Hapus'}
          </button>
        </div>
      </div>
    </div>
  );
}
