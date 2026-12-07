"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, FileText, Loader2, PenLine, Upload, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { btn, SeatTile } from "@/components/landing/ui";
import { Choices, Field, TextField } from "@/components/profile/profile-fields";
import { AppPage } from "@/components/app/page";
import { useProfile } from "@/components/app/use-profile";
import { options } from "@/lib/onboarding/schema";
import { extraSeats, isSeatId } from "@/lib/board/seating";
import { seats as defaultSeats } from "@/lib/seats";
import {
  ACCEPT,
  ExtractError,
  countWords,
  extractFile,
  type Extracted,
} from "@/lib/entries/extract";
import {
  boardFor,
  categories,
  reviewGoals,
  seatName,
} from "@/lib/entries/categories";
import {
  classify,
  createEntry,
  emptyContext,
  type Context,
  type Strictness,
} from "@/lib/entries/api";
import { RichEditor, type EditorValue } from "./rich-editor";

const steps = [
  { title: "Your proposal", text: "Upload a document or write it here." },
  {
    title: "Your board",
    text: "Who sits on this meeting, and how hard they push.",
  },
  { title: "Context", text: "Optional, but it saves the board guessing." },
];

const MIN_WORDS = 40;

// "afterword-pitch_v2.pdf" becomes "Afterword pitch v2"
const titleFromFile = (name: string) => {
  const base = name
    .replace(/\.(pdf|docx)$/i, "")
    .replace(/[-_]+/g, " ")
    .trim();
  return base.charAt(0).toUpperCase() + base.slice(1);
};

type Source = "upload" | "text";

