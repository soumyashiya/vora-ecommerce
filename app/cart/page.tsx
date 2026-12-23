"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { FiMinus, FiPlus, FiTrash2, FiArrowRight } from "react-icons/fi";
import { useCart, type CartItem } from "@/components/cart/CartContext";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import ShopHeader from "@/components/cart/ShopHeader";
import Footer from "@/components/Footer";

export default function CartPage() {
  const { items, setQty, remove, subtotal, count, ready } = useCart();
  const total = subtotal;
  // Removing a line asks first; the ref keeps the copy steady while it closes.
  const [pending, setPending] = useState<CartItem | null>(null);
  const lastPending = useRef<CartItem | null>(null);
  if (pending) lastPending.current = pending;

  // Phones: the order summary sits below the line items, so the checkout CTA
  // starts off-screen. A slim bar pins to the bottom until the real summary
  // button is actually in view, then steps out of the way.
  const ctaRef = useRef<HTMLDivElement>(null);
  const [showBar, setShowBar] = useState(false);

  useEffect(() => {
    const el = ctaRef.current;
    if (!el) {
      setShowBar(false);
      return;
    }
    const check = () => {
      const r = el.getBoundingClientRect();
      setShowBar(r.top > window.innerHeight - 24 || r.bottom < 0);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [ready, items.length]);

  const hasItems = ready && items.length > 0;

  return (
    <main className="min-h-svh bg-cream">
      <ConfirmDialog
        open={Boolean(pending)}
        title="Remove this item?"
        body={<>{lastPending.current?.name} will be taken out of your cart.</>}
        confirmLabel="Remove"
        cancelLabel="Keep it"
        destructive
        icon={<FiTrash2 size={18} />}
        onCancel={() => setPending(null)}
        onConfirm={() => {
          if (pending) remove(pending.slug);
          setPending(null);
        }}
      />
      <ShopHeader />

      <div className="container-x pb-14 pt-[clamp(32px,5vw,72px)] lg:pb-20">
        <header>
          <h1 className="display-2 font-serif text-espresso">Your Cart</h1>
          <p className="lead mt-2 sm:mt-3">
            {ready && count > 0
              ? `${count} item${count > 1 ? "s" : ""} ready for checkout`
              : "Review your research order"}
          </p>
        </header>

        {!ready ? (
          <CartSkeleton />
        ) : items.length === 0 ? (
          <div className="mt-10 flex flex-col items-center justify-center rounded-[14px] bg-beige px-6 py-16 text-center sm:py-24 lg:mt-12">
            <p className="font-serif text-[22px] leading-tight tracking-display text-espresso xs:text-[26px] sm:text-[28px]">
              Your cart is empty
            </p>
            <p className="mt-2 text-[14px] font-light text-clay sm:text-[15px]">
              Browse our research compounds to get started.
            </p>
            <Link href="/products" className="btn-solid mt-7 w-full max-w-[280px] sm:mt-8 sm:w-auto">
              Browse compounds
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-10 sm:mt-10 lg:mt-14 lg:grid-cols-[1.6fr_1fr] lg:gap-14">
            {/* Line items */}
            <div className="border-t border-sand">
              <AnimatePresence initial={false}>
                {items.map((it) => (
                  <motion.div
                    key={it.slug}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    className="flex items-start gap-4 border-b border-sand py-5 sm:gap-7 sm:py-6"
                  >
                    <Link
                      href={`/products/${it.slug}`}
                      className="relative h-[86px] w-[70px] flex-none overflow-hidden rounded-[6px] bg-beige xs:h-24 xs:w-[82px] sm:h-32 sm:w-28"
                    >
                      <Image quality={90}
                        src={it.image}
                        alt={it.name}
                        fill
                        sizes="(max-width: 640px) 82px, 112px"
                        className="object-cover"
                      />
                    </Link>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start gap-3">
                        <div className="min-w-0 flex-1">
                          <Link
                            href={`/products/${it.slug}`}
                            className="block text-[13.5px] font-semibold uppercase leading-snug tracking-[0.02em] text-espresso transition-opacity hover:opacity-70 xs:text-[15px]"
                          >
                            {it.name}
                          </Link>
                          <p className="mt-1 text-[13px] font-light text-clay sm:text-[14px]">
                            ${it.price.toFixed(2)} USD each
                          </p>
                        </div>

                        {/* Desktop: line total rides the title row */}
                        <span className="hidden flex-none text-[16px] text-espresso sm:block">
                          ${(it.price * it.qty).toFixed(2)}
                        </span>

                        {/* Phones: remove is an icon, clear of the stepper */}
                        <button
                          onClick={() => setPending(it)}
                          aria-label={`Remove ${it.name}`}
                          className="tap-pad -mr-1 -mt-1 grid h-9 w-9 flex-none place-items-center rounded-full text-clay transition-colors hover:bg-beige hover:text-espresso sm:hidden"
                        >
                          <FiTrash2 size={16} />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-3 sm:mt-4 sm:justify-start sm:gap-x-5">
                        <div className="flex flex-none items-center rounded-full border border-sand">
                          <button
                            aria-label="Decrease quantity"
                            onClick={() => setQty(it.slug, it.qty - 1)}
                            className="grid h-11 w-11 place-items-center rounded-l-full text-espresso transition-colors hover:bg-beige sm:h-10 sm:w-10"
                          >
                            <FiMinus size={14} />
                          </button>
                          <span
                            aria-live="polite"
                            className="w-7 text-center text-[14px] font-medium text-espresso"
                          >
                            {it.qty}
                          </span>
                          <button
                            aria-label="Increase quantity"
                            onClick={() => setQty(it.slug, it.qty + 1)}
                            className="grid h-11 w-11 place-items-center rounded-r-full text-espresso transition-colors hover:bg-beige sm:h-10 sm:w-10"
                          >
                            <FiPlus size={14} />
                          </button>
                        </div>

                        {/* Phones: line total sits beside the stepper */}
                        <span className="text-[15px] font-medium text-espresso sm:hidden">
                          ${(it.price * it.qty).toFixed(2)}
                        </span>

                        <button
                          onClick={() => setPending(it)}
                          className="tap-pad hidden items-center gap-1.5 text-[13px] font-light text-clay underline-offset-4 transition-colors hover:text-espresso hover:underline sm:flex"
                        >
                          <FiTrash2 size={14} /> Remove
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Summary */}
            <aside className="lg:sticky lg:top-[calc(var(--chrome-h)+16px)] lg:self-start">
              <div className="rounded-[14px] bg-beige p-5 xs:p-6 sm:p-8">
                <h2 className="font-serif text-[22px] tracking-display text-espresso xs:text-[24px] sm:text-[26px]">
                  Order summary
                </h2>

                <dl className="mt-5 flex flex-col gap-3.5 text-[14px] sm:mt-7 sm:gap-4 sm:text-[15px]">
                  <div className="flex justify-between gap-4">
                    <dt className="font-light text-clay">
                      Subtotal
                      <span className="sm:hidden">
                        {" "}
                        ({count} item{count > 1 ? "s" : ""})
                      </span>
                    </dt>
                    <dd className="text-espresso">
                      ${subtotal.toFixed(2)} USD
                    </dd>
                  </div>
                  <div className="h-px bg-sand" />
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-[15px] font-medium text-espresso sm:text-[16px]">
                      Total
                    </dt>
                    <dd className="font-serif text-[24px] tracking-display text-espresso sm:text-[26px]">
                      ${total.toFixed(2)}
                    </dd>
                  </div>
                </dl>

                <div ref={ctaRef} className="mt-6 sm:mt-8">
                  <Link href="/checkout" className="btn-solid w-full">
                    Checkout
                  </Link>
                </div>
                <Link
                  href="/products"
                  className="tap-pad mt-4 block text-center text-[13px] font-light text-clay underline underline-offset-4 transition-colors hover:text-espresso"
                >
                  Continue shopping
                </Link>
              </div>

              <p className="mt-5 text-[12px] font-light leading-relaxed text-taupe">
                These products are intended solely for laboratory research
                purposes and are not intended for human or veterinary use. Not
                intended to diagnose, treat, cure or prevent any disease.
              </p>
            </aside>
          </div>
        )}
      </div>

      <Footer />

      {/* Reserve the strip the pinned bar occupies so the footer never sits
          under it. Matches the footer's own surface. */}
      {hasItems && (
        <div
          aria-hidden
          className="h-bottom-bar bg-espresso lg:hidden"
        />
      )}

      <AnimatePresence>
        {hasItems && showBar && (
          <motion.div
            // Sticky CTA: rises on a soft spring once the main button
            // scrolls away, and drops back out quickly when it returns.
            initial={{ y: "100%", opacity: 0.6 }}
            animate={{ y: 0, opacity: 1, transition: { type: "spring", stiffness: 380, damping: 36, mass: 0.9 } }}
            exit={{ y: "100%", opacity: 0.6, transition: { duration: 0.24, ease: [0.4, 0, 1, 1] } }}
            className="fixed inset-x-0 bottom-0 z-40 border-t border-sand bg-cream/95 pb-safe shadow-[0_-12px_32px_-20px_rgba(33,24,14,0.35)] backdrop-blur-md lg:hidden"
          >
            <div className="container-x flex items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-light uppercase tracking-[0.07em] text-clay">
                  {count} item{count > 1 ? "s" : ""}
                </p>
                <p className="font-serif text-[20px] leading-tight tracking-display text-espresso">
                  ${total.toFixed(2)}
                </p>
              </div>
              <Link
                href="/checkout"
                className="btn-base h-11 flex-none border border-espresso bg-espresso px-5 text-cream"
              >
                Checkout <FiArrowRight size={16} />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}

/* Cart contents are restored from storage on the client, so the first paint
   has no items. A skeleton keeps the page from flashing a $0.00 total. */
function CartSkeleton() {
  return (
    <div className="mt-8 grid grid-cols-1 gap-10 sm:mt-10 lg:mt-14 lg:grid-cols-[1.6fr_1fr] lg:gap-14">
      <div className="border-t border-sand">
        {[0, 1].map((i) => (
          <div
            key={i}
            className="flex items-start gap-4 border-b border-sand py-5 sm:gap-7 sm:py-6"
          >
            <div className="h-[86px] w-[70px] flex-none animate-pulse rounded-[6px] bg-beige xs:h-24 xs:w-[82px] sm:h-32 sm:w-28" />
            <div className="min-w-0 flex-1">
              <div className="h-3.5 w-2/3 animate-pulse rounded-full bg-beige" />
              <div className="mt-2.5 h-3 w-1/3 animate-pulse rounded-full bg-beige" />
              <div className="mt-4 h-11 w-[116px] animate-pulse rounded-full bg-beige sm:h-10 sm:w-[108px]" />
            </div>
          </div>
        ))}
      </div>
      <aside>
        <div className="h-[220px] animate-pulse rounded-[14px] bg-beige sm:h-[260px]" />
      </aside>
    </div>
  );
}
