import Link from "next/link";
import { LogoMark } from "./logo";
import { btn } from "./ui";

export function PlaceholderPage({
  title,
  body,
}: {
  title: string;
  body: string;
}) {
  return (
    <>
      <section className="grid min-h-[70vh] place-items-center px-5 py-20">
        <div className="relative w-full max-w-md text-center">
          <div className="relative rounded-[20px] border border-border bg-card p-10">
            <LogoMark className="mx-auto h-9 text-ink" />
            <h1 className="home-h2 mt-6 text-ink">{title}</h1>
            <p className="mt-4 text-[16px] leading-relaxed text-ink-soft">
              {body}
            </p>
            <Link href="/" className={`${btn.dark} mt-8`}>
              Back to home
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