export function NewEntryFlow() {
  const router = useRouter();
  const { data: profileData } = useProfile();
  const profile = profileData?.profile;

  const [step, setStep] = useState(0);
  const [title, setTitle] = useState("");
  const [source, setSource] = useState<Source>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [extracted, setExtracted] = useState<Extracted | null>(null);
  const [reading, setReading] = useState(false);
  const [written, setWritten] = useState<EditorValue>({ html: "", text: "" });
  const [category, setCategory] = useState<string>("");
  const [suggested, setSuggested] = useState<string | null>(null);
  const [seatIds, setSeatIds] = useState<string[]>([]);
  const [strictness, setStrictness] = useState<Strictness>("balanced");
  const [context, setContext] = useState<Context>(emptyContext);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [progress, setProgress] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const seeded = useRef(false);
  const categoryRef = useRef("");
  const fileInput = useRef<HTMLInputElement>(null);

  // Defaults from the founder profile, once it loads
  useEffect(() => {
    if (!profile || seeded.current) return;
    seeded.current = true;
    setStrictness(profile.defaultStrictness ?? "balanced");
    setContext((c) => ({
      ...c,
      stage: profile.companyStage ?? "",
      teamSize: profile.teamSize ? String(profile.teamSize) : "",
    }));
  }, [profile]);

  const profileSeats = (profile?.recommendedSeats ?? []).filter(
    (x): x is string => !!x,
  );
  const proposalText =
    source === "upload" ? (extracted?.text ?? "") : written.text;

  const pickCategory = (c: string) => {
    categoryRef.current = c;
    setCategory(c);
    setSeatIds(boardFor(c, profileSeats));
    setErrors((e) => ({ ...e, category: "" }));
  };

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    setFile(f);
    setExtracted(null);
    setErrors((e) => ({ ...e, proposal: "" }));
    setReading(true);
    try {
      setExtracted(await extractFile(f));
      if (!title.trim()) setTitle(titleFromFile(f.name));
    } catch (e) {
      setFile(null);
      setErrors((x) => ({
        ...x,
        proposal:
          e instanceof ExtractError ? e.message : "We couldn't read that file.",
      }));
    } finally {
      setReading(false);
    }
  };

  const validate = () => {
    const found: Record<string, string> = {};
    if (step === 0) {
      if (!title.trim()) found.title = "Give this entry a name";
      if (source === "upload" && !extracted)
        found.proposal = reading
          ? "Still reading your file"
          : "Upload a PDF or Word file";
      if (source === "text" && countWords(written.text) < MIN_WORDS)
        found.proposal = `Write at least ${MIN_WORDS} words so the board has something to review`;
    }
    if (step === 1) {
      if (!category) found.category = "Pick a category";
      if (seatIds.length < 3)
        found.seats = "Keep at least 3 seats so the board can disagree";
    }
    setErrors(found);
    return !Object.keys(found).length;
  };

  const next = () => {
    if (!validate()) return;
    window.scrollTo({ top: 0 });
    if (step === 0) {
      // Suggest a category while the founder moves on
      void classify(proposalText).then((c) => {
        if (!c) return;
        setSuggested(c);
        if (!categoryRef.current) pickCategory(c);
      });
    }
    setStep(step + 1);
  };

  const submit = async () => {
    setProblem(null);
    try {
      const { id, intakeFailed } = await createEntry(
        {
          title,
          source:
            source === "upload" && file && extracted
              ? { type: "upload", file, text: extracted.text }
              : { type: "text", html: written.html, text: written.text },
          category,
          seats: seatIds,
          strictness,
          context,
        },
        setProgress,
      );
      router.push(`/entries/${id}${intakeFailed ? "?intake=failed" : ""}`);
    } catch {
      setProgress(null);
      setProblem(
        "Something went wrong saving your entry. Check your connection and try again.",
      );
    }
  };

  const setCtx = (k: keyof Context, v: string) =>
    setContext((c) => ({ ...c, [k]: v }));
  const extrasForCategory = boardFor(category || "other", profileSeats).filter(
    (s) => !isSeatId(s),
  );

  if (progress)
    return (
      <AppPage title="New entry">
        <div
          className="grid min-h-[50vh] place-items-center text-center"
          aria-live="polite"
        >
          <div>
            <Loader2
              className="mx-auto size-6 animate-spin text-ink-soft"
              aria-hidden
            />
            <p className="mt-3 text-[16px] text-ink">{progress}</p>
            <p className="mt-1 text-[14px] text-ink-soft">
              This takes a few seconds.
            </p>
          </div>
        </div>
      </AppPage>
    );

  return (
    <AppPage
      title="New entry"
      intro={`Step ${step + 1} of ${steps.length}: ${steps[step].title}`}
    >
      <div className="max-w-[760px]">
        <ol className="grid grid-cols-3 gap-2" aria-label="Steps">
          {steps.map((s, i) => (
            <li key={s.title}>
              <span
                className={cn(
                  "block h-1.5 rounded-full",
                  i <= step ? "bg-ink" : "bg-paper-deep",
                )}
              />
              <span
                className={cn(
                  "mt-2 block text-[13px]",
                  i === step ? "font-medium text-ink" : "text-ink-soft",
                )}
                aria-current={i === step ? "step" : undefined}
              >
                {s.title}
              </span>
            </li>
          ))}
        </ol>

        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (step < steps.length - 1) next();
            else void submit();
          }}
          className="mt-6 grid gap-7 rounded-[22px] border border-border bg-white p-5 shadow-card sm:p-7"
        >
          <p className="text-[15px] text-ink-soft">{steps[step].text}</p>

          {step === 0 && (
            <>
              <TextField
                label="Entry name"
                placeholder="Afterword pitch"
                maxLength={120}
                value={title}
                error={errors.title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setErrors((x) => ({ ...x, title: "" }));
                }}
              />
              <div>
                <p
                  id="proposal-label"
                  className="text-[14px] font-medium text-ink"
                >
                  Proposal
                </p>
                <div
                  role="tablist"
                  aria-label="Proposal source"
                  className="mt-2 inline-flex rounded-[12px] bg-paper p-1"
                >
                  {(
                    [
                      ["upload", "Upload", Upload],
                      ["text", "Write", PenLine],
                    ] as const
                  ).map(([id, label, Icon]) => (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={source === id}
                      onClick={() => {
                        setSource(id);
                        setErrors((x) => ({ ...x, proposal: "" }));
                      }}
                      className={cn(
                        "inline-flex h-9 items-center gap-2 rounded-[9px] px-3.5 text-[14px] transition-colors",
                        source === id
                          ? "bg-white text-ink shadow-[0_1px_2px_rgb(18_18_18/0.08)]"
                          : "text-ink-soft hover:text-ink",
                      )}
                    >
                      <Icon className="size-4" aria-hidden />
                      {label}
                    </button>
                  ))}
                </div>

                <div className="mt-3">
                  {source === "upload" ? (
                    file && (extracted || reading) ? (
                      <div className="flex items-center gap-3 rounded-[14px] border border-border bg-paper/50 p-4">
                        <FileText
                          className="size-5 shrink-0 text-ink-soft"
                          aria-hidden
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[14px] font-medium text-ink">
                            {file.name}
                          </p>
                          <p
                            className="text-[13px] text-ink-soft"
                            aria-live="polite"
                          >
                            {reading
                              ? "Reading your file"
                              : `${countWords(extracted!.text).toLocaleString()} words${extracted!.pages ? ` · ${extracted!.pages} ${extracted!.pages === 1 ? "page" : "pages"}` : ""}${extracted!.truncated ? " · trimmed to the first 120,000 characters" : ""}`}
                          </p>
                        </div>
                        {reading ? (
                          <Loader2
                            className="size-4 animate-spin text-ink-soft"
                            aria-hidden
                          />
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setFile(null);
                              setExtracted(null);
                            }}
                            aria-label="Remove file"
                            className="grid size-9 place-items-center rounded-lg text-ink-soft hover:bg-white hover:text-ink"
                          >
                            <X className="size-4" aria-hidden />
                          </button>
                        )}
                      </div>
                    ) : (
                      <label
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => {
                          e.preventDefault();
                          void onFile(e.dataTransfer.files[0]);
                        }}
                        className={cn(
                          "flex cursor-pointer flex-col items-center gap-2 rounded-[14px] border border-dashed bg-paper/40 px-6 py-10 text-center transition-colors focus-within:border-ink hover:border-ink/40",
                          errors.proposal
                            ? "border-destructive"
                            : "border-input",
                        )}
                      >
                        <Upload className="size-5 text-ink-soft" aria-hidden />
                        <span className="text-[15px] text-ink">
                          Drop a PDF or Word file, or{" "}
                          <span className="underline underline-offset-2">
                            browse
                          </span>
                        </span>
                        <span className="text-[13px] text-ink-soft">
                          PDF or .docx, up to 10 MB
                        </span>
                        <input
                          ref={fileInput}
                          type="file"
                          accept={ACCEPT}
                          className="sr-only"
                          aria-labelledby="proposal-label"
                          onChange={(e) => void onFile(e.target.files?.[0])}
                        />
                      </label>
                    )
                  ) : (
                    <>
                      <RichEditor
                        initialHtml={written.html}
                        onChange={(v) => {
                          setWritten(v);
                          setErrors((x) => ({ ...x, proposal: "" }));
                        }}
                        invalid={!!errors.proposal}
                        labelledBy="proposal-label"
                      />
                      <p className="tabular mt-1.5 text-right text-[12px] text-ink-faint">
                        {countWords(written.text).toLocaleString()} words
                      </p>
                    </>
                  )}
                  {errors.proposal && (
                    <p
                      role="alert"
                      className="mt-1.5 text-[13px] text-destructive"
                    >
                      {errors.proposal}
                    </p>
                  )}
                </div>
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <Field
                label="Category"
                hint={
                  suggested
                    ? `The board reads this as ${categories.find((c) => c.id === suggested)?.label ?? "Other"}. Change it if that's wrong.`
                    : "Picks the right seats for you."
                }
                error={errors.category}
                as="fieldset"
              >
                <Choices
                  items={categories.map((c) => ({
                    value: c.id,
                    label: c.label,
                  }))}
                  value={category}
                  onChange={(v) => pickCategory(v as string)}
                />
              </Field>

              <Field
                label="Seats"
                hint="Seated for this category. Tap to add or remove."
                error={errors.seats}
                as="fieldset"
              >
                <div className="flex flex-wrap gap-2">
                  {[
                    ...defaultSeats.map((s) => s.id as string),
                    ...Object.keys(extraSeats).filter(
                      (s) =>
                        extrasForCategory.includes(s as never) ||
                        seatIds.includes(s),
                    ),
                  ].map((id) => {
                    const on = seatIds.includes(id);
                    return (
                      <button
                        key={id}
                        type="button"
                        role="checkbox"
                        aria-checked={on}
                        onClick={() => {
                          setSeatIds((s) =>
                            on ? s.filter((x) => x !== id) : [...s, id],
                          );
                          setErrors((x) => ({ ...x, seats: "" }));
                        }}
                        className={cn(
                          "inline-flex h-10 items-center gap-2 rounded-[10px] border pr-3 pl-1.5 text-[14px] transition-colors",
                          on
                            ? "border-ink bg-white text-ink"
                            : "border-dashed border-input bg-white text-ink-faint hover:border-ink/40",
                        )}
                      >
                        {isSeatId(id) ? (
                          <SeatTile
                            seat={id}
                            size="sm"
                            className={cn(!on && "opacity-40 saturate-0")}
                          />
                        ) : (
                          <span
                            aria-hidden
                            className={cn(
                              "grid size-6 place-items-center rounded-[7px] bg-ink font-mono text-[9px] text-paper",
                              !on && "opacity-40",
                            )}
                          >
                            {seatName(id).slice(0, 2).toUpperCase()}
                          </span>
                        )}
                        {seatName(id)}
                      </button>
                    );
                  })}
                </div>
              </Field>

              <Field label="Strictness" as="fieldset">
                <Choices
                  items={options.defaultStrictness}
                  value={strictness}
                  onChange={(v) => setStrictness(v as Strictness)}
                />
              </Field>
            </>
          )}

          {step === 2 && (
            <>
              <Field label="Stage" as="fieldset">
                <Choices
                  items={options.companyStage}
                  value={context.stage}
                  onChange={(v) => setCtx("stage", v as string)}
                />
              </Field>
              <div className="grid gap-6 sm:grid-cols-2">
                <TextField
                  label="Budget"
                  placeholder="£20k from savings"
                  maxLength={120}
                  value={context.budget}
                  onChange={(e) => setCtx("budget", e.target.value)}
                />
                <TextField
                  label="Team size"
                  inputMode="numeric"
                  placeholder="3"
                  maxLength={6}
                  value={context.teamSize}
                  onChange={(e) =>
                    setCtx("teamSize", e.target.value.replace(/\D/g, ""))
                  }
                />
                <TextField
                  label="Target market"
                  placeholder="UK agencies, 10 to 50 people"
                  maxLength={160}
                  value={context.targetMarket}
                  onChange={(e) => setCtx("targetMarket", e.target.value)}
                />
                <TextField
                  label="Expected timeline"
                  placeholder="Launch in 4 months"
                  maxLength={120}
                  value={context.timeline}
                  onChange={(e) => setCtx("timeline", e.target.value)}
                />
              </div>
              <Field label="Goal of this review" as="fieldset">
                <Choices
                  items={reviewGoals}
                  value={context.reviewGoal}
                  onChange={(v) => setCtx("reviewGoal", v as string)}
                />
              </Field>
            </>
          )}

          <button type="submit" hidden />
        </form>

        {problem && (
          <p role="alert" className="mt-4 text-[14px] text-destructive">
            {problem}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          {step > 0 ? (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className={btn.soft}
            >
              <ArrowLeft className="size-4" aria-hidden />
              Back
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={() => (step < steps.length - 1 ? next() : void submit())}
            disabled={reading}
            className={cn(btn.dark, "disabled:opacity-50")}
          >
            {step < steps.length - 1 ? "Continue" : "Check my proposal"}
          </button>
        </div>
      </div>
    </AppPage>
  );
}
