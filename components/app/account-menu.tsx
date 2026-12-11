"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { DropdownMenu } from "radix-ui";
import { backend } from "@/lib/backend/client";
import { useTheme } from "next-themes";
import {
  ChevronsUpDown,
  LogOut,
  Moon,
  Settings,
  Sun,
  UserRound,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { initials, resetAccount, useAccount } from "./use-account";

const item =
  "flex h-10 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-[14px] text-ink outline-none data-[highlighted]:bg-paper";

// Sidebar footer: account icon, name and email, opening Profile, Settings, Sign out
export function AccountMenu({
  onNavigate,
}: Readonly<{ onNavigate?: () => void }>) {
  const router = useRouter();
  const account = useAccount();
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        className="flex w-full items-center gap-2.5 rounded-xl p-2 text-left transition-colors hover:bg-card data-[state=open]:bg-card"
        aria-label="Account menu"
      >
        <span
          aria-hidden
          className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-[13px] font-medium text-paper"
        >
          {account ? initials(account.name) : ""}
        </span>
        <span className="min-w-0 flex-1">
          {account ? (
            <>
              <span className="block truncate text-[14px] font-medium text-ink">
                {account.name}
              </span>
              <span className="block truncate text-[12px] text-ink-soft">
                {account.email}
              </span>
            </>
          ) : (
            <>
              <span className="block h-3.5 w-24 rounded bg-paper-deep" />
              <span className="mt-1.5 block h-3 w-32 rounded bg-paper-deep" />
            </>
          )}
        </span>
        <ChevronsUpDown className="size-4 shrink-0 text-ink-soft" aria-hidden />
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          side="top"
          align="start"
          sideOffset={8}
          className="z-[70] w-[var(--radix-dropdown-menu-trigger-width)] min-w-[220px] rounded-xl border border-border bg-card p-1.5 shadow-card"
        >
          <DropdownMenu.Item asChild className={item}>
            <Link href="/profile" onClick={onNavigate}>
              <UserRound className="size-4 text-ink-soft" aria-hidden />
              Profile
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item asChild className={item}>
            <Link href="/settings" onClick={onNavigate}>
              <Settings className="size-4 text-ink-soft" aria-hidden />
              Settings
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item
            className={item}
            onSelect={(e) => {
              e.preventDefault();
              setTheme(resolvedTheme === "dark" ? "light" : "dark");
            }}
          >
            <Sun
              aria-hidden
              className="hidden size-4 text-ink-soft dark:block"
            />
            <Moon aria-hidden className="size-4 text-ink-soft dark:hidden" />
            <span className="dark:hidden">Dark theme</span>
            <span className="hidden dark:inline">Light theme</span>
          </DropdownMenu.Item>
          <DropdownMenu.Separator className="my-1.5 h-px bg-border" />
          <DropdownMenu.Item
            className={cn(item)}
            onSelect={async () => {
              await backend().auth.signOut();
              resetAccount();
              router.replace("/");
            }}
          >
            <LogOut className="size-4 text-ink-soft" aria-hidden />
            Sign out
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
