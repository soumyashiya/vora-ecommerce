"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  FiArrowLeft,
  FiArrowRight,
  FiCheck,
  FiLoader,
  FiPause,
  FiPlay,
  FiVolume2,
  FiVolumeX,
} from "react-icons/fi";
import { TESTIMONIALS } from "@/lib/data";
import { RailProgress, useRail } from "@/components/motion/useRail";

const EASE = [0.22, 1, 0.36, 1] as const;

const VIDEO_DIR = "/new-images";

const GYM_HOODIE =
  "41d359a3-501f-4301-adc3-9562460d00cb-custom_boss-five-lime-green-2026-11-26_gym-v3-zip-training-hoodie-video.mp4";

/**
 * Short clips paired with the customer quotes, in order. There are five
 * clips for six quotes, so the gym clip appears twice, resting on a
 * different frame each time.
 */
const VIDEOS = [
  GYM_HOODIE,
  "c6867390-83a5-49a8-bea4-13ac7c2e31c1-custom_boss-five-lime-green-2026-11-26_kitchen-v3-cable-knit-video.mp4",
  "custom_lime-brasserie-reload-for-olivia-2026-11_restaurant-v3-shirt-video.mp4",
  "custom_lime-green-gym-and-park-extra-2026-11-26_gym-lime-quarter-zip-run-top-video.mp4",
  "custom_lime-green-gym-and-park-extra-2026-11-26_outdoor-lime-knit-cardigan-park-video.mp4",
  GYM_HOODIE,
].map((f) => encodeURI(`${VIDEO_DIR}/${f}`));

/** Still frames pulled from each card's clip at STILL_AT, shown until played. */
const POSTERS = VIDEOS.map((_, i) => `/new-images/review-posters/card-${i}.webp`);

/** Picked by hand: each card rests on a frame of the customer holding the kit. */
const STILL_AT = [16.1, 19.9, 1.1, 15.5, 18.5, 6.5];

/**
 * Social-proof rail: tall video cards with the quote and name beneath,
 * scrolled sideways with arrow controls. Clips rest on a still frame and
 * only play when tapped.
 */
export default function Loved() {
  const rail = useRef<HTMLDivElement>(null);
  const railState = useRail(rail);

  const scrollBy = (dir: 1 | -1) => {
    const el = rail.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    const step = card ? card.offsetWidth + 20 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    <section className="section-pad">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="display-3 font-serif text-espresso">
            Why Customers{" "}
            <span className="serif-italic">Love Vora Labs</span>
          </h2>

          <div className="hidden gap-2 sm:flex">
            <ArrowButton label="Previous reviews" onClick={() => scrollBy(-1)} disabled={railState.atStart}>
              <FiArrowLeft size={16} />
            </ArrowButton>
            <ArrowButton label="Next reviews" onClick={() => scrollBy(1)} dark disabled={railState.atEnd}>
              <FiArrowRight size={16} />
            </ArrowButton>
          </div>
        </div>

        <div
          ref={rail}
          className="snap-rail no-scrollbar -mx-[max(20px,3.2vw)] mt-6 flex gap-4 sm:mt-8 sm:gap-5 overflow-x-auto px-[max(20px,3.2vw)] pb-2 lg:mx-0 lg:mt-10 lg:cursor-grab lg:px-0"
        >
          {TESTIMONIALS.map((t, i) => (
            <motion.figure
              key={t.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.7, delay: (i % 4) * 0.07, ease: EASE }}
              className="flex w-[70vw] flex-none flex-col xs:w-[52vw] sm:w-[38vw] lg:w-[calc((100%-60px)/4)]"
            >
              <div className="relative aspect-[3/4] overflow-hidden rounded-[8px] bg-beige">
                <ReviewVideo
                  src={VIDEOS[i % VIDEOS.length]}
                  poster={POSTERS[i % POSTERS.length]}
                  stillAt={STILL_AT[i % STILL_AT.length]}
                  label={t.name}
                />
                <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-cream/90 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.06em] text-espresso backdrop-blur-sm">
                  <FiCheck size={12} />
                  {t.sub}
                </span>
              </div>

              <blockquote className="mt-4 font-serif text-[18px] leading-[1.3] tracking-display text-espresso sm:text-[17px]">
                &ldquo;{t.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-auto flex items-center gap-2.5 pt-4">
                <span
                  aria-hidden
                  className="grid h-7 w-7 place-items-center rounded-full bg-beige text-[11px] font-medium text-espresso sm:hidden"
                >
                  {t.name.charAt(0)}
                </span>
                <span className="label-xs text-espresso">{t.name}</span>
              </figcaption>
            </motion.figure>
          ))}
        </div>

        <RailProgress rail={railState} className="mx-auto mt-6 w-[min(240px,50%)]" />
      </div>
    </section>
  );
}

