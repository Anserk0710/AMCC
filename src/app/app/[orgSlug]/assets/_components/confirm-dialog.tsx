"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ConfirmDialog({
  open,
  title,
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  tone = "default",
  confirmDisabled,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description?: string;
  confirmText?: string;
  cancelText?: string;
  tone?: "default" | "danger";
  confirmDisabled?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={onCancel}
        >
          <motion.div
            className="absolute left-1/2 top-1/2 w-[92%] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-3xl border border-white/10 bg-background/90 shadow-2xl backdrop-blur-xl"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[rgba(34,211,238,0.45)] to-transparent" />

            <div className="flex items-start justify-between gap-3 p-5">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-2xl border border-white/10 bg-white/[0.04] p-2">
                  <AlertTriangle
                    className={
                      tone === "danger"
                        ? "h-5 w-5 text-red-300"
                        : "h-5 w-5 text-foreground/70"
                    }
                  />
                </div>

                <div>
                  <div className="text-base font-semibold tracking-tight">{title}</div>
                  {description ? (
                    <div className="mt-1 text-sm text-muted-foreground">
                      {description}
                    </div>
                  ) : null}
                </div>
              </div>

              <button
                type="button"
                onClick={onCancel}
                className="rounded-xl border border-white/10 bg-white/[0.03] p-2 text-foreground/70 hover:bg-white/[0.06] hover:text-foreground"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-col gap-2 border-t border-white/10 p-5 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                className="web3-btn-outline web3-ring"
                onClick={onCancel}
                disabled={confirmDisabled}
              >
                {cancelText}
              </Button>

              <Button
                type="button"
                onClick={onConfirm}
                disabled={confirmDisabled}
                className={
                  tone === "danger"
                    ? "rounded-2xl bg-red-500 text-white hover:bg-red-500/90"
                    : "rounded-2xl bg-white text-black hover:bg-white/90"
                }
              >
                {confirmText}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
