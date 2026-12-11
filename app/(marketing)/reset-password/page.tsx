import { Suspense } from "react";
import type { Metadata } from "next";
import { ResetPassword } from "@/components/auth/reset-password";

export const metadata: Metadata = {
  title: "Reset password",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <section className="flex min-h-[calc(100svh-64px)] justify-center px-5 pt-12 pb-16">
      <div className="w-full max-w-[420px]">
        <h1 className="mb-7 text-center text-[32px] leading-none font-[650] tracking-[-0.025em] text-ink sm:text-[40px]">
          Choose a new password
        </h1>
        <Suspense>
          <ResetPassword />
        </Suspense>
      </div>
    </section>
  );
}
