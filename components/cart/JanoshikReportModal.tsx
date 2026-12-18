"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { FiX, FiExternalLink } from "react-icons/fi";

type Props = {
  reportUrl: string;
  productName: string;
  batchNumber: string;
  sampleImages?: string[];
};

export default function JanoshikReportModal({
  reportUrl,
  productName,
  batchNumber,
  sampleImages = [],
}: Props) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="btn-outline w-full"
      >
        View Janoshik report
        <FiExternalLink size={14} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[100] flex items-end justify-center bg-espresso/80 backdrop-blur-sm sm:items-center sm:p-8"
            onClick={() => setOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label={`Janoshik Analytical Report for ${productName}`}
          >
            <motion.div
              key="panel"
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.98 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              // svh, not vh: with the mobile browser chrome showing, 92vh is
              // taller than the visible area and buries the close control.
              className="relative flex max-h-[94svh] w-full max-w-[880px] flex-col overflow-hidden rounded-t-[18px] bg-cream shadow-lift sm:max-h-[92svh] sm:rounded-[14px]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex flex-none items-center justify-between gap-4 border-b border-sand px-5 py-4 sm:px-7">
                <div className="min-w-0">
                  <p className="label-xs text-taupe">
                    Janoshik Analytical Report
                  </p>
                  <p className="mt-1 truncate font-serif text-[21px] tracking-display text-espresso">
                    {productName}
                    <span className="ml-2 text-[14px] font-light text-clay">
                      · {batchNumber}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close"
                  className="icon-btn flex-none"
                >
                  <FiX size={18} />
                </button>
              </div>

              {/* Certificate image + sample photos */}
              <div data-lenis-prevent className="flex-1 overflow-y-auto overscroll-contain bg-beige p-4 sm:p-6">
                <div className="mx-auto flex w-full max-w-[720px] flex-col gap-4">
                  <div className="relative overflow-hidden rounded-[8px] bg-cream">
                    <Image
                      src={reportUrl}
                      alt={`Janoshik test report for ${productName}`}
                      width={1200}
                      height={1600}
                      className="h-auto w-full"
                      priority
                      unoptimized
                    />
                  </div>

                  {sampleImages.length > 0 && (
                    <>
                      <p className="label-xs text-clay">
                        Attached sample photos
                      </p>
                      {sampleImages.map((src, i) => (
                        <div
                          key={src}
                          className="relative overflow-hidden rounded-[8px] bg-cream"
                        >
                          <Image
                            src={src}
                            alt={`Sample photo ${i + 1} for ${productName}`}
                            width={1200}
                            height={900}
                            className="h-auto w-full"
                            unoptimized
                          />
                        </div>
                      ))}
                    </>
                  )}
                </div>
              </div>

              {/* Footer */}
              <div className="flex flex-none items-center justify-center border-t border-sand px-5 py-4 sm:px-7">
                <p className="text-[13px] font-light text-clay">
                  Independently tested and verified by Janoshik Analytical.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
