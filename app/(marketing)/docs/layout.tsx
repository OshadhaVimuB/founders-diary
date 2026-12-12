import { Suspense } from "react";
import { DocsNav } from "@/components/content/docs-nav";
import { DocsSearch } from "@/components/content/docs-search";

// Docs shell: search and grouped navigation beside the page
export default function DocsLayout({ children }: LayoutProps<"/docs">) {
  return (
    <div className="mx-auto grid max-w-[1240px] gap-8 px-5 pt-8 pb-24 lg:grid-cols-[250px_minmax(0,1fr)] lg:gap-14 lg:pt-12">
      <aside className="lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:self-start lg:overflow-y-auto">
        <DocsSearch />
        <details className="group mt-4 lg:hidden">
          <summary className="flex h-10 cursor-pointer items-center rounded-[10px] border border-border px-3 text-[14px] text-ink">
            Browse all docs
          </summary>
          <div className="mt-3">
            <Suspense>
              <DocsNav />
            </Suspense>
          </div>
        </details>
        <div className="mt-6 hidden lg:block">
          <Suspense>
            <DocsNav />
          </Suspense>
        </div>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
