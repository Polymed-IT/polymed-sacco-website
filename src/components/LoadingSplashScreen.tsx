import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PROTECTED_PUBLIC_ASSETS } from '../utils/publicAssets';

interface LoadingSplashScreenProps {
  isVisible: boolean;
}

export const LoadingSplashScreen: React.FC<LoadingSplashScreenProps> = ({ isVisible }) => {
  // Dot colors sequence with light sky blue palette:
  // Light Sky (#E8F7FF) -> Bright Sky (#00AEEF) -> Pale Sky (#BAE6FD) -> Light Sky (#E8F7FF)
  const dotColorSequence = ['#E8F7FF', '#00AEEF', '#BAE6FD', '#E8F7FF'];
  const logoAsset = PROTECTED_PUBLIC_ASSETS.POLYMED_LOGO;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          key="splash-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.15, ease: 'easeOut' } }}
          exit={{ opacity: 0, transition: { duration: 0.15, ease: 'easeOut' } }}
          className="fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-white text-slate-800 select-none overflow-hidden"
          style={{ backgroundColor: '#ffffff' }}
        >
          <div className="flex flex-col items-center justify-center space-y-7 max-w-md px-6 text-center">
            {/* Heartbeat Animated Flat Logo */}
            <motion.div
              animate={{
                scale: [1, 1.06, 1],
                opacity: [0.95, 1, 0.95],
              }}
              transition={{
                duration: 2.8,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="will-change-transform flex items-center justify-center"
            >
              <img
                src={logoAsset.primaryUrl}
                onError={(e) => {
                  if (logoAsset.fallbackPublicUrl && e.currentTarget.src !== logoAsset.fallbackPublicUrl && !e.currentTarget.src.endsWith(logoAsset.fallbackPublicUrl)) {
                    e.currentTarget.src = logoAsset.fallbackPublicUrl;
                  } else if (logoAsset.secondaryFallbackUrl && e.currentTarget.src !== logoAsset.secondaryFallbackUrl) {
                    e.currentTarget.src = logoAsset.secondaryFallbackUrl;
                  }
                }}
                alt="Official Polymed SACCO Logo"
                className="h-36 sm:h-52 w-auto max-w-[380px] sm:max-w-[480px] object-contain block"
                style={{
                  filter: 'none',
                  boxShadow: 'none',
                  outline: 'none',
                  border: 'none',
                  background: 'transparent',
                }}
                referrerPolicy="no-referrer"
              />
            </motion.div>

            {/* Loading Indicator: 3 Circular Dots */}
            <div className="flex items-center justify-center space-x-3 pt-1">
              {[0, 1, 2].map((dotIndex) => (
                <motion.span
                  key={`loading-dot-${dotIndex}`}
                  className="w-3.5 h-3.5 rounded-full inline-block"
                  animate={{
                    backgroundColor: dotColorSequence,
                    scale: [1, 1.15, 1],
                  }}
                  transition={{
                    duration: 2.5,
                    repeat: Infinity,
                    delay: dotIndex * 0.5,
                    ease: 'easeInOut',
                  }}
                />
              ))}
            </div>

            {/* Loading Text */}
            <p
              className="text-base sm:text-lg font-bold font-sans tracking-wide"
              style={{ color: '#00AEEF' }}
            >
              Loading
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
