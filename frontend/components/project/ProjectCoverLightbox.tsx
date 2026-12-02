"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Maximize2, X, ZoomIn, ZoomOut } from 'lucide-react';
import MuseumEngravedFrame from '@/components/project/MuseumEngravedFrame';

interface ProjectCoverLightboxProps {
  src: string;
  alt: string;
  title: string;
  category?: string;
  period?: string;
  inspectLabel: string;
  closeLabel: string;
  zoomInLabel: string;
  zoomOutLabel: string;
}

const subscribeClient = () => () => {};

/**
 * Flush neoclassical engraved gallery frame for project cover plates with an
 * accessible, zoomable full-screen inspection lightbox.
 */
export default function ProjectCoverLightbox({
  src,
  alt,
  title,
  category,
  period,
  inspectLabel,
  closeLabel,
  zoomInLabel,
  zoomOutLabel,
}: ProjectCoverLightboxProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const wasOpenRef = useRef(false);
  const mounted = useSyncExternalStore(
    subscribeClient,
    () => true,
    () => false
  );

  const closeLightbox = useCallback(() => {
    setIsOpen(false);
    setIsZoomed(false);
  }, []);

  const openLightbox = useCallback(() => {
    setIsZoomed(false);
    setIsOpen(true);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        triggerRef.current?.focus();
      }
      return;
    }

    wasOpenRef.current = true;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 30);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeLightbox();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, closeLightbox]);

  return (
    <>
      <figure className="mb-10 sm:mb-12">
        <MuseumEngravedFrame variant="dossier" active>
          <button
            ref={triggerRef}
            type="button"
            onClick={openLightbox}
            aria-label={`${title} — ${inspectLabel}`}
            className="project-cover-viewport group/plate relative block w-full overflow-hidden bg-[#0E0E0E] portfolio-light:bg-paper-raised cursor-zoom-in focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#CDCDCD] portfolio-light:focus-visible:outline-[#0E0E0E]"
          >
            <img
              src={src}
              alt={alt}
              className="block w-full h-auto select-none transition-transform duration-500 group-hover/plate:scale-[1.012]"
              draggable={false}
            />

            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#0E0E0E]/82 text-[#CDCDCD] border border-[#636363]/45 font-mono text-[10px] uppercase tracking-[0.14em] opacity-0 group-hover/plate:opacity-100 group-focus-visible/plate:opacity-100 transition-opacity duration-200"
            >
              <ZoomIn className="w-3 h-3" />
              {inspectLabel}
            </span>
          </button>
        </MuseumEngravedFrame>

        <figcaption className="mt-2.5 flex items-center justify-end">
          <button
            type="button"
            onClick={openLightbox}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#636363] portfolio-light:text-ink-muted hover:text-[#CDCDCD] portfolio-light:hover:text-ink transition-colors cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{inspectLabel}</span>
          </button>
        </figcaption>
      </figure>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {isOpen && (
              <div
                role="dialog"
                aria-modal="true"
                aria-label={title}
                className="fixed inset-0 z-[120] flex flex-col justify-between p-3 sm:p-6 md:p-8"
              >
                {/* Backdrop */}
                <motion.div
                  onClick={closeLightbox}
                  initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="absolute inset-0 bg-[#0E0E0E]/92 backdrop-blur-md"
                />

                {/* Top Lightbox HUD Bar */}
                <div className="relative z-10 w-full max-w-6xl mx-auto flex items-center justify-between gap-4 px-3 py-2.5 sm:px-4 rounded-xl bg-[#161616]/95 border border-[#636363]/40 text-[#CDCDCD]">
                  <span className="text-xs sm:text-sm font-medium truncate">
                    {title}
                  </span>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setIsZoomed((prev) => !prev)}
                      aria-label={isZoomed ? zoomOutLabel : zoomInLabel}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#636363]/45 hover:border-[#CDCDCD]/65 bg-[#0E0E0E]/70 text-xs font-mono text-[#CDCDCD]/85 hover:text-[#CDCDCD] transition-colors cursor-pointer"
                    >
                      {isZoomed ? (
                        <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span className="hidden sm:inline">
                        {isZoomed ? zoomOutLabel : zoomInLabel}
                      </span>
                    </button>

                    <button
                      ref={closeButtonRef}
                      type="button"
                      onClick={closeLightbox}
                      aria-label={closeLabel}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#636363]/45 hover:border-[#CDCDCD]/65 bg-[#0E0E0E]/70 text-xs font-mono text-[#CDCDCD]/85 hover:text-[#CDCDCD] transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                      <span className="hidden sm:inline">ESC</span>
                    </button>
                  </div>
                </div>

                {/* Framed Lightbox Artwork Canvas */}
                <motion.div
                  onClick={(e) => {
                    if (e.target === e.currentTarget) {
                      closeLightbox();
                    }
                  }}
                  initial={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 0, scale: 0.97 }
                  }
                  animate={{ opacity: 1, scale: 1 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.98 }
                  }
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="relative z-10 flex-1 min-h-0 flex items-center justify-center my-3 sm:my-4 overflow-auto"
                >
                  <button
                    type="button"
                    onClick={() => setIsZoomed((prev) => !prev)}
                    aria-label={isZoomed ? zoomOutLabel : zoomInLabel}
                    className={`block transition-transform duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#CDCDCD] ${
                      isZoomed
                        ? 'max-w-none w-[140%] sm:w-[130%] cursor-zoom-out'
                        : 'max-w-6xl max-h-full w-auto cursor-zoom-in'
                    }`}
                  >
                    <MuseumEngravedFrame variant="dossier" active>
                      <img
                        src={src}
                        alt={alt}
                        className={`block mx-auto select-none object-contain bg-[#0E0E0E] ${
                          isZoomed
                            ? 'w-full h-auto'
                            : 'max-h-[74vh] w-auto max-w-full'
                        }`}
                        draggable={false}
                      />
                    </MuseumEngravedFrame>
                  </button>
                </motion.div>

                {/* Bottom Subtle Caption */}
                <div className="relative z-10 text-center font-mono text-[11px] text-[#CDCDCD]/55 tracking-[0.12em]">
                  {category || 'Engineering'} · {period || '2025'}
                </div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
