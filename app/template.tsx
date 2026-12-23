"use client";

import { useEffect } from "react";
import { MotionConfig, motion } from "framer-motion";

/**
 * Page transition. A template (unlike the layout) remounts on every route
 * change, so this is an enter-only animation: the new page fades in with a
 * small rise while the old one is simply replaced. Nothing waits on an exit,
 * so navigation is never delayed and Next's routing, prefetching and scroll
 * handling are untouched.
 *
 * - First load: no animation (the HTML arrives visible; the preloader owns
 *   the intro), so there is no hidden content and no LCP delay.
 * - Back / forward: fade only. The browser restores the scroll position, and
 *   a transform while scrolled would briefly shift fixed headers.
 * - Reduced motion: MotionConfig drops the rise, leaving a short fade.
 * - Query-only changes (shop filters) keep the same template, so they do not
 *   replay the transition.
 */

let navigated = false; // false until the first client-side route change
let fromHistory = false; // true when the change came from back / forward

if (typeof window !== "undefined") {
  window.addEventListener("popstate", () => {
    fromHistory = true;
  });
}

const EASE = [0.22, 1, 0.36, 1] as const;

export default function Template({ children }: { children: React.ReactNode }) {
  const animate = navigated;
  const slide = animate && !fromHistory;

  useEffect(() => {
    navigated = true;
    fromHistory = false;
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        data-page-transition
        initial={animate ? { opacity: 0, y: slide ? 10 : 0 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          opacity: { duration: slide ? 0.36 : 0.22, ease: "easeOut" },
          y: { duration: 0.5, ease: EASE },
        }}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}
