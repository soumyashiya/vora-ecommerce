"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useDragControls,
  type PanInfo,
  type Variants,
} from "framer-motion";
import { FiX } from "react-icons/fi";
import { useFocusTrap, useScrollLock } from "@/hooks/useScrollLock";
import { useIsPhone } from "@/hooks/useMediaQuery";
import { LAYER, type Layer } from "@/lib/layers";
import { cn } from "@/lib/utils";

/**
 * How a panel is presented. Phones and larger screens choose separately, so
 * one overlay can be a bottom sheet in the hand and a dialog on a desk.
 *
 * - dialog      centred card
 * - sheet       slides up from the bottom edge, drag the handle down to close
 * - drawer      full-height panel from the right (or left) edge
 * - fullscreen  covers the viewport (image viewer)
 * - float       a card that springs up from the bottom, inset from every
 *               edge (bottom-right from sm); drag its header down to close
 */
export type Presentation = "dialog" | "sheet" | "drawer" | "fullscreen" | "float";

/** iOS-style deceleration: quick off the mark, long soft landing. */
const EASE_OUT = [0.32, 0.72, 0, 1] as const;
const EASE_IN = [0.4, 0, 1, 1] as const;

type OverlayCtx = {
  presentation: Presentation;
  close: () => void;
  /** Spread onto a header to make it a drag handle for sheets. */
  dragHandle: { onPointerDown?: (e: React.PointerEvent) => void; style?: React.CSSProperties };
};
const Ctx = createContext<OverlayCtx | null>(null);
/** Access the surrounding overlay (its close and drag handle) from inside it. */
export const useOverlay = () => useContext(Ctx);

type Props = {
  open: boolean;
  /** Leave out to make the overlay non-dismissible (no backdrop close, no Escape). */
  onClose?: () => void;
  /** Phones (below 640px). */
  mobile?: Presentation;
  /** 640px and up. */
  desktop?: Presentation;
  /** Which edge a drawer comes from. */
  side?: "right" | "left";
  /** Accessible name: a label, or the id of the visible heading. */
  label?: string;
  labelledBy?: string;
  role?: "dialog" | "alertdialog";
  layer?: Layer;
  /** Classes for the panel (width, background, radius overrides…). */
  className?: string;
  /** Replace the default scrim (colour and opacity) for this overlay. */
  backdropClassName?: string;
  /** Pad the bottom of sheets by the home-indicator inset. Turn off if the content does it. */
  safeArea?: boolean;
  /** Sheets: show the grab handle and allow drag-to-dismiss. */
  handle?: boolean;
  /** Handle colour: dark bar on light panels, light bar on dark panels. */
  handleTone?: "dark" | "light";
  /** Element focus returns to on close (defaults to whatever had focus). */
  returnFocus?: RefObject<HTMLElement | null>;
  /**
   * Focus the panel itself on open (default) so screen readers announce the
   * dialog and no focus ring lands on a control. An inner `data-autofocus`
   * element still wins. Set false to focus the first control instead.
   */
  focusPanel?: boolean;
  onExitComplete?: () => void;
  children: ReactNode;
};

const SCRIM: Record<Presentation, string> = {
  dialog: "bg-espresso/55",
  sheet: "bg-espresso/50",
  drawer: "bg-espresso/45",
  fullscreen: "bg-[#0E0A06]/[0.97]",
  float: "bg-espresso/55",
};

/**
 * The one overlay primitive behind every sheet, drawer and dialog on the site.
 * Portalled to <body> (so z-index is never trapped by a parent), it locks page
 * scroll, traps focus, closes on Escape and outside tap, respects the iPhone
 * safe areas and reduced motion, and only animates transform and opacity so
 * it stays smooth on iOS Safari and Android Chrome alike.
 */
