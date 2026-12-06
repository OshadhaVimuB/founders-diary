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
          <div
            aria-hidden
            className="absolute inset-x-0 -top-16 mx-auto size-[360px] rounded-full bg-[radial-gradient(circle,#ffd9c2_0%,#f1dcff_45%,transparent_70%)] opacity-70 blur-2xl"
          />
          <div className="relative rounded-[24px] border border-border bg-white p-10 shadow-card">
            <LogoMark className="mx-auto h-9 text-ink" />
            <h1 className="mt-6 text-[40px] leading-none text-ink">{title}</h1>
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
