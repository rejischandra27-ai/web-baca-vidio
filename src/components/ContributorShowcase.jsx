import React from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  ArrowUpRight,
  CheckCircle2,
  GraduationCap,
  Sparkles,
} from 'lucide-react';
import { soundFx } from '../utils/sound';
import { splitLeadAndOtherContributors } from '../utils/mediaHelpers';

const LEAD_EXPERTISE_TAGS = [
  'Manajemen Pendidikan',
  'PAUD',
  'Media Pembelajaran Digital',
  'Literasi Media',
];

const THEME_CONFIG = {
  dark: {
    leadCard:
      'bg-gradient-to-br from-[#123622] via-[#0d2719] to-[#08190f] border border-[#d4af37]/45 hover:border-[#ebd07a]/80 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.65),0_0_40px_-14px_rgba(212,175,55,0.22)] focus:ring-[#e6c875]',
    leadTopGlow: 'from-transparent via-[#ebd07a]/75 to-transparent',
    leadBadge:
      'bg-[#d4af37]/15 border border-[#d4af37]/45 text-[#f4de94]',
    leadName: 'text-white',
    leadRole: 'text-[#ebd07a]',
    leadInstansiBox: 'bg-white/[0.06] border-white/15 text-[#d9eedb]',
    leadInstansiIcon: 'text-[#ebd07a]',
    leadBio: 'text-[#c8e6c9]/90',
    leadTag: 'bg-white/[0.07] border-[#d4af37]/25 text-[#d8eed9]',
    leadFooterBorder: 'border-white/12',
    leadCtaText: 'text-[#ebd07a]',
    leadCtaBtn:
      'bg-[#d4af37]/20 hover:bg-[#d4af37]/30 border border-[#ebd07a]/50 text-[#faecc0]',
    dividerLine: 'from-transparent via-[#d4af37]/40 to-transparent',
    dividerBadge:
      'bg-[#102c1c] border border-[#d4af37]/35 text-[#ebd07a]',
    authorCard:
      'bg-white/[0.08] hover:bg-white/[0.13] border border-white/15 hover:border-[#81c784]/55 backdrop-blur-md shadow-xl focus:ring-[#81c784]',
    authorMediaBg: 'bg-black/25',
    authorGradient: 'from-[#0d2818]/85',
    authorPeranBadge: 'bg-white/95 text-[#1b5e20]',
    authorName: 'text-white group-hover:text-[#a5d6a7]',
    authorRole: 'text-[#a5d6a7]',
    authorFooterBorder: 'border-white/10 text-white/70',
    authorWorks: 'text-[#81c784] font-semibold',
  },
  light: {
    leadCard:
      'bg-gradient-to-br from-white via-[#fafcf9] to-[#f1f7f0] border border-[#c8a346]/45 hover:border-[#b58c28]/80 shadow-[0_24px_58px_-18px_rgba(14,43,23,0.18),0_0_34px_-12px_rgba(200,163,70,0.2)] focus:ring-[#2e7d32]',
    leadTopGlow: 'from-transparent via-[#c8a346]/80 to-transparent',
    leadBadge:
      'bg-gradient-to-r from-[#eef7ee] to-[#fbf5e3] border border-[#c8a346]/45 text-[#7a5b11]',
    leadName: 'text-[#0e2b17]',
    leadRole: 'text-[#8c6711]',
    leadInstansiBox: 'bg-[#f4f9f4] border-[#d5ead3] text-[#285032]',
    leadInstansiIcon: 'text-[#9b7416]',
    leadBio: 'text-[#335e3d]',
    leadTag: 'bg-[#f4f9f4] border-[#c8e6c9] text-[#1b4d24]',
    leadFooterBorder: 'border-[#e0efe0]',
    leadCtaText: 'text-[#2e7d32]',
    leadCtaBtn:
      'bg-[#1b5e20] hover:bg-[#144718] border border-[#c8a346]/45 text-white shadow-sm',
    dividerLine: 'from-transparent via-[#c8a346]/45 to-transparent',
    dividerBadge:
      'bg-white border border-[#c8a346]/40 text-[#6e510e] shadow-sm',
    authorCard:
      'bg-white border border-[#d5ead3] shadow-sm hover:shadow-xl hover:border-[#81c784] focus:ring-[#2e7d32]',
    authorMediaBg: 'bg-[#edf6ed]',
    authorGradient: 'from-[#0e2b17]/75 via-[#0e2b17]/20',
    authorPeranBadge: 'bg-white/95 text-[#1b5e20]',
    authorName: 'text-[#0e2b17]',
    authorRole: 'text-[#2e7d32]',
    authorFooterBorder: 'border-[#e8f2e8] text-[#406349]',
    authorWorks:
      'px-2.5 py-1 rounded-lg bg-[#f4f9f4] border border-[#d5ead3] text-[#1b5e20] font-bold',
  },
};

