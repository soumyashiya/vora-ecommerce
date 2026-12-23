"use client";

import { useEffect, useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const EASE = [0.65, 0, 0.35, 1] as const;

/**
 * Editorial image reveal: the frame opens from a slightly inset rectangle to
 * full size while the photo inside settles from a gentle zoom. The frame
 * keeps its size the whole time (only clip-path and transform animate), so
 * there is no layout shift, and the photo is never fully hidden — a slow
 * connection shows an inset image, not an empty box.
 *
 * Reduced motion: it snaps straight to the open state.
 *
 * Give it the sizing / positioning classes the image wrapper had; children
 * are usually a `next/image` with `fill`.
 */
export default function RevealImage({
  children,
  className,
  radius = 10,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  /** Corner radius in px, matching the frame's rounded corners. */
  radius?: number;
  delay?: number;
}) {
  // Read after mount so the server and first client render match.
  const [still, setStill] = useState(false);
  useEffect(() => {
    setStill(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  const view = { once: true, amount: 0.25 } as const;
  return (
    <motion.div
      className={cn("relative overflow-hidden", className)}
      initial={{ clipPath: `inset(6% 4% 6% 4% round ${radius}px)` }}
      whileInView={{ clipPath: `inset(0% 0% 0% 0% round ${radius}px)` }}
      viewport={view}
      transition={still ? { duration: 0 } : { duration: 1.1, delay, ease: EASE }}
    >
      <motion.div
        className="absolute inset-0"
        initial={{ scale: 1.07 }}
        whileInView={{ scale: 1 }}
        viewport={view}
        transition={still ? { duration: 0 } : { duration: 1.5, delay, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
