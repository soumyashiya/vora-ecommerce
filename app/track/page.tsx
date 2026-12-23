"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { FiSearch, FiLoader, FiPackage, FiTruck, FiMail, FiHash, FiUser } from "react-icons/fi";
import { useSearchParams } from "next/navigation";
import ShopHeader from "@/components/cart/ShopHeader";
import Footer from "@/components/Footer";
import { getOrderByNumber } from "@/services/order.service";
import { ApiError } from "@/lib/apiClient";
import { formatMoney, formatDate, statusTone } from "@/lib/format";
import type { OrderDetailResponse } from "@/types/api";

export default function TrackPage() {
  return (
    <Suspense fallback={null}>
      <TrackOrder />
    </Suspense>
  );
}

function StatusBadge({ status }: { status: string | null | undefined }) {
  const { className, label } = statusTone(status);
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-[13px] font-semibold ${className}`}
    >
      {label}
    </span>
  );
}

function TrackOrder() {
  const params = useSearchParams();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState<OrderDetailResponse | null>(null);

  const lookup = useCallback(async (orderNumber: string) => {
    const trimmed = orderNumber.trim();
    if (!trimmed) return;
    setLoading(true);
    setError("");
    setData(null);
    try {
      const result = await getOrderByNumber(trimmed);
      setData(result);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setError("No order found with that number. Check it and try again.");
      } else {
        setError(err instanceof Error ? err.message : "Could not look up that order.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // Deep-link support: /track?order=ORD-...
  useEffect(() => {
    const initial = params.get("order");
    if (initial) {
      setQuery(initial);
      lookup(initial);
    }
  }, [params, lookup]);

  const order = data?.order;

  return (
    <main className="flex min-h-svh flex-col bg-ivory">
      <ShopHeader />

      <div
        className={`container-x flex flex-1 flex-col py-12 max-sm:pb-12 max-sm:pt-8 lg:py-16 ${
          order ? "" : "justify-center"
        }`}
      >
        <div className="enter-up">
        <p className="label-xs mb-3 text-clay sm:hidden">Order status</p>
        <h1 className="font-serif text-4xl text-navy max-sm:text-[32px] max-sm:leading-[1.06] lg:text-5xl">Track your order</h1>
        <p className="mt-3 text-navy/60 max-sm:text-[15px]">
          Enter your order number to see its status and details.
        </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            lookup(query);
          }}
          className="enter-up mt-8 flex max-w-xl gap-2 [--enter-delay:120ms] max-sm:mt-6 max-sm:flex-col max-sm:gap-3"
        >
          <div className="flex flex-1 items-center rounded-full border border-sand bg-cream px-4 transition-colors focus-within:border-espresso max-sm:min-h-[52px] max-sm:rounded-[12px]">
            <FiSearch className="text-navy/35" size={18} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. ORD-20250101-120000000-ABC123"
              inputMode="text"
              autoCapitalize="characters"
              enterKeyHint="search"
              className="w-full bg-transparent px-3 py-3.5 text-[15px] text-navy outline-none placeholder:text-navy/30"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-solid disabled:opacity-70 max-sm:min-h-[52px] max-sm:w-full"
          >
            {loading ? <FiLoader className="animate-spin" size={18} /> : <><span className="sm:hidden">Track order</span><span className="hidden sm:inline">Track</span></>}
          </button>
        </form>

        {error && (
          <div className="mt-8 max-w-xl rounded-[10px] bg-beige p-6 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-beige text-navy/60">
              <FiPackage size={22} />
            </span>
            <p className="mt-4 text-navy/70">{error}</p>
          </div>
        )}

        {!loading && !error && !order && (
          <div className="mt-14 flex flex-col items-center rounded-[14px] bg-beige px-6 py-16 text-center max-sm:mt-8 max-sm:items-stretch max-sm:px-5 max-sm:py-6 max-sm:text-left sm:py-20">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-beige text-navy/60 max-sm:h-11 max-sm:w-11 max-sm:bg-cream">
              <FiPackage size={26} />
            </span>
            <p className="mt-6 font-serif text-2xl text-navy max-sm:mt-4 max-sm:text-[22px] sm:text-3xl">
              No order looked up yet
            </p>
            <p className="mt-2 max-w-sm text-navy/55 max-sm:text-[14px]">
              Enter the order number from your confirmation email above to see its status,
              items and delivery details.
            </p>

            <div className="mt-10 grid w-full max-w-xl gap-4 border-t border-sand pt-10 max-sm:mt-6 max-sm:gap-0 max-sm:divide-y max-sm:divide-sand max-sm:pt-1 sm:grid-cols-3">
              <div className="flex flex-col items-center gap-2 text-center max-sm:flex-row max-sm:gap-3 max-sm:py-3.5 max-sm:text-left">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-beige text-navy/70 max-sm:h-9 max-sm:w-9 max-sm:bg-cream">
                  <FiMail size={17} />
                </span>
                <p className="text-[13px] text-navy/55">
                  Check your inbox for the confirmation email
                </p>
              </div>
              <div className="flex flex-col items-center gap-2 text-center max-sm:flex-row max-sm:gap-3 max-sm:py-3.5 max-sm:text-left">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-beige text-navy/70 max-sm:h-9 max-sm:w-9 max-sm:bg-cream">
                  <FiHash size={17} />
                </span>
                <p className="text-[13px] text-navy/55">
                  Order numbers look like ORD-20250101-120000000-ABC123
                </p>
              </div>
              <div className="flex flex-col items-center gap-2 text-center max-sm:flex-row max-sm:gap-3 max-sm:py-3.5 max-sm:text-left">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-beige text-navy/70 max-sm:h-9 max-sm:w-9 max-sm:bg-cream">
                  <FiUser size={17} />
                </span>
                <p className="text-[13px] text-navy/55">
                  Signed in?{" "}
                  <Link
                    href="/account"
                    className="font-semibold text-navy underline-offset-4 hover:underline"
                  >
                    View orders in your account
                  </Link>
                </p>
              </div>
            </div>
          </div>
        )}

        {order && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-start"
          >
            {/* Left: status + items */}
            <div className="flex flex-col gap-6">
              <section className="card-pad rounded-card border border-sand bg-cream">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-[13px] uppercase tracking-wider text-navy/50">
                      Order
                    </p>
                    <p className="mt-1 break-all font-serif text-2xl text-navy max-sm:text-[20px]">
                      {order.order_number}
                    </p>
                    <p className="mt-1 text-[13px] text-navy/55">
                      Placed {formatDate(order.created_at)}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <StatusBadge status={order.status} />
                    <span className="text-[12px] text-navy/45">Order status</span>
                  </div>
                </div>

                <div className="my-6 h-px bg-sand" />

                <div className="grid gap-4 max-sm:grid-cols-2 sm:grid-cols-3">
                  <div>
                    <p className="text-[13px] text-navy/50">Payment</p>
                    <div className="mt-1">
                      <StatusBadge status={order.payment_status} />
                    </div>
                  </div>
                  <div>
                    <p className="text-[13px] text-navy/50">Method</p>
                    <p className="mt-1.5 text-[15px] text-navy">{order.payment_method}</p>
                  </div>
                  <div>
                    <p className="text-[13px] text-navy/50">Tracking number</p>
                    <p className="mt-1.5 flex items-center gap-1.5 text-[15px] text-navy">
                      {order.tracking_number ? (
                        <>
                          <FiTruck size={15} /> {order.tracking_number}
                        </>
                      ) : (
                        <span className="text-navy/45">Not yet assigned</span>
                      )}
                    </p>
                  </div>
                </div>
              </section>

              {data.items.length > 0 && (
                <section className="card-pad rounded-card border border-sand bg-cream">
                  <h2 className="font-serif text-2xl text-navy">Items</h2>
                  <div className="mt-5 flex flex-col divide-y divide-sand">
                    {data.items.map((it) => (
                      <div key={it.id} className="flex items-center justify-between gap-4 py-3">
                        <div className="min-w-0">
                          <p className="truncate text-[15px] text-navy">{it.name}</p>
                          <p className="text-[13px] text-navy/50">
                            Qty {it.quantity} · {formatMoney(it.unit_price)}
                          </p>
                        </div>
                        <span className="font-medium text-navy">
                          {formatMoney(it.line_total)}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Right: customer + shipping + totals */}
            <aside className="flex flex-col gap-6">
              <section className="card-pad rounded-card border border-sand bg-cream">
                <h2 className="font-serif text-2xl text-navy">Summary</h2>
                <dl className="mt-5 space-y-3 text-[15px]">
                  <div className="flex justify-between">
                    <dt className="text-navy/60">Subtotal</dt>
                    <dd className="font-medium text-navy">{formatMoney(order.subtotal)}</dd>
                  </div>
                  {order.discount_amount && Number(order.discount_amount) > 0 && (
                    <div className="flex justify-between">
                      <dt className="text-navy/60">
                        Discount{order.promo_code ? ` (${order.promo_code})` : ""}
                      </dt>
                      <dd className="font-medium text-green-700">
                        −{formatMoney(order.discount_amount)}
                      </dd>
                    </div>
                  )}
                  <div className="flex items-center justify-between border-t border-sand pt-3">
                    <dt className="font-serif text-lg text-navy">Total</dt>
                    <dd className="font-serif text-2xl text-navy">
                      {formatMoney(order.total)}
                    </dd>
                  </div>
                </dl>
              </section>

              <section className="card-pad rounded-card border border-sand bg-cream">
                <h2 className="font-serif text-2xl text-navy">Billing to</h2>
                <div className="mt-4 space-y-1 text-[15px] text-navy/75">
                  <p className="text-navy">{order.customer_name}</p>
                  {order.shipping_address && <p>{order.shipping_address}</p>}
                  <p>
                    {[order.shipping_city, order.shipping_zip]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                  {order.shipping_country && <p>{order.shipping_country}</p>}
                  <p className="pt-2 text-[13px] text-navy/55">
                    {order.customer_email}
                    {order.customer_phone ? ` · ${order.customer_phone}` : ""}
                  </p>
                </div>
              </section>
            </aside>
          </motion.div>
        )}
      </div>

      <Footer />
    </main>
  );
}
