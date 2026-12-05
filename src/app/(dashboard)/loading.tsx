import { Sparkles } from "lucide-react";

/**
 * Route-segment streaming fallback while dashboard / editor server
 * components resolve the session and load wishes from Prisma.
 */
export default function DashboardLoading() {
  return (
    <div
      className="space-y-8"
      role="status"
      aria-live="polite"
      aria-label="Loading your workspace"
    >
      {/* Hero skeleton */}
      <div className="relative overflow-hidden rounded-3xl border border-rose-200/50 bg-gradient-to-br from-rose-50/70 via-card to-pink-50/40 p-6 sm:p-8 dark:border-rose-900/35 dark:from-rose-950/25 dark:via-card dark:to-pink-950/15">
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 px-3 py-1 text-xs font-semibold text-rose-500">
              <Sparkles className="h-3 w-3 motion-safe:animate-pulse" />
              Wishire Studio
            </div>
            <div className="h-8 w-44 animate-pulse rounded-lg bg-muted" />
            <div className="h-4 w-72 max-w-full animate-pulse rounded bg-muted/70" />
          </div>
          <div className="hidden h-11 w-36 animate-pulse rounded-full bg-rose-500/20 sm:block" />
        </div>
        <div className="mt-6 grid grid-cols-3 gap-3 sm:gap-4">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-16 animate-pulse rounded-2xl border border-border/50 bg-background/60"
            />
          ))}
        </div>
      </div>

      {/* Card grid skeleton */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="overflow-hidden rounded-2xl border border-border/60 bg-card shadow-xs"
          >
            <div className="h-24 animate-pulse bg-muted/60" />
            <div className="space-y-3 p-4">
              <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
              <div className="h-3.5 w-1/2 animate-pulse rounded bg-muted/70" />
              <div className="flex gap-2 pt-3">
                <div className="h-8 flex-1 animate-pulse rounded-xl bg-muted/60" />
                <div className="h-8 flex-1 animate-pulse rounded-xl bg-muted/60" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
