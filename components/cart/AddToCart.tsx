"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { FiMinus, FiPlus, FiCheck, FiTruck } from "react-icons/fi";
import { useCart } from "./CartContext";
import type { Product } from "@/lib/products";

export default function AddToCart({ product }: { product: Product }) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  // Phones: once the main buy row scrolls up out of view, a slim bar pins
  // to the bottom of the screen so the shopper can add without scrolling back.
  const rowRef = useRef<HTMLDivElement>(null);
  const [showBar, setShowBar] = useState(false);

  useEffect(() => {
    const el = rowRef.current;
    if (!el) return;
    const check = () => setShowBar(el.getBoundingClientRect().bottom < 0);
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);

  const handleAdd = () => {
    add(
      {
        slug: product.slug,
        name: product.name,
        price: product.price,
        image: product.image,
      },
      qty
    );
    setAdded(true);
    // Let the gallery show its "Added" confirmation, and give phones a tap.
    window.dispatchEvent(new CustomEvent("vora:cart-added", { detail: { slug: product.slug, qty } }));
    if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate?.(12);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="flex flex-col gap-3">
      <div ref={rowRef} className="flex items-stretch gap-3 max-sm:flex-col">
        {/* Quantity — phones: a labelled full-width row above the button */}
        <div className="flex flex-none items-center rounded-full border border-sand max-sm:w-full max-sm:rounded-[14px] max-sm:bg-white/50 max-sm:pr-1">
          <span className="mr-auto pl-4 text-[14px] font-medium text-espresso sm:hidden">Quantity</span>
          <button
            aria-label="Decrease quantity"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="grid h-[52px] w-10 place-items-center rounded-l-full sm:w-11 text-espresso transition-colors hover:bg-beige max-sm:h-12 max-sm:w-11 max-sm:rounded-full"
          >
            <FiMinus size={15} />
          </button>
          <span
            aria-live="polite"
            className="w-8 text-center text-[15px] font-medium text-espresso"
          >
            {qty}
          </span>
          <button
            aria-label="Increase quantity"
            onClick={() => setQty((q) => q + 1)}
            className="grid h-[52px] w-10 place-items-center rounded-r-full sm:w-11 text-espresso transition-colors hover:bg-beige max-sm:h-12 max-sm:w-11 max-sm:rounded-full"
          >
            <FiPlus size={15} />
          </button>
        </div>

        <button
          onClick={handleAdd}
          aria-live="polite"
          className={`btn-base relative h-[52px] min-w-0 flex-1 whitespace-nowrap max-sm:h-14 max-sm:w-full max-sm:flex-none max-sm:text-[15px] max-sm:shadow-[0_10px_24px_-12px_rgba(33,24,14,0.55)] border border-espresso bg-espresso px-4 text-cream transition-colors duration-300 hover:bg-transparent hover:text-espresso sm:px-6 ${
            added ? "max-lg:!border-chartreuse max-lg:!bg-chartreuse max-lg:!text-espresso" : ""
          }`}
        >
          {added && (
            <motion.span
              aria-hidden
              initial={{ opacity: 0.55, scale: 1 }}
              animate={{ opacity: 0, scale: 1.12 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-chartreuse lg:hidden"
            />
          )}
          <AnimatePresence mode="wait" initial={false}>
            {added ? (
              <motion.span
                key="added"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="flex items-center gap-2"
              >
                <span className="grid h-5 w-5 place-items-center rounded-full bg-espresso text-chartreuse lg:contents">
                  <FiCheck size={13} className="lg:h-4 lg:w-4" />
                </span>
                <span className="lg:hidden">Added to cart</span>
                <span className="hidden lg:inline">Added</span>
              </motion.span>
            ) : (
              <motion.span
                key="add"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
              >
                Add to cart
                <span className="hidden xs:inline"> — {product.priceLabel}</span>
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>

      <Link href="/cart" className="btn-outline w-full max-sm:hidden">
        View cart
      </Link>

      {/* Phones: delivery estimate under the buy buttons */}
      <p className="flex items-center justify-center gap-2 text-[13px] text-clay sm:hidden">
        <FiTruck size={14} className="text-espresso" aria-hidden />
        Order today for same-day tracked dispatch
      </p>

      <AnimatePresence>
        {showBar && (
          <motion.div
            // Sticky CTA: rises on a soft spring once the main button
            // scrolls away, and drops back out quickly when it returns.
            initial={{ y: "100%", opacity: 0.6 }}
            animate={{ y: 0, opacity: 1, transition: { type: "spring", stiffness: 380, damping: 36, mass: 0.9 } }}
            exit={{ y: "100%", opacity: 0.6, transition: { duration: 0.24, ease: [0.4, 0, 1, 1] } }}
            className="fixed inset-x-0 bottom-0 z-40 border-t border-sand bg-cream/95 pb-safe shadow-[0_-12px_32px_-20px_rgba(33,24,14,0.35)] backdrop-blur-md lg:hidden"
          >
            <div className="container-x flex items-center gap-3 py-3">
              <div className="relative h-12 w-12 flex-none overflow-hidden rounded-[6px] bg-beige">
                <Image quality={90} src={product.image} alt="" fill sizes="48px" className="object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold uppercase tracking-[0.02em] text-espresso">
                  {product.name}
                </p>
                <p className="text-[14px] text-clay">
                  {product.priceLabel}
                  {qty > 1 && <span> × {qty}</span>}
                </p>
              </div>
              <button
                onClick={handleAdd}
                className={`btn-base h-11 flex-none border px-5 transition-colors duration-300 ${
                  added
                    ? "border-chartreuse bg-chartreuse text-espresso"
                    : "border-espresso bg-espresso text-cream"
                }`}
              >
                {added ? (
                  <span className="flex items-center gap-1.5">
                    <FiCheck size={15} /> Added
                  </span>
                ) : (
                  "Add to cart"
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