export default function Overlay({
  open,
  onClose,
  mobile = "sheet",
  desktop = "dialog",
  side = "right",
  label,
  labelledBy,
  role = "dialog",
  layer = "overlay",
  className,
  backdropClassName,
  safeArea = true,
  handle = true,
  handleTone = "dark",
  returnFocus,
  focusPanel = true,
  onExitComplete,
  children,
}: Props) {
  const isPhone = useIsPhone();
  const presentation = isPhone ? mobile : desktop;
  const panel = useRef<HTMLDivElement>(null);
  const drag = useDragControls();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const dismissible = Boolean(onClose);
  const close = () => onClose?.();

  useScrollLock(open);
  useFocusTrap(open, panel, close, returnFocus);

  const isSheet = presentation === "sheet";
  const isFloat = presentation === "float";
  const canDrag = (isSheet || isFloat) && dismissible && handle;
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 110 || info.velocity.y > 520) close();
  };

  const startDrag = canDrag
    ? { onPointerDown: (e: React.PointerEvent) => drag.start(e), style: { touchAction: "none" as const } }
    : {};

  const edge = side === "left" ? "-100%" : "100%";
  const variantsFor = (): Variants => {
    switch (presentation) {
      case "sheet":
        return {
          hidden: { y: "100%" },
          shown: { y: 0, transition: { duration: 0.5, ease: EASE_OUT } },
          gone: { y: "100%", transition: { duration: 0.32, ease: EASE_IN } },
        };
      case "drawer":
        return {
          hidden: { x: edge },
          shown: { x: 0, transition: { duration: 0.5, ease: EASE_OUT } },
          gone: { x: edge, transition: { duration: 0.32, ease: EASE_IN } },
        };
      case "float":
        return {
          hidden: { opacity: 0, y: 48, scale: 0.94 },
          shown: {
            opacity: 1,
            y: 0,
            scale: 1,
            transition: { type: "spring", stiffness: 340, damping: 30, mass: 0.9, opacity: { duration: 0.2 } },
          },
          gone: { opacity: 0, y: 32, scale: 0.96, transition: { duration: 0.22, ease: EASE_IN } },
        };
      case "fullscreen":
        return {
          hidden: { opacity: 0, scale: 0.98 },
          shown: { opacity: 1, scale: 1, transition: { duration: 0.32, ease: EASE_OUT } },
          gone: { opacity: 0, scale: 0.98, transition: { duration: 0.22, ease: EASE_IN } },
        };
      default:
        return {
          hidden: { opacity: 0, y: 18, scale: 0.97 },
          shown: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.42, ease: EASE_OUT } },
          gone: { opacity: 0, y: 10, scale: 0.98, transition: { duration: 0.2, ease: EASE_IN } },
        };
    }
  };

  const wrap: Record<Presentation, string> = {
    dialog: "items-center justify-center p-4 sm:p-6",
    sheet: "items-end justify-center",
    drawer: side === "left" ? "justify-start" : "justify-end",
    fullscreen: "",
    float:
      "items-end justify-center px-3 pb-[max(12px,var(--safe-bottom))] pt-[calc(var(--safe-top)+16px)] sm:justify-end sm:p-6",
  };

  const shape: Record<Presentation, string> = {
    dialog: "w-full max-w-lg max-h-[calc(100svh-2rem)] rounded-[16px] sm:max-h-[calc(100svh-3rem)]",
    // The top inset keeps the sheet clear of the notch / status bar.
    sheet: "w-full max-h-[calc(100svh-var(--safe-top)-12px)] rounded-t-[22px]",
    drawer: "h-full w-full max-w-[440px] pt-safe",
    fullscreen: "h-full w-full",
    // The panel itself is transparent: floating content brings its own cards.
    float: "w-full max-w-[440px] max-h-full origin-bottom bg-transparent shadow-none sm:origin-bottom-right",
  };

  if (!mounted) return null;

  return createPortal(
    <MotionConfig reducedMotion="user">
      <AnimatePresence onExitComplete={onExitComplete}>
        {open && (
          <motion.div
            key="overlay"
            className={cn("fixed inset-0 flex", wrap[presentation])}
            style={{ zIndex: LAYER[layer] }}
          >
            <motion.div
              aria-hidden
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: 0.3, ease: "easeOut" } }}
              exit={{ opacity: 0, transition: { duration: 0.28, ease: "easeIn" } }}
              onClick={dismissible ? close : undefined}
              // touch-action stops a swipe on the scrim scrolling the page on iOS.
              style={{ touchAction: "none" }}
              className={cn(
                "absolute inset-0 [-webkit-tap-highlight-color:transparent]",
                backdropClassName ?? SCRIM[presentation],
                presentation !== "fullscreen" && "sm:backdrop-blur-[2px]"
              )}
            />

            <motion.div
              ref={panel}
              role={role}
              aria-modal="true"
              aria-label={labelledBy ? undefined : label}
              aria-labelledby={labelledBy}
              tabIndex={-1}
              variants={variantsFor()}
              initial="hidden"
              animate="shown"
              exit="gone"
              drag={canDrag ? "y" : false}
              dragControls={drag}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.9 }}
              dragMomentum={false}
              onDragEnd={canDrag ? onDragEnd : undefined}
              data-lenis-prevent
              data-autofocus={focusPanel ? "" : undefined}
              data-presentation={presentation}
              className={cn(
                "relative flex flex-col overflow-hidden bg-cream shadow-lift outline-none will-change-transform",
                shape[presentation],
                className
              )}
              style={isSheet && safeArea ? { paddingBottom: "var(--safe-bottom)" } : undefined}
            >
              {canDrag && isSheet && (
                // A generous grab zone across the top of the sheet, with the
                // visible bar centred in it.
                <div
                  aria-hidden
                  {...startDrag}
                  className="absolute inset-x-0 top-0 z-20 flex h-6 cursor-grab justify-center pt-2 active:cursor-grabbing"
                >
                  <span
                    className={cn(
                      "h-1 w-10 rounded-full",
                      handleTone === "light" ? "bg-cream/30" : "bg-espresso/20"
                    )}
                  />
                </div>
              )}
              <Ctx.Provider value={{ presentation, close, dragHandle: startDrag }}>
                {children}
              </Ctx.Provider>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>,
    document.body
  );
}

/** A 44px round close control, consistent across every overlay. */
export function CloseButton({
  onClick,
  label = "Close",
  tone = "light",
  className,
}: {
  onClick: () => void;
  label?: string;
  /** light: on cream panels · dark: on espresso panels · glass: over imagery */
  tone?: "light" | "dark" | "glass";
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        "grid h-11 w-11 flex-none place-items-center rounded-full transition-colors [-webkit-tap-highlight-color:transparent]",
        tone === "light" && "bg-beige text-espresso hover:bg-sand active:bg-sand",
        tone === "dark" && "bg-cream/10 text-cream hover:bg-cream/20 active:bg-cream/20",
        tone === "glass" && "bg-black/40 text-white backdrop-blur-md hover:bg-black/55 active:bg-black/60",
        className
      )}
    >
      <FiX size={19} />
    </button>
  );
}
