import React, { useState, useEffect } from 'react';
import {
  Leaf,
  BookOpen,
  Video,
  Users,
  HelpCircle,
  LogOut,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { supabase } from '../lib/supabaseClient';
import { useContent } from '../context/ContentContext';
import { defaultBooks } from '../data/defaultBooks';
import { videosData as defaultVideos } from '../data/videosData';
import { defaultContributors } from '../data/defaultContributors';
import {
  saveBookRecord,
  saveVideoRecord,
  saveContributorRecord,
} from '../services/cmsService';
import DashboardLogin from '../components/dashboard/DashboardLogin';
import BookManager from '../components/dashboard/BookManager';
import VideoManager from '../components/dashboard/VideoManager';
import ContributorManager from '../components/dashboard/ContributorManager';
import GuidePanel from '../components/dashboard/GuidePanel';

export default function DashboardPage({ onNavigate }) {
  const {
    books,
    videos,
    contributors,
    isConfigured,
    needsSeed,
    syncError,
    refreshContent,
  } = useContent();

  const [session, setSession] = useState(null);
  const [authChecking, setAuthChecking] = useState(Boolean(supabase));
  const [activeTab, setActiveTab] = useState('books'); // 'books' | 'videos' | 'contributors' | 'guide'
  const [toast, setToast] = useState(null);
  const [isSeeding, setIsSeeding] = useState(false);

  useEffect(() => {
    if (!supabase) {
      setAuthChecking(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data?.session || null);
      setAuthChecking(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 5000);
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
  };

  const handleSeedInitialData = async () => {
    setIsSeeding(true);
    try {
      for (const b of defaultBooks) {
        await saveBookRecord(b);
      }
      for (const v of defaultVideos) {
        await saveVideoRecord(v);
      }
      for (const c of defaultContributors) {
        await saveContributorRecord(c);
      }
      await refreshContent();
      showToast('7 Buku, 14 Video, dan 7 Kontributor awal berhasil dimuat ke Supabase!');
    } catch (err) {
      showToast(err?.message || 'Gagal memuat data awal.', 'error');
    } finally {
      setIsSeeding(false);
    }
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#f4f9f4] flex items-center justify-center p-6">
        <div className="text-center text-[#1b4d24] font-semibold text-lg">
          Memeriksa sesi masuk Guru...
        </div>
      </div>
    );
  }

  if (!isConfigured || !session) {
    return <DashboardLogin isConfigured={isConfigured} onNavigate={onNavigate} />;
  }

  const tabs = [
    { id: 'books', label: 'Kelola Buku', count: books.length, icon: BookOpen },
    { id: 'videos', label: 'Kelola Video', count: videos.length, icon: Video },
    { id: 'contributors', label: 'Kontributor', count: contributors.length, icon: Users },
    { id: 'guide', label: 'Panduan', count: null, icon: HelpCircle },
  ];

  return (
    <div className="min-h-screen bg-[#f5faf4] text-[#0e2b17] pb-16">
      {/* TOP BAR MINIMALIS */}
      <header className="bg-white border-b border-[#d5ead3] sticky top-0 z-30 print:hidden">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#2e7d32]/10 text-[#2e7d32] flex items-center justify-center">
              <Leaf size={24} className="fill-[#2e7d32]/20" />
            </div>
            <div>
              <h1 className="font-storybook text-xl font-bold text-[#0e2b17] leading-tight">
                Dashboard Guru Echo Green
              </h1>
              <p className="text-xs text-[#406349]">
                Masuk sebagai: <b>{session.user?.email}</b>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate && onNavigate('/', 'home')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#f1f6f1] hover:bg-[#e3efe3] text-[#1b4d24] text-sm font-bold transition-colors cursor-pointer"
            >
              <ExternalLink size={16} />
              <span>Lihat Website</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-sm font-bold transition-colors cursor-pointer"
            >
              <LogOut size={16} />
              <span>Keluar</span>
            </button>
          </div>
        </div>

        {/* BIG FRIENDLY TABS */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-3 flex items-center gap-2 overflow-x-auto">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm sm:text-base font-bold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#2e7d32] text-white shadow-sm'
                    : 'bg-[#f4f9f4] text-[#1b4d24] hover:bg-[#e8f5e9]'
                }`}
              >
                <Icon size={18} />
                <span>{tab.label}</span>
                {tab.count !== null && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs ${
                      isActive ? 'bg-white/20 text-white' : 'bg-white text-[#2e7d32]'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* MAIN WORKSPACE */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-7 space-y-6">
        {toast && (
          <div
            className={`p-4 rounded-2xl border flex items-center gap-3 font-semibold text-base shadow-sm ${
              toast.type === 'error'
                ? 'bg-red-50 border-red-200 text-red-800'
                : 'bg-[#e8f5e9] border-[#81c784] text-[#1b5e20]'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle size={22} className="shrink-0" />
            ) : (
              <CheckCircle2 size={22} className="shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        )}

        {syncError && (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
            <b>Info Koneksi Supabase:</b> {syncError}. Pastikan skrip{' '}
            <code>supabase/setup.sql</code> sudah dijalankan di SQL Editor Supabase.
          </div>
        )}

        {needsSeed && (
          <div className="p-5 rounded-3xl bg-white border-2 border-[#81c784] shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Sparkles size={24} className="text-[#2e7d32] shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-base text-[#0e2b17]">
                  Database Supabase Masih Kosong
                </h3>
                <p className="text-sm text-[#406349]">
                  Klik tombol di samping untuk langsung memasukkan 7 Buku, 14 Video, dan 7 Kontributor awal agar bisa diedit atau dihapus di sini.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleSeedInitialData}
              disabled={isSeeding}
              className="px-6 py-3 rounded-2xl bg-[#2e7d32] hover:bg-[#1b5e20] text-white font-bold text-sm cursor-pointer shrink-0 disabled:opacity-60"
            >
              {isSeeding ? 'Memuat Data...' : 'Muat Data Awal Sekarang'}
            </button>
          </div>
        )}

        {activeTab === 'books' && (
          <BookManager books={books} onRefresh={refreshContent} onNotify={showToast} />
        )}
        {activeTab === 'videos' && (
          <VideoManager videos={videos} onRefresh={refreshContent} onNotify={showToast} />
        )}
        {activeTab === 'contributors' && (
          <ContributorManager
            contributors={contributors}
            books={books}
            videos={videos}
            onRefresh={refreshContent}
            onNotify={showToast}
          />
        )}
        {activeTab === 'guide' && <GuidePanel />}
      </main>
    </div>
  );
}
