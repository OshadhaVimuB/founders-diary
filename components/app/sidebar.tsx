"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, IdCard, LayoutGrid, LifeBuoy, Plus, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/landing/logo";
import { AccountMenu } from "./account-menu";

const groups = [
  {
    label: "Overview",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
      { href: "/card", label: "Founder Card", icon: IdCard },
    ],
  },
  {
    label: "Diary",
    items: [{ href: "/entries", label: "Entries", icon: BookOpen }],
  },
  {
    label: "Setup",
    items: [{ href: "/board", label: "Board", icon: Users }],
  },
  {
    label: "Help",
    items: [{ href: "/docs", label: "Docs", icon: LifeBuoy }],
  },
];

// Sidebar content, shared by the desktop rail and the mobile drawer
export function Sidebar({ onNavigate }: Readonly<{ onNavigate?: () => void }>) {
  return <SidebarContent pathname={usePathname()} onNavigate={onNavigate} />;
}

// Same sidebar without the active item, shown while the URL streams in
export function SidebarFallback() {
  return <SidebarContent pathname="" />;
}

function SidebarContent({
  pathname,
  onNavigate,
}: Readonly<{ pathname: string; onNavigate?: () => void }>) {
  return (
    <div className="flex h-full flex-col p-3">
      <Link
        href="/dashboard"
        onClick={onNavigate}
        aria-label="Founders Diary dashboard"
        className="flex h-12 items-center px-2.5 text-ink"
      >
        <Logo />
      </Link>
      <Link
        href="/entries/new"
        onClick={onNavigate}
        aria-current={pathname === "/entries/new" ? "page" : undefined}
        className="mt-4 flex h-9 items-center justify-center gap-2 rounded-[10px] bg-ink text-[14px] font-medium text-paper transition-colors hover:bg-ink/85"
      >
        <Plus className="size-4" aria-hidden />
        New entry
      </Link>
      <nav aria-label="App" className="mt-2">
        {groups.map((g) => (
          <div key={g.label} className="mt-5 first:mt-3">
            <p
              id={`nav-${g.label}`}
              className="mb-1 px-2.5 text-[12px] text-ink-faint"
            >
              {g.label}
            </p>
            <ul aria-labelledby={`nav-${g.label}`} className="grid gap-0.5">
              {g.items.map(({ href, label, icon: Icon }) => {
                const on =
                  pathname === href ||
                  (pathname.startsWith(`${href}/`) &&
                    pathname !== "/entries/new");
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={onNavigate}
                      aria-current={on ? "page" : undefined}
                      className={cn(
                        "flex h-9 items-center gap-2.5 rounded-[10px] border px-2.5 text-[14px] transition-colors",
                        on
                          ? "border-border bg-card font-medium text-ink"
                          : "border-transparent text-ink-soft hover:bg-paper-deep hover:text-ink",
                      )}
                    >
                      <Icon className="size-4" strokeWidth={1.5} aria-hidden />
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="mt-auto border-t border-border pt-3">
        <AccountMenu onNavigate={onNavigate} />
      </div>
    </div>
  );
}
