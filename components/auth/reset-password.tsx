"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { backend } from "@/lib/backend/client";

const field =
  "h-11 w-full rounded-[12px] border border-input bg-card px-3.5 text-[15px] text-ink outline-none placeholder:text-ink-faint focus:border-ink";

// Sets a new password from the emailed reset link
export function ResetPassword() {
  const token = useSearchParams().get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (password !== confirm) return setError("The passwords don't match.");
    setBusy(true);
    setError(null);
    const { error: err } = await backend().auth.resetPassword({ token, newPassword: password });
    setBusy(false);
    if (err) setError(err.code === "PASSWORD_TOO_SHORT" ? "Use at least 8 characters." : "This link has expired. Ask for a new one.");
    else setDone(true);
  };

  return (
    <div className="rounded-[20px] border border-border bg-card p-5 sm:p-6">
      {done ? (
        <p className="text-center text-[15px] text-ink">
          Password changed.{" "}
          <Link href="/login" className="font-medium underline underline-offset-2">
            Log in
          </Link>
        </p>
      ) : !token ? (
        <p className="text-center text-[15px] text-ink-soft">
          This link is missing its code.{" "}
          <Link href="/login" className="text-ink underline underline-offset-2">
            Ask for a new one
          </Link>
        </p>
      ) : (
        <form className="grid gap-4" onSubmit={submit}>
          <label className="grid gap-1.5 text-[14px] font-medium text-ink">
            New password
            <input type="password" required minLength={8} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={field} />
          </label>
          <label className="grid gap-1.5 text-[14px] font-medium text-ink">
            Confirm password
            <input type="password" required autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={field} />
          </label>
          <button type="submit" disabled={busy} className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-ink text-[15px] font-medium text-paper hover:bg-ink/85 disabled:opacity-50">
            {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
            Save new password
          </button>
          {error && <p role="alert" className="text-center text-[14px] text-destructive">{error}</p>}
        </form>
      )}
    </div>
  );
}
