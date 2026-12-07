"use client";

import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { btn } from "@/components/landing/ui";
import { profileSchema, type ProfileInput } from "@/lib/onboarding/schema";
import {
  parseBlindSpots,
  toInput,
  updateProfile,
  type BlindSpot,
} from "@/lib/profile/api";
import { AppPage, PageLoading, Panel } from "@/components/app/page";
import { refreshAccount } from "@/components/app/use-account";
import { useProfile, type ProfileData } from "@/components/app/use-profile";
import { FounderCardPanel } from "./founder-card-panel";
import { ProfileFields, stepTitles, type FieldErrors } from "./profile-fields";
import { EditableList } from "./reveal-card";

// About you, Your work and Your goals; feedback style lives in Settings
const sections = stepTitles.slice(0, 3);

const strings = (a?: (string | null)[] | null) =>
  (a ?? []).filter((x): x is string => !!x);

function Editor({ data }: Readonly<{ data: ProfileData }>) {
  const [values, setValues] = useState<ProfileInput>(toInput(data.profile));
  const [strengths, setStrengths] = useState(strings(data.profile.strengths));
  const [blindSpots, setBlindSpots] = useState<BlindSpot[]>(
    parseBlindSpots(data.profile.blindSpots),
  );
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [problem, setProblem] = useState<string | null>(null);

  const onChange = <K extends keyof ProfileInput>(
    key: K,
    value: ProfileInput[K],
  ) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
    setStatus("idle");
  };

  const save = async () => {
    const res = profileSchema.safeParse(values);
    if (!res.success) {
      const found: FieldErrors = {};
      for (const i of res.error.issues) {
        const k = i.path[0] as keyof ProfileInput;
        found[k] ??= i.message;
      }
      setErrors(found);
      setProblem("Some answers need a fix. They are marked above.");
      return;
    }
    setStatus("saving");
    setProblem(null);
    try {
      await updateProfile(data.profile.id, values, {
        strengths: strengths.map((s) => s.trim()).filter(Boolean),
        blindSpots: blindSpots
          .map((b) => ({ ...b, text: b.text.trim() }))
          .filter((b) => b.text),
      });
      refreshAccount();
      setStatus("saved");
    } catch {
      setStatus("idle");
      setProblem("Saving failed. Check your connection and try again.");
    }
  };

  return (
    <AppPage
      title="Profile"
      intro="The board reads this before every meeting. Change anything, any time."
    >
      <div className="grid gap-5">
        <FounderCardPanel card={data.card} profile={data.profile} />

        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
          className="grid gap-5"
        >
          {sections.map((s, i) => (
            <Panel key={s.title} title={s.title}>
              <ProfileFields
                step={i}
                values={values}
                errors={errors}
                onChange={onChange}
              />
            </Panel>
          ))}

          <Panel title="The board's read on you">
            <div className="grid gap-6 sm:grid-cols-2">
              <EditableList
                label="Likely strengths"
                items={strengths}
                onChange={(v) => {
                  setStrengths(v);
                  setStatus("idle");
                }}
                addLabel="Add a strength"
              />
              <EditableList
                label="Possible blind spots"
                hint="Stay hypotheses until patterns confirm them."
                items={blindSpots.map((b) => b.text)}
                onChange={(v) => {
                  setBlindSpots(
                    v.map((text, i) => ({
                      text,
                      status: blindSpots[i]?.status ?? "hypothesis",
                    })),
                  );
                  setStatus("idle");
                }}
                addLabel="Add a blind spot"
              />
            </div>
          </Panel>

          <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-end gap-3 rounded-2xl border border-border bg-white/95 p-3 shadow-card backdrop-blur">
            {problem && (
              <p role="alert" className="mr-auto text-[14px] text-destructive">
                {problem}
              </p>
            )}
            {status === "saved" && (
              <p
                aria-live="polite"
                className="mr-auto flex items-center gap-1.5 text-[14px] text-vote-go"
              >
                <Check className="size-4" aria-hidden /> Saved
              </p>
            )}
            <button
              type="submit"
              disabled={status === "saving"}
              className={cn(btn.dark, "disabled:opacity-50")}
            >
              {status === "saving" && (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              )}
              Save changes
            </button>
          </div>
        </form>
      </div>
    </AppPage>
  );
}

export function ProfileEditor() {
  const { data, error } = useProfile();
  if (!data) return <PageLoading error={error} />;
  return <Editor data={data} />;
}
