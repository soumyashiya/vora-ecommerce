"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, MotionConfig, motion, type PanInfo } from "framer-motion";
import {
  FiArrowRight,
  FiChevronLeft,
  FiChevronRight,
  FiMail,
  FiPackage,
  FiSearch,
  FiShoppingBag,
  FiUser,
  FiX,
} from "react-icons/fi";
import { LEARN_LINKS } from "@/lib/data";
import { SHOP_CATEGORIES } from "@/lib/categories";
import { PRODUCTS } from "@/lib/products";
import { GOAL_IMAGES, GOAL_ORDER } from "@/components/ShopMegaMenu";
import { useCart } from "@/components/cart/CartContext";
import { useAuth } from "@/hooks/useAuth";
import { useFocusTrap, useScrollLock } from "@/hooks/useScrollLock";
import BrandLogo from "@/components/ui/BrandLogo";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;
const PANEL = { duration: 0.42, ease: EASE };

type Sub = "shop" | "learn";

const GOALS = GOAL_ORDER.map((slug) => SHOP_CATEGORIES.find((c) => c.slug === slug)).filter(
  (c): c is (typeof SHOP_CATEGORIES)[number] => Boolean(c)
);

const LEARN = LEARN_LINKS.filter((l) => ["/why-us", "/about", "/press-release"].includes(l.href));
const HELP = [
  { label: "Track an order", href: "/track" },
  { label: "Shipping policy", href: "/shipping-policy" },
  { label: "Refund policy", href: "/refund-policy" },
  { label: "Wholesale enquiries", href: "/wholesale" },
];

/** Is `href` the page being viewed? Category links match on ?category=. */
function isActive(pathname: string, search: string, href: string) {
  const [path, qs = ""] = href.split("#")[0].split("?");
  if (pathname !== path) return false;
  if (path !== "/products") return true;
  const want = new URLSearchParams(qs).get("category");
  const have = new URLSearchParams(search).get("category");
  return want ? want === have : !have;
}

/* ------------------------------------------------------------------ */
/* Animated menu icon: three lines that fold into an X                */
/* ------------------------------------------------------------------ */

