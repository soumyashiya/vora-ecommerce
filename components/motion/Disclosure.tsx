"use client";

import { useId, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiPlus } from "react-icons/fi";
import { cn } from "@/lib/utils";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Accordion row with a measured height animation (Motion animates to
 * "auto"), a plus that turns into a cross, and a soft fade on the content.
 * Replaces native <details>, whose open / close cannot be animated on iOS.
 * Closed content is unmounted, so the page never jumps when it renders.
 */
export default function Disclosure({
  summary,
  children,
  defaultOpen = false,
  className,
  summaryClassName,
  iconClassName,
  contentClassName,
}: {
  summary: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  className?: string;
  summaryClassName?: string;
  iconClassName?: string;
  contentClassName?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();

  return (
    <div className={className} data-open={open || undefined}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex w-full items-center justify-between gap-4 text-left [-webkit-tap-highlight-color:transparent]",
          summaryClassName
        )}
      >
        {summary}
        <motion.span
          aria-hidden
          animate={{ rotate: open ? 45 : 0 }}
          transition={{ duration: 0.35, ease: EASE }}
          className={cn("grid flex-none place-items-center", iconClassName)}
        >
          <FiPlus size={16} />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-panel`}
            key="panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{
              height: "auto",
              opacity: 1,
              transition: { height: { duration: 0.42, ease: EASE }, opacity: { duration: 0.3, delay: 0.08 } },
            }}
            exit={{
              height: 0,
              opacity: 0,
              transition: { height: { duration: 0.32, ease: EASE }, opacity: { duration: 0.16 } },
            }}
            className="overflow-hidden"
          >
            <div className={contentClassName}>{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
