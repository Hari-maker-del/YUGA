/** Animation presets shared by Framer Motion and GSAP code. */
export const ease = {
  cinematic: [0.16, 1, 0.3, 1] as [number, number, number, number],
  gentle: [0.45, 0, 0.2, 1] as [number, number, number, number],
};

export const duration = {
  quick: 0.35,
  base: 0.8,
  slow: 1.2,
  epic: 1.8,
};

export const revealVariants = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: duration.slow, ease: ease.cinematic } },
};

export const staggerContainer = (stagger = 0.08, delay = 0) => ({
  hidden: {},
  visible: { transition: { staggerChildren: stagger, delayChildren: delay } },
});
