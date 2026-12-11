"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { options, type ProfileInput } from "@/lib/onboarding/schema";
import { deleteProfile, toInput, updateProfile } from "@/lib/profile/api";
import { btn } from "@/components/landing/ui";
import { Choices, Field } from "@/components/profile/profile-fields";
import { AppPage, PageLoading, Panel } from "./page";
import { Passkeys } from "./passkeys";
import { resetAccount, useAccount } from "./use-account";
import { useProfile, type ProfileData } from "./use-profile";

function Editor({ data }: Readonly<{ data: ProfileData }>) {
  const router = useRouter();
  const account = useAccount();
  const [values, setValues] = useState<ProfileInput>(toInput(data.profile));
  const [status, setStatus] = useState<
    "idle" | "saving" | "saved" | "deleting"
  >("idle");
  const [problem, setProblem] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const set = <K extends keyof ProfileInput>(k: K, v: ProfileInput[K]) => {
    setValues((x) => ({ ...x, [k]: v }));
    setStatus("idle");
  };

  const save = async () => {
    setStatus("saving");
    setProblem(null);
    try {
      await updateProfile(data.profile.id, values, {});
      setStatus("saved");
    } catch {
      setStatus("idle");
      setProblem("Saving failed. Check your connection and try again.");
    }
  };

  const remove = async () => {
    setStatus("deleting");
    try {
      await deleteProfile();
      resetAccount();
      router.replace("/onboarding");
    } catch {
      setStatus("idle");
      setProblem("Deleting failed. Try again.");
    }
  };

  return (
    <AppPage title="Settings">
      <div className="grid gap-5">
        <Panel title="Feedback style">
          <div className="grid gap-6">
            <Field label="Detail level" as="fieldset">
              <Choices
                items={options.detailLevel}
                value={values.detailLevel}
                onChange={(v) =>
                  set("detailLevel", v as ProfileInput["detailLevel"])
                }
              />
            </Field>
            <Field label="Language" as="fieldset">
              <Choices
                items={options.jargonLevel}
                value={values.jargonLevel}
                onChange={(v) =>
                  set("jargonLevel", v as ProfileInput["jargonLevel"])
                }
              />
            </Field>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={save}
                disabled={status === "saving"}
                className={cn(btn.dark, "disabled:opacity-50")}
              >
                {status === "saving" && (
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                )}
                Save
              </button>
              {status === "saved" && (
                <p
                  aria-live="polite"
                  className="flex items-center gap-1.5 text-[14px] text-vote-go"
                >
                  <Check className="size-4" aria-hidden /> Saved
                </p>
              )}
            </div>
          </div>
        </Panel>

        <Panel title="Account">
          <dl className="text-[14px]">
            <dt className="text-ink-soft">Email</dt>
            <dd className="mt-0.5 text-ink">{account?.email || "…"}</dd>
          </dl>
          <Passkeys />
        </Panel>

        <Panel title="Delete profile" className="border-vote-kill/25">
          <p className="text-[14px] text-ink-soft">
            Removes your answers and Founder Card. Your account stays, and you
            can set up your board again.
          </p>
          {confirmDelete ? (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <p className="mr-2 text-[14px] text-ink">
                This cannot be undone.
              </p>
              <button
                type="button"
                onClick={remove}
                disabled={status === "deleting"}
                className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-tint-blush px-4 text-[15px] font-medium text-vote-kill hover:bg-vote-kill/20 disabled:opacity-50"
              >
                {status === "deleting" && (
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                )}
                Delete my profile
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className={btn.soft}
              >
                Keep it
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className={cn(btn.soft, "mt-4 text-vote-kill")}
            >
              Delete profile
            </button>
          )}
        </Panel>

        {problem && (
          <p role="alert" className="text-[14px] text-destructive">
            {problem}
          </p>
        )}
      </div>
    </AppPage>
  );
}

export function SettingsEditor() {
  const { data, error } = useProfile();
  if (!data) return <PageLoading error={error} />;
  return <Editor data={data} />;
}
