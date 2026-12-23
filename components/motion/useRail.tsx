"use client";

import { useEffect, useState, type RefObject } from "react";
import { motion, useMotionValue, useTransform, type MotionValue } from "framer-motion";
import { cn } from "@/lib/utils";

type RailState = {
  /** 0 → 1 across the rail's scroll range. */
  progress: MotionValue<number>;
  /** Share of the rail that is visible (thumb length), 0–1. */
  visible: number;
  atStart: boolean;
  atEnd: boolean;
  scrollable: boolean;
};

/**
 * Horizontal product / review rails.
 *
 * - Tracks scroll progress and whether either end is reached (so arrow
 *   controls can dim at the ends).
 * - With a mouse, the rail can be dragged sideways like a touch carousel.
 *   Snap is paused during the drag and restored after, so it settles onto a
 *   card; a drag never fires the click of the card it ends on. Touch and pen
 *   keep the browser's native scrolling, momentum and snap untouched.
 *
 * `deps` re-binds the listeners when the rail element is replaced (a keyed
 * remount after a filter change, for example).
 */
export function useRail(ref: RefObject<HTMLElement | null>, deps: unknown[] = []): RailState {
  const progress = useMotionValue(0);
  const [state, setState] = useState({ visible: 1, atStart: true, atEnd: false, scrollable: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const measure = () => {
      const max = el.scrollWidth - el.clientWidth;
      const p = max > 1 ? el.scrollLeft / max : 0;
      progress.set(p);
      const next = {
        visible: el.scrollWidth ? Math.min(1, el.clientWidth / el.scrollWidth) : 1,
        atStart: el.scrollLeft <= 2,
        atEnd: max <= 1 || el.scrollLeft >= max - 2,
        scrollable: max > 1,
      };
      setState((s) =>
        s.visible === next.visible && s.atStart === next.atStart && s.atEnd === next.atEnd && s.scrollable === next.scrollable
          ? s
          : next
      );
    };
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(el);

    // Mouse drag-to-scroll.
    let startX = 0;
    let startLeft = 0;
    let pointer: number | null = null;
    let dragged = false;

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      pointer = e.pointerId;
      startX = e.clientX;
      startLeft = el.scrollLeft;
      dragged = false;
    };
    const onMove = (e: PointerEvent) => {
      if (pointer !== e.pointerId) return;
      const dx = e.clientX - startX;
      if (!dragged && Math.abs(dx) > 6) {
        dragged = true;
        el.setPointerCapture(e.pointerId);
        el.style.scrollSnapType = "none";
        el.style.cursor = "grabbing";
        el.style.userSelect = "none";
      }
      if (dragged) el.scrollLeft = startLeft - dx;
    };
    const onUp = (e: PointerEvent) => {
      if (pointer !== e.pointerId) return;
      pointer = null;
      if (!dragged) return;
      el.style.cursor = "";
      el.style.userSelect = "";
      // Restoring snap makes the browser glide to the nearest card.
      requestAnimationFrame(() => (el.style.scrollSnapType = ""));
      // Swallow the click that follows a drag.
      const block = (ev: MouseEvent) => {
        ev.preventDefault();
        ev.stopPropagation();
      };
      el.addEventListener("click", block, { capture: true, once: true });
      setTimeout(() => el.removeEventListener("click", block, { capture: true }), 0);
    };
    const noNativeDrag = (e: DragEvent) => e.preventDefault();

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("dragstart", noNativeDrag);

    return () => {
      el.removeEventListener("scroll", measure);
      ro.disconnect();
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("dragstart", noNativeDrag);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { progress, ...state };
}

/**
 * Slim progress track under a rail: the thumb's length is the visible share
 * of the rail and it slides with the scroll. Hidden when nothing overflows.
 */
export function RailProgress({ rail, className }: { rail: RailState; className?: string }) {
  const { progress, visible, scrollable } = rail;
  // Thumb translate, as a share of its own width, to travel the full track.
  const x = useTransform(progress, (p) => `${p * ((1 - visible) / visible) * 100}%`);
  if (!scrollable) return null;
  return (
    <div aria-hidden className={cn("relative h-[2px] overflow-hidden rounded-full bg-sand", className)}>
      <motion.div
        style={{ width: `${visible * 100}%`, x }}
        className="absolute inset-y-0 left-0 rounded-full bg-espresso"
      />
    </div>
  );
}
