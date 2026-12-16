import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { INTRO_TIMING } from '../../lib/constants/theme';

export interface PeerlyIntroProps {
  onComplete: () => void;
}

type IntroPhase = 'writing' | 'settled' | 'exiting';

export const PeerlyIntro: React.FC<PeerlyIntroProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState<IntroPhase>('writing');
  const [reducedMotion, setReducedMotion] = useState(false);
  const [canDismiss, setCanDismiss] = useState(false);

  const handleSkip = useCallback(() => {
    onComplete();
  }, [onComplete]);

  // Brief grace period so clicking Replay Intro does not instantly skip on the same click event
  useEffect(() => {
    const timer = setTimeout(() => {
      setCanDismiss(true);
    }, 150);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!canDismiss) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleSkip();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [canDismiss, handleSkip]);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mediaQuery.matches);

    const handleMotionChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
    };
    mediaQuery.addEventListener('change', handleMotionChange);

    if (mediaQuery.matches) {
      setPhase('settled');
      const tDone = setTimeout(() => {
        onComplete();
      }, 350);
      return () => {
        mediaQuery.removeEventListener('change', handleMotionChange);
        clearTimeout(tDone);
      };
    }

    // Immediate kinetic draw from 0ms — zero black-screen dead time
    const tSettled = setTimeout(() => {
      setPhase('settled');
    }, INTRO_TIMING.WORDMARK_DRAW_COMPLETE_MS);

    const tExiting = setTimeout(() => {
      setPhase('exiting');
    }, INTRO_TIMING.FADEOUT_START_MS);

    const tComplete = setTimeout(() => {
      onComplete();
    }, INTRO_TIMING.TOTAL_DURATION_MS);

    return () => {
      mediaQuery.removeEventListener('change', handleMotionChange);
      clearTimeout(tSettled);
      clearTimeout(tExiting);
      clearTimeout(tComplete);
    };
  }, [onComplete]);

  const isSettledOrExiting = phase === 'settled' || phase === 'exiting';

  return (
    <AnimatePresence>
      <motion.div
        id="peerly-cinematic-intro"
        initial={{ opacity: 1 }}
        animate={{ opacity: phase === 'exiting' ? 0 : 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        onClick={handleSkip}
        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#030509] text-white select-none overflow-hidden cursor-pointer"
      >
        {/* Immediate Atmospheric Depth & Precision Orbital Hairline */}
        <motion.div
          initial={reducedMotion ? { opacity: 0.28, scale: 1 } : { opacity: 0.16, scale: 0.88 }}
          animate={{
            opacity: isSettledOrExiting ? 0.32 : 0.24,
            scale: isSettledOrExiting ? 1.08 : 1,
          }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="absolute w-[340px] sm:w-[540px] h-[340px] sm:h-[540px] rounded-full bg-radial from-[#2563FF]/30 via-[#38BDF8]/10 to-transparent blur-[85px] pointer-events-none"
          aria-hidden="true"
        />

        <motion.div
          initial={reducedMotion ? { opacity: 0.18, scale: 1 } : { opacity: 0, scale: 0.9, rotate: -6 }}
          animate={{ opacity: 0.22, scale: 1, rotate: 0 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="absolute w-[280px] sm:w-[440px] h-[280px] sm:h-[440px] rounded-full border border-[#3B82FF]/20 pointer-events-none"
          aria-hidden="true"
        />

        {/* Center Container with Snappy Handwritten SVG Wordmark */}
        <motion.div
          initial={reducedMotion ? { opacity: 1, y: 0 } : { opacity: 1, y: 4 }}
          animate={{
            opacity: phase === 'exiting' ? 0 : 1,
            y: phase === 'exiting' ? -10 : 0,
          }}
          transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 flex flex-col items-center justify-center px-6"
        >
          <svg
            viewBox="0 0 460 130"
            width={460}
            height={130}
            aria-label="peerly"
            className="w-[240px] sm:w-[340px] md:w-[400px] aspect-[46/13] h-auto overflow-visible drop-shadow-[0_0_24px_rgba(37,99,255,0.45)]"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="peerlyStrokeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="55%" stopColor="#60A5FA" />
                <stop offset="100%" stopColor="#2563FF" />
              </linearGradient>
            </defs>

            {/* Letter "p" */}
            <motion.path
              d="M 45 42 C 43 72 39 108 36 122 M 38 72 C 44 54 68 46 82 56 C 94 66 92 86 78 94 C 64 100 42 96 38 72"
              stroke="url(#peerlyStrokeGradient)"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: reducedMotion ? 1 : 0, opacity: reducedMotion ? 1 : 0.3 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{
                pathLength: { duration: reducedMotion ? 0.01 : 0.24, ease: [0.22, 1, 0.36, 1], delay: 0 },
                opacity: { duration: 0.06, delay: 0 },
              }}
            />

            {/* Letter "e" (1) */}
            <motion.path
              d="M 98 78 C 114 74 130 68 132 58 C 132 46 112 48 102 62 C 92 76 102 96 126 92 C 136 90 144 82 148 76"
              stroke="url(#peerlyStrokeGradient)"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: reducedMotion ? 1 : 0, opacity: reducedMotion ? 1 : 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{
                pathLength: { duration: reducedMotion ? 0.01 : 0.22, ease: [0.22, 1, 0.36, 1], delay: reducedMotion ? 0 : 0.14 },
                opacity: { duration: 0.06, delay: reducedMotion ? 0 : 0.14 },
              }}
            />

            {/* Letter "e" (2) */}
            <motion.path
              d="M 152 78 C 168 74 184 68 186 58 C 186 46 166 48 156 62 C 146 76 156 96 180 92 C 190 90 198 82 202 76"
              stroke="url(#peerlyStrokeGradient)"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: reducedMotion ? 1 : 0, opacity: reducedMotion ? 1 : 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{
                pathLength: { duration: reducedMotion ? 0.01 : 0.22, ease: [0.22, 1, 0.36, 1], delay: reducedMotion ? 0 : 0.26 },
                opacity: { duration: 0.06, delay: reducedMotion ? 0 : 0.26 },
              }}
            />

            {/* Letter "r" */}
            <motion.path
              d="M 212 92 C 215 76 218 58 221 48 M 218 64 C 228 50 248 48 258 54"
              stroke="url(#peerlyStrokeGradient)"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: reducedMotion ? 1 : 0, opacity: reducedMotion ? 1 : 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{
                pathLength: { duration: reducedMotion ? 0.01 : 0.18, ease: [0.22, 1, 0.36, 1], delay: reducedMotion ? 0 : 0.38 },
                opacity: { duration: 0.06, delay: reducedMotion ? 0 : 0.38 },
              }}
            />

            {/* Letter "l" */}
            <motion.path
              d="M 268 92 C 274 68 288 28 290 18 C 291 14 286 16 280 28 C 274 44 268 76 270 90 C 272 98 282 96 294 88"
              stroke="url(#peerlyStrokeGradient)"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: reducedMotion ? 1 : 0, opacity: reducedMotion ? 1 : 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{
                pathLength: { duration: reducedMotion ? 0.01 : 0.22, ease: [0.22, 1, 0.36, 1], delay: reducedMotion ? 0 : 0.48 },
                opacity: { duration: 0.06, delay: reducedMotion ? 0 : 0.48 },
              }}
            />

            {/* Letter "y" */}
            <motion.path
              d="M 308 52 C 314 66 322 84 330 90 M 346 52 C 342 66 332 86 318 112 C 308 128 292 136 278 128"
              stroke="url(#peerlyStrokeGradient)"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: reducedMotion ? 1 : 0, opacity: reducedMotion ? 1 : 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{
                pathLength: { duration: reducedMotion ? 0.01 : 0.22, ease: [0.22, 1, 0.36, 1], delay: reducedMotion ? 0 : 0.58 },
                opacity: { duration: 0.06, delay: reducedMotion ? 0 : 0.58 },
              }}
            />

            {/* Ending spark */}
            <motion.circle
              cx="362"
              cy="48"
              r="3.5"
              fill="#60A5FA"
              initial={{ scale: reducedMotion ? 1 : 0, opacity: reducedMotion ? 1 : 0 }}
              animate={{ scale: 1, opacity: 0.95 }}
              transition={{
                duration: 0.18,
                delay: reducedMotion ? 0 : 0.72,
                ease: 'easeOut',
              }}
            />
          </svg>

          <motion.p
            initial={reducedMotion ? { opacity: 0.9, y: 0 } : { opacity: 0, y: 6 }}
            animate={{
              opacity: isSettledOrExiting ? 0.9 : 0,
              y: isSettledOrExiting ? 0 : 6,
            }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="mt-3 text-xs sm:text-sm font-display tracking-[0.22em] uppercase text-[#B4BCC8]"
          >
            Find your people · Build something together
          </motion.p>
        </motion.div>

        {/* Minimal Skip Control */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleSkip();
          }}
          className="absolute bottom-7 right-6 sm:right-8 text-xs font-mono text-[#B4BCC8] hover:text-white transition-colors py-1.5 px-3.5 rounded-lg border border-white/10 bg-[#0B0E14]/95 z-20 cursor-pointer hover:border-[#3B82FF]/50 flex items-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]"
          id="skip-intro-button"
        >
          <span>Skip</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#60A5FA]" aria-hidden="true" />
        </button>
      </motion.div>
    </AnimatePresence>
  );
};
