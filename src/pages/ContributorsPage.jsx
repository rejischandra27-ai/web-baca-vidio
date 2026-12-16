import React, { useState, useMemo } from 'react';
import {
  Users,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { soundFx } from '../utils/sound';
import { enrichContributorWithWorks } from '../utils/mediaHelpers';
import ContributorDetailModal from '../components/ContributorDetailModal';
import ContributorShowcase from '../components/ContributorShowcase';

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

        {/* FEATURED LEAD MENTOR + BALANCED AUTHORS SHOWCASE */}
        <ContributorShowcase
          contributors={filteredContributors}
          onSelect={setSelectedPerson}
          variant="light"
        />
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