export default function ContributorShowcase({
  contributors = [],
  onSelect,
  variant = 'dark',
}) {
  const styles = THEME_CONFIG[variant] || THEME_CONFIG.dark;
  const { leadContributors, otherContributors } =
    splitLeadAndOtherContributors(contributors);

  const handleSelect = (person) => {
    soundFx.playChime(580);
    if (onSelect) onSelect(person);
  };

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* 1. FEATURED SPOTLIGHT CARD(S) FOR LECTURER / LEAD MENTOR AT TOP */}
      {leadContributors.map((person, idx) => (
        <motion.article
          key={person.id}
          initial={{ opacity: 0.92, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, delay: idx * 0.05 }}
          whileHover={{ y: -3 }}
          onClick={() => handleSelect(person)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleSelect(person);
            }
          }}
          className={`relative max-w-5xl mx-auto rounded-[2rem] overflow-hidden transition-all duration-300 group cursor-pointer focus:outline-none focus:ring-2 ${styles.leadCard}`}
        >
          {/* Champagne Gold Top Rim Highlight */}
          <div
            className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${styles.leadTopGlow} z-20 pointer-events-none`}
          />

          <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
            {/* LARGER PORTRAIT FRAME */}
            <div className="md:col-span-5 lg:col-span-4 relative h-80 sm:h-96 md:h-auto md:min-h-[380px] overflow-hidden bg-[#0a100c]">
              {person.fotoUrl ? (
                <>
                  <img
                    src={person.fotoUrl}
                    alt={person.nama}
                    className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 ring-1 ring-inset ring-[#d4af37]/25 pointer-events-none" />
                  <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/75 via-black/25 to-transparent pointer-events-none" />
                </>
              ) : (
                <div
                  className={`w-full h-full bg-gradient-to-br ${person.accent || 'from-emerald-700 to-slate-800'} flex items-center justify-center`}
                >
                  <div className="w-28 h-28 rounded-3xl bg-white/15 backdrop-blur-sm border border-[#d4af37]/40 text-white font-storybook font-bold flex items-center justify-center text-4xl shadow-xl">
                    {person.inisial}
                  </div>
                </div>
              )}

              <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#0e1e14]/85 border border-[#d4af37]/50 text-[#f3dc92] text-[11px] font-bold tracking-wide backdrop-blur-md shadow-md">
                <Award size={13} className="text-[#ebd07a]" />
                <span>Pembina Utama</span>
              </span>
            </div>

            {/* EXCLUSIVE ACADEMIC PROFILE COLUMN */}
            <div className="md:col-span-7 lg:col-span-8 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-5">
              <div className="space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-1 rounded-full ${styles.leadBadge}`}
                  >
                    <Sparkles size={13} />
                    <span>{person.peranKarya}</span>
                  </span>
                </div>

                <div>
                  <h4
                    className={`font-storybook text-2xl sm:text-3xl lg:text-[2rem] font-bold leading-tight tracking-tight ${styles.leadName}`}
                  >
                    {person.nama}
                  </h4>
                  <p className={`text-sm sm:text-base font-semibold mt-1 ${styles.leadRole}`}>
                    {person.role}
                  </p>
                </div>

                {person.instansi && (
                  <div
                    className={`inline-flex items-center gap-2 text-xs sm:text-sm px-3.5 py-2 rounded-xl border ${styles.leadInstansiBox}`}
                  >
                    <GraduationCap size={16} className={`shrink-0 ${styles.leadInstansiIcon}`} />
                    <span>{person.instansi}</span>
                  </div>
                )}

                {person.bio && (
                  <p className={`text-sm sm:text-[15px] leading-relaxed line-clamp-4 ${styles.leadBio}`}>
                    {person.bio}
                  </p>
                )}

                {person.id === 'dr-ajat' && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {LEAD_EXPERTISE_TAGS.map((tag) => (
                      <span
                        key={tag}
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg border ${styles.leadTag}`}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div
                className={`pt-4 border-t flex flex-wrap items-center justify-between gap-3 ${styles.leadFooterBorder}`}
              >
                <span className={`text-xs font-semibold ${styles.leadCtaText}`}>
                  Klik kartu untuk membaca profil lengkap
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-colors ${styles.leadCtaBtn}`}
                >
                  <span>Detail Profil</span>
                  <ArrowUpRight size={14} />
                </span>
              </div>
            </div>
          </div>
        </motion.article>
      ))}

      {/* 2. EDITORIAL SEPARATOR BETWEEN LEAD MENTOR & AUTHORS */}
      {leadContributors.length > 0 && otherContributors.length > 0 && (
        <div className="max-w-5xl mx-auto flex items-center gap-4 py-1">
          <div className={`h-px flex-1 bg-gradient-to-r ${styles.dividerLine}`} />
          <span
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] sm:text-xs font-bold uppercase tracking-widest ${styles.dividerBadge}`}
          >
            <Sparkles size={12} />
            <span>
              Diiringi {otherContributors.length} Penulis Buku &amp; Kreator Karya
            </span>
          </span>
          <div className={`h-px flex-1 bg-gradient-to-r ${styles.dividerLine}`} />
        </div>
      )}

      {/* 3. SYMMETRICAL CENTERED GRID FOR ACCOMPANYING AUTHORS (4 + 3 CENTERED ON DESKTOP) */}
      {otherContributors.length > 0 && (
        <div className="flex flex-wrap justify-center gap-5 sm:gap-6">
          {otherContributors.map((person, idx) => {
            const totalWorks =
              (person.personBooks?.length || 0) + (person.personVideos?.length || 0);
            return (
              <motion.article
                key={person.id}
                initial={{ opacity: 0.92, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.38, delay: idx * 0.04 }}
                whileHover={{ y: -4 }}
                onClick={() => handleSelect(person)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelect(person);
                  }
                }}
                className={`w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(25%-1.125rem)] rounded-2xl overflow-hidden transition-all duration-300 flex flex-col justify-between group cursor-pointer focus:outline-none focus:ring-2 ${styles.authorCard}`}
              >
                {/* PORTRAIT */}
                <div className={`relative w-full h-56 sm:h-60 overflow-hidden ${styles.authorMediaBg}`}>
                  {person.fotoUrl ? (
                    <>
                      <img
                        src={person.fotoUrl}
                        alt={person.nama}
                        className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                      />
                      <div
                        className={`absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t ${styles.authorGradient} to-transparent pointer-events-none`}
                      />
                    </>
                  ) : (
                    <div
                      className={`w-full h-full bg-gradient-to-br ${person.accent || 'from-emerald-500 to-teal-700'} flex items-center justify-center relative`}
                    >
                      <div className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur-sm border border-white/30 text-white font-bold flex items-center justify-center text-2xl shadow-lg group-hover:scale-105 transition-transform">
                        {person.inisial}
                      </div>
                    </div>
                  )}

                  {variant === 'light' && (
                    <span
                      className={`absolute bottom-3 left-3 inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm ${styles.authorPeranBadge}`}
                    >
                      <CheckCircle2 size={12} className="text-[#2e7d32]" />
                      {person.peranKarya}
                    </span>
                  )}

                  <span className="absolute top-3 right-3 inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full bg-black/45 text-white backdrop-blur-sm group-hover:bg-[#2e7d32] transition-colors">
                    <span>Detail</span>
                    <ArrowUpRight size={11} />
                  </span>
                </div>

                {/* COMPACT INFO */}
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <h4
                      className={`font-storybook font-bold text-base sm:text-[17px] leading-snug truncate transition-colors ${styles.authorName}`}
                    >
                      {person.nama}
                    </h4>
                    <p className={`text-xs font-semibold mt-0.5 truncate ${styles.authorRole}`}>
                      {person.role}
                    </p>
                  </div>

                  <div
                    className={`mt-3 pt-2.5 border-t flex items-center justify-between gap-2 text-[11px] ${styles.authorFooterBorder}`}
                  >
                    <span>Klik foto untuk detail</span>
                    <span className={`shrink-0 truncate max-w-[55%] ${styles.authorWorks}`}>
                      {totalWorks > 0 ? `${totalWorks} Karya` : person.peranKarya}
                    </span>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
}
