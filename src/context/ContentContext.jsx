import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { defaultBooks } from '../data/defaultBooks';
import { videosData as defaultVideos } from '../data/videosData';
import { defaultContributors } from '../data/defaultContributors';
import { isSupabaseConfigured } from '../lib/supabaseClient';
import { fetchAllContent } from '../services/cmsService';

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
          if (item.fotoUrl) return item;
          const fallback = defaultContributors.find((d) => d.id === item.id);
          return fallback?.fotoUrl ? { ...item, fotoUrl: fallback.fotoUrl } : item;
        });
        setBooks(mergedBooks);
        setVideos(data.videos);
        setContributors(mergedContributors);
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
