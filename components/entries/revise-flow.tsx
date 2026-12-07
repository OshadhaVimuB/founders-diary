"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { btn } from "@/components/landing/ui";
import { AppPage, PageLoading } from "@/components/app/page";
import { RichEditor, type EditorValue } from "./rich-editor";
import { loadEntry } from "@/lib/entries/api";
import { createRevision } from "@/lib/diary/api";
import { countWords } from "@/lib/entries/extract";

type Loaded = NonNullable<Awaited<ReturnType<typeof loadEntry>>>;

const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const toHtml = (text: string) =>
  text
    .split(/\n+/)
    .filter((p) => p.trim())
    .map((p) => `<p>${escape(p)}</p>`)
    .join("");

export function ReviseFlow({
  params,
}: Readonly<{ params: Promise<{ entryId: string }> }>) {
  const { entryId } = use(params);
  const router = useRouter();
  const [data, setData] = useState<Loaded | null | undefined>(undefined);
  const [value, setValue] = useState<EditorValue | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    loadEntry(entryId)
      .then((d) => live && setData(d))
      .catch(() => live && setData(null));
    return () => {
      live = false;
    };
  }, [entryId]);

  if (data === undefined) return <PageLoading />;
  if (!data?.version)
    return (
      <AppPage title="Entry not found">
        <Link href="/entries" className="text-[15px] text-ink-soft underline">
          Back to entries
        </Link>
      </AppPage>
    );

  const { entry, version } = data;
  const initial = version.richText || toHtml(version.extractedText ?? "");
  const words = countWords(value?.text ?? version.extractedText ?? "");

  const save = async () => {
    if (!value || words < 50) {
      setProblem("Write at least 50 words so the board has something to read.");
      return;
    }
    setBusy(true);
    setProblem(null);
    try {
      await createRevision(entry, value);
      router.push(`/entries/${entry.id}`);
    } catch {
      setBusy(false);
      setProblem("The revision didn't save. Try again.");
    }
  };

  return (
    <AppPage
      title={`Revise ${entry.title}`}
      intro={`This saves version ${version.versionNumber + 1}. Earlier versions and their reports stay as they were.`}
    >
      <div className="rounded-[16px] border border-border bg-card p-5 sm:p-6">
        <RichEditor initialHtml={initial} onChange={setValue} />
        <p className="tabular mt-1.5 text-right text-[12px] text-ink-faint">
          {words.toLocaleString()} words
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={save}
            disabled={busy}
            className={btn.dark}
          >
            {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
            Save as version {version.versionNumber + 1}
          </button>
          <Link href={`/entries/${entry.id}`} className={btn.soft}>
            Cancel
          </Link>
        </div>
        {problem && (
          <p role="alert" className="mt-3 text-[14px] text-destructive">
            {problem}
          </p>
        )}
      </div>
    </AppPage>
  );
}
