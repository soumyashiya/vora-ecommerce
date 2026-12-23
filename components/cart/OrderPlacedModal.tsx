"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import Overlay from "@/components/ui/Overlay";
import { FiCheck } from "react-icons/fi";

type Props = {
  open: boolean;
  orderId: string;
  email?: string;
};

export default function OrderPlacedModal({ open, orderId, email }: Props) {
  return (
    // Confirmation: deliberately not dismissible (no onClose) — the order is
    // placed and the only ways on are the two actions below.
    <Overlay
      open={open}
      label="Order placed"
      safeArea={false}
      backdropClassName="bg-navy/60"
      className="max-w-md sm:max-w-md sm:rounded-[14px]"
    >
          <div className="overflow-y-auto overscroll-contain px-5 pb-[max(24px,var(--safe-bottom))] pt-8 text-center sm:p-10">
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
          </div>
    </Overlay>
  );
}
