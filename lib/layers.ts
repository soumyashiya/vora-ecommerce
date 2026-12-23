/**
 * One z-index scale for everything that floats, lowest first. Overlays render
 * in a portal on <body>, so these values compete only with each other and the
 * fixed header, never with a parent's stacking context.
 *
 *   header 50 · mobile nav 70–80 · mobile search 90 · preloader 100 (CSS)
 */
export const LAYER = {
  /** Sheets, drawers and dialogs opened from the page. */
  overlay: 95,
  /** A dialog opened on top of another overlay (confirmations, image viewer). */
  stacked: 110,
  /** The site-entry partner notice. */
  notice: 120,
  /** Toasts sit above everything so feedback is never hidden. */
  toast: 200,
} as const;

export type Layer = keyof typeof LAYER;
