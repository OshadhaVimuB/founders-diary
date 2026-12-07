import { Suspense } from "react";
import { RequireProfile } from "@/components/auth/require-profile";
import { MobileNav } from "@/components/app/mobile-nav";
import { Sidebar, SidebarFallback } from "@/components/app/sidebar";

// App shell: sidebar on desktop, drawer on mobile; onboarding comes first
export default function WorkspaceLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-1">
      <Suspense>
        <RequireProfile />
      </Suspense>
      <aside className="sticky top-0 hidden print:hidden h-dvh w-[248px] shrink-0 border-r border-border bg-paper lg:block">
        <Suspense fallback={<SidebarFallback />}>
          <Sidebar />
        </Suspense>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <Suspense>
          <MobileNav />
        </Suspense>
        <main id="main" className="flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}
