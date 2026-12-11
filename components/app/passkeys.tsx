"use client";

import { useCallback, useEffect, useState } from "react";
import { Fingerprint, Loader2, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { backend } from "@/lib/backend/client";
import { btn } from "@/components/landing/ui";

type Key = { id: string; name?: string | null; createdAt?: string | Date | null };

// Passkeys for this account: sign in with a fingerprint, face or device PIN
export function Passkeys() {
  const [keys, setKeys] = useState<Key[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data } = await backend().auth.passkey.listUserPasskeys();
    setKeys((data?.passkeys ?? []) as Key[]);
  }, []);

  useEffect(() => {
    let live = true;
    backend()
      .auth.passkey.listUserPasskeys()
      .then(({ data }) => live && setKeys((data?.passkeys ?? []) as Key[]))
      .catch(() => live && setKeys([]));
    return () => {
      live = false;
    };
  }, []);

  const add = async () => {
    setBusy(true);
    setProblem(null);
    const { error } = await backend().auth.passkey.addPasskey();
    setBusy(false);
    if (error) setProblem("Your device didn't save a passkey. Try again.");
    else load();
  };

  const remove = async (id: string) => {
    await backend().auth.passkey.deletePasskey({ id });
    load();
  };

  return (
    <div className="mt-5 border-t border-border pt-5">
      <p className="text-[14px] font-medium text-ink">Passkeys</p>
      <p className="mt-1 text-[14px] text-ink-soft">
        Log in with your fingerprint, face or device PIN instead of a password.
      </p>
      {keys && keys.length > 0 && (
        <ul className="mt-3 grid gap-2">
          {keys.map((k) => (
            <li key={k.id} className="flex items-center gap-3 rounded-[10px] border border-border px-3 py-2 text-[14px]">
              <Fingerprint className="size-4 text-ink-soft" aria-hidden />
              <span className="flex-1 text-ink">{k.name || "Passkey"}</span>
              <button type="button" onClick={() => remove(k.id)} aria-label="Remove passkey" className="text-ink-soft hover:text-vote-kill">
                <Trash2 className="size-4" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      <button type="button" onClick={add} disabled={busy} className={cn(btn.soft, "mt-3 disabled:opacity-50")}>
        {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Fingerprint className="size-4" aria-hidden />}
        Add a passkey
      </button>
      {problem && <p role="alert" className="mt-2 text-[14px] text-destructive">{problem}</p>}
    </div>
  );
}
