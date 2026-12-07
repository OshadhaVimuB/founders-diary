import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";
import { btn } from "@/components/landing/ui";

export const metadata: Metadata = { title: "Page not found" };

// Keeps crawlers and visitors on a path back into the site
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <div className="mx-auto max-w-[640px] px-6 py-32 text-center">
          <p className="text-[14px] text-ink-faint">404</p>
          <h1 className="home-h1 mt-4 text-ink">This page left the board.</h1>
          <p className="mt-4 text-[18px] text-ink-soft">
            The link may be old or mistyped. Try one of these instead.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/" className={btn.dark}>
              Home
            </Link>
            <Link href="/docs" className={btn.soft}>
              Docs
            </Link>
            <Link href="/pricing" className={btn.soft}>
              Pricing
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
