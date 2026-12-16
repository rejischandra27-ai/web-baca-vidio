import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Download,
  ChevronDown,
  Check,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  BookOpen,
} from 'lucide-react';
import { PageFlip } from 'page-flip';
import confetti from 'canvas-confetti';
import { soundFx } from '../utils/sound';
import { useContent } from '../context/ContentContext';

const DEFAULT_BOOK_ASPECT = 1755 / 1241;
const MIN_ZOOM = 1;
const MAX_ZOOM = 2.5;
const ZOOM_STEP = 0.25;

function computeFitSize(stageWidth, stageHeight, aspect) {
  const safeW = Math.max(240, stageWidth);
  const safeH = Math.max(180, stageHeight);
  let width = safeW;
  let height = Math.round(width / aspect);
  if (height > safeH) {
    height = safeH;
    width = Math.round(height * aspect);
  }
  return {
    width: Math.max(220, width),
    height: Math.max(160, height),
  };
}

export default function StoryReaderModal({ isOpen, onClose, initialBookId = "detektif-sampah" }) {
  const { books } = useContent();
  const [selectedBookId, setSelectedBookId] = useState(initialBookId);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(16);
  const [isLoading, setIsLoading] = useState(true);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [viewMode, setViewMode] = useState('single'); // 'single' = 1 halaman penuh besar, 'spread' = 2 halaman terbuka
  const [zoom, setZoom] = useState(1);
  const [bookAspect, setBookAspect] = useState(DEFAULT_BOOK_ASPECT);
  const [fitSize, setFitSize] = useState({ width: 840, height: 594 });

  const modalRef = useRef(null);
  const stageRef = useRef(null);
  const wrapperRef = useRef(null);
  const pageFlipRef = useRef(null);
  const currentPageRef = useRef(0);
  const dragPanRef = useRef({ active: false, startX: 0, startY: 0, scrollLeft: 0, scrollTop: 0 });

  const booksData = React.useMemo(() => {
    const map = {};
    books.forEach((b) => {
      map[b.id] = {
        ...b,
        total: (b.pages && b.pages.length) || b.total || b.halaman || 1,
      };
    });
    return map;
  }, [books]);

  const fallbackBook = books[0];
  const currentBook = booksData[selectedBookId] || fallbackBook;

  useEffect(() => {
    if (isOpen && initialBookId && booksData[initialBookId]) {
      currentPageRef.current = 0;
      setSelectedBookId(initialBookId);
      setCurrentPage(0);
      setBookAspect(DEFAULT_BOOK_ASPECT);
      setIsDropdownOpen(false);
    }
  }, [initialBookId, isOpen]);

  // Lock background scroll and reset zoom/fullscreen state when modal closes
  useEffect(() => {
    if (!isOpen) {
      currentPageRef.current = 0;
      setCurrentPage(0);
      setIsFullscreen(false);
      setZoom(1);
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  // Sync browser native fullscreen exit (e.g. pressing Esc)
  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Detect natural page aspect ratio for each book (supports landscape spreads and portrait PDFs)
  useEffect(() => {
    if (!isOpen || !currentBook?.pages?.[0]) return;
    let cancelled = false;
    const probe = new Image();
    probe.onload = () => {
      if (!cancelled && probe.naturalWidth > 0 && probe.naturalHeight > 0) {
        const measured = probe.naturalWidth / probe.naturalHeight;
        setBookAspect((prev) => (Math.abs(prev - measured) > 0.03 ? measured : prev));
      }
    };
    probe.onerror = () => {
      if (!cancelled) setBookAspect(DEFAULT_BOOK_ASPECT);
    };
    probe.src = currentBook.pages[0];
    return () => {
      cancelled = true;
    };
  }, [isOpen, currentBook?.id]);

  // Measure available stage space and fit book maximally
  const effectiveAspect = viewMode === 'spread' ? bookAspect * 2 : bookAspect;

  const recalculateStageFit = useCallback(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;
    const style = window.getComputedStyle(stageEl);
    const padX = parseFloat(style.paddingLeft || '0') + parseFloat(style.paddingRight || '0');
    const padY = parseFloat(style.paddingTop || '0') + parseFloat(style.paddingBottom || '0');
    const availW = Math.max(240, stageEl.clientWidth - padX);
    const availH = Math.max(180, stageEl.clientHeight - padY);
    const nextFit = computeFitSize(availW, availH, effectiveAspect);
    setFitSize((prev) =>
      Math.abs(prev.width - nextFit.width) > 2 || Math.abs(prev.height - nextFit.height) > 2
        ? nextFit
        : prev
    );
  }, [effectiveAspect]);

  useEffect(() => {
    if (!isOpen || !stageRef.current) return;
    recalculateStageFit();
    const observer = new ResizeObserver(() => {
      recalculateStageFit();
    });
    observer.observe(stageRef.current);
    return () => observer.disconnect();
  }, [isOpen, isFullscreen, recalculateStageFit]);

  // Trigger PageFlip resize whenever fitted box, fullscreen, or zoom changes
  useEffect(() => {
    if (!isOpen || !pageFlipRef.current) return;
    const rafId = requestAnimationFrame(() => {
      window.dispatchEvent(new Event('resize'));
    });
    return () => cancelAnimationFrame(rafId);
  }, [isOpen, fitSize.width, fitSize.height, zoom, isFullscreen]);

  // INITIALIZE PAGE-FLIP ENGINE
  useEffect(() => {
    if (!isOpen || !wrapperRef.current) return;

    setIsLoading(true);
    const resumePage = currentPageRef.current || 0;
    setZoom(1);
    setIsDropdownOpen(false);

    if (pageFlipRef.current) {
      try {
        pageFlipRef.current.destroy();
      } catch (e) {}
      pageFlipRef.current = null;
    }

    wrapperRef.current.innerHTML = '';

    const bookEl = document.createElement('div');
    bookEl.className = 'stf__parent';
    wrapperRef.current.appendChild(bookEl);

    if (!currentBook || !currentBook.pages || currentBook.pages.length === 0) return;
    setTotalPages(currentBook.total);

    const stageEl = stageRef.current;
    const availW = stageEl ? Math.max(260, stageEl.clientWidth - 16) : 960;
    const availH = stageEl ? Math.max(200, stageEl.clientHeight - 16) : 640;
    const initialFit = computeFitSize(availW, availH, effectiveAspect);
    setFitSize(initialFit);

    const flip = new PageFlip(bookEl, {
      width: viewMode === 'spread' ? Math.round(initialFit.width / 2) : initialFit.width,
      height: initialFit.height,
      size: 'stretch',
      // Keep single-page mode locked across large desktop & zoom sizes when viewMode === 'single'
      minWidth: viewMode === 'single' ? 2200 : 220,
      maxWidth: 4000,
      minHeight: 160,
      maxHeight: 3000,
      drawShadow: true,
      maxShadowOpacity: 0.65,
      showCover: false,
      usePortrait: true,
      startPage: resumePage,
      flippingTime: 750,
      useMouseEvents: true,
      swipeDistance: 30,
      showPageCorners: true,
    });

    flip.loadFromImages(currentBook.pages);

    // Reset UI constructor's inline minWidth after CanvasUI initializes so single-page mode fits all viewports cleanly
    if (viewMode === 'single') {
      bookEl.style.minWidth = '0px';
      bookEl.style.minHeight = '0px';
    }

    flip.on('init', () => {
      if (viewMode === 'single') {
        bookEl.style.minWidth = '0px';
        bookEl.style.minHeight = '0px';
      }
      setIsLoading(false);
      requestAnimationFrame(() => {
        recalculateStageFit();
        window.dispatchEvent(new Event('resize'));
      });
    });

    flip.on('flip', (e) => {
      const pageIndex = e.data;
      currentPageRef.current = pageIndex;
      setCurrentPage(pageIndex);
      soundFx.playPageTurn();

      if (pageIndex === currentBook.total - 1) {
        confetti({
          particleCount: 110,
          spread: 85,
          origin: { y: 0.6 },
          colors: ['#2e7d32', '#81c784', '#e69500', '#ffffff'],
        });
        soundFx.playChime(880);
      }
    });

    pageFlipRef.current = flip;

    return () => {
      if (pageFlipRef.current) {
        try {
          pageFlipRef.current.destroy();
        } catch (e) {}
        pageFlipRef.current = null;
      }
    };
  }, [isOpen, selectedBookId, bookAspect, viewMode]);

  const handleToggleFullscreen = async () => {
    soundFx.playChime(600);
    const nextState = !isFullscreen;
    setIsFullscreen(nextState);
    try {
      if (nextState && modalRef.current?.requestFullscreen && !document.fullscreenElement) {
        await modalRef.current.requestFullscreen();
      } else if (!nextState && document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Fallback CSS full-viewport tetap aktif jika browser menolak Fullscreen API
    }
  };

  const handleClose = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    onClose();
  };

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'Escape') {
        if (isFullscreen) {
          setIsFullscreen(false);
        } else {
          handleClose();
        }
      } else if (e.key === '+' || e.key === '=') {
        setZoom((z) => Math.min(MAX_ZOOM, Number((z + ZOOM_STEP).toFixed(2))));
      } else if (e.key === '-') {
        setZoom((z) => Math.max(MIN_ZOOM, Number((z - ZOOM_STEP).toFixed(2))));
      } else if (e.key === '0') {
        setZoom(1);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isFullscreen]);

  const handleNext = () => {
    if (pageFlipRef.current) {
      pageFlipRef.current.flipNext('top');
    }
  };

  const handlePrev = () => {
    if (pageFlipRef.current) {
      pageFlipRef.current.flipPrev('top');
    }
  };

  const handleJumpToPage = (idx) => {
    if (pageFlipRef.current) {
      pageFlipRef.current.turnToPage(idx);
    }
  };

  const handleSwitchBook = (bookId) => {
    if (bookId !== selectedBookId) {
      soundFx.playChime(620);
      currentPageRef.current = 0;
      setCurrentPage(0);
      setBookAspect(DEFAULT_BOOK_ASPECT);
      setSelectedBookId(bookId);
      setIsDropdownOpen(false);
    }
  };

  const handleZoomIn = () => {
    setZoom((z) => Math.min(MAX_ZOOM, Number((z + ZOOM_STEP).toFixed(2))));
  };

  const handleZoomOut = () => {
    setZoom((z) => Math.max(MIN_ZOOM, Number((z - ZOOM_STEP).toFixed(2))));
  };

  const handleResetZoom = () => {
    setZoom(1);
  };

  // Smooth mouse drag-to-pan when zoomed in on desktop
  const handleStageMouseDown = (e) => {
    if (zoom <= 1 || !stageRef.current) return;
    dragPanRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      scrollLeft: stageRef.current.scrollLeft,
      scrollTop: stageRef.current.scrollTop,
    };
  };

  const handleStageMouseMove = (e) => {
    if (!dragPanRef.current.active || !stageRef.current) return;
    const dx = e.clientX - dragPanRef.current.startX;
    const dy = e.clientY - dragPanRef.current.startY;
    stageRef.current.scrollLeft = dragPanRef.current.scrollLeft - dx;
    stageRef.current.scrollTop = dragPanRef.current.scrollTop - dy;
  };

  const handleStageMouseUp = () => {
    dragPanRef.current.active = false;
  };

  if (!isOpen || !currentBook) return null;

  const renderedWidth = Math.round(fitSize.width * zoom);
  const renderedHeight = Math.round(fitSize.height * zoom);
  const zoomPercent = Math.round(zoom * 100);

  return (
    <AnimatePresence>
      <div
        className={`fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md ${
          isFullscreen ? 'p-0' : 'p-0 sm:p-2 md:p-3'
        }`}
        onClick={handleClose}
      >
        {/* MODAL CONTAINER: Fullscreen di mobile, ekstra luas di desktop + toggle Layar Penuh */}
        <motion.div
          ref={modalRef}
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className={`relative bg-[#f4f9f4] shadow-2xl overflow-hidden flex flex-col ${
            isFullscreen
              ? 'w-screen h-[100dvh] max-w-none max-h-none rounded-none border-0'
              : 'w-full h-[100dvh] sm:w-[96vw] sm:h-[94dvh] sm:max-w-[1520px] rounded-none sm:rounded-3xl border-0 sm:border-2 sm:border-[#c8e6c9]'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          {/* HEADER BAR */}
          <div className="px-3 sm:px-5 py-2 sm:py-2.5 bg-[#e2f0e0] border-b border-[#c8e6c9] flex items-center justify-between gap-2 sm:gap-3 select-none relative z-30 shrink-0">
            {/* LEFT: BOOK TITLE & SCALABLE DROPDOWN */}
            <div className="relative min-w-0 flex items-center gap-2">
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <h3 className="font-storybook font-bold text-xs sm:text-base text-[#0e2b17] truncate max-w-[130px] sm:max-w-xs md:max-w-md lg:max-w-lg">
                    {currentBook.judul}
                  </h3>

                  <button
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-lg bg-white/85 hover:bg-white text-[11px] font-bold text-[#1b5e20] border border-[#c8e6c9] shadow-sm transition-all cursor-pointer shrink-0"
                    title="Ganti Judul Buku"
                  >
                    <span>Ganti Buku</span>
                    <ChevronDown
                      size={13}
                      className={`transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                </div>

                <span className="hidden sm:block text-[11px] text-[#406349] font-medium truncate">
                  Penulis: {currentBook.penulis}
                </span>
              </div>

              {isDropdownOpen && (
                <div className="absolute top-full left-0 mt-2 w-72 sm:w-80 bg-white rounded-2xl shadow-2xl border border-[#c8e6c9] p-2 z-50 animate-fadeIn max-h-72 overflow-y-auto">
                  <div className="text-[10px] uppercase font-bold tracking-wider text-[#406349] px-3 py-1.5 border-b border-slate-100">
                    Pilih Buku Cerita Digital:
                  </div>

                  {Object.values(booksData).map((b) => (
                    <button
                      key={b.id}
                      onClick={() => handleSwitchBook(b.id)}
                      className={`w-full text-left p-2.5 rounded-xl transition-all flex items-start justify-between gap-2 text-xs cursor-pointer ${
                        selectedBookId === b.id
                          ? 'bg-[#2e7d32]/10 text-[#1b5e20] font-bold'
                          : 'hover:bg-slate-50 text-[#0e2b17]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="truncate font-semibold">{b.judul}</div>
                        <div className="text-[10px] text-slate-500">
                          {b.penulis} • {b.total} Halaman
                        </div>
                      </div>
                      {selectedBookId === b.id && <Check size={16} className="text-[#2e7d32] shrink-0 mt-0.5" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* RIGHT CONTROLS: VIEW MODE, ZOOM (DESKTOP), DOWNLOAD, PAGE COUNTER, FULLSCREEN, CLOSE */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              {/* Toggle 1 Halaman Besar / 2 Halaman Terbuka on Desktop */}
              <button
                type="button"
                onClick={() => {
                  soundFx.playChime(580);
                  setViewMode((m) => (m === 'single' ? 'spread' : 'single'));
                }}
                className="hidden md:inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1.5 rounded-full bg-white/85 hover:bg-white text-[#1b5e20] border border-[#c8e6c9] transition-colors shadow-sm cursor-pointer"
                title={
                  viewMode === 'single'
                    ? 'Ubah ke Tampilan 2 Halaman Berdampingan'
                    : 'Ubah ke Tampilan 1 Halaman Besar'
                }
              >
                <BookOpen size={13} />
                <span>{viewMode === 'single' ? '1 Hal Besar' : '2 Halaman'}</span>
              </button>

              {/* Zoom Pill on Tablet/Desktop */}
              <div className="hidden sm:inline-flex items-center rounded-full bg-white/85 border border-[#c8e6c9] p-0.5 shadow-sm">
                <button
                  type="button"
                  onClick={handleZoomOut}
                  disabled={zoom <= MIN_ZOOM}
                  title="Perkecil Tampilan (-)"
                  aria-label="Perkecil tampilan"
                  className="p-1.5 rounded-full text-[#1b5e20] hover:bg-[#e2f0e0] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ZoomOut size={14} />
                </button>
                <button
                  type="button"
                  onClick={handleResetZoom}
                  title="Reset Zoom 100% (0)"
                  className="px-2 text-[11px] font-bold text-[#0e2b17] min-w-[46px] text-center cursor-pointer"
                >
                  {zoomPercent}%
                </button>
                <button
                  type="button"
                  onClick={handleZoomIn}
                  disabled={zoom >= MAX_ZOOM}
                  title="Perbesar Tampilan (+)"
                  aria-label="Perbesar tampilan"
                  className="p-1.5 rounded-full text-[#1b5e20] hover:bg-[#e2f0e0] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ZoomIn size={14} />
                </button>
              </div>

              {currentBook.pdf && (
                <a
                  href={currentBook.pdf}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold p-2 md:px-3 md:py-1.5 rounded-full bg-white/85 hover:bg-white text-[#2e7d32] transition-colors shadow-sm"
                  title="Buka atau Unduh Berkas PDF Asli"
                  aria-label="Unduh PDF"
                >
                  <Download size={14} />
                  <span className="hidden md:inline">Unduh PDF</span>
                </a>
              )}

              <span className="text-[11px] sm:text-xs font-bold px-2 sm:px-2.5 py-1 rounded-full bg-[#c8e6c9] text-[#0e2b17] whitespace-nowrap">
                {currentPage + 1} / {totalPages}
              </span>

              <button
                type="button"
                onClick={handleToggleFullscreen}
                className="p-1.5 sm:p-2 rounded-full bg-white/85 hover:bg-white text-[#1b5e20] transition-colors shadow-sm cursor-pointer"
                title={isFullscreen ? 'Keluar Layar Penuh' : 'Mode Layar Penuh'}
                aria-label={isFullscreen ? 'Keluar Layar Penuh' : 'Mode Layar Penuh'}
              >
                {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              </button>

              <button
                type="button"
                onClick={handleClose}
                className="p-1.5 rounded-full hover:bg-white/80 text-[#0e2b17] transition-colors cursor-pointer"
                aria-label="Tutup Buku"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* PAGE FLIP STAGE */}
          <div
            ref={stageRef}
            onMouseDown={handleStageMouseDown}
            onMouseMove={handleStageMouseMove}
            onMouseUp={handleStageMouseUp}
            onMouseLeave={handleStageMouseUp}
            className={`flex-1 min-h-0 bg-[#0a1f11] relative select-none flex ${
              zoom > 1
                ? 'overflow-auto p-2 sm:p-4 cursor-grab active:cursor-grabbing touch-pan-x touch-pan-y'
                : 'overflow-hidden p-1.5 sm:p-3 items-center justify-center'
            }`}
          >
            {/* LOADING SPINNER */}
            {isLoading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0a1f11] z-30">
                <div className="w-10 h-10 border-4 border-[#2e7d32] border-t-transparent rounded-full animate-spin mb-3"></div>
                <p className="text-xs font-bold text-white/80">Menyiapkan Halaman Buku 3D...</p>
              </div>
            )}

            {/* FITTED / ZOOMED CONTAINER FOR PAGEFLIP */}
            <div
              className={`m-auto flex items-center justify-center shrink-0 ${
                zoom > 1 ? 'pointer-events-none' : ''
              }`}
              style={{
                width: `${renderedWidth}px`,
                height: `${renderedHeight}px`,
              }}
            >
              <div ref={wrapperRef} className="w-full h-full relative" />
            </div>

            {zoom === 1 && (
              <p className="sm:hidden absolute bottom-2.5 left-1/2 -translate-x-1/2 text-[10px] text-white/65 bg-black/40 px-3 py-1 rounded-full whitespace-nowrap pointer-events-none">
                Tekan + untuk perbesar atau miringkan layar
              </p>
            )}

            {zoom > 1 && (
              <button
                type="button"
                onClick={handleResetZoom}
                className="fixed bottom-16 right-4 sm:bottom-20 sm:right-8 z-30 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0e2b17]/90 text-white text-[11px] font-bold border border-white/20 shadow-lg backdrop-blur cursor-pointer hover:bg-[#1b5e20]"
              >
                <RotateCcw size={12} /> Reset ({zoomPercent}%)
              </button>
            )}
          </div>

          {/* BOTTOM BAR */}
          <div className="px-3 sm:px-5 py-2 sm:py-2.5 bg-[#e2f0e0] border-t border-[#c8e6c9] flex items-center justify-between gap-2 select-none z-20 shrink-0">
            {/* PREVIOUS BUTTON */}
            <button
              type="button"
              onClick={handlePrev}
              disabled={currentPage === 0}
              className={`inline-flex items-center gap-1 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-bold transition-all shrink-0 ${
                currentPage === 0
                  ? 'opacity-40 cursor-not-allowed text-slate-400 bg-slate-100'
                  : 'bg-white hover:bg-white/90 text-[#0e2b17] shadow-sm cursor-pointer'
              }`}
            >
              <ChevronLeft size={15} />
              <span className="sm:hidden">Prev</span>
              <span className="hidden sm:inline">Sebelumnya</span>
            </button>

            {/* MOBILE ZOOM CONTROLS IN CENTER */}
            <div className="flex sm:hidden items-center rounded-full bg-white/90 border border-[#c8e6c9] p-0.5 shadow-sm">
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={zoom <= MIN_ZOOM}
                aria-label="Perkecil tampilan"
                className="p-1.5 rounded-full text-[#1b5e20] disabled:opacity-35"
              >
                <ZoomOut size={14} />
              </button>
              <button
                type="button"
                onClick={handleResetZoom}
                className="px-2 text-[11px] font-bold text-[#0e2b17] min-w-[44px] text-center"
              >
                {zoomPercent}%
              </button>
              <button
                type="button"
                onClick={handleZoomIn}
                disabled={zoom >= MAX_ZOOM}
                aria-label="Perbesar tampilan"
                className="p-1.5 rounded-full text-[#1b5e20] disabled:opacity-35"
              >
                <ZoomIn size={14} />
              </button>
            </div>

            {/* DESKTOP QUICK PAGE JUMP DOTS / SLIDER */}
            {totalPages > 24 ? (
              <div className="hidden sm:flex items-center gap-2.5 flex-1 max-w-xs mx-2">
                <input
                  type="range"
                  min={0}
                  max={totalPages - 1}
                  value={currentPage}
                  onChange={(e) => handleJumpToPage(Number(e.target.value))}
                  aria-label="Lompat ke halaman buku"
                  className="w-full accent-[#2e7d32] cursor-pointer"
                />
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-1 overflow-x-auto max-w-md py-1 px-2">
                {Array.from({ length: totalPages }).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleJumpToPage(idx)}
                    className={`h-2.5 rounded-full transition-all cursor-pointer ${
                      currentPage === idx
                        ? 'w-7 bg-[#2e7d32]'
                        : 'w-2 bg-[#c8e6c9] hover:bg-[#81c784]'
                    }`}
                    title={`Ke Halaman ${idx + 1}`}
                  />
                ))}
              </div>
            )}

            {/* NEXT BUTTON */}
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1 px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full bg-[#2e7d32] hover:bg-[#1b5e20] text-white text-[11px] sm:text-xs font-bold shadow-sm transition-all cursor-pointer shrink-0"
            >
              {currentPage === totalPages - 1 ? (
                <>Selesai 🎉</>
              ) : (
                <>
                  <span className="sm:hidden">Lanjut</span>
                  <span className="hidden sm:inline">Selanjutnya</span>
                  <ChevronRight size={15} />
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
