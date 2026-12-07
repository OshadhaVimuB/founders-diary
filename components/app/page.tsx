import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";

// Page frame for app screens: title, optional intro and actions
export function AppPage({
  title,
  intro,
  actions,
  wide,
  children,
}: Readonly<{
  title: ReactNode;
  intro?: ReactNode;
  actions?: ReactNode;
  wide?: boolean;
  children: ReactNode;
}>) {
  return (
    <div
      className={`mx-auto w-full ${wide ? "max-w-[1280px]" : "max-w-[1080px]"} px-5 pt-8 pb-20 lg:px-8 lg:pt-10`}
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[24px] leading-8 font-semibold tracking-[-0.025em] text-ink">
            {title}
          </h1>
          {intro && <p className="mt-1.5 text-[15px] text-ink-soft">{intro}</p>}
        </div>
        {actions}
      </div>
      <div className="mt-8">{children}</div>
    </div>
  );
}

export function Panel({
  title,
  action,
  children,
  className,
}: Readonly<{
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}>) {
  return (
    <section
      aria-label={title}
      className={`rounded-[16px] border border-border bg-card p-5 sm:p-6 ${className ?? ""}`}
    >
      {(title || action) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          {title && (
            <h2 className="text-[16px] font-medium text-ink">{title}</h2>
          )}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function PageLoading({ error }: Readonly<{ error?: boolean }>) {
  return (
    <div className="grid min-h-[50vh] place-items-center text-ink-soft">
      {error ? (
        <p role="alert" className="text-[15px] text-destructive">
          Could not load your profile. Refresh to try again.
        </p>
      ) : (
        <Loader2 className="size-5 animate-spin" aria-label="Loading" />
      )}
    </div>
  );
}
