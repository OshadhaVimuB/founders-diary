"use client";

import { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { btn } from "@/components/landing/ui";
import type { FounderProfile } from "@/lib/amplify/data";
import { createCard } from "@/lib/profile/api";

// Drafts a Founder Card for a profile saved without one
export function DraftCardButton({
  profile,
}: Readonly<{ profile: FounderProfile }>) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const draft = async () => {
    setBusy(true);
    setFailed(false);
    try {
      await createCard(profile);
      window.location.reload();
    } catch {
      setFailed(true);
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={draft}
        disabled={busy}
        className={cn(btn.dark, "disabled:opacity-60")}
      >
        {busy ? (
          <Loader2 className="size-4 animate-spin" aria-hidden />
        ) : (
          <Sparkles className="size-4" aria-hidden />
        )}
        {busy ? "Drafting your card" : "Draft my Founder Card"}
      </button>
      {failed && (
        <p role="alert" className="text-[14px] text-destructive">
          The board could not draft it just now. Try again.
        </p>
      )}
    </div>
  );
}
