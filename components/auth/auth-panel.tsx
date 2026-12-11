"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Fingerprint, Loader2, Mail } from "lucide-react";
import { backend } from "@/lib/backend/client";
import { safeNext } from "@/lib/auth/redirect";
import { cn } from "@/lib/utils";

type Mode = "signIn" | "signUp";
type Step = Mode | "verify" | "forgot" | "forgotSent" | "linkSent" | "done";

const copy: Record<Step, { title: string; text: string }> = {
  signIn: { title: "Welcome back", text: "Your board remembers where you left off." },
  signUp: { title: "Get your board", text: "Free during beta. Seven seats, ready when you are." },
  verify: { title: "Check your email", text: "We sent you a link to confirm your address. It can take a minute." },
  forgot: { title: "Reset your password", text: "Enter your email and we will send you a link." },
  forgotSent: { title: "Check your email", text: "If there is an account for that address, a reset link is on its way." },
  linkSent: { title: "Check your email", text: "We sent you a sign-in link. Open it on this device." },
  done: { title: "Signing you in", text: "Taking you to your board." },
};

// Plain sentences for the backend's error codes
function message(code?: string, fallback?: string) {
  switch (code) {
    case "INVALID_EMAIL_OR_PASSWORD":
      return "That email and password don't match.";
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
    case "USER_ALREADY_EXISTS":
      return "There is already an account for that email. Log in instead.";
    case "PASSWORD_TOO_SHORT":
      return "Use at least 8 characters for your password.";
    case "EMAIL_NOT_VERIFIED":
      return "Confirm your email first. We can send the link again.";
    case "PASSKEY_USER_VERIFICATION_REQUIRED":
      return "Your device didn't verify you. Try again, or use your password.";
    default:
      return fallback ?? "Something went wrong. Try again.";
  }
}

const field =
  "h-11 w-full rounded-[12px] border border-input bg-card px-3.5 text-[15px] text-ink outline-none placeholder:text-ink-faint focus:border-ink";
const primary =
  "inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-ink text-[15px] font-medium text-paper transition-colors hover:bg-ink/85 disabled:opacity-50";
const secondary =
  "inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-border bg-card text-[15px] text-ink transition-colors hover:border-ink/30 disabled:opacity-50";

function Field({
  label,
  children,
}: Readonly<{ label: string; children: ReactNode }>) {
  return (
    <label className="grid gap-1.5 text-[14px] font-medium text-ink">
      {label}
      {children}
    </label>
  );
}

