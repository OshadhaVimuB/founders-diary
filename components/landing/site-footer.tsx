import Link from "next/link";
import { site } from "@/lib/site";
import { Logo } from "./logo";

const columns = [
  {
    title: "Product",
    links: [
      { label: "How it works", href: "/#how-it-works" },
      { label: "Board meeting", href: "/#meeting" },
      { label: "Board report", href: "/#report" },
      { label: "Founder diary", href: "/#diary" },
      { label: "Founder Card", href: "/#founder-card" },
      { label: "Live demo", href: "/#demo" },
    ],
  },
  {
    title: "Plans",
    links: [
      { label: "Pricing", href: "/pricing" },
      { label: "Compare", href: "/pricing#compare" },
      { label: "FAQ", href: "/pricing#faq" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Docs", href: "/docs" },
      { label: "Quickstart", href: "/docs/quickstart" },
      { label: "FAQ", href: "/docs/faq" },
      { label: "Changelog", href: "/changelog" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Security", href: "/security" },
      { label: "Log in", href: "/login" },
      { label: "Start free", href: "/signup" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="bg-[#0c0c0c] text-[#f5f5f5]">
      <div className="mx-auto max-w-[1328px] px-5 pt-16 pb-8 sm:px-12">
        <div className="grid gap-12 lg:grid-cols-[1fr_2.4fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-[300px] text-[15px] leading-snug text-white/60">
              {site.tagline}
            </p>
          </div>
          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-10 sm:grid-cols-4"
          >
            {columns.map((c) => (
              <div key={c.title}>
                <h2 className="text-[14px] text-white/60">{c.title}</h2>
                <ul className="mt-4 flex flex-col gap-2.5">
                  {c.links.map((l) => (
                    <li key={l.label}>
                      <Link
                        href={l.href}
                        className="text-[14px] text-white/80 transition-colors hover:text-white"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="mt-16 flex flex-col gap-3 border-t border-white/10 pt-6 text-[13px] text-white/50 sm:flex-row sm:justify-between">
          <p>
            © 2026 {site.name} · {site.builtWith}
          </p>
          <p>{site.disclaimer}</p>
          <p className="flex gap-5">
            <Link href="/privacy" className="hover:text-white">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms
            </Link>
            <Link href="/cookies" className="hover:text-white">
              Cookies
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
