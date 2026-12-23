"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { FiCheck, FiEye, FiPlus } from "react-icons/fi";
import { useCart } from "@/components/cart/CartContext";
import { StarRow } from "@/components/ui/Bits";
import type { Product } from "@/lib/products";
import { cn } from "@/lib/utils";
import QuickView from "./QuickView";
import { useMediaQuery } from "@/hooks/useMediaQuery";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Catalogue card.
 *
 * Tall photographic panel with a floating quick-add control, then a quiet
 * text block beneath it: attribute pill, uppercase name, one line of
 * description, and a rating / price row. Nothing is boxed — the photograph
 * is the card.
 */
/**
 * The card is used at very different widths — a 78vw swipe card on the home
 * rail, a 43vw grid cell on the catalogue — so the caller declares what the
 * packshot will actually occupy. The default matches the catalogue grid.
 */
const GRID_SIZES = "(max-width:767px) 45vw, 31vw";

export default function ProductCard({
  product,
  index = 0,
  className,
  sizes = GRID_SIZES,
  mobileAddButton = false,
}: {
  product: Product;
  index?: number;
  className?: string;
  sizes?: string;
  /** Phones: a full-width add-to-cart button under the card (wide rail cards). */
  mobileAddButton?: boolean;
}) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const [quick, setQuick] = useState(false);
  // Stagger by column, so each row of the grid ripples left to right
  // (two columns on phones, three from md) instead of in odd steps.
  const cols = useMediaQuery("(min-width: 768px)") ? 3 : 2;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    add(
      {
        slug: product.slug,
        name: product.name,
        price: product.price,
        image: product.image,
      },
      1
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1600);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, ease: EASE, delay: (index % cols) * 0.08 }}
      className={cn("group flex flex-col", className)}
    >
      <div className="relative overflow-hidden rounded-[6px] bg-beige">
        <Link
          href={`/products/${product.slug}`}
          className="relative block aspect-[7/8]"
          aria-label={product.name}
        >
          {/* Packshots are 4:5 studio shots with their own backdrop, so they
              fill the frame edge to edge. */}
          {/* The packshot settles from a slight zoom as the card arrives. */}
          <motion.span
            className="absolute inset-0 block"
            initial={{ scale: 1.06 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 1.2, ease: EASE, delay: (index % cols) * 0.08 }}
          >
            <Image
              src={product.image}
              alt={product.name}
              fill
              quality={90}
              sizes={sizes}
              className="origin-[50%_55%] object-cover transition-transform duration-[1.4s] ease-smooth group-hover:scale-[1.05]"
            />
          </motion.span>
        </Link>

        {/* Phones: small badges stacked in the corner so they never crowd
            the add button; from sm the original row. */}
        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-col items-start gap-1 sm:left-4 sm:top-4 sm:flex-row sm:items-center sm:gap-2">
          <span className="inline-flex items-center rounded-full bg-cream px-2.5 py-1 text-[10px] font-medium tracking-[0.04em] text-espresso sm:px-4 sm:py-2 sm:text-[12px]">
            {product.id}
          </span>
          {product.isNew && (
            <span className="inline-flex items-center rounded-full bg-chartreuse px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-espresso sm:px-4 sm:py-2 sm:text-[12px] sm:font-medium sm:tracking-[0.04em]">
              New
            </span>
          )}
        </div>

        <button
          onClick={handleAdd}
          aria-label={`Add ${product.name} to cart`}
          className="tap-pad absolute right-2.5 top-2.5 grid h-8 w-8 place-items-center rounded-[6px] sm:right-4 sm:top-4 bg-cream text-espresso transition-colors duration-300 hover:bg-espresso hover:text-cream"
        >
          <AnimatePresence mode="wait" initial={false}>
            {added ? (
              <motion.span
                key="added"
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.6, opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                <FiCheck size={15} />
              </motion.span>
            ) : (
              <motion.span
                key="add"
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.6, opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                <FiPlus size={15} />
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        {/* Quick view. Touch screens: a small round button in the corner,
            always visible. With a mouse: a pill that rises in on hover. */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            setQuick(true);
          }}
          aria-haspopup="dialog"
          aria-label={`Quick view ${product.name}`}
          className={cn(
            "absolute bottom-2.5 right-2.5 grid h-9 w-9 place-items-center rounded-full bg-cream/95 text-espresso shadow-sm backdrop-blur-sm transition-all duration-300 [-webkit-tap-highlight-color:transparent] active:scale-95",
            "sm:bottom-4 sm:left-1/2 sm:right-auto sm:flex sm:h-10 sm:w-auto sm:-translate-x-1/2 sm:gap-2 sm:px-5 sm:text-[12px] sm:font-medium sm:uppercase sm:tracking-[0.06em] sm:hover:bg-espresso sm:hover:text-cream",
            "[@media(hover:hover)]:sm:translate-y-2 [@media(hover:hover)]:sm:opacity-0 [@media(hover:hover)]:sm:group-hover:translate-y-0 [@media(hover:hover)]:sm:group-hover:opacity-100 [@media(hover:hover)]:sm:focus-visible:translate-y-0 [@media(hover:hover)]:sm:focus-visible:opacity-100"
          )}
        >
          <FiEye size={15} />
          <span className="hidden sm:inline">Quick view</span>
        </button>
      </div>

      <QuickView product={product} open={quick} onClose={() => setQuick(false)} />

      <Link href={`/products/${product.slug}`} className="mt-3 flex min-w-0 flex-col sm:mt-4">
        {/* Attribute pill — the reference uses this slot for variants. */}
        {/* Phones: a quiet dot + label line instead of a bordered pill. */}
        <span className="flex max-w-full items-center gap-1.5 self-start text-[11px] font-light text-clay sm:hidden">
          <span className="h-2 w-2 flex-none rounded-full bg-chartreuse" />
          <span className="truncate">{product.category}</span>
        </span>
        <span className="hidden max-w-full items-center gap-2 self-start rounded-full border border-sand bg-cream py-1.5 pl-1.5 pr-3.5 text-[13px] font-light text-espresso sm:inline-flex">
          <span className="h-[18px] w-[18px] flex-none rounded-full bg-chartreuse" />
          <span className="truncate">{product.category}</span>
        </span>

        <h3 className="mt-1.5 font-sans text-[13px] font-semibold uppercase leading-snug tracking-[0.02em] text-espresso sm:mt-3 sm:text-[15px]">
          {product.name}
        </h3>

        <p className="mt-1 line-clamp-2 text-[13px] font-light leading-snug text-clay sm:line-clamp-1 sm:text-[15px]">
          {product.tagline}
        </p>

        <div className="mt-2.5 flex flex-col items-start gap-1 sm:mt-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-x-4">
          {product.purity ? (
            <StarRow count={product.purity} label="Verified" />
          ) : (
            <span className="text-[12px] font-medium text-espresso/70 sm:text-[13px] sm:font-light sm:text-clay">
              <span className="sm:hidden">✦ </span>New release
            </span>
          )}
          {/* With the phone buy row below, the price moves into that row. */}
          <span
            className={cn(
              "text-[14px] text-espresso sm:text-[15px]",
              mobileAddButton && "hidden sm:inline"
            )}
          >
            <span className="font-light text-clay">from </span>
            {product.priceLabel}
          </span>
        </div>
      </Link>

      {/* Phones (rail cards): price and a compact add pill on one row, in a
          soft panel, rather than a heavy full-width black button. */}
      {mobileAddButton && (
        <div className="mt-3.5 flex items-center justify-between gap-3 rounded-full bg-beige py-1.5 pl-5 pr-1.5 sm:hidden">
          <span className="text-[15px] text-espresso">
            <span className="text-[12px] font-light text-clay">from </span>
            <span className="font-semibold">{product.priceLabel}</span>
          </span>
          <button
            type="button"
            onClick={handleAdd}
            aria-label={`Add ${product.name} to cart`}
            className={cn(
              "flex h-11 flex-none items-center gap-1.5 rounded-full px-4 text-[12px] font-medium uppercase tracking-[0.07em] transition-colors duration-300",
              added
                ? "bg-chartreuse text-espresso"
                : "bg-espresso text-cream active:bg-espresso/85"
            )}
          >
            {added ? (
              <>
                <FiCheck size={14} /> Added
              </>
            ) : (
              <>
                <FiPlus size={14} /> Add
              </>
            )}
          </button>
        </div>
      )}
    </motion.article>
  );
}
