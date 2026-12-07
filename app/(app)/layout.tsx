import { AmplifyProvider } from "@/components/auth/amplify-provider";

// Signed-in area; the proxy keeps signed-out visitors out
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="world-app min-h-dvh">
      <AmplifyProvider>{children}</AmplifyProvider>
    </div>
  );
}
