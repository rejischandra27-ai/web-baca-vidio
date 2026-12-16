import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  BookOpen,
  Video,
  GraduationCap,
  ArrowUpRight,
  CheckCircle2,
} from 'lucide-react';
import { soundFx } from '../utils/sound';
import { isLeadContributor } from '../utils/mediaHelpers';

export default function ContributorDetailModal({
  person,
  onClose,
  onOpenStoryModal,
  onOpenVideoModal,
}) {
  useEffect(() => {
    if (!person) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [person, onClose]);

  const books = person?.personBooks || [];
  const videos = person?.personVideos || [];
  const isLead = isLeadContributor(person);

  return (
    <AnimatePresence>
      {person && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/70 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 16 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className={`relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[90vh] ${
              isLead ? 'border border-[#c8a346]/60' : 'border border-[#c8e6c9]'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup detail kontributor"
              className="absolute top-3.5 right-3.5 z-20 w-10 h-10 rounded-full bg-white/90 hover:bg-[#e8f5e9] text-[#0e2b17] border border-[#c8e6c9] shadow-md flex items-center justify-center transition-colors cursor-pointer"
            >
              <X size={20} />
            </button>

            {/* PORTRAIT / AVATAR COLUMN */}
            <div className="w-full md:w-72 lg:w-80 h-72 md:h-auto shrink-0 bg-[#edf6ed] relative overflow-hidden">
              {person.fotoUrl ? (
                <img
                  src={person.fotoUrl}
                  alt={person.nama}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <div
                  className={`w-full h-full bg-gradient-to-br ${person.accent || 'from-emerald-500 to-teal-700'} flex flex-col items-center justify-center p-6`}
                >
                  <div className="w-28 h-28 rounded-3xl bg-white/20 backdrop-blur-sm border border-white/30 text-white font-storybook font-bold flex items-center justify-center text-4xl shadow-lg">
                    {person.inisial}
                  </div>
                  <span className="mt-3 text-xs font-semibold text-white/85 text-center">
                    Pendidik &amp; Kreator Echo Green
                  </span>
                </div>
              )}
            </div>

            {/* DETAIL CONTENT COLUMN */}
            <div className="flex-1 p-6 sm:p-7 overflow-y-auto space-y-5 text-[#0e2b17]">
              <div className="pr-10">
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full mb-2 ${
                    isLead
                      ? 'bg-gradient-to-r from-[#eef7ee] to-[#fbf5e3] border border-[#c8a346]/45 text-[#7a5b11]'
                      : 'bg-[#e8f5e9] text-[#1b5e20]'
                  }`}
                >
                  <CheckCircle2
                    size={13}
                    className={isLead ? 'text-[#9b7416]' : 'text-[#2e7d32]'}
                  />
                  {person.peranKarya}
                </span>
                <h3 className="font-storybook text-2xl sm:text-3xl font-bold leading-snug">
                  {person.nama}
                </h3>
                <p className="text-sm sm:text-base text-[#2e7d32] font-semibold mt-1">
                  {person.role}
                </p>
              </div>

              {person.instansi && (
                <div className="flex items-center gap-2 text-xs sm:text-sm text-[#335e3d] bg-[#f4f9f4] px-3.5 py-2.5 rounded-xl border border-[#e0efe0]">
                  <GraduationCap size={16} className="text-[#2e7d32] shrink-0" />
                  <span>{person.instansi}</span>
                </div>
              )}

              {person.bio && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#5c8567] mb-1.5">
                    Profil Penulis &amp; Pendidik
                  </h4>
                  <p className="text-sm text-[#335e3d] leading-relaxed">{person.bio}</p>
                </div>
              )}

              {(books.length > 0 || videos.length > 0) && (
                <div className="pt-4 border-t border-[#e8f2e8] space-y-3">
                  {books.length > 0 && (
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#1b4d24] mb-2">
                        <BookOpen size={14} className="text-[#2e7d32]" />
                        <span>Karya Buku ({books.length})</span>
                      </div>
                      <div className="space-y-1.5">
                        {books.map((book) => (
                          <button
                            key={book.id}
                            type="button"
                            onClick={() => {
                              soundFx.playPageTurn();
                              onClose();
                              if (onOpenStoryModal) onOpenStoryModal(book.id);
                            }}
                            className="w-full text-left px-3.5 py-2.5 rounded-xl bg-[#f4f9f4] hover:bg-[#e8f5e9] border border-[#d5ead3] text-xs sm:text-sm font-semibold text-[#0e2b17] flex items-center justify-between gap-2 transition-colors cursor-pointer"
                          >
                            <span className="truncate">{book.judul}</span>
                            <span className="inline-flex items-center gap-1 text-[#2e7d32] shrink-0">
                              Baca <ArrowUpRight size={14} />
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {videos.length > 0 && (
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#1b4d24] mb-2">
                        <Video size={14} className="text-[#2e7d32]" />
                        <span>Karya Video ({videos.length})</span>
                      </div>
                      <div className="space-y-1.5">
                        {videos.map((video) => (
                          <button
                            key={video.id}
                            type="button"
                            onClick={() => {
                              soundFx.playChime(650);
                              onClose();
                              if (onOpenVideoModal) onOpenVideoModal(video.id);
                            }}
                            className="w-full text-left px-3.5 py-2.5 rounded-xl bg-[#f4f9f4] hover:bg-[#e8f5e9] border border-[#d5ead3] text-xs sm:text-sm font-semibold text-[#0e2b17] flex items-center justify-between gap-2 transition-colors cursor-pointer"
                          >
                            <span className="truncate">{video.judul}</span>
                            <span className="inline-flex items-center gap-1 text-[#2e7d32] shrink-0">
                              Tonton <ArrowUpRight size={14} />
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
