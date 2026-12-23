"use client";

import { useEffect, useRef } from "react";

/** Event the smooth-scroll provider listens to, so Lenis pauses too. */
export const SCROLL_LOCK_EVENT = "vora:scroll-lock";

let locks = 0;

/**
 * Locks page scrolling while `locked` is true. Several overlays can hold the
 * lock at once (it is counted), the scrollbar gap is padded so the page does
 * not shift sideways, and Lenis smooth scroll is paused for the duration.
 */
export function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const html = document.documentElement;
    const body = document.body;

    if (locks === 0) {
      const gap = window.innerWidth - html.clientWidth;
      html.style.overflow = "hidden";
      body.style.overflow = "hidden";
      // Stops the rubber-band scroll chaining through to the page on iOS.
      body.style.overscrollBehavior = "none";
      if (gap > 0) body.style.paddingRight = `${gap}px`;
      window.dispatchEvent(new CustomEvent(SCROLL_LOCK_EVENT, { detail: true }));
    }
    locks += 1;

    return () => {
      locks = Math.max(0, locks - 1);
      if (locks === 0) {
        html.style.overflow = "";
        body.style.overflow = "";
        body.style.overscrollBehavior = "";
        body.style.paddingRight = "";
        window.dispatchEvent(new CustomEvent(SCROLL_LOCK_EVENT, { detail: false }));
      }
    };
  }, [locked]);
}

/** Open traps, newest last: only the top one answers Tab and Escape. */
const trapStack: symbol[] = [];

/**
 * Keeps Tab / Shift+Tab inside `container` and closes on Escape.
 * Focus moves into the container on mount and back to `returnTo` on unmount.
 * Traps stack, so Escape in a dialog opened over a drawer closes the dialog only.
 * Focus goes to an inner `data-autofocus` element, else the container if it carries
 * `data-autofocus`, else the first focusable.
 */
export function useFocusTrap(
  active: boolean,
  container: React.RefObject<HTMLElement | null>,
  onEscape: () => void,
  returnTo?: React.RefObject<HTMLElement | null>
) {
  // Always call the latest handler (it may close over changing state).
  const escRef = useRef(onEscape);
  escRef.current = onEscape;

  useEffect(() => {
    if (!active) return;
    const el = container.current;
    const id = Symbol("trap");
    trapStack.push(id);
    const returnEl = returnTo?.current ?? (document.activeElement as HTMLElement | null);

    const focusables = () =>
      el
        ? Array.from(
            el.querySelectorAll<HTMLElement>(
              'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
            )
          ).filter((n) => n.offsetParent !== null)
        : [];

    // Wait a frame so the panel has mounted and is visible.
    const raf = requestAnimationFrame(() => {
      const auto =
        el?.querySelector<HTMLElement>("[data-autofocus]") ??
        (el?.matches("[data-autofocus]") ? el : null);
      (auto ?? focusables()[0])?.focus({ preventScroll: true });
    });

    const onKey = (e: KeyboardEvent) => {
      if (trapStack[trapStack.length - 1] !== id) return;
      if (e.key === "Escape") {
        e.preventDefault();
        escRef.current();
        return;
      }
      if (e.key !== "Tab") return;
      const list = focusables();
      if (!list.length) return;
      const first = list[0];
      const last = list[list.length - 1];
      const at = document.activeElement;
      // Focus outside the trap, or on the container itself: step to an end.
      if (!el?.contains(at) || at === el) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
        return;
      }
      if (e.shiftKey && at === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && at === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey);
      trapStack.splice(trapStack.indexOf(id), 1);
      returnEl?.focus?.({ preventScroll: true });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);
}
