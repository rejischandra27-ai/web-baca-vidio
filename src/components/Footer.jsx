import React from 'react';
import { Leaf, Settings } from 'lucide-react';
import { soundFx } from '../utils/sound';

export default function Footer({ onSelectVideoCategory, onNavigate, currentPath = '/' }) {
  const handleSectionLink = (e, targetId, action) => {
    e.preventDefault();
    soundFx.playChime(520);
    if (action) action();
    if (currentPath !== '/' && onNavigate) {
      onNavigate('/', targetId);
      return;
    }
    const el = document.getElementById(targetId);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer className="relative pt-16 pb-12 px-6 bg-[#edf5ec] overflow-hidden text-center border-t border-[#d5ead3]">
      <div className="max-w-4xl mx-auto relative z-10 flex flex-col items-center">
        {/* BRAND LOGO */}
        <div
          className="flex flex-col items-center gap-2 cursor-pointer group"
          onClick={() => {
            soundFx.playChime(660);
            if (currentPath !== '/' && onNavigate) {
              onNavigate('/', 'home');
            } else {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
        >
          <span className="p-2 rounded-2xl bg-[#2e7d32]/10 text-[#2e7d32] transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
            <Leaf size={30} className="fill-[#2e7d32]/25 text-[#2e7d32]" />
          </span>

          <h3 className="font-storybook text-2xl tracking-[0.2em] font-extrabold text-[#0e2b17]">
            ECHO GREEN
          </h3>
        </div>

        {/* TAGLINE */}
        <p className="mt-3 text-base text-[#335e3d] font-normal italic font-storybook">
          Petualangan Kecil. Dampak Besar Bagi Kelestarian Bumi.
        </p>

        {/* MENU: Beranda, Tentang Kami, Buku, Video Animasi, Video Bercerita, Kontributor */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-5 sm:gap-7 text-sm text-[#1b4d24] font-semibold">
          <a
            href="#home"
            className="hover:text-[#2e7d32] transition-colors"
            onClick={(e) => handleSectionLink(e, 'home')}
          >
            Beranda
          </a>
          <a
            href="#tentang"
            className="hover:text-[#2e7d32] transition-colors"
            onClick={(e) => handleSectionLink(e, 'tentang')}
          >
            Tentang Kami
          </a>
          <a
            href="#buku"
            onClick={(e) => {
              soundFx.playPageTurn();
              handleSectionLink(e, 'buku');
            }}
            className="hover:text-[#2e7d32] transition-colors"
          >
            Buku
          </a>
          <a
            href="#video"
            onClick={(e) =>
              handleSectionLink(e, 'video', () => {
                if (onSelectVideoCategory) onSelectVideoCategory('animasi');
              })
            }
            className="hover:text-[#2e7d32] transition-colors"
          >
            Video Animasi
          </a>
          <a
            href="#video"
            onClick={(e) =>
              handleSectionLink(e, 'video', () => {
                if (onSelectVideoCategory) onSelectVideoCategory('bercerita');
              })
            }
            className="hover:text-[#2e7d32] transition-colors"
          >
            Video Bercerita
          </a>
          <a
            href="/kontributor"
            onClick={(e) => {
              e.preventDefault();
              soundFx.playChime(540);
              if (onNavigate) onNavigate('/kontributor');
            }}
            className="hover:text-[#2e7d32] transition-colors"
          >
            Kontributor
          </a>
        </div>

        {/* TAUTAN DASHBOARD GURU */}
        <div className="mt-6">
          <button
            type="button"
            onClick={() => {
              soundFx.playChime(580);
              if (onNavigate) onNavigate('/dashboard');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white hover:bg-[#2e7d32] text-[#1b4d24] hover:text-white border border-[#c8e6c9] text-xs font-semibold shadow-sm transition-all cursor-pointer"
          >
            <Settings size={14} />
            <span>Dashboard Guru (Kelola Buku, Video & Kontributor)</span>
          </button>
        </div>

        {/* ATTRIBUTION */}
        <div className="mt-8 pt-6 border-t border-[#c8e6c9]/60 w-full max-w-md text-xs text-[#5c8567] leading-relaxed">
          <p>© {new Date().getFullYear()} Echo Green • Rumah Cerita & Animasi Ramah Lingkungan.</p>
          <p className="mt-1">
            Mendukung literasi hijau dan pembelajaran bebas limbah kertas untuk anak Nusantara.
          </p>
        </div>
      </div>
    </footer>
  );
}
