"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { cta } from "@/lib/site";
import { navItems } from "@/lib/marketing";
import { Logo, LogoMark } from "./logo";
import { btn } from "./ui";

export function SiteHeader() {
  const [docked, setDocked] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Close the menu, and scroll up when the link is the page already open
  const go = (href: string) => () => {
    setOpen(false);
    if (href === pathname) window.scrollTo({ top: 0 });
  };

  useEffect(() => {
    const on = () => setDocked(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className="sticky top-0 z-50 h-[76px] px-3 pt-3">
      <div
        className={cn(
          "mx-auto flex h-[60px] items-center gap-6 rounded-2xl border px-4 transition-[max-width,background-color,box-shadow,border-color] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] sm:px-5",
          docked
            ? "max-w-[880px] border-border bg-white/90 shadow-[0_8px_30px_-10px_rgb(18_18_18/0.18)] backdrop-blur-md"
            : "max-w-[1328px] border-transparent bg-transparent",
        )}
      >
        <Link
          href="/"
          onClick={go("/")}
          aria-label="Founders Diary home"
          className="shrink-0 text-ink"
        >
          <span className={cn("hidden sm:block", docked && "sm:hidden")}>
            <Logo />
          </span>
          <span className={cn("sm:hidden", docked && "sm:block")}>
            <LogoMark />
          </span>
        </Link>
        <nav aria-label="Main" className="mx-auto hidden md:block">
          <ul className="flex items-center gap-1">
            {navItems.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  onClick={go(n.href)}
                  className="rounded-lg px-3 py-2 text-[15px] text-ink transition-colors hover:bg-paper-deep"
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <Link
            href={cta.login.href}
            onClick={go(cta.login.href)}
            className={cn(btn.soft, "hidden sm:inline-flex")}
          >
            Log in
          </Link>
          <Link
            href={cta.getStarted.href}
            onClick={go(cta.getStarted.href)}
            className={cn(btn.dark, "whitespace-nowrap")}
          >
            Start free
          </Link>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
            className="grid size-11 place-items-center rounded-[10px] text-ink hover:bg-paper-deep md:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="mx-auto mt-2 max-w-[880px] rounded-2xl border border-border bg-white p-3 shadow-card md:hidden"
        >
          <ul>
            {navItems.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  onClick={go(n.href)}
                  className="block rounded-lg px-3 py-3 text-lg text-ink hover:bg-paper"
                >
                  {n.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href={cta.login.href}
                onClick={go(cta.login.href)}
                className="block rounded-lg px-3 py-3 text-lg text-ink hover:bg-paper"
              >
                Log in
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
