import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import ShopHeader from "@/components/cart/ShopHeader";
import Footer from "@/components/Footer";
import WholesaleForm from "@/components/marketing/WholesaleForm";
import { FiClock, FiFileText, FiLayers } from "react-icons/fi";

export const metadata: Metadata = pageMetadata({
  path: "/wholesale",
  title: "Wholesale Enquiries — Vora Labs",
  description:
    "Bulk and recurring supply of research-grade peptide compounds for laboratories, universities and research organisations. Send a wholesale enquiry to Vora Labs.",
});

export default function WholesalePage() {
  return (
    <main className="min-h-svh bg-ivory">
      <ShopHeader backHref="/" backLabel="Back to Home" />

      <section className="section-pad-sm relative overflow-hidden">
        <div className="absolute inset-0 topo-grid opacity-50" />
        <div className="container-x relative">
          <div className="enter-up mx-auto flex max-w-3xl flex-col items-center text-center max-sm:items-start max-sm:text-left">
            <span className="eyebrow text-clay">
              Wholesale Enquiries
            </span>
            <h1 className="display-2-sm mt-6 text-navy max-sm:mt-4">
              Bulk Supply for Research Programmes
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-clay sm:hidden">
              Tell us what you need and our research supply team will reply
              within two business days.
            </p>
            <ul className="mt-5 grid w-full grid-cols-3 gap-2 sm:hidden">
              {[
                { Icon: FiLayers, label: "Volume pricing" },
                { Icon: FiFileText, label: "COA every batch" },
                { Icon: FiClock, label: "2-day reply" },
              ].map(({ Icon, label }) => (
                <li
                  key={label}
                  className="flex flex-col items-start gap-2 rounded-[12px] border border-sand bg-cream px-3 py-3 text-[12px] font-medium leading-tight text-espresso"
                >
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-chartreuse">
                    <Icon size={13} aria-hidden />
                  </span>
                  {label}
                </li>
              ))}
            </ul>
          </div>

          <div className="enter-up mx-auto mt-12 max-w-3xl [--enter-delay:140ms] max-sm:mt-6">
            <WholesaleForm />
          </div>

          <p className="mx-auto mt-10 max-w-3xl text-[12px] uppercase tracking-[0.14em] text-navy/45 max-sm:mt-6 max-sm:text-[11px]">
            For laboratory R&amp;D use only. Not for human or veterinary
            consumption.
          </p>
        </div>
      </section>

      <Footer />
    </main>
  );
}
