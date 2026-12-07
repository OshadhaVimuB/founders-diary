"use client";

import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { seats } from "@/lib/seats";
import { options, type ProfileInput } from "@/lib/onboarding/schema";
import { toInput, updateProfile } from "@/lib/profile/api";
import { btn, SeatTile } from "@/components/landing/ui";
import { Choices } from "@/components/profile/profile-fields";
import { AppPage, PageLoading, Panel } from "./page";
import { useProfile, type ProfileData } from "./use-profile";

type Strictness = ProfileInput["defaultStrictness"];

function Editor({ data }: Readonly<{ data: ProfileData }>) {
  const initialSeats = (data.profile.recommendedSeats ?? []).filter(
    (x): x is string => !!x,
  );
  const [seatIds, setSeatIds] = useState<string[]>(initialSeats);
  const [strictness, setStrictness] = useState<Strictness>(
    data.profile.defaultStrictness ?? "balanced",
  );
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [problem, setProblem] = useState<string | null>(null);

  const toggle = (id: string) => {
    setSeatIds((s) =>
      s.includes(id) ? s.filter((x) => x !== id) : [...s, id],
    );
    setStatus("idle");
  };

  const save = async () => {
    if (seatIds.length < 3) {
      setProblem("Keep at least 3 seats so the board can disagree.");
      return;
    }
    setStatus("saving");
    setProblem(null);
    try {
      await updateProfile(
        data.profile.id,
        { ...toInput(data.profile), defaultStrictness: strictness },
        { recommendedSeats: seatIds },
      );
      setStatus("saved");
    } catch {
      setStatus("idle");
      setProblem("Saving failed. Check your connection and try again.");
    }
  };

  return (
    <AppPage
      title="Your board"
      intro="Seats that join your meetings by default, and how hard they push."
    >
      <div className="grid gap-5">
        <Panel title="Seats">
          <ul className="grid gap-2 sm:grid-cols-2">
            {seats.map((s) => {
              const on = seatIds.includes(s.id);
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    onClick={() => toggle(s.id)}
                    className={cn(
                      "flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition-colors",
                      on
                        ? "border-ink bg-white"
                        : "border-border bg-white hover:border-ink/30",
                    )}
                  >
                    <SeatTile
                      seat={s.id}
                      size="md"
                      className={cn(!on && "opacity-40 saturate-0")}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-[15px] font-medium text-ink">
                          {s.name}
                        </span>
                        <span
                          aria-hidden
                          className={cn(
                            "grid size-5 place-items-center rounded-md border",
                            on
                              ? "border-ink bg-ink text-paper"
                              : "border-input",
                          )}
                        >
                          {on && <Check className="size-3.5" />}
                        </span>
                      </span>
                      <span className="block text-[13px] text-ink-soft">
                        {s.role}
                      </span>
                      <span className="mt-1 block text-[13px] text-ink-faint">
                        {s.focus.join(", ")}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Panel>

        <Panel title="Strictness">
          <Choices
            items={options.defaultStrictness}
            value={strictness}
            onChange={(v) => {
              setStrictness(v as Strictness);
              setStatus("idle");
            }}
          />
        </Panel>

        <div className="flex flex-wrap items-center justify-end gap-3">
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
            type="button"
            onClick={save}
            disabled={status === "saving"}
            className={cn(btn.dark, "disabled:opacity-50")}
          >
            {status === "saving" && (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            )}
            Save board
          </button>
        </div>
      </div>
    </AppPage>
  );
}

export function BoardEditor() {
  const { data, error } = useProfile();
  if (!data) return <PageLoading error={error} />;
  return <Editor data={data} />;
}
