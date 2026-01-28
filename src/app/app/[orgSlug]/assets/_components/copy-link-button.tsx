"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Check, Copy } from "lucide-react";

export default function CopyLinkButton({ url }: { url: string }) {
  const [copied, setCopied] = useState(false);

  async function doCopy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
      // ignore
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="web3-btn-outline web3-ring"
      onClick={doCopy}
    >
      {copied ? (
        <span className="inline-flex items-center gap-2">
          <Check className="h-4 w-4" /> Copied
        </span>
      ) : (
        <span className="inline-flex items-center gap-2">
          <Copy className="h-4 w-4" /> Copy Link
        </span>
      )}
    </Button>
  );
}
