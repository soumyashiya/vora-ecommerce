"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { FiSearch } from "react-icons/fi";
import { MobileDrawer, MobileSearch, MenuIcon } from "@/components/nav/MobileNav";
import { NAV_LINKS } from "@/lib/data";
import { useCart } from "@/components/cart/CartContext";
import CartDrawer, { openCartDrawer } from "@/components/cart/CartDrawer";
import CartGlyph from "@/components/motion/CartGlyph";
import BrandLogo from "@/components/ui/BrandLogo";
import AccountButton from "@/components/auth/AccountButton";
import AnnouncementBar from "@/components/AnnouncementBar";
import ShopMegaMenu, { SHOP_MENU_IMAGES } from "@/components/ShopMegaMenu";
import LearnMenu, { LEARN_MENU_IMAGES } from "@/components/LearnMenu";
import MenuImagePreload from "@/components/MenuImagePreload";

const MENU_IMAGES = [...SHOP_MENU_IMAGES, ...LEARN_MENU_IMAGES];
import { cn } from "@/lib/utils";


/**
 * One header for the whole site.
 *
 * `overlay` sits transparently on top of a full-bleed hero and flips to the
 * cream treatment once the hero scrolls away. `solid` is the cream bar used
 * on every inner page. Both share the same geometry so the wordmark never
 * shifts between routes.
 */
