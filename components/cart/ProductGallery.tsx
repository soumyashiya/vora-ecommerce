"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { FiCheck } from "react-icons/fi";
import { cn } from "@/lib/utils";
import { WIDE_GALLERY_IMAGES } from "@/lib/galleryShapes";
import ImageViewer from "@/components/ui/ImageViewer";

/**
 * Editorial gallery. Tap or click any photo to open it full screen.
 *
 * - Below lg: a swipeable, snap-aligned rail with dot indicators, so the buy
 *   panel isn't pushed several screens down.
 * - lg and up: the images are laid out and scrolled past, two up and then
 *   full width, while the buy panel stays pinned beside them.
 *
 * `fit="contain"` pads packshots inside fixed beige frames. `fit="natural"`
 * shows lifestyle photographs whole, at their own proportions, so nothing
 * is cropped.
 */
export default function ProductGallery({
  images,
  alt,
  fit = "contain",
}: {
  images: string[];
  alt: string;
  fit?: "contain" | "natural";
}) {
  const natural = fit === "natural";
  const gallery = images.length ? images : [];
  const [first, second, ...rest] = gallery;
  const rail = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  // Phones: a short "Added" confirmation over the photo after add to cart.
  const [justAdded, setJustAdded] = useState(false);

  // Phones show only the portrait photos, so every slide is the same size.
  // The wide ones are hidden with CSS (no flash); this flag keeps the dots
  // and counter in step with what is actually visible.
  const [isPhone, setIsPhone] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const sync = () => setIsPhone(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  const phoneHidden = (src: string) => natural && WIDE_GALLERY_IMAGES.has(src);
  const railItems = isPhone ? gallery.filter((s) => !phoneHidden(s)) : gallery;

  // Full-screen preview of whichever set is on screen.
  const [viewer, setViewer] = useState<{ open: boolean; index: number }>({ open: false, index: 0 });
  const openViewer = (src: string) =>
    setViewer({ open: true, index: Math.max(0, railItems.indexOf(src)) });
  /** Wraps a photo so it opens the viewer. */
  const zoomable = (src: string, index: number, node: React.ReactNode) => (
    <button
      type="button"
      onClick={() => openViewer(src)}
      aria-label={`Enlarge image ${index + 1}`}
      className="block w-full cursor-zoom-in text-left [-webkit-tap-highlight-color:transparent]"
    >
      {node}
    </button>
  );

  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const onAdded = () => {
      setJustAdded(true);
      clearTimeout(t);
      t = setTimeout(() => setJustAdded(false), 1500);
    };
    window.addEventListener("vora:cart-added", onAdded);
    return () => {
      window.removeEventListener("vora:cart-added", onAdded);
      clearTimeout(t);
    };
  }, []);

  const altFor = (i: number) => (i === 0 ? alt : `${alt} — view ${i + 1}`);

  const onScroll = () => {
    const el = rail.current;
    if (!el) return;
    setCurrent(Math.round(el.scrollLeft / el.clientWidth));
  };

  const goTo = (i: number) => {
    const el = rail.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  /** One gallery image, either framed (contain) or at natural size.
   *  Called as a function (not a component) so images never remount. */
  const shot = ({
    src,
    index,
    frame,
    pad,
    sizes,
    priority = false,
  }: {
    src: string;
    index: number;
    frame: string;
    pad: string;
    sizes: string;
    priority?: boolean;
  }) =>
    zoomable(src, index, natural ? (
      <div className="overflow-hidden rounded-[6px] bg-beige">
        <Image
          src={src}
          alt={altFor(index)}
          width={0}
          height={0}
          priority={priority}
          quality={90}
          sizes={sizes}
          className="block h-auto w-full"
        />
      </div>
    ) : (
      <div className={cn("relative overflow-hidden rounded-[6px] bg-beige", frame)}>
        <Image
          src={src}
          alt={altFor(index)}
          fill
          priority={priority}
          quality={90}
          sizes={sizes}
          className={cn("object-contain", pad)}
        />
      </div>
    ));

  return (
    <>
      {/* Phones & tablets: swipe rail */}
      <div className="max-sm:relative lg:hidden">
        <div className="relative">
        <div
          ref={rail}
          onScroll={onScroll}
          className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto rounded-[6px] max-sm:rounded-none"
        >
          {gallery.map((src, i) => (
            <div key={src} className={cn("w-full flex-none snap-start", phoneHidden(src) && "max-sm:hidden")}>
              {natural ? zoomable(src, i, (
                // Equal-height slides: the whole photo sits on a soft blurred
                // copy of itself, so nothing is cropped and there are no gaps.
                // Phones: one compact 4:5 card for every slide, its height capped
                // at 46% of the screen; width follows so the shape never changes.
                <div className="relative aspect-square overflow-hidden bg-beige max-sm:aspect-auto max-sm:h-[min(46svh,calc((100vw-40px)*1.1))] max-sm:w-full max-sm:rounded-[20px] sm:aspect-[4/3]">
                  <Image
                    src={src}
                    alt=""
                    aria-hidden
                    fill
                    // This copy only ever ships behind a 2xl blur at 60%
                    // opacity, so a thumbnail carries it. Asking for 50vw
                    // pulled a full half-viewport file to smear into a ground.
                    quality={40}
                    sizes="48px"
                    className="scale-110 object-cover opacity-60 blur-2xl max-sm:hidden"
                  />
                  <Image
                    src={src}
                    alt={altFor(i)}
                    fill
                    priority={i === 0}
                    quality={90}
                    sizes="100vw"
                    // Phones: portrait photos fill the 4:5 card (a sliver trimmed
                    // top and bottom); larger screens show the whole photo.
                    className="object-contain max-sm:object-cover"
                  />
                </div>
              )) : (
                shot({
                  src,
                  index: i,
                  frame: "aspect-square sm:aspect-[4/3]",
                  pad: "p-4 max-sm:p-3 sm:p-10",
                  sizes: "100vw",
                  priority: i === 0,
                })
              )}
            </div>
          ))}
        </div>

          <AnimatePresence>
            {justAdded && (
              <motion.div
                role="status"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="pointer-events-none absolute inset-0 grid place-items-center rounded-[6px] bg-cream/40 backdrop-blur-[3px] max-sm:rounded-[20px]"
              >
                <motion.div
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 420, damping: 22 }}
                  className="flex flex-col items-center gap-3"
                >
                  <span className="relative grid h-20 w-20 place-items-center">
                    {/* ripple rings */}
                    {[0, 0.18].map((d) => (
                      <motion.span
                        key={d}
                        aria-hidden
                        initial={{ scale: 1, opacity: 0.6 }}
                        animate={{ scale: 2.1, opacity: 0 }}
                        transition={{ duration: 0.9, delay: d, ease: "easeOut" }}
                        className="absolute inset-0 rounded-full border-2 border-chartreuse"
                      />
                    ))}
                    <span className="relative grid h-20 w-20 place-items-center rounded-full bg-chartreuse text-espresso shadow-[0_0_0_10px_rgba(208,224,103,0.3),0_18px_40px_-12px_rgba(33,24,14,0.45)]">
                      <FiCheck size={38} strokeWidth={2.6} />
                    </span>
                  </span>
                  <span className="text-[18px] font-semibold text-espresso">
                    Added
                  </span>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {railItems.length > 1 && (
          <div className="mt-3 flex justify-center gap-2 max-sm:hidden">
            {gallery.map((src, i) => (
              <button
                key={src}
                type="button"
                aria-label={`Show image ${i + 1}`}
                aria-current={railItems.indexOf(src) === current}
                onClick={() => goTo(railItems.indexOf(src))}
                className={cn(
                  "tap-pad grid h-8 w-8 place-items-center max-sm:pointer-events-auto max-sm:w-5",
                  phoneHidden(src) && "max-sm:hidden"
                )}
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-300 ${
                    railItems.indexOf(src) === current ? "w-5 bg-espresso" : "w-1.5 bg-taupe max-sm:bg-espresso/25"
                  }`}
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Phones: thumbnail strip under the photo */}
      {railItems.length > 1 && (
        <div className="no-scrollbar -mx-1 mt-2 flex gap-2.5 overflow-x-auto p-1 sm:hidden">
          {railItems.map((src, i) => (
            <button
              key={src}
              type="button"
              aria-label={`Show image ${i + 1}`}
              aria-current={current === i}
              onClick={() => goTo(i)}
              className={cn(
                "relative h-16 w-16 flex-none overflow-hidden rounded-[12px] bg-beige transition-all duration-300",
                current === i
                  ? "ring-2 ring-espresso ring-offset-2 ring-offset-cream"
                  : "opacity-60"
              )}
            >
              <Image src={src} alt="" fill sizes="64px" quality={90} className="object-cover" />
            </button>
          ))}
        </div>
      )}

      {/* lg+: editorial stack beside the pinned buy panel */}
      <div className="hidden flex-col gap-5 lg:flex">
        <div className="grid grid-cols-2 items-start gap-5">
          {first && (
            shot({ src: first, index: 0, frame: "aspect-square", pad: "p-6", sizes: "32vw", priority: true })
          )}
          {second && (
            shot({ src: second, index: 1, frame: "aspect-square", pad: "p-6", sizes: "32vw" })
          )}
        </div>

        {rest.map((src, i) => (
          <div key={src}>
            {shot({ src, index: i + 2, frame: "aspect-[4/3]", pad: "p-12", sizes: "64vw" })}
          </div>
        ))}
      </div>

      <ImageViewer
        images={railItems}
        alt={alt}
        open={viewer.open}
        start={viewer.index}
        onClose={() => setViewer((v) => ({ ...v, open: false }))}
      />
    </>
  );
}
