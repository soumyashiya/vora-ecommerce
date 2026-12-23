"use client";

import { useEffect, useRef } from "react";
import { motion, useAnimate } from "framer-motion";
import { FiShoppingBag } from "react-icons/fi";
import { cn } from "@/lib/utils";

/**
 * Header bag icon with its count badge. When the count goes up the bag gives
 * a small nod and the badge pops, so an add-to-cart anywhere on the page is
 * acknowledged in the header too. Nothing moves on first paint or when the
 * count goes down, and nothing moves at all under reduced motion.
 */
export default function CartGlyph({
  count,
  ready,
  inverted,
}: {
  count: number;
  ready: boolean;
  inverted?: boolean;
}) {
  const [scope, animate] = useAnimate();
  const prev = useRef<number | null>(null);
  // Known during render, so the re-keyed badge mounts already popping.
  const grew = ready && prev.current !== null && count > prev.current;

  useEffect(() => {
    if (!ready) return;
    const didGrow = prev.current !== null && count > prev.current;
    prev.current = count;
    if (!didGrow || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    animate(
      scope.current,
      { rotate: [0, -14, 10, -5, 0], y: [0, -2.5, 0, 0, 0] },
      { duration: 0.6, ease: "easeOut" }
    );
  }, [count, ready, animate, scope]);

  return (
    <>
      <span ref={scope} className="grid place-items-center">
        <FiShoppingBag size={19} />
      </span>
      {ready && count > 0 && (
        <motion.span
          key={count}
          aria-hidden
          initial={grew ? { scale: 0.4 } : false}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 520, damping: 16 }}
          className={cn(
            "absolute right-0 top-0 grid h-[17px] min-w-[17px] place-items-center rounded-full px-1 text-[10px] font-semibold leading-none",
            inverted ? "bg-cream text-espresso" : "bg-espresso text-cream"
          )}
        >
          {count > 99 ? "99+" : count}
        </motion.span>
      )}
    </>
  );
}
