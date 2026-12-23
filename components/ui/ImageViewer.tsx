"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import Overlay, { CloseButton } from "./Overlay";
import { cn } from "@/lib/utils";

const EASE = [0.32, 0.72, 0, 1] as const;

/**
 * Full-screen image preview. Swipe left / right (or use the arrows and the
 * keyboard) to move through the set, tap the scrim or swipe the photo down
 * to close. The photo is always shown whole, never cropped.
 */
export default function ImageViewer({
  images,
  alt,
  open,
  start = 0,
  onClose,
}: {
  images: string[];
  alt: string;
  open: boolean;
  start?: number;
  onClose: () => void;
}) {
  const [[index, dir], setState] = useState<[number, number]>([start, 0]);
  useEffect(() => {
    if (open) setState([start, 0]);
  }, [open, start]);

  const count = images.length;
  const go = (step: number) =>
    setState(([i]) => [(i + step + count) % count, step]);

  // Arrow keys page through the set while it is open.
  useEffect(() => {
    if (!open || count < 2) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, count]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const { offset, velocity } = info;
    if (Math.abs(offset.y) > Math.abs(offset.x)) {
      if (offset.y > 120 || velocity.y > 700) onClose();
      return;
    }
    if (count < 2) return;
    if (offset.x < -70 || velocity.x < -500) go(1);
    else if (offset.x > 70 || velocity.x > 500) go(-1);
  };

  return (
    <Overlay
      open={open}
      onClose={onClose}
      label={`${alt} — image viewer`}
      mobile="fullscreen"
      desktop="fullscreen"
      layer="stacked"
      className="bg-transparent shadow-none"
    >
      {/* Top bar: counter and close, clear of the notch. */}
      <div className="relative z-10 flex flex-none items-center justify-between px-4 pb-2 pt-[max(12px,var(--safe-top))] sm:px-6 sm:pt-5">
        <span className="rounded-full bg-black/40 px-3 py-1.5 text-[12px] font-medium tabular-nums text-white/90 backdrop-blur-md">
          {index + 1} / {count}
        </span>
        <CloseButton onClick={onClose} tone="glass" label="Close image viewer" />
      </div>

      {/* Stage. Tapping empty space around the photo closes the viewer. */}
      <div className="relative min-h-0 flex-1 overflow-hidden" onClick={onClose}>
        <AnimatePresence initial={false} custom={dir}>
          <motion.div
            key={images[index]}
            custom={dir}
            variants={{
              enter: (d: number) => ({ x: d === 0 ? 0 : d > 0 ? "60%" : "-60%", opacity: 0 }),
              center: { x: 0, opacity: 1, transition: { duration: 0.38, ease: EASE } },
              exit: (d: number) => ({ x: d > 0 ? "-60%" : "60%", opacity: 0, transition: { duration: 0.26, ease: EASE } }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            drag
            dragSnapToOrigin
            dragElastic={0.5}
            onDragEnd={onDragEnd}
            className="absolute inset-0 touch-none px-3 py-2 sm:px-20 sm:py-6"
          >
            <div className="relative h-full w-full" onClick={(e) => e.stopPropagation()}>
              <Image
                src={images[index]}
                alt={index === 0 ? alt : `${alt} — view ${index + 1}`}
                fill
                quality={95}
                sizes="100vw"
                draggable={false}
                className="pointer-events-none select-none object-contain"
              />
            </div>
          </motion.div>
        </AnimatePresence>

        {count > 1 && (
          <>
            {[
              { step: -1, label: "Previous image", Icon: FiChevronLeft, side: "left-4" },
              { step: 1, label: "Next image", Icon: FiChevronRight, side: "right-4" },
            ].map(({ step, label, Icon, side }) => (
              <button
                key={step}
                type="button"
                aria-label={label}
                onClick={(e) => {
                  e.stopPropagation();
                  go(step);
                }}
                className={cn(
                  "absolute top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/20 sm:grid",
                  side
                )}
              >
                <Icon size={22} />
              </button>
            ))}
          </>
        )}
      </div>

      {/* Dots (phones swipe; the dots say where you are). */}
      {count > 1 && (
        <div className="flex flex-none justify-center gap-1.5 pb-[max(16px,var(--safe-bottom))] pt-3">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              aria-label={`Show image ${i + 1}`}
              aria-current={i === index}
              onClick={() => setState(([cur]) => [i, i > cur ? 1 : -1])}
              className="tap-pad grid h-6 w-5 place-items-center"
            >
              <span
                className={cn(
                  "block h-1.5 rounded-full transition-all duration-300",
                  i === index ? "w-5 bg-white" : "w-1.5 bg-white/35"
                )}
              />
            </button>
          ))}
        </div>
      )}
    </Overlay>
  );
}
