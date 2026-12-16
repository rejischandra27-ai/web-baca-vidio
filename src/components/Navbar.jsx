import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Menu, X, Leaf, Lock } from 'lucide-react';
import { soundFx } from '../utils/sound';

export default function Navbar({
  onOpenStoryModal,
  onSelectVideoCategory,
  currentPath = '/',
  onNavigate,
}) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isAudioOn, setIsAudioOn] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleSound = () => {
    const nextState = !isAudioOn;
    setIsAudioOn(nextState);
    soundFx.toggleAmbient(nextState);
    if (nextState) soundFx.playChime(660);
  };

  const navLinks = [
    { name: 'Beranda', href: '#home', path: '/' },
    { name: 'Buku', href: '#buku', path: '/' },
    {
      name: 'Video Animasi',
      href: '#video',
      path: '/',
      action: () => {
        if (onSelectVideoCategory) onSelectVideoCategory('animasi');
      },
    },
    {
      name: 'Video Bercerita',
      href: '#video',
      path: '/',
      action: () => {
        if (onSelectVideoCategory) onSelectVideoCategory('bercerita');
      },
    },
    { name: 'Kontributor', href: '/kontributor', path: '/kontributor', isRoute: true },
    { name: 'Tentang Kami', href: '#tentang', path: '/' },
  ];

  const handleLinkClick = (e, item) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    soundFx.playChime(520);

    if (item.isRoute) {
      if (onNavigate) onNavigate(item.path);
      return;
    }

    if (item.action) {
      item.action();
    }

    const targetId = item.href.replace('#', '');
    if (currentPath !== '/' && onNavigate) {
      onNavigate('/', targetId);
      return;
    }

    const targetEl = document.getElementById(targetId);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled || currentPath !== '/'
          ? 'bg-[#f2f8f1]/95 backdrop-blur-md shadow-sm py-3 border-b border-[#c8e6c9]'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-[1360px] mx-auto px-6 lg:px-8 flex items-center justify-between gap-6 xl:gap-10">
        {/* LOGO: ECHO GREEN */}
        <a
          href="/"
          className="flex items-center gap-2.5 shrink-0 group cursor-pointer"
          onClick={(e) => {
            e.preventDefault();
            soundFx.playChime(580);
            if (onNavigate) onNavigate('/', 'home');
          }}
        >
          <span className="p-1.5 rounded-xl bg-[#2e7d32]/10 text-[#2e7d32] transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
            <Leaf size={22} className="fill-[#2e7d32]/20 text-[#2e7d32]" />
          </span>
          <div className="flex flex-col">
            <span className="font-storybook text-base xl:text-lg tracking-[0.14em] xl:tracking-[0.16em] font-extrabold text-[#0e2b17] whitespace-nowrap">
              ECHO GREEN
            </span>
            <span className="text-[9px] xl:text-[10px] tracking-wider font-semibold text-[#2e7d32] uppercase -mt-1 whitespace-nowrap">
              Petualangan Sahabat Alam
            </span>
          </div>
        </a>

        {/* DESKTOP MENU: Beranda, Buku, Video Animasi, Video Bercerita, Kontributor, Tentang Kami */}
        <nav className="hidden min-[1120px]:flex items-center gap-4 xl:gap-6 text-[13px] xl:text-sm font-semibold text-[#1b4d24] whitespace-nowrap">
          {navLinks.map((item) => {
            const isActiveRoute = item.isRoute && currentPath === item.path;
            return (
              <a
                key={item.name}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item)}
                className={`hover:text-[#2e7d32] transition-colors duration-200 relative py-1 whitespace-nowrap after:content-[''] after:absolute after:bottom-0 after:left-0 after:h-[2px] after:bg-[#2e7d32] after:transition-all after:duration-300 ${
                  isActiveRoute
                    ? 'text-[#2e7d32] font-bold after:w-full'
                    : 'after:w-0 hover:after:w-full'
                }`}
              >
                {item.name}
              </a>
            );
          })}
        </nav>

        {/* RIGHT ACTIONS: AMBIENT SOUND, LOGIN GURU & CTA */}
        <div className="hidden min-[1120px]:flex items-center gap-2.5 xl:gap-3 shrink-0 whitespace-nowrap">
          <button
            onClick={toggleSound}
            title={isAudioOn ? 'Matikan Suara Alam' : 'Putar Suara Angin & Kicau Burung Hutan'}
            className={`p-2 rounded-full transition-all duration-300 cursor-pointer ${
              isAudioOn
                ? 'bg-[#2e7d32] text-white shadow-md shadow-[#2e7d32]/25 animate-pulse'
                : 'bg-[#c8e6c9]/60 text-[#406349] hover:text-[#2e7d32] hover:bg-[#c8e6c9]'
            }`}
          >
            {isAudioOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>

          <button
            type="button"
            onClick={() => {
              soundFx.playChime(580);
              if (onNavigate) onNavigate('/dashboard');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 xl:px-4 py-2 xl:py-2.5 rounded-full bg-white/90 hover:bg-white text-[#1b5e20] border border-[#c8e6c9] text-xs font-bold tracking-wide transition-all duration-200 shadow-sm hover:shadow cursor-pointer"
          >
            <Lock size={13} />
            <span>Login Guru</span>
          </button>

          <button
            onClick={() => {
              soundFx.playChime(620);
              onOpenStoryModal();
            }}
            className="px-4 xl:px-5 py-2 xl:py-2.5 rounded-full bg-[#2e7d32] hover:bg-[#1b5e20] text-white text-xs font-bold tracking-wider transition-all duration-300 shadow-sm hover:shadow-md hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            Mulai Membaca 🌱
          </button>
        </div>

        {/* MOBILE TOGGLE */}
        <div className="flex items-center gap-3 min-[1120px]:hidden">
          <button
            onClick={toggleSound}
            className={`p-2 rounded-full ${
              isAudioOn ? 'bg-[#2e7d32] text-white' : 'bg-[#c8e6c9]/60 text-[#406349]'
            }`}
          >
            {isAudioOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="text-[#0e2b17] p-1.5 focus:outline-none"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* MOBILE DROPDOWN */}
      {mobileMenuOpen && (
        <div className="min-[1120px]:hidden bg-[#f2f8f1] border-b border-[#c8e6c9] px-6 py-5 shadow-lg">
          <div className="flex flex-col gap-3.5 text-base font-semibold text-[#0e2b17]">
            {navLinks.map((item) => (
              <a
                key={item.name}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item)}
                className={`py-1 hover:text-[#2e7d32] ${
                  item.isRoute && currentPath === item.path ? 'text-[#2e7d32] font-bold' : ''
                }`}
              >
                {item.name}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                if (onNavigate) onNavigate('/dashboard');
              }}
              className="mt-1 w-full py-2.5 rounded-full bg-white text-[#1b5e20] border border-[#c8e6c9] text-sm font-bold shadow-sm inline-flex items-center justify-center gap-2"
            >
              <Lock size={15} />
              <span>Login Guru (Dashboard)</span>
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenStoryModal();
              }}
              className="w-full py-2.5 rounded-full bg-[#2e7d32] text-white text-sm font-semibold shadow"
            >
              Mulai Membaca 🌱
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
