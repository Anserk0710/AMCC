"use client";

import Link from "next/link";
import { useActionState, useMemo, useRef, useState } from "react";
import { AssetStatus } from "@prisma/client";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ConfirmDialog } from "./confirm-dialog";

type ActionState =
  | { ok: true }
  | { ok: false; message: string; fieldErrors?: Record<string, string[]> }
  | null;

type Defaults = {
  name?: string;
  location?: string;
  serialNumber?: string | null;
  status?: AssetStatus;
  nextServiceDate?: string | null;
};

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function AssetForm({
  action,
  defaults,
  submitLabel,
  orgSlug,
  confirmSubmit, 
  afterSuccessHref, 
}: {
  action: (prevState: ActionState, formData: FormData) => Promise<ActionState>;
  defaults?: Defaults;
  submitLabel: string;
  orgSlug: string;

  confirmSubmit?: {
    title: string;
    description?: string;
    confirmText?: string;
  };

  afterSuccessHref?: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const formRef = useRef<HTMLFormElement | null>(null);

  const [confirmOpen, setConfirmOpen] = useState(false);

  const [status, setStatus] = useState<AssetStatus>(
    defaults?.status ?? AssetStatus.ACTIVE
  );

  const fieldError = (key: string) =>
    state?.ok === false ? state.fieldErrors?.[key]?.[0] : undefined;

  const statusOptions = useMemo(
    () => [
      { key: AssetStatus.ACTIVE, label: "ACTIVE" },
      { key: AssetStatus.INACTIVE, label: "INACTIVE" },
      { key: AssetStatus.RETIRED, label: "RETIRED" },
    ],
    []
  );

  const doSubmit = () => {
    if (pending) return;
    formRef.current?.requestSubmit();
  };

  return (
    <>
      <ConfirmDialog
        open={confirmOpen}
        title={confirmSubmit?.title ?? "Confirm"}
        description={confirmSubmit?.description}
        confirmText={confirmSubmit?.confirmText ?? "Save"}
        cancelText="Cancel"
        confirmDisabled={pending}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false);
          doSubmit();
        }}
      />

      <form ref={formRef} action={formAction} className="space-y-5">
        <input type="hidden" name="orgSlug" value={orgSlug} />
        <input type="hidden" name="status" value={status} />

        <AnimatePresence>
          {state?.ok === true ? (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" />
                  Saved successfully.
                </span>

                {afterSuccessHref ? (
                  <Button
                    asChild
                    variant="outline"
                    className="web3-btn-outline web3-ring"
                  >
                    <Link href={afterSuccessHref}>Back to Detail</Link>
                  </Button>
                ) : null}
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Name */}
        <div className="space-y-2">
          <div className="flex items-end justify-between">
            <Label htmlFor="name" className="text-sm">
              Name
            </Label>
            <span className="text-xs text-muted-foreground">Required</span>
          </div>
          <Input
            id="name"
            name="name"
            defaultValue={defaults?.name ?? ""}
            required
            className={cn(
              "h-11 rounded-2xl border-white/10 bg-white/[0.03] placeholder:text-foreground/40",
              "focus-visible:ring-2 focus-visible:ring-white/20 focus-visible:ring-offset-0"
            )}
            placeholder="e.g. AC Lobby 2F"
          />
          {fieldError("name") ? (
            <p className="text-sm text-red-400">{fieldError("name")}</p>
          ) : null}
        </div>

        {/* Location */}
        <div className="space-y-2">
          <div className="flex items-end justify-between">
            <Label htmlFor="location" className="text-sm">
              Location
            </Label>
            <span className="text-xs text-muted-foreground">Required</span>
          </div>
          <Input
            id="location"
            name="location"
            defaultValue={defaults?.location ?? ""}
            required
            className={cn(
              "h-11 rounded-2xl border-white/10 bg-white/[0.03] placeholder:text-foreground/40",
              "focus-visible:ring-2 focus-visible:ring-white/20 focus-visible:ring-offset-0"
            )}
            placeholder="e.g. Building A • Floor 2"
          />
          {fieldError("location") ? (
            <p className="text-sm text-red-400">{fieldError("location")}</p>
          ) : null}
        </div>

        {/* Serial */}
        <div className="space-y-2">
          <Label htmlFor="serialNumber" className="text-sm">
            Serial Number <span className="text-muted-foreground">(optional)</span>
          </Label>
          <Input
            id="serialNumber"
            name="serialNumber"
            defaultValue={defaults?.serialNumber ?? ""}
            className={cn(
              "h-11 rounded-2xl border-white/10 bg-white/[0.03] placeholder:text-foreground/40",
              "focus-visible:ring-2 focus-visible:ring-white/20 focus-visible:ring-offset-0"
            )}
            placeholder="e.g. SN-000123"
          />
          {fieldError("serialNumber") ? (
            <p className="text-sm text-red-400">{fieldError("serialNumber")}</p>
          ) : null}
        </div>

        {/* Status */}
        <div className="space-y-2">
          <div className="flex items-end justify-between">
            <Label className="text-sm">Status</Label>
            <span className="text-xs text-muted-foreground">Operational state</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {statusOptions.map((o) => {
              const active = status === o.key;
              return (
                <button
                  key={o.key}
                  type="button"
                  onClick={() => setStatus(o.key)}
                  className={cn(
                    "h-11 rounded-2xl border px-3 text-sm transition",
                    active
                      ? "border-white/20 bg-white/10 text-white"
                      : "border-white/10 bg-white/[0.03] text-muted-foreground hover:bg-white/[0.06] hover:text-white"
                  )}
                >
                  {o.label}
                </button>
              );
            })}
          </div>

          {fieldError("status") ? (
            <p className="text-sm text-red-400">{fieldError("status")}</p>
          ) : null}
        </div>

        {/* Next Service */}
        <div className="space-y-2">
          <Label htmlFor="nextServiceDate" className="text-sm">
            Next Service Date <span className="text-muted-foreground">(optional)</span>
          </Label>
          <Input
            id="nextServiceDate"
            name="nextServiceDate"
            type="date"
            defaultValue={defaults?.nextServiceDate ?? ""}
            className={cn(
              "h-11 rounded-2xl border-white/10 bg-white/[0.03]",
              "focus-visible:ring-2 focus-visible:ring-white/20 focus-visible:ring-offset-0"
            )}
          />
        </div>

        <AnimatePresence>
          {state?.ok === false ? (
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200"
            >
              {state.message}
            </motion.p>
          ) : null}
        </AnimatePresence>

        {/* ✅ submit with optional confirm */}
        <Button
          type="button"
          disabled={pending}
          onClick={() => {
            if (confirmSubmit) setConfirmOpen(true);
            else doSubmit();
          }}
          className={cn(
            "w-full h-11 rounded-2xl bg-white text-black hover:bg-white/90",
            "transition-transform active:scale-[0.98]"
          )}
        >
          {pending ? (
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving...
            </span>
          ) : (
            submitLabel
          )}
        </Button>
      </form>
    </>
  );
}
