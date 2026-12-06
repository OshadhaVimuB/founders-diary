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
    title: "Company",
    links: [
      { label: "Log in", href: "/login" },
      { label: "Start free", href: "/signup" },
      { label: "GitHub", href: "https://github.com" },
      { label: "Contact", href: "mailto:hello@example.com" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="bg-ink text-paper">
      <div className="mx-auto max-w-[1328px] px-5 pt-16 pb-8 sm:px-12">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_2fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-[300px] text-[15px] leading-snug text-paper/60">
              {site.tagline}
            </p>
          </div>
          <nav
            aria-label="Footer"
            className="grid grid-cols-2 gap-10 sm:grid-cols-3"
          >
            {columns.map((c) => (
              <div key={c.title}>
                <h2 className="eyebrow text-paper/50">{c.title}</h2>
                <ul className="mt-4 flex flex-col gap-2.5">
                  {c.links.map((l) => (
                    <li key={l.label}>
                      <Link
                        href={l.href}
                        className="text-[14px] text-paper/80 transition-colors hover:text-paper"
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
        <div className="mt-16 flex flex-col gap-3 border-t border-paper/10 pt-6 text-[13px] text-paper/50 sm:flex-row sm:justify-between">
          <p>
            © 2026 {site.name} · {site.builtWith}
          </p>
          <p>{site.disclaimer}</p>
          <p className="flex gap-5">
            <Link href="/privacy" className="hover:text-paper">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-paper">
              Terms
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
