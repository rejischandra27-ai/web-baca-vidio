import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { defaultBooks } from '../data/defaultBooks';
import { videosData as defaultVideos } from '../data/videosData';
import { defaultContributors } from '../data/defaultContributors';
import { isSupabaseConfigured } from '../lib/supabaseClient';
import { fetchAllContent } from '../services/cmsService';
import { sortContributorsForDisplay } from '../utils/mediaHelpers';

const LEGACY_DR_AJAT_PORTRAITS = new Set([
  '/assets/contributors/dr-ajat-silhouette.svg',
  'https://ejwptoazkldxzhlnnngt.supabase.co/storage/v1/object/public/echo-green-media/contributors/dr-ajat/1797407153358-WhatsApp_Image_2026-12-16_at_14.45.07.jpeg',
]);

const LEGACY_PLACEHOLDER_BIOS = new Set([
  'Mengembangkan media pembelajaran memilah sampah melalui kisah interaktif Detektif Cilik Pemilah Sampah dan praktik kelas.',
  'Menulis cerita Rara dan Bimo serta membawakan lagu animasi dan kegiatan mendongeng tentang pentingnya menjaga hutan dan udara bersih.',
  'Menghadirkan cerita Nail, Alifa, dan Rahasia Pohon Jambu serta video animasi dan mendongeng menjaga keasrian lingkungan sekolah.',
  'Berkarya melalui cerita Kali Kecil, Sahabat Besar dan praktik mendongeng di kelas untuk menumbuhkan kepedulian anak terhadap sungai bersih.',
  'Menulis kisah Baim dan Rani serta menciptakan lagu animasi Ikan Kecil Riang untuk mengajak anak mencintai satwa dan kebersihan sungai.',
  'Mengajak anak menjaga laut bebas plastik lewat buku Jejak Kaki Kiki di Tepi Pantai, lagu animasi pantai, dan mendongeng di alam terbuka.',
  'Menciptakan buku Bumi Sedang Kepanasan, animasi 3D Jaga Bumi Kita, serta praktik bercerita dan bernyanyi bersama anak PAUD.',
]);

const ContentContext = createContext(null);

export function ContentProvider({ children }) {
  const [books, setBooks] = useState(defaultBooks);
  const [videos, setVideos] = useState(defaultVideos);
  const [contributors, setContributors] = useState(defaultContributors);
  const [isLoading, setIsLoading] = useState(isSupabaseConfigured());
  const [isOnlineMode, setIsOnlineMode] = useState(false);
  const [needsSeed, setNeedsSeed] = useState(false);
  const [syncError, setSyncError] = useState('');

  const refreshContent = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setBooks(defaultBooks);
      setVideos(defaultVideos);
      setContributors(defaultContributors);
      setIsOnlineMode(false);
      setNeedsSeed(false);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setSyncError('');
    try {
      const data = await fetchAllContent();
      const emptyAll =
        data.books.length === 0 && data.videos.length === 0 && data.contributors.length === 0;

      if (emptyAll) {
        setBooks(defaultBooks);
        setVideos(defaultVideos);
        setContributors(defaultContributors);
        setNeedsSeed(true);
      } else {
        const anthologyDefault = defaultBooks.find((b) => b.id === 'sahabat-bumi');
        const mergedBooks =
          anthologyDefault && !data.books.some((b) => b.id === anthologyDefault.id)
            ? [...data.books, anthologyDefault]
            : data.books;
        const mergedContributors = data.contributors.map((item) => {
          const fallback = defaultContributors.find((d) => d.id === item.id);
          if (!fallback) return item;
          const useFallbackProfile = !item.bio || LEGACY_PLACEHOLDER_BIOS.has(item.bio);
          const isLegacyLecturerAvatar =
            item.id === 'dr-ajat' && LEGACY_DR_AJAT_PORTRAITS.has(item.fotoUrl);
          const isLegacyLecturerOrder =
            item.id === 'dr-ajat' && Number(item.sortOrder) === 8;
          return {
            ...item,
            fotoUrl:
              !item.fotoUrl || isLegacyLecturerAvatar
                ? fallback.fotoUrl || ''
                : item.fotoUrl,
            bio: useFallbackProfile ? fallback.bio : item.bio,
            instansi: useFallbackProfile ? fallback.instansi : item.instansi,
            role: useFallbackProfile ? fallback.role : item.role,
            sortOrder: isLegacyLecturerOrder ? fallback.sortOrder : item.sortOrder,
          };
        });
        const drAjatDefault = defaultContributors.find((d) => d.id === 'dr-ajat');
        if (drAjatDefault && !mergedContributors.some((c) => c.id === drAjatDefault.id)) {
          mergedContributors.unshift(drAjatDefault);
        }
        setBooks(mergedBooks);
        setVideos(data.videos);
        setContributors(sortContributorsForDisplay(mergedContributors));
        setNeedsSeed(false);
      }
      setIsOnlineMode(true);
    } catch (err) {
      setBooks(defaultBooks);
      setVideos(defaultVideos);
      setContributors(defaultContributors);
      setIsOnlineMode(false);
      setNeedsSeed(false);
      setSyncError(err?.message || 'Gagal menyinkronkan data Supabase.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshContent();
  }, [refreshContent]);

  return (
    <ContentContext.Provider
      value={{
        books,
        videos,
        contributors,
        isLoading,
        isOnlineMode,
        needsSeed,
        isConfigured: isSupabaseConfigured(),
        syncError,
        refreshContent,
      }}
    >
      {children}
    </ContentContext.Provider>
  );
}

export function useContent() {
  const ctx = useContext(ContentContext);
  if (!ctx) {
    throw new Error('useContent harus digunakan di dalam ContentProvider.');
  }
  return ctx;
}
