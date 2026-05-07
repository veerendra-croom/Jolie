/**
 * Jolie Design System - Motion Tokens
 * Formalized animation language for premium heritage storytelling.
 */

export const DURATIONS = {
  instant: 0.1,
  fast: 0.2,
  gentle: 0.4,
  cinematic: 0.6,
  immersive: 0.8,
  narrative: 1.2
} as const;

export const EASING = {
  // Classic "in-out" for general UI
  standard: [0.4, 0, 0.2, 1],
  // Quick response for buttons/feedback
  expressive: [1, 0, 0.2, 1],
  // Smooth entrance for cards/modals
  luxury: [0.19, 1, 0.22, 1],
  // Dramatic focal points
  cinematic: [0.22, 1, 0.36, 1],
  // Bouncy feedback (use sparingly)
  playful: [0.34, 1.56, 0.64, 1]
} as const;

export const VARIANTS = {
  fade: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 }
  },
  slideUp: {
    initial: { y: 20, opacity: 0 },
    animate: { y: 0, opacity: 1 },
    exit: { y: 20, opacity: 0 }
  },
  staggerContainer: {
    animate: {
      transition: {
        staggerChildren: 0.1
      }
    }
  },
  focalEntrance: {
    initial: { scale: 0.95, opacity: 0 },
    animate: { scale: 1, opacity: 1, transition: { duration: DURATIONS.cinematic, ease: EASING.luxury } }
  }
};
