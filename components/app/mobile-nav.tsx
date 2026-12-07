"use client";

import { useState } from "react";
import Link from "next/link";
import { Dialog } from "radix-ui";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/landing/logo";
import { Sidebar } from "./sidebar";

// Top bar and left drawer below the lg breakpoint
export function MobileNav() {
  const [open, setOpen] = useState(false);
  return (
    <div className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border bg-paper/95 px-4 backdrop-blur lg:hidden">
      <Link
        href="/dashboard"
        aria-label="Founders Diary dashboard"
        className="text-ink"
      >
        <Logo />
      </Link>
      <Dialog.Root open={open} onOpenChange={setOpen}>
        <Dialog.Trigger
          aria-label="Open menu"
          className="grid size-10 place-items-center rounded-[10px] text-ink hover:bg-paper-deep"
        >
          <Menu className="size-5" aria-hidden />
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/30 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
          <Dialog.Content className="fixed inset-y-0 left-0 z-50 w-[280px] max-w-[85vw] border-r border-border bg-paper shadow-card outline-none data-[state=open]:animate-in data-[state=open]:slide-in-from-left">
            <Dialog.Title className="sr-only">Menu</Dialog.Title>
            <Dialog.Description className="sr-only">
              App navigation and account
            </Dialog.Description>
            <Dialog.Close
              aria-label="Close menu"
              className="absolute top-3 right-3 z-10 grid size-10 place-items-center rounded-[10px] text-ink hover:bg-paper-deep"
            >
              <X className="size-5" aria-hidden />
            </Dialog.Close>
            <Sidebar onNavigate={() => setOpen(false)} />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
