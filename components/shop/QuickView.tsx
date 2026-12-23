"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiArrowUpRight, FiCheck, FiMinus, FiPlus, FiShield, FiShoppingBag } from "react-icons/fi";
import Overlay, { CloseButton } from "@/components/ui/Overlay";
import { useCart } from "@/components/cart/CartContext";
import { openCartDrawer } from "@/components/cart/CartDrawer";
import type { Product } from "@/lib/products";
import { cn } from "@/lib/utils";

/**
 * Product quick view. A bottom sheet on phones (drag the handle down to
 * close), a two-column dialog from sm. Add to cart works exactly as it does
 * on the product page; once added, the button offers the bag instead.
 */
export default function QuickView({
  product,
  open,
  onClose,
}: {
  product: Product;
  open: boolean;
  onClose: () => void;
}) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const pathname = usePathname();
  const href = `/products/${product.slug}`;

  // "View full details" closes the sheet once the product page has actually
  // arrived. Closing on tap made the sheet vanish while the page was still
  // loading, so the link looked dead.
  useEffect(() => {
    if (open) onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // Fresh state each time it opens.
  useEffect(() => {
    if (open) {
      setQty(1);
      setAdded(false);
    }
  }, [open]);

  const handleAdd = () => {
    add({ slug: product.slug, name: product.name, price: product.price, image: product.image }, qty);
    setAdded(true);
    navigator.vibrate?.(12);
  };

  const viewBag = () => {
    onClose();
    // Let the sheet start leaving before the bag slides in.
    setTimeout(openCartDrawer, 220);
  };

  const facts = [
    product.purity && { label: "Purity", value: product.purity },
    product.fillVolume && { label: "Fill", value: product.fillVolume },
    product.batchNumber && { label: "Batch", value: product.batchNumber },
  ].filter(Boolean) as { label: string; value: string }[];

  const titleId = `qv-${product.slug}`;

  return (
    <Overlay
      open={open}
      onClose={onClose}
      labelledBy={titleId}
      safeArea={false}
      className="sm:max-w-[880px] sm:flex-row"
    >
      {/* Photo */}
      <div className="relative h-[min(40svh,360px)] flex-none bg-beige sm:h-auto sm:w-[46%]">
        <Image
          src={product.image}
          alt={product.name}
          fill
          quality={90}
          sizes="(max-width:639px) 100vw, 420px"
          className="object-cover"
        />
        <CloseButton onClick={onClose} label="Close quick view" className="absolute right-3 top-5 z-30 bg-cream/90 backdrop-blur-sm sm:top-3" />
      </div>

      {/* Details */}
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-4 pt-5 sm:px-8 sm:pt-8">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-light text-clay">
            <span className="h-2 w-2 rounded-full bg-chartreuse" />
            {product.category}
          </span>
          <h2 id={titleId} className="mt-2 font-sans text-[19px] font-semibold uppercase leading-snug tracking-[0.02em] text-espresso sm:text-[22px]">
            {product.name}
          </h2>
          <p className="mt-1.5 text-[24px] font-semibold tabular-nums text-espresso">{product.priceLabel}</p>
          <p className="mt-3 text-[14.5px] font-light leading-relaxed text-clay">{product.tagline}</p>

          {facts.length > 0 && (
            <dl className="mt-5 grid grid-cols-3 gap-2">
              {facts.map((f) => (
                <div key={f.label} className="min-w-0 rounded-[10px] bg-beige px-3 py-2.5">
                  <dt className="text-[10px] font-medium uppercase tracking-[0.08em] text-taupe">{f.label}</dt>
                  <dd className="mt-0.5 truncate text-[13.5px] font-semibold text-espresso">{f.value}</dd>
                </div>
              ))}
            </dl>
          )}

          <p className="mt-4 flex items-center gap-2 text-[12.5px] font-light text-clay">
            <FiShield size={14} className="flex-none text-espresso" />
            Janoshik verified · certificate included
          </p>
        </div>

        {/* Buy row, pinned under the scrolling details */}
        <div
          className="flex-none border-t border-sand bg-cream px-5 pt-3.5 sm:px-8"
          style={{ paddingBottom: "max(1rem, var(--safe-bottom))" }}
        >
          <div className="flex gap-2.5">
            <div className="flex h-[52px] flex-none items-center rounded-full bg-beige">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                disabled={qty <= 1}
                aria-label="Decrease quantity"
                className="grid h-[52px] w-11 place-items-center rounded-l-full text-espresso transition-opacity active:bg-sand/60 disabled:opacity-35"
              >
                <FiMinus size={15} />
              </button>
              <span aria-live="polite" className="w-6 text-center text-[15px] font-semibold tabular-nums text-espresso">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => setQty((q) => q + 1)}
                aria-label="Increase quantity"
                className="grid h-[52px] w-11 place-items-center rounded-r-full text-espresso active:bg-sand/60"
              >
                <FiPlus size={15} />
              </button>
            </div>
            <button
              type="button"
              onClick={added ? viewBag : handleAdd}
              className={cn(
                "relative flex h-[52px] min-w-0 flex-1 items-center justify-center gap-2 overflow-hidden rounded-full px-4 font-sans text-[14.5px] font-semibold transition-colors duration-300 active:scale-[0.98]",
                added ? "bg-chartreuse text-espresso" : "bg-espresso text-cream hover:bg-espresso/90"
              )}
            >
              {added ? (
                <>
                  <span className="grid h-5 w-5 flex-none place-items-center rounded-full bg-espresso text-chartreuse">
                    <FiCheck size={12} strokeWidth={3} />
                  </span>
                  <span className="truncate">Added · View bag</span>
                </>
              ) : (
                <>
                  <FiShoppingBag size={16} className="flex-none" />
                  <span className="truncate">Add to cart</span>
                  <span className="flex-none font-normal opacity-60">·</span>
                  <span className="flex-none tabular-nums">{product.priceLabel}</span>
                </>
              )}
            </button>
          </div>
          <Link
            href={href}
            onClick={() => {
              // Already on this product: nothing to navigate to, just close.
              if (pathname === href) onClose();
            }}
            className="mt-2.5 flex h-12 w-full items-center justify-center gap-2 rounded-full border border-espresso/15 text-[14px] font-medium text-espresso transition-colors hover:border-espresso/40 hover:bg-beige/60 active:bg-beige"
          >
            View full details
            <FiArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </Overlay>
  );
}
