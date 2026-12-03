import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import MeadowSection from './components/MeadowSection';
import ActionSection from './components/ActionSection';
import NightSection from './components/NightSection';
import Footer from './components/Footer';
import StoryReaderModal from './components/StoryReaderModal';
import VideoModal from './components/VideoModal';
import AppModal from './components/AppModal';
import ContributorsPage from './pages/ContributorsPage';
import DashboardPage from './pages/DashboardPage';

function normalizeRoute(pathname = '/') {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/admin') return '/dashboard';
  if (clean === '/kontributor' || clean === '/dashboard') return clean;
  return '/';
}

export default function App() {
  const [currentPath, setCurrentPath] = useState(() =>
    normalizeRoute(window.location.pathname)
  );
  const [isStoryModalOpen, setIsStoryModalOpen] = useState(false);
  const [selectedBookId, setSelectedBookId] = useState('detektif-sampah');
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [selectedVideoId, setSelectedVideoId] = useState('pantai');
  const [videoCategory, setVideoCategory] = useState('all');
  const [isAppModalOpen, setIsAppModalOpen] = useState(false);

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizeRoute(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleNavigate = useCallback((nextPath, scrollTargetId = null) => {
    const normalized = normalizeRoute(nextPath);
    if (window.location.pathname !== normalized) {
      window.history.pushState({}, '', normalized);
    }
    setCurrentPath(normalized);

    if (scrollTargetId) {
      setTimeout(() => {
        const el = document.getElementById(scrollTargetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleOpenBook = (bookId = 'detektif-sampah') => {
    setSelectedBookId(bookId);
    setIsStoryModalOpen(true);
  };

  const handleOpenVideo = (videoId = 'pantai') => {
    setSelectedVideoId(videoId);
    setIsVideoModalOpen(true);
  };

  const handleSelectVideoCategory = (category) => {
    setVideoCategory(category);
    if (category === 'animasi') {
      setSelectedVideoId('jaga-bumi-kita');
    } else if (category === 'bercerita') {
      setSelectedVideoId('rara-bimo');
    }
  };

  if (currentPath === '/dashboard') {
    return <DashboardPage onNavigate={handleNavigate} />;
  }

  return (
    <div className="min-h-screen bg-[#f4f9f4] text-[#0e2b17] relative flex flex-col font-sans selection:bg-[#2e7d32] selection:text-white">
      {/* FIXED NAVIGATION (Home, Buku, Video Animasi, Video Bercerita, Kontributor, Tentang Kami) */}
      <Navbar
        onOpenAppModal={() => setIsAppModalOpen(true)}
        onOpenStoryModal={() => handleOpenBook('detektif-sampah')}
        onOpenVideoModal={() => handleOpenVideo('pantai')}
        onSelectVideoCategory={handleSelectVideoCategory}
        currentPath={currentPath}
        onNavigate={handleNavigate}
      />

      {currentPath === '/kontributor' ? (
        <main className="flex-1">
          <ContributorsPage
            onOpenStoryModal={(bookId) => handleOpenBook(bookId || 'detektif-sampah')}
            onOpenVideoModal={(videoId) => handleOpenVideo(videoId || 'pantai')}
            onNavigate={handleNavigate}
          />
        </main>
      ) : (
        <main className="flex-1">
          {/* 1. HERO SECTION */}
          <HeroSection
            onOpenStoryModal={(bookId) => handleOpenBook(bookId || 'detektif-sampah')}
          />

          {/* 2. BUKU SECTION */}
          <MeadowSection onSelectBook={(bookId) => handleOpenBook(bookId)} />

          {/* 3. VIDEO SECTION */}
          <ActionSection
            activeCategory={videoCategory}
            onSelectCategory={setVideoCategory}
            onOpenVideoModal={(videoId) => handleOpenVideo(videoId || 'pantai')}
          />

          {/* 4. TENTANG KAMI SECTION */}
          <NightSection
            onOpenStoryModal={(bookId) => handleOpenBook(bookId || 'rara-dan-bimo')}
            onOpenVideoModal={(videoId) => handleOpenVideo(videoId || 'pantai')}
            onNavigate={handleNavigate}
          />
        </main>
      )}

      {/* FOOTER */}
      <Footer
        onOpenStoryModal={() => handleOpenBook('detektif-sampah')}
        onOpenVideoModal={() => handleOpenVideo('pantai')}
        onSelectVideoCategory={handleSelectVideoCategory}
        currentPath={currentPath}
        onNavigate={handleNavigate}
      />

      {/* INTERACTIVE MODALS */}
      <StoryReaderModal
        isOpen={isStoryModalOpen}
        initialBookId={selectedBookId}
        onClose={() => setIsStoryModalOpen(false)}
      />

      <VideoModal
        isOpen={isVideoModalOpen}
        initialVideoId={selectedVideoId}
        onClose={() => setIsVideoModalOpen(false)}
      />

      <AppModal
        isOpen={isAppModalOpen}
        onClose={() => setIsAppModalOpen(false)}
        onStartReading={() => handleOpenBook('detektif-sampah')}
      />
    </div>
  );
}
