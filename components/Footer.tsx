"use client";

import Link from "next/link";
import { useState } from "react";
import { FiArrowUpRight, FiCheck, FiMail } from "react-icons/fi";
import { FOOTER_LINKS } from "@/lib/data";
import BrandLogo from "@/components/ui/BrandLogo";
import Disclosure from "@/components/motion/Disclosure";
import { subscribeNewsletter } from "@/services/newsletter.service";

type SubscribeStatus = "idle" | "loading" | "success" | "already" | "error";

/** Columns mirror the reference's Shop / Learn / Social / Support grouping. */
const COLUMNS: { title: string; links: { label: string; href: string }[] }[] = [
  { title: "Shop", links: FOOTER_LINKS.quick },
  { title: "Support", links: FOOTER_LINKS.utility },
];

export default function Footer() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<SubscribeStatus>("idle");
  const [message, setMessage] = useState("");

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "loading") return;
    setStatus("loading");
    setMessage("");
    try {
      const result = await subscribeNewsletter(email, "footer_research_updates");
      if (result.alreadySubscribed) {
        setStatus("already");
        setMessage("You're already on the list.");
      } else {
        setStatus("success");
        setMessage("Subscribed — check your inbox for updates.");
        setEmail("");
        setName("");
      }
    } catch (err) {
      setStatus("error");
      setMessage(
        err instanceof Error ? err.message : "Couldn't subscribe. Please try again."
      );
    }
  };

  return (
    <footer id="footer" className="bg-espresso text-cream">
      <div className="container-x pb-10 pt-16 max-sm:flex max-sm:flex-col max-sm:pb-safe-8 max-sm:pt-12 lg:pb-12 lg:pt-20">
        {/* Phone: logo, then trust chips, then collapsible link groups */}
        <div className="order-2 mt-10 sm:hidden">
          <ul className="flex flex-wrap gap-2">
            {["Janoshik tested", "99%+ HPLC purity", "COA every batch"].map((t) => (
              <li
                key={t}
                className="inline-flex items-center gap-1.5 rounded-full border border-cream/15 bg-cream/[0.05] px-3 py-1.5 text-[12px] text-cream/80"
              >
                <FiCheck className="h-3.5 w-3.5 text-chartreuse" aria-hidden />
                {t}
              </li>
            ))}
          </ul>

          <div className="mt-8 border-t border-cream/15">
            {COLUMNS.map((col) => (
              <Disclosure
                key={col.title}
                className="border-b border-cream/15"
                summaryClassName="min-h-[56px]"
                iconClassName="text-cream/60"
                summary={<span className="label-xs text-cream">{col.title}</span>}
              >
                <ul className="grid grid-cols-2 gap-x-4 pb-5">
                  {col.links.map((l) => (
                    <li key={l.label}>
                      <Link
                        href={l.href}
                        className="flex min-h-[44px] items-center text-[15px] font-light text-cream/75 active:text-cream"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </Disclosure>
            ))}
          </div>

          <a
            href="mailto:support@voralabs.com"
            className="mt-6 flex min-h-[52px] items-center justify-between rounded-[14px] border border-cream/15 bg-cream/[0.04] px-4"
          >
            <span className="flex items-center gap-3">
              <span className="grid h-8 w-8 place-items-center rounded-full bg-chartreuse text-espresso">
                <FiMail className="h-4 w-4" aria-hidden />
              </span>
              <span className="text-[14px] text-cream/85">support@voralabs.com</span>
            </span>
            <FiArrowUpRight className="h-4 w-4 text-cream/50" aria-hidden />
          </a>
        </div>

        <BrandLogo dark size="lg" className="order-first self-start sm:hidden" />

        {/* Masthead + link columns */}
        <div className="hidden grid-cols-2 gap-x-6 gap-y-10 sm:grid md:grid-cols-3 md:gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:gap-10">
          <BrandLogo
            dark
            size="lg"
            className="col-span-2 self-start md:col-span-3 lg:col-span-1"
          />

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="label-xs text-cream">{col.title}</p>
              <ul className="mt-6 flex flex-col gap-3.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="tap-pad inline-block text-[15px] font-light text-cream/75 transition-colors hover:text-cream"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="col-span-2 md:col-span-1">
            <p className="label-xs text-cream">Verification</p>
            <ul className="mt-6 flex flex-col gap-3.5 text-[15px] font-light text-cream/75">
              <li>Janoshik independent testing</li>
              <li>99%+ HPLC verified purity</li>
              <li>Batch-level certificate of analysis</li>
              <li>
                <a
                  href="mailto:support@voralabs.com"
                  className="tap-pad inline-block transition-colors hover:text-cream"
                >
                  support@voralabs.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Signup block */}
        <div className="mt-16 grid gap-10 max-sm:order-1 max-sm:mt-8 max-sm:gap-6 lg:mt-20 lg:grid-cols-2 lg:gap-16">
          <h3 className="display-3 max-w-[15ch] font-serif text-cream max-sm:max-w-[20ch] max-sm:text-[24px] max-sm:leading-[1.12]">
            Join Vora Labs for new releases, restock alerts and{" "}
            <i className="serif-italic">early access</i>, straight to your
            inbox.
          </h3>

          <form
            onSubmit={subscribe}
            className="rounded-[20px] border border-cream/35 p-7 max-sm:border-cream/15 max-sm:bg-cream/[0.04] max-sm:p-5 sm:p-9"
          >
            <label className="block">
              <span className="sr-only">First name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="First Name"
                autoComplete="given-name"
                className="field-line text-cream/90 placeholder:text-cream/70"
              />
            </label>

            <label className="mt-6 block">
              <span className="sr-only">Email address</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address"
                autoComplete="email"
                disabled={status === "loading"}
                className="field-line text-cream/90 placeholder:text-cream/70 disabled:opacity-60"
              />
            </label>

            <button
              type="submit"
              disabled={status === "loading"}
              className="btn-base mt-8 bg-cream text-espresso hover:bg-chartreuse disabled:opacity-60 max-sm:mt-6 max-sm:w-full max-sm:bg-chartreuse"
            >
              {status === "loading" ? "Subscribing…" : "Subscribe"}
            </button>

            {message && (
              <p
                role="status"
                className={`mt-4 text-[13px] ${
                  status === "error" ? "text-[#F2A28C]" : "text-chartreuse"
                }`}
              >
                {message}
              </p>
            )}

            <p className="mt-6 max-w-[48ch] text-[13px] font-light leading-relaxed text-cream/60 max-sm:mt-4 max-sm:text-[12px]">
              By submitting, you agree to receive product updates from Vora
              Labs. Consent isn&apos;t required for purchase. Unsubscribe at any
              time —{" "}
              <Link href="/privacy-policy" className="underline">
                Privacy Policy
              </Link>
              .
            </p>
          </form>
        </div>

        {/* Legal rail */}
        <div className="mt-14 flex flex-col gap-6 border-t border-cream/15 pt-8 max-sm:order-3 max-sm:mt-8 max-sm:border-t-0 max-sm:pt-0 lg:flex-row lg:items-start lg:justify-between">
          <ul className="flex flex-wrap gap-x-8 gap-y-3 text-[13px] font-light text-cream/70 max-sm:hidden">
            <li>
              <Link href="/privacy-policy" className="tap-pad inline-block underline underline-offset-4">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms-of-service" className="tap-pad inline-block underline underline-offset-4">
                Terms &amp; Conditions
              </Link>
            </li>
            <li>
              <Link href="/refund-policy" className="tap-pad inline-block underline underline-offset-4">
                Refund Policy
              </Link>
            </li>
            <li>
              <Link href="/shipping-policy" className="tap-pad inline-block underline underline-offset-4">
                Shipping Policy
              </Link>
            </li>
          </ul>

          <p className="max-w-[72ch] text-[13px] font-light leading-relaxed text-cream/55 max-sm:text-[11.5px] max-sm:text-cream/45 lg:text-right">
            © {new Date().getFullYear()} Vora Labs. All rights reserved. Supplied
            strictly for laboratory research and analytical study by qualified
            professionals. Not intended to diagnose, treat, cure or prevent any
            disease, and not for human or veterinary consumption.
          </p>
        </div>
      </div>
    </footer>
  );
}
