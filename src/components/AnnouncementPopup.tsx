import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';

const ANNOUNCEMENT_DELAY_MS = 4000;
const ANNOUNCEMENT_IMAGE_SRC = '/polymed_24_7_contact_centre_announcement.webp';

export const AnnouncementPopup: React.FC = () => {
  const [hasDelayElapsed, setHasDelayElapsed] = useState(false);
  const [isImageReady, setIsImageReady] = useState(false);
  const [hasImageError, setHasImageError] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  const shouldReduceMotion = useReducedMotion();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  const isOpen = hasDelayElapsed && isImageReady && !isDismissed;

  // Preload announcement WebP and start 4-second timer on every page load/refresh
  useEffect(() => {
    let isMounted = true;

    const preloadImg = new Image();
    preloadImg.onload = () => {
      if (isMounted) setIsImageReady(true);
    };
    preloadImg.onerror = () => {
      if (isMounted) {
        setHasImageError(true);
        setIsImageReady(true);
      }
    };
    preloadImg.src = ANNOUNCEMENT_IMAGE_SRC;

    if (preloadImg.complete) {
      setIsImageReady(true);
    }

    const timer = window.setTimeout(() => {
      if (isMounted) {
        setHasDelayElapsed(true);
      }
    }, ANNOUNCEMENT_DELAY_MS);

    return () => {
      isMounted = false;
      window.clearTimeout(timer);
    };
  }, []);

  // Lock background scrolling and prevent page interaction while modal is open
  useEffect(() => {
    if (!isOpen) return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus({ preventScroll: true });
    }, 30);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [isOpen]);

  const handleClose = () => {
    setIsDismissed(true);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Polymed SACCO 24/7 Contact Centre Announcement"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, pointerEvents: 'none' }}
          transition={{ duration: shouldReduceMotion ? 0.01 : 0.22, ease: 'easeOut' }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-5 sm:p-8 bg-slate-950/75 backdrop-blur-[2px] overflow-hidden"
        >
          {/* Unified popup container: artwork and red X button enter together in a single animation */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
            transition={{
              duration: shouldReduceMotion ? 0.01 : 0.28,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative inline-flex items-center justify-center max-w-[calc(100vw-2.5rem)] sm:max-w-[540px] md:max-w-[580px]"
          >
            {/* Separate functional red circular Close (X) button, rendered simultaneously with artwork */}
            <button
              ref={closeButtonRef}
              type="button"
              onClick={handleClose}
              aria-label="Close announcement"
              className="absolute top-1 -right-2 sm:top-2 sm:-right-3 z-20 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#EF4444] hover:bg-[#DC2626] active:scale-95 text-white border-[3px] border-white shadow-xl flex items-center justify-center transition-all duration-150 hover:scale-105 cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-white/80"
            >
              <X className="w-6 h-6 stroke-[2.75]" aria-hidden="true" />
            </button>

            {hasImageError ? (
              <div className="bg-white rounded-3xl p-8 sm:p-10 text-center shadow-2xl border border-sky-200 max-w-md w-full">
                <p className="text-xs font-bold uppercase tracking-wider text-[#00B1F0] mb-2">
                  A Special Announcement
                </p>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#071B35] font-heading mb-3">
                  Polymed SACCO 24/7 Contact Centre Coming Soon
                </h2>
                <p className="text-sm text-slate-600">
                  A new way to stay connected, anytime, day or night.
                </p>
              </div>
            ) : (
              <img
                src={ANNOUNCEMENT_IMAGE_SRC}
                alt="Polymed SACCO Special Announcement: Something Big Is Coming - Polymed SACCO is introducing a 24/7 Contact Centre Coming Soon"
                loading="eager"
                decoding="sync"
                referrerPolicy="no-referrer"
                onError={() => setHasImageError(true)}
                className="block max-h-[82dvh] w-auto max-w-full h-auto object-contain select-none drop-shadow-2xl"
              />
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
