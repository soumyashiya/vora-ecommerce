"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { FiExternalLink } from "react-icons/fi";
import Overlay, { CloseButton } from "@/components/ui/Overlay";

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
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <>
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen(true)}
        className="btn-outline w-full"
      >
        View Janoshik report
        <FiExternalLink size={14} />
      </button>

      {/* Image preview: a tall sheet on phones (drag the handle to close),
          a wide dialog on larger screens. The certificate scrolls inside. */}
      <Overlay
        open={open}
        onClose={() => setOpen(false)}
        label={`Janoshik Analytical Report for ${productName}`}
        returnFocus={trigger}
        backdropClassName="bg-espresso/80"
        className="h-[calc(100svh-var(--safe-top)-12px)] max-w-[880px] sm:h-auto sm:max-h-[92svh] sm:max-w-[880px] sm:rounded-[14px]"
      >
              {/* Header */}
              <div className="flex flex-none items-center justify-between gap-4 border-b border-sand px-5 pb-3.5 pt-6 sm:px-7 sm:py-4">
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
                <CloseButton onClick={() => setOpen(false)} label="Close report" />
              </div>

              {/* Certificate image + sample photos */}
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-beige p-4 sm:p-6">
                <div className="mx-auto flex w-full max-w-[720px] flex-col gap-4">
                  <div className="relative overflow-hidden rounded-[8px] bg-cream">
                    <Image quality={90}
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
                          <Image quality={90}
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
              <div className="flex flex-none items-center justify-center border-t border-sand px-5 py-3.5 sm:px-7 sm:py-4">
                <p className="text-[13px] font-light text-clay">
                  Independently tested and verified by Janoshik Analytical.
                </p>
              </div>
      </Overlay>
    </>
  );
}
