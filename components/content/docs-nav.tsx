"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { docGroups } from "@/lib/content/docs";

// Docs sidebar: grouped pages with the current one marked
export function DocsNav({ onNavigate }: Readonly<{ onNavigate?: () => void }>) {
  const pathname = usePathname();
  return (
    <nav aria-label="Docs">
      <Link
        href="/docs"
        onClick={onNavigate}
        aria-current={pathname === "/docs" ? "page" : undefined}
        className={cn(
          "mb-1 block rounded-lg px-2.5 py-1.5 text-[14px] transition-colors",
          pathname === "/docs"
            ? "bg-paper-deep font-medium text-ink"
            : "text-ink-soft hover:bg-paper-deep hover:text-ink",
        )}
      >
        Overview
      </Link>
      {docGroups.map((g) => (
        <div key={g.title} className="mt-5">
          <p className="px-2.5 pb-1.5 text-[12px] text-ink-faint">{g.title}</p>
          <ul className="grid gap-0.5">
            {g.items.map((d) => {
              const href = `/docs/${d.slug}`;
              const active = pathname === href;
              return (
                <li key={d.slug}>
                  <Link
                    href={href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "block rounded-lg px-2.5 py-1.5 text-[14px] transition-colors",
                      active
                        ? "bg-paper-deep font-medium text-ink"
                        : "text-ink-soft hover:bg-paper-deep hover:text-ink",
                    )}
                  >
                    {d.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
