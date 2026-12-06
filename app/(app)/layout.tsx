import Link from "next/link";
import { AmplifyProvider } from "@/components/auth/amplify-provider";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { Logo } from "@/components/landing/logo";

// Signed-in app shell; the proxy keeps signed-out visitors out
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <AmplifyProvider>
      <header className="border-b border-border bg-paper">
        <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between px-5">
          <Link href="/diary" aria-label="Your diary" className="text-ink">
            <Logo />
          </Link>
          <SignOutButton />
        </div>
      </header>
      <main id="main" className="flex-1">
        {children}
      </main>
    </AmplifyProvider>
  );
}
