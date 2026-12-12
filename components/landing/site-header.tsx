"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { cta } from "@/lib/site";
import { navItems } from "@/lib/marketing";
import { ThemeToggle } from "@/components/theme-toggle";
import { useSignedIn } from "@/lib/auth/session";
import { Logo, LogoMark } from "./logo";
import { btn } from "./ui";

export function SiteHeader() {
  const [docked, setDocked] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const signedIn = useSignedIn();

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
    <header
      className={cn(
        "sticky top-0 z-50 h-16 border-b px-5 transition-colors duration-200",
        docked || open
          ? "border-border bg-background"
          : "border-transparent bg-transparent",
      )}
    >
      <div className="mx-auto flex h-full max-w-[1200px] items-center gap-6">
        <Link
          href="/"
          onClick={go("/")}
          aria-label="Founders Diary home"
          className="shrink-0 text-ink"
        >
          <span className="hidden sm:block">
            <Logo />
          </span>
          <span className="sm:hidden">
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
                  className="rounded-lg px-3 py-2 text-[15px] text-ink-soft transition-colors hover:bg-paper-deep hover:text-ink"
                >
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <ThemeToggle />
          {signedIn ? (
            <Link
              href="/dashboard"
              className={cn(btn.dark, "h-9 whitespace-nowrap")}
            >
              Dashboard
            </Link>
          ) : (
            // Hidden until the session check settles, so it never flips in view
            <div
              className={cn(
                "flex items-center gap-2",
                signedIn === null && "invisible",
              )}
            >
              <Link
                href={cta.login.href}
                onClick={go(cta.login.href)}
                className="hidden h-9 items-center rounded-lg px-3 text-[15px] text-ink-soft transition-colors hover:text-ink sm:inline-flex"
              >
                Log in
              </Link>
              <Link
                href={cta.getStarted.href}
                onClick={go(cta.getStarted.href)}
                className={cn(btn.dark, "h-9 whitespace-nowrap")}
              >
                Start free
              </Link>
            </div>
          )}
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
          className="absolute inset-x-0 top-full border-b border-border bg-background px-5 py-3 md:hidden"
        >
          <ul>
            {navItems.map((n) => (
              <li key={n.href}>
                <Link
                  href={n.href}
                  onClick={go(n.href)}
                  className="block rounded-lg px-3 py-3 text-lg text-ink hover:bg-paper-deep"
                >
                  {n.label}
                </Link>
              </li>
            ))}
            {signedIn !== null && (
              <li>
                <Link
                  href={signedIn ? "/dashboard" : cta.login.href}
                  onClick={go(signedIn ? "/dashboard" : cta.login.href)}
                  className="block rounded-lg px-3 py-3 text-lg text-ink hover:bg-paper-deep"
                >
                  {signedIn ? "Dashboard" : "Log in"}
                </Link>
              </li>
            )}
          </ul>
        </nav>
      )}
    </header>
  );
}
