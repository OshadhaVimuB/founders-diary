import { Suspense } from "react";
import Link from "next/link";
import { LogoMark } from "@/components/landing/logo";
import { AmplifyProvider } from "./amplify-provider";
import { AuthPanel } from "./auth-panel";

const copy = {
  signIn: {
    title: "Welcome back",
    text: "Your board remembers where you left off.",
    switchText: "New here?",
    switchLabel: "Create an account",
    switchHref: "/signup",
  },
  signUp: {
    title: "Get your board",
    text: "Free during beta. Seven seats, ready when you are.",
    switchText: "Already have an account?",
    switchLabel: "Log in",
    switchHref: "/login",
  },
};

export function AuthPage({ mode }: { mode: "signIn" | "signUp" }) {
  const c = copy[mode];
  return (
    <section className="relative grid min-h-[78vh] place-items-center overflow-hidden px-5 py-16">
      <div
        aria-hidden
        className="absolute top-0 left-1/2 size-[560px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,#ffd9c2_0%,#f1dcff_45%,transparent_70%)] opacity-70 blur-2xl"
      />
      <div className="relative w-full max-w-[440px]">
        <div className="text-center">
          <LogoMark className="mx-auto h-9 text-ink" />
          <h1 className="mt-5 text-[40px] leading-none tracking-[-0.05em] text-ink">
            {c.title}
          </h1>
          <p className="mt-3 text-[16px] text-ink-soft">{c.text}</p>
        </div>
        <div className="mt-8 rounded-[24px] border border-border bg-white p-2 shadow-card">
          <AmplifyProvider>
            <Suspense>
              <AuthPanel mode={mode} />
            </Suspense>
          </AmplifyProvider>
        </div>
        <p className="mt-5 text-center text-[14px] text-ink-soft">
          {c.switchText}{" "}
          <Link
            href={c.switchHref}
            className="text-ink underline underline-offset-2"
          >
            {c.switchLabel}
          </Link>
        </p>
      </div>
    </section>
  );
}
