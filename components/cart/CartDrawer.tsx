"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { FiArrowRight, FiMinus, FiPlus, FiShoppingBag, FiTrash2 } from "react-icons/fi";
import { useCart, type CartItem } from "./CartContext";
import Overlay, { useOverlay } from "@/components/ui/Overlay";
import ConfirmDialog from "@/components/ui/ConfirmDialog";
import { PRODUCTS } from "@/lib/products";

/** Window event that opens the cart popup from anywhere. */
export const OPEN_CART_EVENT = "vora:open-cart";
export const openCartDrawer = () => window.dispatchEvent(new Event(OPEN_CART_EVENT));

const money = (n: number) => `$${n.toFixed(2)}`;
const EASE = [0.22, 1, 0.36, 1] as const;
const taglineOf = (slug: string) => PRODUCTS.find((p) => p.slug === slug)?.tagline;

/**
 * Mini cart as a floating popup: a rounded card of line items that springs
 * up from the bottom of the screen (bottom-right on larger screens), with
 * a separate Checkout pill beneath it carrying the total. Drag the header
 * down, tap outside or press Escape to close. Quantities still edit in
 * place and removing a line asks first; the full cart page is one tap away.
 */
export default function CartDrawer() {
  const { items, setQty, remove, subtotal, count, ready } = useCart();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<CartItem | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  // Keeps the dialog copy in place while it animates out.
  const lastPending = useRef<CartItem | null>(null);
  if (pending) lastPending.current = pending;
  const pathname = usePathname();

  useEffect(() => {
    const onOpen = () => {
      opener.current = document.activeElement as HTMLElement | null;
      setOpen(true);
    };
    window.addEventListener(OPEN_CART_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_CART_EVENT, onOpen);
  }, []);

  // Following any link inside closes it.
  useEffect(() => setOpen(false), [pathname]);

  const close = () => setOpen(false);

  return (
    <>
      <Overlay
        open={open}
        onClose={close}
        labelledBy="cart-drawer-title"
        mobile="float"
        desktop="float"
        safeArea={false}
        returnFocus={opener}
        className="overflow-visible"
      >
        <CartPanel
          items={items}
          count={count}
          subtotal={subtotal}
          ready={ready}
          onClose={close}
          onQty={setQty}
          onRemove={setPending}
        />
      </Overlay>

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
    </>
  );
}

