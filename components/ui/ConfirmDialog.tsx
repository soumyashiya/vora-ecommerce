"use client";

import { useId, type ReactNode } from "react";
import Overlay from "./Overlay";
import { cn } from "@/lib/utils";

/**
 * Yes / no confirmation. A bottom sheet with thumb-height buttons on phones,
 * a compact centred dialog elsewhere. It always stacks above whatever opened
 * it (a cart drawer, for instance), and the safe choice holds focus first.
 */
export default function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
  icon,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  body?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  icon?: ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const id = useId();
  return (
    <Overlay
      open={open}
      onClose={onCancel}
      role="alertdialog"
      labelledBy={`${id}-t`}
      layer="stacked"
      className="max-w-[400px] sm:max-w-[400px]"
    >
      <div className="px-6 pb-6 pt-8 text-center sm:px-7 sm:pt-7">
        {icon && (
          <span className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-beige text-espresso">
            {icon}
          </span>
        )}
        <h2 id={`${id}-t`} className="font-serif text-[24px] leading-tight tracking-display text-espresso">
          {title}
        </h2>
        {body && <div className="mx-auto mt-2 max-w-[32ch] text-[14.5px] font-light leading-relaxed text-clay">{body}</div>}

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row">
          <button type="button" data-autofocus onClick={onCancel} className="btn-outline h-12 flex-1">
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={cn(
              "btn-solid h-12 flex-1",
              destructive && "!border-[#9A3B28] !bg-[#9A3B28] hover:!bg-[#83311f]"
            )}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </Overlay>
  );
}
