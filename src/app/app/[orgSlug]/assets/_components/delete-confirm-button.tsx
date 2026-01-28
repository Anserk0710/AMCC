"use client";

import { useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { Trash2, Loader2 } from "lucide-react";
import { ConfirmDialog } from "./confirm-dialog";
import { Button } from "@/components/ui/button";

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

export default function DeleteConfirmButton({ assetName }: { assetName: string }) {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const [open, setOpen] = useState(false);
  const { pending } = useFormStatus();

  return (
    <>
      <ConfirmDialog
        open={open}
        tone="danger"
        title="Hapus asset ini?"
        description={`Asset "${assetName}" akan dihapus permanen dan tidak bisa dibatalkan.`}
        confirmText="Yes, Delete"
        cancelText="Cancel"
        confirmDisabled={pending}
        onCancel={() => setOpen(false)}
        onConfirm={() => {
          setOpen(false);
          // submit form parent tanpa perlu pass action ke client
          btnRef.current?.form?.requestSubmit();
        }}
      />

      {/* ref ditempel di wrapper button element via span */}
      <span
        ref={(el) => {
          // hack kecil: ambil button dari dalam span saat render
          // (karena Button shadcn tidak expose ref HTMLButtonElement dengan mudah di sini)
          btnRef.current = el?.querySelector("button") ?? null;
        }}
      >
        <InnerButton onClick={() => setOpen(true)} />
      </span>
    </>
  );
}
