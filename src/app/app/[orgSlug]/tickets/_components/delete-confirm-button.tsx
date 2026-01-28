"use client";

import { useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "./confirm-dialog";

function InnerButton({ onClick }: { onClick: () => void }) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="button"
      variant="destructive"
      className="rounded-2xl"
      onClick={onClick}
      disabled={pending}
    >
      {pending ? (
        <span className="inline-flex items-center gap-2">
          <Loader2 className="h-4 w-4 animate-spin" />
          Deleting...
        </span>
      ) : (
        <span className="inline-flex items-center gap-2">
          <Trash2 className="h-4 w-4" />
          Delete
        </span>
      )}
    </Button>
  );
}

export default function DeleteConfirmButton({ title }: { title: string }) {
  const [open, setOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const { pending } = useFormStatus();

  return (
    <>
      <ConfirmDialog
        open={open}
        tone="danger"
        title="Hapus ticket ini?"
        description={`"${title}" akan dihapus permanen dan tidak bisa dibatalkan.`}
        confirmText="Yes, Delete"
        cancelText="Cancel"
        confirmDisabled={pending}
        onCancel={() => setOpen(false)}
        onConfirm={() => {
          setOpen(false);
          btnRef.current?.form?.requestSubmit();
        }}
      />

      <span
        ref={(el) => {
          btnRef.current = el?.querySelector("button") ?? null;
        }}
      >
        <InnerButton onClick={() => setOpen(true)} />
      </span>
    </>
  );
}
