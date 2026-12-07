"use client";

import Link from "next/link";
import { Plus } from "lucide-react";
import { btn } from "@/components/landing/ui";
import { AppPage, PageLoading, Panel } from "@/components/app/page";
import { EntryList, useEntries } from "./entry-list";

export function EntriesPage() {
  const { entries, error } = useEntries();
  return (
    <AppPage
      title="Entries"
      intro="Every proposal you bring to the board."
      actions={
        <Link href="/entries/new" className={btn.dark}>
          <Plus className="size-4" aria-hidden />
          New entry
        </Link>
      }
    >
      {entries ? (
        <Panel>
          <EntryList entries={entries} />
        </Panel>
      ) : (
        <PageLoading error={error} />
      )}
    </AppPage>
  );
}
