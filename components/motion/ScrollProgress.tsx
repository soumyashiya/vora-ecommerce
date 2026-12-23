"use client";

import { motion, useScroll, useSpring } from "framer-motion";

/**
 * Reading progress for long documents: a hairline across the very top of the
 * viewport that fills as you scroll. Transform-only (scaleX), so it costs
 * nothing to animate; decorative, so it is hidden from assistive tech.
 */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 34, mass: 0.4 });

  return (
    <motion.div
      aria-hidden
      style={{ scaleX, top: "var(--safe-top)" }}
      className="pointer-events-none fixed inset-x-0 z-[60] h-[3px] origin-left bg-chartreuse"
    />
  );
}
