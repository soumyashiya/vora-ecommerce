"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { FiCheck, FiChevronDown } from "react-icons/fi";

type Status = "idle" | "loading" | "success" | "error";

const FIELD =
  "field-box h-12 py-0 disabled:opacity-60 max-sm:h-[52px]";

/** Phones: a chevron so the native selects read as pickers. */
const Chevron = () => (
  <FiChevronDown
    aria-hidden
    className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-clay sm:hidden"
  />
);

const LABEL = "block text-[13px] font-semibold uppercase tracking-[0.1em] text-navy/55";

const QUANTITIES = [
  "1 – 10 units",
  "10 – 50 units",
  "50 – 100 units",
  "100 – 250 units",
  "250 – 500 units",
  "500+ units",
];

const COUNTRIES = [
  "United States",
  "United Kingdom",
  "Canada",
  "Australia",
  "Ireland",
  "New Zealand",
  "Germany",
  "France",
  "Spain",
  "Italy",
  "Netherlands",
  "Belgium",
  "Switzerland",
  "Austria",
  "Denmark",
  "Sweden",
  "Norway",
  "Finland",
  "Poland",
  "Portugal",
  "Czechia",
  "Japan",
  "Singapore",
  "South Korea",
  "United Arab Emirates",
  "South Africa",
  "Brazil",
  "Mexico",
  "India",
  "Other",
];

export default function WholesaleForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [ref, setRef] = useState<string | null>(null);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "loading") return;
    setStatus("loading");
    setMessage("");

    // capture before awaiting — React nulls currentTarget once the handler returns
    const form = e.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries());

    try {
      const res = await fetch("/api/wholesale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Something went wrong. Please try again.");
      }
      setRef(data.ref ?? null);
      setStatus("success");
      form.reset();
    } catch (err) {
      setStatus("error");
      setMessage(
        err instanceof Error ? err.message : "Couldn't send your inquiry. Please try again."
      );
    }
  };

  if (status === "success") {
    return (
      <div className="rounded-[14px] border border-sand bg-cream p-8 sm:p-10">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-chartreuse text-espresso">
          <FiCheck size={26} />
        </span>
        <h3 className="mt-6 font-serif text-3xl text-navy">Inquiry received</h3>
        <p className="mt-3 max-w-xl text-[16px] leading-relaxed text-navy/70">
          Thanks for getting in touch. Our research supply team will review your
          requirements and reply within two business days.
          {ref && (
            <>
              {" "}
              Your reference is <strong className="text-navy">{ref}</strong>.
            </>
          )}
        </p>
        <button
          type="button"
          onClick={() => {
            setStatus("idle");
            setRef(null);
          }}
          className="btn-ghost mt-7"
        >
          Send another inquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-[14px] border border-sand bg-cream p-7 max-sm:p-5 sm:p-9"
    >
      {/* honeypot — hidden from people, tempting to bots */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
        className="hidden"
      />

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label className={LABEL} htmlFor="w-name">
            Full Name
          </label>
          <input
            id="w-name"
            name="name"
            autoComplete="name"
            required
            disabled={status === "loading"}
            placeholder="Your full name"
            className={`${FIELD} mt-2`}
          />
        </div>

        <div>
          <label className={LABEL} htmlFor="w-email">
            Email
          </label>
          <input
            id="w-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            disabled={status === "loading"}
            placeholder="you@example.com"
            className={`${FIELD} mt-2`}
          />
        </div>

        <div>
          <label className={LABEL} htmlFor="w-phone">
            Contact Number
          </label>
          <input
            id="w-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            disabled={status === "loading"}
            placeholder="+44 7700 000000"
            className={`${FIELD} mt-2`}
          />
        </div>

        <div>
          <label className={LABEL} htmlFor="w-quantity">
            Quantity
          </label>
          <div className="relative mt-2">
          <select
            id="w-quantity"
            name="quantity"
            required
            defaultValue=""
            disabled={status === "loading"}
            className={`${FIELD} appearance-none max-sm:pr-10`}
          >
            <option value="" disabled>
              Select quantity
            </option>
            {QUANTITIES.map((q) => (
              <option key={q}>{q}</option>
            ))}
          </select>
          <Chevron />
          </div>
        </div>

        {/* last field in an odd-numbered set — span both columns so it doesn't
            leave a gap beside it */}
        <div className="sm:col-span-2">
          <label className={LABEL} htmlFor="w-country">
            Country
          </label>
          <div className="relative mt-2">
          <select
            id="w-country"
            name="country"
            required
            defaultValue=""
            disabled={status === "loading"}
            className={`${FIELD} appearance-none max-sm:pr-10`}
          >
            <option value="" disabled>
              Select country
            </option>
            {COUNTRIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <Chevron />
          </div>
        </div>
      </div>

      <p className="mt-6 rounded-[8px] bg-beige px-4 py-3 text-[13px] font-light leading-relaxed text-clay">
        By submitting this form you confirm the products are intended for
        laboratory R&amp;D use only, and not for human or veterinary
        consumption.
      </p>

      {status === "error" && (
        <p role="alert" className="mt-4 text-[14px] text-red-600">
          {message}
        </p>
      )}

      <motion.button
        whileTap={{ scale: 0.98 }}
        type="submit"
        disabled={status === "loading"}
        className="btn-solid mt-6 h-14 w-full disabled:opacity-60"
      >
        {status === "loading" ? "Sending…" : "Submit Inquiry"}
      </motion.button>
    </form>
  );
}
