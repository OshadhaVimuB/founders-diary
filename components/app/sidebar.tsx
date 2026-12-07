"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/landing/logo";
import { AccountMenu } from "./account-menu";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { href: "/board", label: "Board", icon: Users },
];

// Sidebar content, shared by the desktop rail and the mobile drawer
export function Sidebar({ onNavigate }: Readonly<{ onNavigate?: () => void }>) {
  const pathname = usePathname();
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
      <nav aria-label="App" className="mt-4">
        <ul className="grid gap-1">
          {nav.map(({ href, label, icon: Icon }) => {
            const on = pathname === href || pathname.startsWith(`${href}/`);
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