export function MenuIcon({ open }: { open: boolean }) {
  const line = "absolute left-0 h-[1.75px] w-full rounded-full bg-current";
  const t = { duration: 0.38, ease: EASE };
  return (
    <span aria-hidden className="relative block h-[14px] w-[22px]">
      <motion.span
        className={line}
        initial={false}
        animate={open ? { top: 6, rotate: 45 } : { top: 0, rotate: 0 }}
        transition={t}
      />
      <motion.span
        className={cn(line, "top-[6px]")}
        initial={false}
        animate={open ? { opacity: 0, scaleX: 0.3 } : { opacity: 1, scaleX: 1 }}
        transition={{ duration: 0.2 }}
      />
      <motion.span
        className={line}
        initial={false}
        animate={open ? { top: 6, rotate: -45, width: "100%" } : { top: 12, rotate: 0, width: "68%" }}
        transition={t}
      />
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Drawer                                                              */
/* ------------------------------------------------------------------ */

export function MobileDrawer({
  open,
  onClose,
  returnFocus,
}: {
  open: boolean;
  onClose: () => void;
  returnFocus?: React.RefObject<HTMLElement | null>;
}) {
  const pathname = usePathname();
  const panel = useRef<HTMLDivElement>(null);
  const [sub, setSub] = useState<Sub | null>(null);
  const [search, setSearch] = useState("");
  // Read the query string on open (useSearchParams would force a Suspense boundary).
  useEffect(() => {
    if (open) setSearch(window.location.search);
  }, [open]);
  const { count, ready } = useCart();
  const { user, isAuthenticated } = useAuth();

  useScrollLock(open);
  // Escape steps back out of a sub-menu first, then closes.
  useFocusTrap(open, panel, () => (sub ? setSub(null) : onClose()), returnFocus);

  // Every navigation closes the drawer and resets it to the top level.
  useEffect(() => {
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);
  useEffect(() => {
    if (!open) {
      const t = setTimeout(() => setSub(null), 400);
      return () => clearTimeout(t);
    }
  }, [open]);

  // Swipe the drawer back to the left edge to close it.
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -90 || info.velocity.x < -500) onClose();
  };

  const shopActive = pathname === "/products" || pathname.startsWith("/products/");
  const learnActive = [...LEARN, ...HELP].some((l) => isActive(pathname, search, l.href));

  const row =
    "group flex min-h-[60px] w-full items-center justify-between gap-4 border-b border-sand text-left";
  const linkRow = (href: string, label: string, extra?: React.ReactNode) => {
    const active = isActive(pathname, search, href);
    return (
      <li key={href + label}>
        <Link
          href={href}
          onClick={onClose}
          aria-current={active ? "page" : undefined}
          className={cn(
            "flex min-h-[48px] items-center justify-between gap-3 text-[15px] transition-colors active:text-espresso",
            active ? "font-semibold text-espresso" : "font-light text-espresso/80"
          )}
        >
          <span className="flex items-center gap-2.5">
            {extra}
            {label}
          </span>
          {active && <span className="h-1.5 w-1.5 flex-none rounded-full bg-[#8BA82A]" aria-hidden />}
        </Link>
      </li>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.32 }}
            onClick={onClose}
            aria-hidden
            className="fixed inset-0 z-[70] bg-espresso/45 backdrop-blur-[2px] lg:hidden"
          />

          <motion.div
            key="drawer"
            ref={panel}
            id="mobile-nav"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ duration: 0.5, ease: EASE }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={{ left: 0.5, right: 0 }}
            dragDirectionLock
            onDragEnd={onDragEnd}
            className="fixed inset-y-0 left-0 z-[80] flex w-[min(400px,88vw)] touch-pan-y flex-col overflow-hidden bg-cream pl-safe pt-safe shadow-[24px_0_60px_-30px_rgba(33,24,14,0.45)] lg:hidden"
          >
            {/* Top bar: logo + close, or back + section title */}
            <div className="relative flex h-header flex-none items-center justify-between border-b border-sand px-5">
              <AnimatePresence mode="wait" initial={false}>
                {sub ? (
                  <motion.button
                    key="back"
                    type="button"
                    onClick={() => setSub(null)}
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 8 }}
                    transition={{ duration: 0.2 }}
                    aria-label="Back to main menu"
                    className="-ml-2 grid h-11 w-11 place-items-center text-espresso"
                  >
                    <FiChevronLeft size={22} />
                  </motion.button>
                ) : (
                  <motion.div
                    key="logo"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    {/* BrandLogo is itself the home link; the wrapper just closes the drawer. */}
                    <div onClick={onClose}>
                      <BrandLogo />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence>
                {sub && (
                  <motion.p
                    key={sub}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="pointer-events-none absolute inset-x-0 text-center text-[13px] font-semibold uppercase tracking-[0.14em] text-espresso"
                  >
                    {sub === "shop" ? "Shop" : "Learn & help"}
                  </motion.p>
                )}
              </AnimatePresence>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                className="relative -mr-2 grid h-11 w-11 place-items-center text-espresso"
              >
                <MenuIcon open />
              </button>
            </div>

            {/* Sliding levels */}
            <div className="relative min-h-0 flex-1">
              {/* Level 1 */}
              <motion.nav
                aria-label="Main"
                aria-hidden={sub ? true : undefined}
                inert={sub ? true : undefined}
                initial={false}
                animate={sub ? { x: "-28%", opacity: 0 } : { x: 0, opacity: 1 }}
                transition={PANEL}
                data-lenis-prevent
                className="absolute inset-0 overflow-y-auto overscroll-contain px-5 pb-safe-8"
              >
                <ul className="pt-2">
                  {(
                    [
                      { key: "shop", label: "Shop", active: shopActive },
                      { key: "learn", label: "Learn", active: learnActive },
                    ] as const
                  ).map((item, i) => (
                    <motion.li
                      key={item.key}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.12 + i * 0.05, duration: 0.45, ease: EASE }}
                    >
                      <button
                        type="button"
                        onClick={() => setSub(item.key)}
                        aria-haspopup="true"
                        className={row}
                      >
                        <span className="flex items-center gap-3 font-serif text-[28px] leading-none tracking-display text-espresso">
                          {item.label}
                          {item.active && (
                            <span className="rounded-full bg-chartreuse/50 px-2 py-0.5 font-sans text-[10px] font-semibold uppercase tracking-[0.08em]">
                              Here
                            </span>
                          )}
                        </span>
                        <FiChevronRight
                          size={20}
                          className="text-clay transition-transform duration-300 group-active:translate-x-1"
                          aria-hidden
                        />
                      </button>
                    </motion.li>
                  ))}
                  <motion.li
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.22, duration: 0.45, ease: EASE }}
                  >
                    <Link
                      href="/find-your-compound"
                      onClick={onClose}
                      aria-current={pathname === "/find-your-compound" ? "page" : undefined}
                      className={row}
                    >
                      <span className="flex items-center gap-3 font-serif text-[28px] leading-none tracking-display text-espresso">
                        Find your compound
                        {pathname === "/find-your-compound" && (
                          <span className="rounded-full bg-chartreuse/50 px-2 py-0.5 font-sans text-[10px] font-semibold uppercase tracking-[0.08em]">
                            Here
                          </span>
                        )}
                      </span>
                      <FiArrowRight size={18} className="text-clay" aria-hidden />
                    </Link>
                  </motion.li>
                </ul>

                {/* Quick actions */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.28, duration: 0.45, ease: EASE }}
                  className="mt-6 grid grid-cols-3 gap-2"
                >
                  {[
                    {
                      href: "/cart",
                      label: "Cart",
                      Icon: FiShoppingBag,
                      badge: ready && count > 0 ? String(count > 99 ? "99+" : count) : null,
                    },
                    { href: "/track", label: "Track", Icon: FiPackage, badge: null },
                    {
                      href: isAuthenticated ? "/account" : "/login",
                      label: isAuthenticated ? "Account" : "Sign in",
                      Icon: FiUser,
                      badge: null,
                    },
                  ].map(({ href, label, Icon, badge }) => {
                    const active = isActive(pathname, search, href);
                    return (
                      <Link
                        key={href}
                        href={href}
                        onClick={onClose}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "relative flex min-h-[76px] flex-col items-center justify-center gap-2 rounded-[14px] border text-[13px] font-medium transition-colors",
                          active
                            ? "border-espresso bg-espresso text-cream"
                            : "border-sand bg-white/50 text-espresso active:bg-beige"
                        )}
                      >
                        <Icon size={19} aria-hidden />
                        {label}
                        {badge && (
                          <span className="absolute right-2 top-2 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-chartreuse px-1 text-[10px] font-semibold text-espresso">
                            {badge}
                          </span>
                        )}
                      </Link>
                    );
                  })}
                </motion.div>

                {isAuthenticated && user?.name && (
                  <p className="mt-3 text-[13px] text-clay">
                    Signed in as <span className="font-medium text-espresso">{user.name}</span>
                  </p>
                )}

                {/* Promo card */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.34, duration: 0.45, ease: EASE }}
                >
                  <Link
                    href="/products"
                    onClick={onClose}
                    className="relative mt-6 block h-44 overflow-hidden rounded-[16px] bg-beige"
                  >
                    <Image quality={90}
                      src="/new-images/ALLUVI-Cocoa-Retatrutide-20mg.webp"
                      alt=""
                      fill
                      sizes="88vw"
                      className="object-cover"
                    />
                    <span className="absolute inset-0 bg-gradient-to-t from-espresso/75 via-espresso/10 to-transparent" />
                    <span className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 text-cream">
                      <span>
                        <span className="label-xs block text-chartreuse">Full catalogue</span>
                        <span className="mt-1 block font-serif text-[22px] leading-tight">
                          Shop all compounds
                        </span>
                      </span>
                      <span className="grid h-10 w-10 flex-none place-items-center rounded-full bg-chartreuse text-espresso">
                        <FiArrowRight size={17} aria-hidden />
                      </span>
                    </span>
                  </Link>
                </motion.div>

                <a
                  href="mailto:support@voralabs.com"
                  className="mt-6 flex min-h-[44px] items-center gap-2.5 text-[14px] text-clay"
                >
                  <FiMail size={15} aria-hidden /> support@voralabs.com
                </a>
                <p className="mt-2 text-[11px] uppercase leading-relaxed tracking-[0.08em] text-taupe">
                  For laboratory research use only
                </p>
              </motion.nav>

              {/* Level 2 */}
              <AnimatePresence initial={false}>
                {sub && (
                  <motion.nav
                    key={sub}
                    aria-label={sub === "shop" ? "Shop" : "Learn and help"}
                    initial={{ x: "100%" }}
                    animate={{ x: 0 }}
                    exit={{ x: "100%" }}
                    transition={PANEL}
                    data-lenis-prevent
                    className="absolute inset-0 overflow-y-auto overscroll-contain bg-cream px-5 pb-safe-8 pt-5"
                  >
                    {sub === "shop" ? (
                      <>
                        <Link
                          href="/products"
                          onClick={onClose}
                          className="flex min-h-[52px] items-center justify-between rounded-[12px] bg-espresso px-4 text-[14px] font-semibold uppercase tracking-[0.06em] text-cream"
                        >
                          Shop all products <FiArrowRight size={16} aria-hidden />
                        </Link>

                        <p className="label-xs mt-7 text-espresso">Shop by goal</p>
                        <ul className="mt-2">
                          {GOALS.map((g) =>
                            linkRow(
                              `/products?category=${g.slug}`,
                              g.label,
                              <span className="relative h-9 w-9 flex-none overflow-hidden rounded-[8px] bg-beige">
                                <Image src={GOAL_IMAGES[g.slug]} alt="" fill sizes="36px" quality={90} className="object-cover" />
                              </span>
                            )
                          )}
                        </ul>

                        <p className="label-xs mt-7 text-espresso">Compounds</p>
                        <ul className="mt-1 divide-y divide-sand/70">
                          {PRODUCTS.map((p) => {
                            const active = pathname === `/products/${p.slug}`;
                            return (
                              <li key={p.slug}>
                                <Link
                                  href={`/products/${p.slug}`}
                                  onClick={onClose}
                                  aria-current={active ? "page" : undefined}
                                  className={cn(
                                    "flex min-h-[48px] items-center justify-between gap-3 text-[15px]",
                                    active ? "font-semibold text-espresso" : "font-light text-espresso/80"
                                  )}
                                >
                                  <span className="flex items-center gap-2">
                                    {active && <span className="h-1.5 w-1.5 rounded-full bg-[#8BA82A]" aria-hidden />}
                                    {p.name}
                                  </span>
                                  <span className="text-[13px] text-clay">{p.priceLabel}</span>
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      </>
                    ) : (
                      <>
                        <p className="label-xs text-espresso">Learn</p>
                        <ul className="mt-2">
                          {LEARN.map((l) => linkRow(l.href, l.label))}
                          {linkRow("/find-your-compound", "Find your compound")}
                        </ul>
                        <p className="label-xs mt-7 text-espresso">Help</p>
                        <ul className="mt-2">{HELP.map((l) => linkRow(l.href, l.label))}</ul>
                        <p className="label-xs mt-7 text-espresso">Legal</p>
                        <ul className="mt-2">
                          {linkRow("/privacy-policy", "Privacy policy")}
                          {linkRow("/terms-of-service", "Terms of service")}
                        </ul>
                      </>
                    )}
                  </motion.nav>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
    </MotionConfig>
  );
}

/* ------------------------------------------------------------------ */
/* Search sheet                                                        */
/* ------------------------------------------------------------------ */

export function MobileSearch({
  open,
  onClose,
  returnFocus,
}: {
  open: boolean;
  onClose: () => void;
  returnFocus?: React.RefObject<HTMLElement | null>;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const sheet = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState("");

  useScrollLock(open);
  useFocusTrap(open, sheet, onClose, returnFocus);
  useEffect(() => {
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);
  useEffect(() => {
    if (!open) setQ("");
  }, [open]);

  const query = q.trim().toLowerCase();
  const results = useMemo(
    () =>
      query
        ? PRODUCTS.filter((p) =>
            [p.name, p.category, p.tagline].some((s) => s?.toLowerCase().includes(query))
          )
        : PRODUCTS.slice(0, 4),
    [query]
  );

  return (
    <MotionConfig reducedMotion="user">
    <AnimatePresence>
      {open && (
        <motion.div
          ref={sheet}
          role="dialog"
          aria-modal="true"
          aria-label="Search products"
          initial={{ opacity: 0, y: -24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -24 }}
          transition={{ duration: 0.38, ease: EASE }}
          className="fixed inset-0 z-[90] flex flex-col bg-cream pt-safe lg:hidden"
        >
          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              if (results[0] && query) router.push(`/products/${results[0].slug}`);
              else router.push("/products");
            }}
            className="flex h-header flex-none items-center gap-3 border-b border-sand px-5"
          >
            <FiSearch size={18} className="flex-none text-clay" aria-hidden />
            <input
              data-autofocus
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search compounds"
              aria-label="Search compounds"
              enterKeyHint="search"
              autoComplete="off"
              className="min-w-0 flex-1 bg-transparent text-[16px] text-espresso outline-none placeholder:text-taupe [&::-webkit-search-cancel-button]:hidden"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close search"
              className="-mr-2 grid h-11 w-11 flex-none place-items-center text-espresso"
            >
              <FiX size={21} />
            </button>
          </form>

          <div data-lenis-prevent className="flex-1 overflow-y-auto overscroll-contain px-5 pb-safe-8 pt-6">
            {!query && (
              <>
                <p className="label-xs text-espresso">Trending</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {GOALS.map((g) => (
                    <li key={g.slug}>
                      <Link
                        href={`/products?category=${g.slug}`}
                        onClick={onClose}
                        className="inline-flex min-h-[40px] items-center rounded-full border border-sand bg-white/50 px-4 text-[14px] text-espresso active:bg-beige"
                      >
                        {g.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            )}

            <div className={cn("flex items-baseline justify-between", !query && "mt-8")}>
              <p className="label-xs text-espresso">
                {query ? `${results.length} result${results.length === 1 ? "" : "s"}` : "Product suggestions"}
              </p>
              <Link href="/products" onClick={onClose} className="text-[13px] text-clay underline underline-offset-4">
                View all
              </Link>
            </div>

            {results.length ? (
              <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-6">
                {results.map((p, i) => (
                  <motion.li
                    key={p.slug}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i, 6) * 0.04, duration: 0.35, ease: EASE }}
                  >
                    <Link href={`/products/${p.slug}`} onClick={onClose} className="block">
                      <span className="relative block aspect-[4/5] overflow-hidden rounded-[12px] bg-beige">
                        <Image quality={90} src={p.image} alt={p.name} fill sizes="45vw" className="object-cover" />
                      </span>
                      <span className="mt-2.5 block text-[13px] font-semibold uppercase leading-snug tracking-[0.02em] text-espresso">
                        {p.name}
                      </span>
                      <span className="mt-0.5 block text-[13px] text-clay">{p.priceLabel}</span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
            ) : (
              <div className="mt-10 text-center">
                <p className="font-serif text-[22px] text-espresso">No matches for “{q.trim()}”</p>
                <p className="mt-2 text-[14px] text-clay">Try a compound name like “BPC” or “NAD”.</p>
                <Link href="/products" onClick={onClose} className="btn-solid mt-6">
                  Browse all compounds
                </Link>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
    </MotionConfig>
  );
}
