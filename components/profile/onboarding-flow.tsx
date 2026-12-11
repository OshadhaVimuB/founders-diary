"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { backend } from "@/lib/backend/client";
import { Loader2, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { btn } from "@/components/landing/ui";
import { Logo } from "@/components/landing/logo";
import {
  emptyProfile,
  options,
  quickSchema,
  type ProfileInput,
  type QuickInput,
} from "@/lib/onboarding/schema";
import {
  generateReveal,
  loadProfile,
  saveOnboarding,
  type Reveal,
} from "@/lib/profile/api";
import { resetAccount } from "@/components/app/use-account";
import { Choices, Field, TextField } from "./profile-fields";
import { RevealCard } from "./reveal-card";

type Errors = Partial<Record<keyof QuickInput, string>>;

const start: QuickInput = {
  name: "",
  companyStage: "",
  sector: "",
  teamRolesCovered: [],
  defaultStrictness: "balanced",
};

// Full profile with defaults for everything onboarding does not ask
const toProfile = (q: QuickInput): ProfileInput => ({ ...emptyProfile, ...q });

export function OnboardingFlow() {
  const router = useRouter();
  const [values, setValues] = useState<QuickInput>(start);
  const [errors, setErrors] = useState<Errors>({});
  const [phase, setPhase] = useState<"form" | "reveal">("form");
  const [reveal, setReveal] = useState<Reveal | null>(null);
  const [status, setStatus] = useState<"idle" | "generating" | "saving">(
    "idle",
  );
  const [problem, setProblem] = useState<string | null>(null);

  // Founders who already onboarded go to their dashboard
  useEffect(() => {
    loadProfile()
      .then(({ profile }) => {
        if (profile?.onboardingCompleted) router.replace("/dashboard");
      })
      .catch(() => {});
  }, [router]);

  const set = <K extends keyof QuickInput>(key: K, value: QuickInput[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const generate = async () => {
    setStatus("generating");
    setProblem(null);
    try {
      setReveal(await generateReveal(toProfile(values)));
    } catch {
      setReveal(null);
      setProblem("The board could not draft your card just now.");
    } finally {
      setStatus("idle");
    }
  };

  const submit = () => {
    const res = quickSchema.safeParse(values);
    if (!res.success) {
      const found: Errors = {};
      for (const i of res.error.issues) {
        const k = i.path[0] as keyof QuickInput;
        found[k] ??= i.message;
      }
      setErrors(found);
      return;
    }
    setPhase("reveal");
    window.scrollTo({ top: 0 });
    void generate();
  };

  const save = async (withCard: boolean) => {
    setStatus("saving");
    setProblem(null);
    try {
      await saveOnboarding(toProfile(values), withCard ? reveal : null);
      resetAccount();
      router.replace("/dashboard");
    } catch {
      setProblem("Saving failed. Check your connection and try again.");
      setStatus("idle");
    }
  };

  const busy = status !== "idle";

  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex h-16 w-full max-w-[1080px] items-center justify-between px-5">
        <Logo className="text-ink" />
        <button
          type="button"
          onClick={async () => {
            await backend().auth.signOut();
            resetAccount();
            router.replace("/");
          }}
          className="rounded-lg px-2 py-1.5 text-[14px] text-ink-soft hover:text-ink"
        >
          Sign out
        </button>
      </header>

      <div className="mx-auto w-full max-w-[640px] px-5 pt-6 pb-20 sm:pt-10">
        {phase === "form" ? (
          <>
            <h1 className="text-[28px] leading-[1.15] font-semibold tracking-[-0.025em] text-ink sm:text-[32px]">
              Set up your board
            </h1>
            <p className="mt-2 text-[16px] text-ink-soft">
              Five quick picks. Change any of them later.
            </p>
            <form
              noValidate
              onSubmit={(e) => {
                e.preventDefault();
                submit();
              }}
              className="mt-7 grid gap-7 rounded-[16px] border border-border bg-card p-5 shadow-card sm:p-7"
            >
              <TextField
                label="Your full name"
                autoComplete="name"
                placeholder="Sam Rivera"
                maxLength={80}
                value={values.name}
                error={errors.name}
                onChange={(e) => set("name", e.target.value)}
              />
              <Field label="Stage" error={errors.companyStage} as="fieldset">
                <Choices
                  items={options.companyStage}
                  value={values.companyStage}
                  onChange={(v) => set("companyStage", v as string)}
                />
              </Field>
              <Field label="Sector" as="fieldset">
                <Choices
                  items={options.sector}
                  value={values.sector}
                  onChange={(v) => set("sector", v as string)}
                />
              </Field>
              <Field
                label="Who's on your team"
                hint="Gaps get a stronger seat on your board."
                as="fieldset"
              >
                <Choices
                  multiple
                  items={options.teamRolesCovered}
                  value={values.teamRolesCovered}
                  onChange={(v) => set("teamRolesCovered", v as string[])}
                />
              </Field>
              <Field label="Feedback style" as="fieldset">
                <Choices
                  items={options.defaultStrictness}
                  value={values.defaultStrictness}
                  onChange={(v) =>
                    set(
                      "defaultStrictness",
                      v as QuickInput["defaultStrictness"],
                    )
                  }
                />
              </Field>
              <button
                type="submit"
                className={cn(btn.dark, "h-12 justify-self-start px-5")}
              >
                Meet my board
              </button>
            </form>
          </>
        ) : (
          <>
            <h1 className="text-[28px] leading-[1.15] font-semibold tracking-[-0.025em] text-ink sm:text-[32px]">
              Your Founder Card
            </h1>
            <p className="mt-2 text-[16px] text-ink-soft">
              The board&apos;s first read. Remove anything that doesn&apos;t
              fit.
            </p>
            <div className="mt-7 rounded-[16px] border border-border bg-card p-5 shadow-card sm:p-7">
              {status === "generating" ? (
                <div className="grid min-h-[300px] place-items-center text-center">
                  <div>
                    <Loader2
                      className="mx-auto size-6 animate-spin text-ink-soft"
                      aria-hidden
                    />
                    <p className="mt-3 text-[15px] text-ink" aria-live="polite">
                      The board is reading your answers
                    </p>
                  </div>
                </div>
              ) : reveal ? (
                <RevealCard reveal={reveal} onChange={setReveal} compact />
              ) : (
                <p
                  role="alert"
                  className="py-12 text-center text-[15px] text-ink"
                >
                  {problem ?? "No card yet."}
                </p>
              )}
            </div>

            {problem && reveal && (
              <p role="alert" className="mt-4 text-[14px] text-destructive">
                {problem}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setPhase("form");
                  setProblem(null);
                }}
                disabled={busy}
                className="rounded-lg px-1 text-[14px] text-ink-soft underline underline-offset-2 hover:text-ink disabled:opacity-50"
              >
                Change answers
              </button>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={generate}
                  disabled={busy}
                  className={cn(btn.soft, "disabled:opacity-50")}
                >
                  <RotateCcw className="size-4" aria-hidden />
                  {reveal ? "Redraft" : "Try again"}
                </button>
                {reveal ? (
                  <button
                    type="button"
                    onClick={() => save(true)}
                    disabled={busy}
                    className={cn(btn.dark, "disabled:opacity-50")}
                  >
                    {status === "saving" && (
                      <Loader2 className="size-4 animate-spin" aria-hidden />
                    )}
                    Looks good
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => save(false)}
                    disabled={busy}
                    className={cn(btn.dark, "disabled:opacity-50")}
                  >
                    Continue without card
                  </button>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
