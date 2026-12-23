"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { BLOG } from "@/lib/data";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Editorial index. Heading and lead sit flush left above three tall image
 * cards; each card carries a tracked category label, a serif headline and a
 * byline rule.
 */
export default function Blog() {
  return (
    <section id="journal" className="section-pad">
      <div className="container-x">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.75, ease: EASE }}
        >
          <h2 className="display-2 font-serif text-espresso">
            The Vora Journal
          </h2>
          <p className="lead mt-4 max-w-[46ch]">
            Buying guides, storage tips and how to read the certificate that
            comes with your order.
          </p>
        </motion.div>

        {/* Phones: a sideways swipe rail with the next card peeking in, rather
            than three full-height cards stacked down the page. From sm: grid. */}
        <div className="snap-rail no-scrollbar -mx-[max(20px,3.2vw)] mt-7 flex gap-4 overflow-x-auto px-[max(20px,3.2vw)] pb-2 sm:mx-0 sm:mt-10 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 lg:mt-14 lg:grid-cols-3 lg:gap-7">
          {BLOG.map((post, i) => (
            <motion.article
              key={post.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.01 }}
              transition={{ duration: 0.7, delay: i * 0.08, ease: EASE }}
              className="group flex w-[78vw] flex-none flex-col sm:w-auto"
            >
              <Link href="/press-release" className="flex flex-col">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[6px] bg-beige sm:aspect-[3/4]">
                  <Image quality={90}
                    src={post.img}
                    alt=""
                    fill
                    sizes="(max-width:640px) 78vw, (max-width:1024px) 46vw, 31vw"
                    className="object-cover transition-transform duration-[1.4s] ease-smooth group-hover:scale-[1.04]"
                  />
                  <span className="badge-float absolute left-3 top-3 origin-top-left scale-[0.9] sm:left-4 sm:top-4 sm:scale-100">
                    {post.category}
                  </span>
                </div>

                <h3 className="mt-4 font-serif text-[1.25rem] leading-[1.2] tracking-display text-espresso sm:mt-5 sm:text-[clamp(1.25rem,1.8vw,1.625rem)] sm:leading-[1.15]">
                  {post.title}
                </h3>

                {/* Phones: no rule, just the byline under the title. */}
                <div className="mt-3 flex items-center justify-between sm:mt-4 sm:border-t sm:border-sand sm:pt-3.5">
                  <span className="label-xs text-clay">{post.author}</span>
                  <span className="label-xs text-taupe">{post.read} read</span>
                </div>
              </Link>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