function CartPanel({
  items,
  count,
  subtotal,
  ready,
  onClose,
  onQty,
  onRemove,
}: {
  items: CartItem[];
  count: number;
  subtotal: number;
  ready: boolean;
  onClose: () => void;
  onQty: (slug: string, qty: number) => void;
  onRemove: (item: CartItem) => void;
}) {
  // The header doubles as the drag handle: pull it down to dismiss.
  const overlay = useOverlay();
  const empty = ready && items.length === 0;

  return (
    <>
      {/* Line items card */}
      <div className="flex min-h-0 flex-col overflow-hidden rounded-[28px] bg-cream shadow-[0_24px_60px_-24px_rgba(14,10,6,0.55)]">
        <header
          {...overlay?.dragHandle}
          className="flex flex-none cursor-grab select-none items-center justify-between gap-3 px-5 pb-3 pt-5 active:cursor-grabbing sm:px-6"
        >
          <h2 id="cart-drawer-title" className="font-sans text-[19px] font-semibold tracking-[-0.01em] text-espresso">
            Your cart
            {ready && count > 0 && (
              <span className="font-semibold text-espresso">
                {" "}
                <span aria-hidden className="text-taupe">
                  •
                </span>{" "}
                {count}
              </span>
            )}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-full bg-chartreuse/35 px-4 text-[14px] font-semibold text-espresso transition-colors hover:bg-chartreuse/55 active:bg-chartreuse/60 [-webkit-tap-highlight-color:transparent]"
          >
            Close
          </button>
        </header>

        {empty ? (
          <div className="flex flex-col items-center px-8 pb-9 pt-4 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-beige text-espresso">
              <FiShoppingBag size={22} />
            </span>
            <p className="mt-4 text-[17px] font-semibold text-espresso">Your cart is empty</p>
            <p className="mt-1.5 max-w-[28ch] text-[14px] font-light text-clay">
              Every compound ships with its Janoshik certificate.
            </p>
          </div>
        ) : (
          <motion.ul
            initial="hidden"
            animate="shown"
            variants={{ shown: { transition: { staggerChildren: 0.06, delayChildren: 0.12 } } }}
            className="min-h-0 overflow-y-auto overscroll-contain px-5 pb-2 sm:px-6"
          >
            <AnimatePresence initial={false}>
              {items.map((it) => (
                <motion.li
                  key={it.slug}
                  layout
                  variants={{
                    hidden: { opacity: 0, y: 14 },
                    shown: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE } },
                  }}
                  exit={{ opacity: 0, x: 40, transition: { duration: 0.22 } }}
                  className="flex gap-4 border-t border-sand py-4 first:border-t-0 first:pt-1"
                >
                  <Link
                    href={`/products/${it.slug}`}
                    onClick={onClose}
                    className="relative h-[96px] w-[80px] flex-none overflow-hidden rounded-[16px] bg-beige"
                  >
                    <Image quality={90} src={it.image} alt={it.name} fill sizes="80px" className="object-cover" />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/products/${it.slug}`}
                        onClick={onClose}
                        className="text-[15.5px] font-semibold leading-snug text-espresso"
                      >
                        {it.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => onRemove(it)}
                        aria-label={`Remove ${it.name}`}
                        className="tap-pad -mr-1.5 -mt-1 grid h-8 w-8 flex-none place-items-center rounded-full text-taupe transition-colors hover:text-espresso active:bg-beige"
                      >
                        <FiTrash2 size={14} />
                      </button>
                    </div>

                    {taglineOf(it.slug) && (
                      <p className="mt-1 line-clamp-2 text-[12.5px] font-light leading-snug text-clay">
                        {taglineOf(it.slug)}
                      </p>
                    )}

                    <div className="mt-auto flex items-center justify-between gap-2 pt-2.5">
                      <p className="text-[13px] tabular-nums text-taupe">
                        {money(it.price * it.qty)} <span aria-hidden>•</span> {it.qty} in basket
                      </p>
                      <div className="flex h-8 flex-none items-center rounded-full bg-beige">
                        <button
                          type="button"
                          onClick={() => (it.qty > 1 ? onQty(it.slug, it.qty - 1) : onRemove(it))}
                          aria-label={`Decrease ${it.name} quantity`}
                          className="grid h-8 w-8 place-items-center rounded-full text-espresso active:bg-sand"
                        >
                          <FiMinus size={13} />
                        </button>
                        <span aria-live="polite" className="w-5 text-center text-[13px] font-semibold tabular-nums text-espresso">
                          {it.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onQty(it.slug, it.qty + 1)}
                          aria-label={`Increase ${it.name} quantity`}
                          className="grid h-8 w-8 place-items-center rounded-full text-espresso active:bg-sand"
                        >
                          <FiPlus size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        )}
      </div>

      {/* Detached checkout pill, then a quiet note on the scrim */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0, transition: { delay: 0.1, duration: 0.45, ease: EASE } }}
        className="flex-none pt-2.5"
      >
        {empty ? (
          <Link
            href="/products"
            onClick={onClose}
            className="flex h-[58px] items-center justify-center gap-2 rounded-full bg-cream text-[16px] font-semibold text-espresso shadow-[0_18px_40px_-20px_rgba(14,10,6,0.6)] transition-transform active:scale-[0.98]"
          >
            Shop all compounds <FiArrowRight size={16} />
          </Link>
        ) : (
          <Link
            href="/checkout"
            // No close-on-click: the popup stays up until the next page has
            // rendered (the pathname effect closes it), so there is never a
            // blank moment where the tap seems to have done nothing.
            className="flex h-[58px] items-center justify-center gap-2 rounded-full bg-cream text-[16.5px] font-semibold text-espresso shadow-[0_18px_40px_-20px_rgba(14,10,6,0.6)] transition-transform active:scale-[0.98]"
          >
            Checkout <span aria-hidden className="text-taupe">•</span>{" "}
            <span className="tabular-nums">{money(subtotal)}</span>
          </Link>
        )}
        <div className="mt-1 flex items-center justify-center gap-1 text-[12px] font-light text-cream/85 [text-shadow:0_1px_8px_rgba(14,10,6,0.6)]">
          <span>Shipping calculated at checkout</span>
          <span aria-hidden>•</span>
          {/* A full 44px tap target: the visible text is small, the hit area isn't. */}
          <Link
            href="/cart"
            className="inline-flex min-h-[44px] items-center px-2 font-medium text-cream underline underline-offset-4 [-webkit-tap-highlight-color:transparent] active:opacity-70"
          >
            View full cart
          </Link>
        </div>
      </motion.div>
    </>
  );
}
