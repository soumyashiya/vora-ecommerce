"use client";

import { MotionConfig } from "framer-motion";

/**
 * Site-wide Motion settings. `reducedMotion="user"` makes every Motion
 * animation honour the OS "reduce motion" setting: movement (x, y, scale,
 * rotate) is dropped and only opacity and colour still ease, so nothing
 * slides or zooms for people who asked it not to.
 */
export default function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
