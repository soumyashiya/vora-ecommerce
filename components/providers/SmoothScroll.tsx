"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import { SCROLL_LOCK_EVENT } from "@/hooks/useScrollLock";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function SmoothScroll({
  children,
}: {
  children: React.ReactNode;
}) {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    // Respect reduced-motion users — skip the smooth scroll hijack.
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.6,
    });

    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    // Back / forward: drop any glide still in flight before the browser
    // restores the old scroll position, so Lenis does not pull it away.
    const onPop = () => settle(lenis);
    window.addEventListener("popstate", onPop);

    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Anchor links route through Lenis for buttery in-page jumps.
    const onClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement)?.closest(
        'a[href^="#"]'
      ) as HTMLAnchorElement | null;
      if (!target) return;
      const id = target.getAttribute("href");
      if (!id || id === "#") return;
      const el = document.querySelector(id);
      if (el) {
        e.preventDefault();
        // Clear the real sticky chrome (announcement strip + header + notch),
        // measured at click time — it is 90px on desktop but 102px+ on phones.
        const chrome = document.querySelector<HTMLElement>("[data-site-chrome]");
        lenis.scrollTo(el as HTMLElement, {
          offset: -((chrome?.offsetHeight ?? 90) + 12),
        });
      }
    };
    document.addEventListener("click", onClick);

    // Menus and sheets lock the page; pause Lenis while they are open.
    const onLock = (e: Event) => {
      if ((e as CustomEvent<boolean>).detail) lenis.stop();
      else lenis.start();
    };
    window.addEventListener(SCROLL_LOCK_EVENT, onLock);

    ScrollTrigger.refresh();

    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("popstate", onPop);
      lenisRef.current = null;
      window.removeEventListener(SCROLL_LOCK_EVENT, onLock);
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);

  // After every route change: sync Lenis to wherever Next (or the browser,
  // on back / forward) left the page, then let ScrollTrigger re-measure the
  // new page once it has laid out.
  useEffect(() => {
    if (lenisRef.current) settle(lenisRef.current);
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(raf);
  }, [pathname]);

  return <>{children}</>;
}

/** Stop any glide in flight and pin Lenis to the current scroll position. */
const settle = (lenis: Lenis) =>
  lenis.scrollTo(window.scrollY, { immediate: true, force: true });