export default function SiteHeader({
  variant = "solid",
}: {
  variant?: "overlay" | "solid";
}) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const searchBtn = useRef<HTMLButtonElement>(null);
  const closeDrawer = useCallback(() => setOpen(false), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const { count, ready } = useCart();

  // Hover panels (Shop, Learn): open on hover/focus, close after a short
  // grace period so the pointer can travel from the nav item into the panel.
  const [menu, setMenu] = useState<"shop" | "learn" | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pathname = usePathname();
  const shopOpen = menu !== null;

  const openMenu = (m: "shop" | "learn") => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setMenu(m);
  };
  const closeMenu = (delay = 140) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setMenu(null), delay);
  };
  const keepMenu = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  };

  useEffect(() => setMenu(null), [pathname]);

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu]);

  // Slide the bar away while scrolling down, bring it back on scroll up.
  // The announcement strip above it stays put.
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (y > last + 6 && y > 160) setHidden(true);
      else if (y < last - 6 || y <= 160) setHidden(false);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (variant !== "overlay") return;
    const onScroll = () => setScrolled(window.scrollY > 90);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [variant]);

  // `inverted` means cream content on a transparent/photographic ground.
  const inverted = variant === "overlay" && !scrolled && !shopOpen;
  const barHidden = hidden && !menu && !open && !searchOpen;

  return (
    <>
      <div
        // Anchor-scroll offsets measure this element (see SmoothScroll), so
        // the maths always matches the real strip + header + notch height.
        data-site-chrome
        className={cn(
          "z-50 w-full",
          variant === "overlay" ? "fixed inset-x-0 top-0" : "sticky top-0",
          // Notch / status-bar inset when installed or in landscape; 0 elsewhere.
          "pt-safe",
        )}
      >
        <AnnouncementBar />

        <header
          onMouseLeave={() => closeMenu()}
          className={cn(
            "relative w-full transition-[transform,background-color,color] duration-500 ease-smooth",
            // The transform hides the bar but its layout box stays in the
            // sticky wrapper, so without this the empty band would keep
            // swallowing taps on the content underneath.
            barHidden && "pointer-events-none -translate-y-full",
            inverted
              ? "bg-transparent text-cream"
              : "border-b border-sand/80 bg-cream/95 text-espresso backdrop-blur-xl",
          )}
        >
          <div className="container-x relative flex h-header items-center justify-between gap-4">
            {/* Mobile menu trigger */}
            <div className="-ml-1 flex items-center lg:hidden">
              <button
                ref={menuBtn}
                type="button"
                aria-label={open ? "Close menu" : "Open menu"}
                aria-expanded={open}
                aria-controls="mobile-nav"
                onClick={() => setOpen((o) => !o)}
                className="grid h-[var(--nav-icon)] w-[var(--nav-icon)] place-items-center"
              >
                <MenuIcon open={open} />
              </button>
            </div>

            {/* Wordmark — centred on mobile, flush left from lg */}
            <div className="absolute left-1/2 -translate-x-1/2 lg:static lg:left-auto lg:translate-x-0">
              <BrandLogo dark={inverted} />
            </div>

            {/* Centred primary nav */}
            <nav className="hidden flex-1 justify-center lg:flex">
              <ul className="flex items-center gap-10">
                {NAV_LINKS.map((link) => {
                  const panel = link.menu;
                  const active = !!panel && menu === panel;
                  return (
                    <li
                      key={link.label}
                      onMouseEnter={
                        panel ? () => openMenu(panel) : () => closeMenu(0)
                      }
                      onFocus={panel ? () => openMenu(panel) : undefined}
                    >
                      <Link
                        href={link.href}
                        aria-expanded={panel ? active : undefined}
                        aria-haspopup={panel ? "true" : undefined}
                        className={cn(
                          "group relative text-[13px] font-semibold uppercase leading-none tracking-[0.06em] transition-opacity duration-300",
                          inverted ? "text-cream" : "text-espresso",
                        )}
                      >
                        {link.label}
                        <span
                          className={cn(
                            "absolute -bottom-1.5 left-0 h-px w-0 transition-all duration-500 ease-smooth group-hover:w-full",
                            inverted ? "bg-cream" : "bg-espresso",
                            active && "w-full",
                          )}
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* Utility icons */}
            <div className="-mr-1 flex items-center gap-0.5 sm:mr-0 sm:gap-2">
              <Link
                href="/products"
                aria-label="Search products"
                className="hidden h-[var(--nav-icon)] w-[var(--nav-icon)] place-items-center transition-opacity hover:opacity-65 sm:grid"
              >
                <FiSearch size={19} />
              </Link>

              <div className="hidden sm:block">
                <AccountButton dark={inverted} />
              </div>

              {/* Phones: search sits beside the bag and opens the search sheet. */}
              <button
                ref={searchBtn}
                type="button"
                aria-label="Search products"
                onClick={() => setSearchOpen(true)}
                className="grid h-[var(--nav-icon)] w-[var(--nav-icon)] place-items-center sm:hidden"
              >
                <FiSearch size={19} />
              </button>

              <Link
                href="/cart"
                // Opens the mini cart; a modified click still goes to /cart.
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                  e.preventDefault();
                  openCartDrawer();
                }}
                aria-haspopup="dialog"
                aria-label={`Cart${
                  ready && count > 0
                    ? `, ${count} item${count === 1 ? "" : "s"}`
                    : ""
                }`}
                className="relative grid h-[var(--nav-icon)] w-[var(--nav-icon)] place-items-center transition-opacity hover:opacity-65"
              >
                <CartGlyph count={count} ready={ready} inverted={inverted} />
              </Link>
            </div>
          </div>

          {/* Desktop hover panels (Shop, Learn) */}
          <div
            className="hidden lg:block"
            onMouseEnter={keepMenu}
            onMouseLeave={() => closeMenu()}
          >
            <AnimatePresence mode="wait">
              {menu === "shop" && (
                <ShopMegaMenu key="shop" onNavigate={() => setMenu(null)} />
              )}
              {menu === "learn" && (
                <LearnMenu key="learn" onNavigate={() => setMenu(null)} />
              )}
            </AnimatePresence>
            <MenuImagePreload images={MENU_IMAGES} />
          </div>
        </header>

        {/* Dim the page behind the open menu */}
        <AnimatePresence>
          {shopOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              onMouseEnter={() => closeMenu(0)}
              className="fixed inset-0 -z-10 hidden bg-espresso/25 lg:block"
            />
          )}
        </AnimatePresence>
      </div>

      {/* Mobile drawer + search sheet (below lg) */}
      <MobileDrawer open={open} onClose={closeDrawer} returnFocus={menuBtn} />
      <MobileSearch open={searchOpen} onClose={closeSearch} returnFocus={searchBtn} />
      <CartDrawer />
    </>
  );
}
