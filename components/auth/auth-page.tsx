import { Suspense } from "react";
import { LogoMark } from "@/components/landing/logo";
import { AmplifyProvider } from "./amplify-provider";
import { AuthPanel } from "./auth-panel";

const fallback = {
  signIn: "Welcome back",
  signUp: "Get your board",
};

export function AuthPage({ mode }: Readonly<{ mode: "signIn" | "signUp" }>) {
  return (
    <section className="relative flex min-h-[calc(100svh-64px)] justify-center overflow-hidden px-5 pt-8 pb-16 sm:pt-12">
      <div className="relative w-full max-w-[420px]">
        <LogoMark className="mx-auto hidden h-9 text-ink sm:block" />
        <AmplifyProvider>
          <Suspense
            fallback={
              <h1 className="text-center text-[32px] leading-none font-[650] tracking-[-0.025em] text-ink sm:mt-5 sm:text-[40px]">
                {fallback[mode]}
              </h1>
            }
          >
            <AuthPanel mode={mode} />
          </Suspense>
        </AmplifyProvider>
      </div>
    </section>
  );
}