/** Rests on its own still frame; tap to play or pause, with a sound toggle. */
function ReviewVideo({
  src,
  poster,
  stillAt,
  label,
}: {
  src: string;
  poster: string;
  stillAt: number;
  label: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  // The thumbnail stays over the clip until its first frames are actually
  // showing; `loading` covers the gap while the clip downloads.
  const [started, setStarted] = useState(false);
  const [loading, setLoading] = useState(false);

  // Seek to this card's still frame once the clip's duration is known.
  const showStill = () => {
    const video = ref.current;
    if (!video || !video.duration) return;
    video.currentTime = Math.min(stillAt, video.duration - 0.1);
  };

  // Pause if the card scrolls away while playing.
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const io = new IntersectionObserver(
      ([entry]) => !entry.isIntersecting && video.pause(),
      { threshold: 0.2 }
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    if (!video.paused) {
      video.pause();
      return;
    }
    setLoading(true);
    video.play().catch(() => {
      // Some browsers refuse playback with sound; fall back to muted
      // rather than leaving the tap doing nothing.
      video.muted = true;
      setMuted(true);
      video.play().catch(() => setLoading(false));
    });
  };

  return (
    <>
      <video
        ref={ref}
        src={`${src}#t=${stillAt}`}
        poster={poster}
        muted={muted}
        loop
        playsInline
        // ~10MB per clip: show the poster frame and download nothing until
        // the shopper presses play.
        preload="none"
        onLoadedMetadata={showStill}
        onPlay={() => setPlaying(true)}
        onPlaying={() => {
          setLoading(false);
          setStarted(true);
        }}
        onWaiting={() => setLoading(true)}
        onPause={() => {
          setPlaying(false);
          setLoading(false);
        }}
        onError={() => setLoading(false)}
        aria-label={`Video review from ${label}`}
        className="absolute inset-0 h-full w-full object-cover"
      />

      {/* Thumbnail as a real image: optimised and lazy-loaded like the rest of
          the site, and reliable on phones where a video's own poster can
          render black. Fades out once the clip starts. */}
      <Image quality={90}
        src={poster}
        alt=""
        fill
        sizes="(max-width:480px) 70vw, (max-width:640px) 52vw, (max-width:1024px) 38vw, 23vw"
        className={`pointer-events-none object-cover transition-opacity duration-500 ${
          started ? "opacity-0" : "opacity-100"
        }`}
      />

      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Pause video" : "Play video"}
        className="group/play absolute inset-0 grid place-items-center"
      >
        <span
          className={`grid h-14 w-14 place-items-center rounded-full bg-cream/85 text-espresso shadow-lg backdrop-blur-sm transition-all duration-300 group-hover/play:scale-105 ${
            playing && !loading ? "opacity-0 group-hover/play:opacity-100" : "opacity-100"
          }`}
        >
          {loading ? (
            <FiLoader size={20} className="animate-spin" />
          ) : playing ? (
            <FiPause size={20} />
          ) : (
            <FiPlay size={20} className="ml-0.5" />
          )}
        </span>
      </button>

      <button
        type="button"
        onClick={() => setMuted((m) => !m)}
        aria-label={muted ? "Unmute video" : "Mute video"}
        className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-espresso/55 text-cream backdrop-blur-sm transition-colors hover:bg-espresso/75"
      >
        {muted ? <FiVolumeX size={15} /> : <FiVolume2 size={15} />}
      </button>
    </>
  );
}

function ArrowButton({
  label,
  onClick,
  dark = false,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  dark?: boolean;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className={`tap-pad grid h-10 w-10 place-items-center rounded-full border transition-[colors,opacity] duration-300 disabled:cursor-not-allowed disabled:opacity-35 ${
        dark
          ? "border-espresso bg-espresso text-cream hover:bg-espresso-soft"
          : "border-sand bg-cream text-espresso hover:border-espresso"
      }`}
    >
      {children}
    </button>
  );
}
