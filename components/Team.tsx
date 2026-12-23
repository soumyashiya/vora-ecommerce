"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { TEAM } from "@/lib/data";
import { GhostButton } from "./ui/Bits";

const EASE = [0.22, 1, 0.36, 1] as const;

/** "Dr. Naomi Reardon" → "NR": skips titles like Dr. */
const initials = (name: string) =>
  name
    .split(" ")
    .filter((w) => !w.endsWith("."))
    .map((w) => w[0])
    .slice(0, 2)
    .join("");

/**
 * Origin-story split: a wide photograph with the location set large over its
 * lower edge, and a narrow column of display type, body copy and the team
 * credit line beside it.
 */
export default function Team() {
  return (
    <section id="story" className="section-pad-sm">
      <div className="container-x">
        <div className="grid items-start gap-7 sm:gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8, ease: EASE }}
            className="relative aspect-[4/3] overflow-hidden rounded-[6px] bg-beige sm:aspect-[16/11]"
          >
            <Image quality={90}
              src="/new-images/warm-cocoa-gym.webp"
              alt="Boxer in a cocoa-brown tee wrapping his hands beside a Retatrutide 40mg carton"
              fill
              sizes="(max-width:1024px) 100vw, 58vw"
              className="object-cover"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.8, delay: 0.1, ease: EASE }}
          >
            <h2 className="display-2-sm font-serif text-espresso">
              Vora Labs Quality You Can Check Before You Buy
            </h2>

            <p className="mt-4 text-[15px] font-light leading-relaxed text-clay sm:mt-6 sm:text-[16px]">
              Vora Labs started with one rule: you should know exactly what you
              are buying. Every compound is made to specification, filled in a
              controlled environment, HPLC tested in house and independently
              verified before release — and the certificate is published for
              you to check.
            </p>

            {/* Phones: each person as a row with an initials badge and the
                role stacked under the name, so long roles never squeeze. */}
            <ul className="mt-7 flex flex-col divide-y divide-sand border-y border-sand sm:hidden">
              {TEAM.map((member) => (
                <li key={member.name} className="flex items-center gap-3.5 py-3.5">
                  <span
                    aria-hidden
                    className="grid h-10 w-10 flex-none place-items-center rounded-full bg-beige text-[13px] font-medium text-espresso"
                  >
                    {initials(member.name)}
                  </span>
                  <span className="flex min-w-0 flex-col">
                    <span className="text-[15px] text-espresso">{member.name}</span>
                    <span className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.07em] text-clay">
                      {member.role}
                    </span>
                  </span>
                </li>
              ))}
            </ul>

            <ul className="mt-8 hidden flex-col gap-3 border-t border-sand pt-6 sm:flex">
              {TEAM.map((member) => (
                <li
                  key={member.name}
                  className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1"
                >
                  <span className="text-[15px] text-espresso">
                    {member.name}
                  </span>
                  <span className="label-xs text-taupe">{member.role}</span>
                </li>
              ))}
            </ul>

            <div className="mt-7 sm:mt-9">
              <GhostButton href="/about" className="w-full sm:w-auto">
                Our story
              </GhostButton>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
