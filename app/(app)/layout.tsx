import type { Metadata } from "next";
import { noIndex } from "@/lib/seo";

export const metadata: Metadata = { robots: noIndex };

// Signed-in area; the proxy keeps signed-out visitors out
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="world-app min-h-dvh">
      {children}
    </div>
  );
}
