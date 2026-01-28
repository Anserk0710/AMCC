"use client";

import Link from "next/link";
import { useActionState, useMemo, useRef, useState } from "react";
import { TicketPriority } from "@prisma/client";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ConfirmDialog } from "./confirm-dialog";

type ActionState =
  | { ok: true }
  | { ok: false; message: string; fieldErrors?: Record<string, string[]> }
  | null;

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

const NO_ASSET = "__no_asset__";

export function TicketForm({
  action,
  assets,
  submitLabel,
  defaults,
  confirmSubmit,
  afterSuccessHref,
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  assets: { id: string; name: string }[];
  submitLabel: string;
  defaults?: {
    title?: string;
    description?: string;
    priority?: TicketPriority;
    assetId?: string | null;
  };
  confirmSubmit?: { title: string; description?: string; confirmText?: string };
  afterSuccessHref?: string;
}) {
  const [state, formAction, pending] = useActionState(action, null);
  const formRef = useRef<HTMLFormElement | null>(null);

  // Shadcn Select: SelectItem tidak boleh value "".
  // Pakai sentinel untuk "No Asset" lalu kirim "" via hidden input.
  const [assetPick, setAssetPick] = useState<string>(defaults?.assetId ?? "");

  const priorities = useMemo(
    () => Object.values(TicketPriority) as TicketPriority[],
    []
  );

  const [priority, setPriority] = useState<TicketPriority>(
    defaults?.priority ?? (priorities[0] ?? TicketPriority.MEDIUM)
  );

  const [confirmOpen, setConfirmOpen] = useState(false);

  const fieldError = (k: string) =>
    state?.ok === false ? state.fieldErrors?.[k]?.[0] : undefined;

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
        <input
          type="hidden"
          name="assetId"
          value={assetPick === NO_ASSET ? "" : assetPick}
        />
        <input type="hidden" name="priority" value={priority} />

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
                    <Link href={afterSuccessHref}>Back</Link>
                  </Button>
                ) : null}
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Title */}
        <div className="space-y-2">
          <div className="flex items-end justify-between">
            <Label htmlFor="title">Title</Label>
            <span className="text-xs text-muted-foreground">Required</span>
          </div>
          <Input
            id="title"
            name="title"
            defaultValue={defaults?.title ?? ""}
            required
            className="h-11 rounded-2xl border-white/10 bg-white/[0.03] placeholder:text-foreground/40 focus-visible:ring-2 focus-visible:ring-white/20 focus-visible:ring-offset-0"
            placeholder="e.g. AC Lobby leaking"
          />
          {fieldError("title") ? (
            <p className="text-sm text-red-400">{fieldError("title")}</p>
          ) : null}
        </div>

        {/* Description */}
        <div className="space-y-2">
          <div className="flex items-end justify-between">
            <Label htmlFor="description">Description</Label>
            <span className="text-xs text-muted-foreground">Required</span>
          </div>
          <Textarea
            id="description"
            name="description"
            defaultValue={defaults?.description ?? ""}
            rows={7}
            required
            className="rounded-2xl border-white/10 bg-white/[0.03] placeholder:text-foreground/40 focus-visible:ring-2 focus-visible:ring-white/20 focus-visible:ring-offset-0"
            placeholder="Describe issue, symptoms, and impact..."
          />
          {fieldError("description") ? (
            <p className="text-sm text-red-400">
              {fieldError("description")}
            </p>
          ) : null}
        </div>

        {/* Priority segmented */}
        <div className="space-y-2">
          <div className="flex items-end justify-between">
            <Label>Priority</Label>
            <span className="text-xs text-muted-foreground">Routing signal</span>
          </div>

          <div
            className={cn(
              "grid gap-2",
              priorities.length <= 3 ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-4"
            )}
          >
            {priorities.map((p) => {
              const active = priority === p;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={cn(
                    "h-11 rounded-2xl border px-3 text-sm transition",
                    active
                      ? "border-white/20 bg-white/10 text-white"
                      : "border-white/10 bg-white/[0.03] text-muted-foreground hover:bg-white/[0.06] hover:text-white"
                  )}
                >
                  {p}
                </button>
              );
            })}
          </div>

          {fieldError("priority") ? (
            <p className="text-sm text-red-400">{fieldError("priority")}</p>
          ) : null}
        </div>

        {/* Asset select (Shadcn Select) */}
        <div className="space-y-2">
          <Label>
            Asset <span className="text-muted-foreground">(optional)</span>
          </Label>

          <Select value={assetPick} onValueChange={setAssetPick}>
            <SelectTrigger className="h-11 rounded-2xl border-white/10 bg-white/[0.03] text-foreground focus:ring-0">
              <SelectValue placeholder="Select Asset (optional)" />
            </SelectTrigger>

            <SelectContent className="border-white/10 bg-background/95 backdrop-blur-xl">
              <SelectItem value={NO_ASSET}>No Asset</SelectItem>
              {assets.map((a) => (
                <SelectItem key={a.id} value={a.id}>
                  {a.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {fieldError("assetId") ? (
            <p className="text-sm text-red-400">{fieldError("assetId")}</p>
          ) : null}
        </div>

        {state?.ok === false ? (
          <p className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {state.message}
          </p>
        ) : null}

        <Button
          type="button"
          disabled={pending}
          onClick={() => (confirmSubmit ? setConfirmOpen(true) : doSubmit())}
          className="w-full h-11 rounded-2xl bg-white text-black hover:bg-white/90 transition-transform active:scale-[0.98]"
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