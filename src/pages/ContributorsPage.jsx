import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  ArrowLeft,
  ArrowUpRight,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { soundFx } from '../utils/sound';
import { enrichContributorWithWorks } from '../utils/mediaHelpers';
import ContributorDetailModal from '../components/ContributorDetailModal';

export default function ContributorsPage({ onOpenStoryModal, onOpenVideoModal, onNavigate }) {
  const { contributors, books, videos } = useContent();
  const [filterPeran, setFilterPeran] = useState('all');
  const [selectedPerson, setSelectedPerson] = useState(null);

  const enrichedContributors = useMemo(
    () => contributors.map((person) => enrichContributorWithWorks(person, books, videos)),
    [contributors, books, videos]
  );

  const filteredContributors = enrichedContributors.filter((person) => {
    if (filterPeran === 'buku') {
      return person.peranKarya.toLowerCase().includes('buku') || person.personBooks.length > 0;
    }
    if (filterPeran === 'video') {
      return person.peranKarya.toLowerCase().includes('video') || person.personVideos.length > 0;
    }
    return true;
  });

  return (
    <div className="min-h-screen pt-28 pb-20 px-4 sm:px-6 bg-[#f4f9f4]">
      <div className="max-w-6xl mx-auto">
        {/* TOP BACK BUTTON */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              soundFx.playChime(520);
              if (onNavigate) onNavigate('/', 'home');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white hover:bg-[#e8f5e9] text-[#1b4d24] text-sm font-semibold border border-[#c8e6c9] shadow-sm transition-colors cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Kembali ke Beranda</span>
          </button>

          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#2e7d32]/10 border border-[#2e7d32]/20 text-xs font-bold text-[#2e7d32]">
            <Sparkles size={14} />
            <span>{contributors.length} Pendidik & Kreator Karya Echo Green</span>
          </div>
        </div>

        {/* PAGE HEADER */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#2e7d32]/10 border border-[#2e7d32]/25 text-xs font-bold uppercase tracking-wider text-[#2e7d32] mb-3">
            <Users size={14} /> Halaman Kontributor
          </div>

          <h1 className="font-storybook text-4xl sm:text-5xl font-bold text-[#0e2b17] tracking-tight">
            Penulis Buku & Pembuat Video
          </h1>

          <p className="mt-4 text-base sm:text-lg text-[#335e3d] leading-relaxed">
            Mengenal para pendidik PAUD, kepala sekolah, dan kreator yang menulis buku cerita digital serta membuat video animasi dan mendongeng ramah lingkungan di platform Echo Green.
          </p>

          {/* FILTER TABS */}
          <div className="mt-7 inline-flex flex-wrap justify-center items-center gap-2 p-1.5 rounded-full bg-white border border-[#c8e6c9] shadow-sm">
            {[
              { id: 'all', label: `Semua (${enrichedContributors.length})` },
              { id: 'buku', label: 'Penulis Buku' },
              { id: 'video', label: 'Pembuat Video' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  soundFx.playChime(580);
                  setFilterPeran(tab.id);
                }}
                className={`px-5 py-2 rounded-full text-sm font-semibold transition-all cursor-pointer ${
                  filterPeran === tab.id
                    ? 'bg-[#2e7d32] text-white shadow-sm'
                    : 'text-[#1b4d24] hover:bg-[#e8f5e9]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* CONTRIBUTORS GRID (COMPACT PORTRAIT CARDS) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredContributors.map((person, idx) => {
            const totalWorks = person.personBooks.length + person.personVideos.length;
            return (
              <motion.article
                key={person.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.04 }}
                onClick={() => {
                  soundFx.playChime(580);
                  setSelectedPerson(person);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    soundFx.playChime(580);
                    setSelectedPerson(person);
                  }
                }}
                className="group bg-white rounded-3xl overflow-hidden border border-[#d5ead3] shadow-sm hover:shadow-xl hover:border-[#81c784] transition-all cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#2e7d32]"
              >
                {/* LARGE CLICKABLE PORTRAIT */}
                <div className="relative w-full h-72 sm:h-80 overflow-hidden bg-[#edf6ed]">
                  {person.fotoUrl ? (
                    <>
                      <img
                        src={person.fotoUrl}
                        alt={person.nama}
                        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0e2b17]/70 via-[#0e2b17]/20 to-transparent pointer-events-none" />
                    </>
                  ) : (
                    <div
                      className={`w-full h-full bg-gradient-to-br ${person.accent || 'from-emerald-500 to-teal-700'} flex flex-col items-center justify-center relative`}
                    >
                      <div className="w-24 h-24 rounded-3xl bg-white/20 backdrop-blur-sm border border-white/30 text-white font-storybook font-bold flex items-center justify-center text-4xl shadow-lg group-hover:scale-105 transition-transform">
                        {person.inisial}
                      </div>
                      <span className="mt-3 text-xs font-semibold tracking-wide text-white/85">
                        Pendidik &amp; Kreator Echo Green
                      </span>
                    </div>
                  )}

                  <span className="absolute bottom-3.5 left-4 inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full bg-white/95 text-[#1b5e20] shadow-sm">
                    <CheckCircle2 size={13} className="text-[#2e7d32]" />
                    {person.peranKarya}
                  </span>

                  <span className="absolute top-3.5 right-3.5 inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-black/45 text-white backdrop-blur-sm opacity-90 group-hover:bg-[#2e7d32] transition-colors">
                    <span>Detail</span>
                    <ArrowUpRight size={12} />
                  </span>
                </div>

                {/* COMPACT FOOTER */}
                <div className="p-5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="font-storybook text-xl font-bold text-[#0e2b17] leading-snug truncate">
                      {person.nama}
                    </h2>
                    <p className="text-sm text-[#2e7d32] font-semibold mt-0.5 truncate">
                      {person.role}
                    </p>
                  </div>

                  {totalWorks > 0 && (
                    <span className="shrink-0 px-3 py-1.5 rounded-xl bg-[#f4f9f4] border border-[#d5ead3] text-xs font-bold text-[#1b5e20]">
                      {totalWorks} Karya
                    </span>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>

      <ContributorDetailModal
        person={selectedPerson}
        onClose={() => setSelectedPerson(null)}
        onOpenStoryModal={onOpenStoryModal}
        onOpenVideoModal={onOpenVideoModal}
      />
    </div>
  );
}
