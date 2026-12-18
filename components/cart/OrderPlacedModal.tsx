"use client";

import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { FiCheck } from "react-icons/fi";

type Props = {
  open: boolean;
  orderId: string;
  email?: string;
};

export default function OrderPlacedModal({ open, orderId, email }: Props) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-4"
        >
          {/* backdrop */}
          <div className="absolute inset-0 bg-navy/60 backdrop-blur-sm" />

          {/* card */}
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative max-h-[94svh] w-full max-w-md overflow-y-auto rounded-t-[18px] border border-sand bg-cream px-5 pb-[max(24px,env(safe-area-inset-bottom))] pt-8 text-center shadow-lift sm:rounded-[14px] sm:p-10"
          >
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 14, delay: 0.1 }}
              className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-lime text-navy sm:h-20 sm:w-20"
            >
              <FiCheck size={38} />
            </motion.span>

            <h2 className="mt-5 font-serif text-[28px] text-navy sm:mt-7 sm:text-3xl lg:text-4xl">
              Order Placed
            </h2>
            <p className="mt-3 text-[15px] text-navy/65">
              Thank you,
               your research order has been received
              {email ? (
                <>
                  {" "}
                  and a confirmation email is on its way to{" "}
                  <span className="text-navy">{email}</span>
                </>
              ) : (
                " and a confirmation email is on its way"
              )}
              . It is being prepared for release with full batch traceability.
            </p>

            <div className="mt-6 rounded-[10px] bg-beige px-4 py-4 sm:mt-7 sm:px-8 sm:py-5">
              <p className="text-sm uppercase tracking-wider text-navy/50">
                Order Reference
              </p>
              <p className="mt-1 break-all font-serif text-[20px] leading-tight text-navy sm:text-2xl">{orderId}</p>
            </div>

            <Link href="/products" className="btn-solid mt-6 w-full sm:mt-8">
              Continue shopping
            </Link>
            <Link href="/track" className="btn-outline mt-3 w-full">
              Track your order
            </Link>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
