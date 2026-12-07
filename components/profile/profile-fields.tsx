"use client";

import { useId, type ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { options, type ProfileInput } from "@/lib/onboarding/schema";

export type FieldErrors = Partial<Record<keyof ProfileInput, string>>;

type Props = Readonly<{
  step: number;
  values: ProfileInput;
  errors: FieldErrors;
  onChange: <K extends keyof ProfileInput>(
    key: K,
    value: ProfileInput[K],
  ) => void;
}>;

const inputClass =
  "h-11 w-full rounded-[10px] border border-input bg-white px-3.5 text-[15px] text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-ink aria-invalid:border-destructive";

export function Field({
  label,
  hint,
  error,
  children,
  as = "div",
}: Readonly<{
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  as?: "div" | "fieldset";
}>) {
  const Tag = as;
  const Label = as === "fieldset" ? "legend" : "p";
  return (
    <Tag className="min-w-0">
      <Label className="text-[14px] font-medium text-ink">{label}</Label>
      {hint && <p className="mt-0.5 text-[13px] text-ink-soft">{hint}</p>}
      <div className="mt-2">{children}</div>
      {error && (
        <p role="alert" className="mt-1.5 text-[13px] text-destructive">
          {error}
        </p>
      )}
    </Tag>
  );
}

// Pill choices; single or multiple
export function Choices({
  items,
  value,
  multiple,
  onChange,
}: Readonly<{
  items: readonly (string | { value: string; label: string; hint?: string })[];
  value: string | string[];
  multiple?: boolean;
  onChange: (v: string | string[]) => void;
}>) {
  const selected = (v: string) =>
    Array.isArray(value) ? value.includes(v) : value === v;
  const toggle = (v: string) => {
    if (!multiple) return onChange(v);
    const arr = Array.isArray(value) ? value : [];
    onChange(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  };
  return (
    <div
      role={multiple ? "group" : "radiogroup"}
      className="flex flex-wrap gap-2"
    >
      {items.map((item) => {
        const v = typeof item === "string" ? item : item.value;
        const label = typeof item === "string" ? item : item.label;
        const hint = typeof item === "string" ? undefined : item.hint;
        const on = selected(v);
        return (
          <button
            key={v}
            type="button"
            role={multiple ? "checkbox" : "radio"}
            aria-checked={on}
            onClick={() => toggle(v)}
            className={cn(
              "inline-flex min-h-10 items-center gap-1.5 rounded-[10px] border px-3.5 py-2 text-left text-[14px] transition-colors",
              on
                ? "border-ink bg-ink text-paper"
                : "border-input bg-white text-ink hover:border-ink/40",
            )}
          >
            {multiple && on && <Check className="size-3.5" aria-hidden />}
            <span>
              {label}
              {hint && (
                <span
                  className={cn(
                    "block text-[12px]",
                    on ? "text-paper/70" : "text-ink-soft",
                  )}
                >
                  {hint}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function TextField({
  label,
  hint,
  error,
  ...props
}: Readonly<
  {
    label: string;
    hint?: string;
    error?: string;
  } & React.ComponentProps<"input">
>) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="text-[14px] font-medium text-ink">
        {label}
      </label>
      {hint && <p className="mt-0.5 text-[13px] text-ink-soft">{hint}</p>}
      <input
        id={id}
        aria-invalid={!!error}
        className={cn(inputClass, "mt-2")}
        {...props}
      />
      {error && (
        <p role="alert" className="mt-1.5 text-[13px] text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

function AreaField({
  label,
  hint,
  error,
  ...props
}: Readonly<
  {
    label: string;
    hint?: string;
    error?: string;
  } & React.ComponentProps<"textarea">
>) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="text-[14px] font-medium text-ink">
        {label}
      </label>
      {hint && <p className="mt-0.5 text-[13px] text-ink-soft">{hint}</p>}
      <textarea
        id={id}
        rows={3}
        aria-invalid={!!error}
        className={cn(inputClass, "mt-2 h-auto resize-y py-2.5 leading-snug")}
        {...props}
      />
      {error && (
        <p role="alert" className="mt-1.5 text-[13px] text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export const stepTitles = [
  { title: "About you", text: "So the board knows who it is talking to." },
  { title: "Your work", text: "Sector, stage and who is already on the team." },
  { title: "Your goals", text: "What you want from the board right now." },
  { title: "Feedback style", text: "How the board should talk to you." },
];

// Onboarding steps 1 to 4, also reused on the profile page
export function ProfileFields({ step, values, errors, onChange }: Props) {
  if (step === 0)
    return (
      <div className="grid gap-6">
        <TextField
          label="Your name"
          hint="First name is fine."
          autoComplete="given-name"
          value={values.name}
          error={errors.name}
          onChange={(e) => onChange("name", e.target.value)}
        />
        <Field label="Role" error={errors.role} as="fieldset">
          <Choices
            items={options.role}
            value={values.role}
            onChange={(v) => onChange("role", v as string)}
          />
        </Field>
        <Field label="Background" error={errors.background} as="fieldset">
          <Choices
            items={options.background}
            value={values.background}
            onChange={(v) => onChange("background", v as string)}
          />
        </Field>
        <div className="grid gap-6 sm:grid-cols-2">
          <TextField
            label="Years of work experience"
            type="number"
            inputMode="numeric"
            min={0}
            max={60}
            value={values.experienceYears}
            error={errors.experienceYears}
            onChange={(e) =>
              onChange("experienceYears", e.target.value as unknown as number)
            }
          />
          <Field label="Founded a company before?" as="fieldset">
            <Choices
              items={[
                { value: "no", label: "First time" },
                { value: "yes", label: "Repeat founder" },
              ]}
              value={values.isRepeatFounder ? "yes" : "no"}
              onChange={(v) => onChange("isRepeatFounder", v === "yes")}
            />
          </Field>
        </div>
        <TextField
          label="Region and target markets"
          hint="Optional. For example: UK, then EU."
          value={values.regions}
          error={errors.regions}
          onChange={(e) => onChange("regions", e.target.value)}
        />
      </div>
    );

  if (step === 1)
    return (
      <div className="grid gap-6">
        <Field label="Sector" error={errors.sector} as="fieldset">
          <Choices
            items={options.sector}
            value={values.sector}
            onChange={(v) => onChange("sector", v as string)}
          />
        </Field>
        <Field label="Company stage" error={errors.companyStage} as="fieldset">
          <Choices
            items={options.companyStage}
            value={values.companyStage}
            onChange={(v) => onChange("companyStage", v as string)}
          />
        </Field>
        <TextField
          label="Team size"
          hint="Including you."
          type="number"
          inputMode="numeric"
          min={1}
          value={values.teamSize}
          error={errors.teamSize}
          onChange={(e) =>
            onChange("teamSize", e.target.value as unknown as number)
          }
        />
        <Field
          label="Roles already covered"
          hint="Gaps get a stronger seat on your board."
          as="fieldset"
        >
          <Choices
            multiple
            items={options.teamRolesCovered}
            value={values.teamRolesCovered}
            onChange={(v) => onChange("teamRolesCovered", v as string[])}
          />
        </Field>
        <Field
          label="Business model"
          error={errors.businessModel}
          as="fieldset"
        >
          <Choices
            items={options.businessModel}
            value={values.businessModel}
            onChange={(v) => onChange("businessModel", v as string)}
          />
        </Field>
      </div>
    );

  if (step === 2)
    return (
      <div className="grid gap-6">
        <Field
          label="Why you are here"
          hint="Pick all that apply."
          error={errors.goals}
          as="fieldset"
        >
          <Choices
            multiple
            items={options.goals}
            value={values.goals}
            onChange={(v) => onChange("goals", v as string[])}
          />
        </Field>
        <AreaField
          label="Biggest current challenge"
          hint="Optional."
          maxLength={600}
          value={values.mainChallenge}
          error={errors.mainChallenge}
          onChange={(e) => onChange("mainChallenge", e.target.value)}
        />
        <AreaField
          label="What success looks like in a year"
          hint="Optional."
          maxLength={600}
          value={values.successDefinition}
          error={errors.successDefinition}
          onChange={(e) => onChange("successDefinition", e.target.value)}
        />
      </div>
    );

  return (
    <div className="grid gap-6">
      <Field label="Default strictness" as="fieldset">
        <Choices
          items={options.defaultStrictness}
          value={values.defaultStrictness}
          onChange={(v) =>
            onChange(
              "defaultStrictness",
              v as ProfileInput["defaultStrictness"],
            )
          }
        />
      </Field>
      <Field label="Detail level" as="fieldset">
        <Choices
          items={options.detailLevel}
          value={values.detailLevel}
          onChange={(v) =>
            onChange("detailLevel", v as ProfileInput["detailLevel"])
          }
        />
      </Field>
      <Field label="Language" as="fieldset">
        <Choices
          items={options.jargonLevel}
          value={values.jargonLevel}
          onChange={(v) =>
            onChange("jargonLevel", v as ProfileInput["jargonLevel"])
          }
        />
      </Field>
    </div>
  );
}