// The site's own sign-in on the Amplify Gen 3 backend
export function AuthPanel({ mode }: Readonly<{ mode: Mode }>) {
  const router = useRouter();
  const params = useSearchParams();
  // New accounts go straight to onboarding unless a page asked for them
  const next = safeNext(params.get("next"), mode === "signUp" ? "/onboarding" : "/dashboard");
  const [step, setStep] = useState<Step>(mode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Already signed in (or back from a link): go straight on
  useEffect(() => {
    let live = true;
    backend()
      .auth.getSession()
      .then(({ data }) => {
        if (live && data.session) {
          setStep("done");
          router.replace(next);
        }
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [next, router]);

  const run = async (name: string, fn: () => Promise<void>) => {
    setBusy(name);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : message());
    } finally {
      setBusy(null);
    }
  };

  const finish = () => {
    setStep("done");
    router.replace(next);
  };
  const origin = () => window.location.origin;

  const signIn = (e: FormEvent) => {
    e.preventDefault();
    run("password", async () => {
      const { error: err } = await backend().auth.signIn.email({ email, password });
      if (err) {
        if (err.code === "EMAIL_NOT_VERIFIED") setStep("verify");
        throw new Error(message(err.code, err.message));
      }
      finish();
    });
  };

  const signUp = (e: FormEvent) => {
    e.preventDefault();
    if (password !== confirm) {
      setError("The passwords don't match.");
      return;
    }
    run("password", async () => {
      const { data, error: err } = await backend().auth.signUp.email({
        email,
        password,
        name: email.split("@")[0],
        callbackURL: `${origin()}${next}`,
      });
      if (err) throw new Error(message(err.code, err.message));
      if (data?.session) finish();
      else setStep("verify");
    });
  };

  const magicLink = () =>
    run("link", async () => {
      if (!email.trim()) throw new Error("Enter your email first.");
      const { error: err } = await backend().auth.signIn.magicLink({
        email,
        callbackURL: `${origin()}${next}`,
      });
      if (err) throw new Error(message(err.code, err.message));
      setStep("linkSent");
    });

  const passkey = () =>
    run("passkey", async () => {
      const { data, error: err } = await backend().auth.signIn.passkey();
      if (err || !data?.session) throw new Error(message(err?.code, "That passkey didn't work. Use your password instead."));
      finish();
    });

  const forgot = (e: FormEvent) => {
    e.preventDefault();
    run("forgot", async () => {
      await backend().auth.requestPasswordReset({ email, redirectTo: `${origin()}/reset-password` });
      setStep("forgotSent");
    });
  };

  const resend = () =>
    run("resend", async () => {
      await backend().auth.resendVerificationEmail({ email, callbackURL: `${origin()}${next}` });
    });

  const c = copy[step];
  const other = mode === "signIn" ? "/signup" : "/login";
  const otherHref = params.get("next") ? `${other}?next=${encodeURIComponent(next)}` : other;

  return (
    <>
      <div className="text-center sm:mt-5" aria-live="polite">
        <h1 className="text-[32px] leading-none font-[650] tracking-[-0.025em] text-ink sm:text-[40px]">{c.title}</h1>
        <p className="mt-3 text-[16px] text-ink-soft">{c.text}</p>
      </div>
      <div className="mt-7 rounded-[20px] border border-border bg-card p-5 sm:p-6">
        {step === "done" && (
          <div className="grid h-32 place-items-center text-ink-soft">
            <Loader2 className="size-5 animate-spin" aria-hidden />
            <span className="sr-only">Loading</span>
          </div>
        )}

        {(step === "signIn" || step === "signUp") && (
          <form className="grid gap-4" onSubmit={step === "signIn" ? signIn : signUp}>
            <Field label="Email">
              <input
                type="email"
                required
                autoComplete={step === "signIn" ? "username webauthn" : "email"}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={field}
              />
            </Field>
            <Field label="Password">
              <input
                type="password"
                required
                minLength={8}
                autoComplete={step === "signIn" ? "current-password" : "new-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={step === "signIn" ? "Your password" : "Create a password"}
                className={field}
              />
            </Field>
            {step === "signUp" && (
              <Field label="Confirm password">
                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="Repeat your password"
                  className={field}
                />
              </Field>
            )}
            {step === "signIn" && (
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setStep("forgot");
                }}
                className="-mt-1 justify-self-end text-[13px] text-ink-soft underline underline-offset-2 hover:text-ink"
              >
                Forgot your password?
              </button>
            )}
            <button type="submit" disabled={!!busy} className={primary}>
              {busy === "password" && <Loader2 className="size-4 animate-spin" aria-hidden />}
              {step === "signIn" ? "Log in" : "Create account"}
            </button>
            <div className="flex items-center gap-3 text-[12px] text-ink-faint">
              <span className="h-px flex-1 bg-border" />
              or
              <span className="h-px flex-1 bg-border" />
            </div>
            <button type="button" disabled={!!busy} onClick={magicLink} className={secondary}>
              {busy === "link" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Mail className="size-4" aria-hidden />}
              Email me a sign-in link
            </button>
            {step === "signIn" && (
              <button type="button" disabled={!!busy} onClick={passkey} className={secondary}>
                {busy === "passkey" ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                ) : (
                  <Fingerprint className="size-4" aria-hidden />
                )}
                Log in with a passkey
              </button>
            )}
          </form>
        )}

        {step === "forgot" && (
          <form className="grid gap-4" onSubmit={forgot}>
            <Field label="Email">
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={field}
              />
            </Field>
            <button type="submit" disabled={!!busy} className={primary}>
              {busy === "forgot" && <Loader2 className="size-4 animate-spin" aria-hidden />}
              Send reset link
            </button>
            <button type="button" onClick={() => setStep("signIn")} className="text-[14px] text-ink-soft hover:text-ink">
              Back to log in
            </button>
          </form>
        )}

        {(step === "verify" || step === "forgotSent" || step === "linkSent") && (
          <div className="grid gap-4 text-center">
            <Mail className="mx-auto size-8 text-ink-soft" aria-hidden />
            <p className="text-[15px] text-ink">{email}</p>
            {step === "verify" && (
              <button type="button" disabled={!!busy} onClick={resend} className={secondary}>
                {busy === "resend" && <Loader2 className="size-4 animate-spin" aria-hidden />}
                Send the link again
              </button>
            )}
            <button type="button" onClick={() => setStep(mode)} className="text-[14px] text-ink-soft hover:text-ink">
              Use a different email
            </button>
          </div>
        )}

        {error && (
          <p role="alert" className={cn("mt-4 text-center text-[14px] text-destructive")}>
            {error}
          </p>
        )}
      </div>
      {(step === "signIn" || step === "signUp") && (
        <p className="mt-5 text-center text-[14px] text-ink-soft">
          {mode === "signIn" ? "New here?" : "Already have an account?"}{" "}
          <Link href={otherHref} className="font-medium text-ink underline underline-offset-2 hover:text-founder">
            {mode === "signIn" ? "Create an account" : "Log in"}
          </Link>
        </p>
      )}
    </>
  );
}
