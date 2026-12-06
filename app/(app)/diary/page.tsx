import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { CurrentUserEmail } from "@/components/auth/current-user";

export const metadata: Metadata = { title: "Your diary · Founders Diary" };

// Post-login landing; entries arrive in Phase 4
export default function DiaryPage() {
  return (
    <section className="mx-auto w-full max-w-[1120px] px-5 py-16">
      <p className="eyebrow text-ink-soft">Your diary</p>
      <h1 className="mt-3 text-[40px] leading-[1.05] tracking-[-0.05em] text-ink sm:text-[56px]">
        Your board is ready.
      </h1>
      <p className="mt-3 text-[16px] text-ink-soft">
        Signed in as <CurrentUserEmail />
      </p>
      <div className="mt-10 grid place-items-center rounded-[24px] border border-dashed border-input bg-white px-6 py-20 text-center">
        <BookOpen className="size-8 text-ink-soft" aria-hidden />
        <h2 className="mt-4 text-[24px] tracking-[-0.03em] text-ink">
          No entries yet
        </h2>
        <p className="mt-2 max-w-[380px] text-[15px] text-ink-soft">
          Uploading a proposal and holding your first board meeting arrive in
          the next build step.
        </p>
      </div>
    </section>
  );
}
