"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { FiArrowRight } from "react-icons/fi";
import ProductCard from "@/components/shop/ProductCard";
import { ArrowControl } from "@/components/ui/Bits";
import SplitReveal from "@/components/ui/SplitReveal";
import { SHOP_CATEGORIES } from "@/lib/categories";
import { PRODUCTS } from "@/lib/products";
import { cn } from "@/lib/utils";
import { RailProgress, useRail } from "@/components/motion/useRail";

/** The home row shows the first few collections; Shop all reaches the rest. */
const HOME_TAB_COUNT = 4;

const TABS = [
  { label: "Best Sellers", match: (_c: string) => true },
  ...SHOP_CATEGORIES.slice(0, HOME_TAB_COUNT),
];

export default function Programs() {
  const [active, setActive] = useState(0);
  const rail = useRef<HTMLDivElement>(null);
  // The rail remounts per tab, so its listeners re-bind with `active`.
  const railState = useRail(rail, [active]);

  const items = useMemo(
    () => PRODUCTS.filter((p) => TABS[active].match(p.category)),
    [active]
  );

  const scrollBy = (dir: 1 | -1) => {
    const el = rail.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-card]");
    const step = card ? card.offsetWidth + 24 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    <section id="products" className="section-pad">
      <div className="container-x">
        <SplitReveal
          text="Shop Vora Labs"
          accent="Best Sellers"
          as="h2"
          className="display-2 mx-auto max-w-[20ch] text-center font-serif text-espresso"
        />

        {/* Phones: swipeable chips running edge to edge, so a cut-off chip
            reads as "more this way". */}
        <div className="no-scrollbar -mx-[max(20px,3.2vw)] mt-7 flex gap-2 overflow-x-auto px-[max(20px,3.2vw)] sm:hidden">
          {TABS.map((tab, i) => (
            <button
              key={tab.label}
              type="button"
              onClick={() => setActive(i)}
              aria-pressed={active === i}
              className={cn(
                "h-11 flex-none rounded-full border px-4 text-[12px] font-medium uppercase tracking-[0.06em] transition-colors duration-300",
                active === i
                  ? "border-espresso bg-espresso text-cream"
                  : "border-sand bg-cream text-clay"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* From sm: category filter — filters the rail in place. Auto margins
            centre the row when it fits without clipping it when it scrolls. */}
        <div className="no-scrollbar mt-10 hidden items-center gap-6 overflow-x-auto pb-1 sm:flex lg:gap-8 xl:gap-10 [&>*:first-child]:ml-auto [&>*:last-child]:mr-auto">
          {TABS.map((tab, i) => (
            <button
              key={tab.label}
              type="button"
              onClick={() => setActive(i)}
              data-active={active === i}
              aria-pressed={active === i}
              className="tab-link flex-none"
            >
              {tab.label}
            </button>
          ))}

          <Link href="/products" className="btn-solid btn-sm ml-2 flex-none">
            Shop all
          </Link>
        </div>

        {/* Carousel */}
        <div className="relative mt-7 sm:mt-10">
          <motion.div
            ref={rail}
            key={active}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45 }}
            className="snap-rail no-scrollbar -mx-[max(20px,3.2vw)] flex gap-4 overflow-x-auto px-[max(20px,3.2vw)] pb-2 sm:gap-6 lg:mx-0 lg:cursor-grab lg:px-0"
          >
            {items.map((p, i) => (
              <ProductCard
                key={p.slug}
                product={p}
                index={i}
                mobileAddButton
                // Phones: narrower than the screen so the next card peeks in.
                className="w-[72vw] flex-none xs:w-[62vw] sm:w-[44vw] lg:w-[calc((100%-48px)/3)]"
                // Mirrors the card widths on the left — the rail card is far
                // wider than a catalogue cell, so it needs its own hint.
                sizes="(max-width:480px) 72vw, (max-width:640px) 62vw, (max-width:1024px) 44vw, 31vw"
              />
            ))}
          </motion.div>

          {/* Where you are along the rail. */}
          <RailProgress rail={railState} className="mx-auto mt-5 w-[min(240px,50%)] sm:mt-6" />

          {/* Phones: a way into the full catalogue. */}
          <div className="mt-6 sm:hidden">
            <Link
              href="/products"
              className="flex h-12 w-full items-center justify-center gap-2 rounded-full border border-espresso/35 text-[13px] font-medium uppercase tracking-[0.07em] text-espresso transition-colors active:bg-espresso active:text-cream"
            >
              Shop all {PRODUCTS.length} products <FiArrowRight size={15} />
            </Link>
          </div>

          {/* From sm: rail controls — hidden when everything already fits */}
          {items.length > 3 && (
            <div className="mt-6 hidden justify-center gap-3 sm:flex lg:absolute lg:-right-1 lg:top-[38%] lg:mt-0 lg:justify-end">
              <ArrowControl
                direction="left"
                label="Previous products"
                onClick={() => scrollBy(-1)}
                disabled={railState.atStart}
                className="lg:hidden"
              />
              <ArrowControl
                direction="right"
                label="Next products"
                onClick={() => scrollBy(1)}
                disabled={railState.atEnd}
                className="bg-espresso text-cream transition-opacity duration-300 lg:h-12 lg:w-12"
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
