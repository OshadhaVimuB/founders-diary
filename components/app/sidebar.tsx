"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, LayoutGrid, Plus, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/landing/logo";
import { AccountMenu } from "./account-menu";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { href: "/entries", label: "Entries", icon: BookOpen },
  { href: "/board", label: "Board", icon: Users },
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
        className="mt-4 flex h-10 items-center justify-center gap-2 rounded-[10px] bg-ink text-[14px] font-medium text-paper transition-colors hover:bg-ink/85"
      >
        <Plus className="size-4" aria-hidden />
        New entry
      </Link>
      <nav aria-label="App" className="mt-4">
        <ul className="grid gap-1">
          {nav.map(({ href, label, icon: Icon }) => {
            const on =
              pathname === href ||
              (pathname.startsWith(`${href}/`) && pathname !== "/entries/new");
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  aria-current={on ? "page" : undefined}
                  className={cn(
                    "flex h-10 items-center gap-2.5 rounded-[10px] border px-2.5 text-[14px] transition-colors",
                    on
                      ? "border-border bg-white font-medium text-ink shadow-[0_1px_2px_rgb(18_18_18/0.05)]"
                      : "border-transparent text-ink-soft hover:bg-paper-deep hover:text-ink",
                  )}
                >
                  <Icon className="size-4" aria-hidden />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="mt-auto border-t border-border pt-3">
        <AccountMenu onNavigate={onNavigate} />
      </div>
    </div>
  );
}
