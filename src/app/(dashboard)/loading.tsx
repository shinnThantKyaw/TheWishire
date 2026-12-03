import { Loader2 } from "lucide-react";

/**
 * Route-segment streaming fallback while dashboard / editor server
 * components resolve the session and load wishes from Prisma.
 */
export default function DashboardLoading() {
  return (
    <div
      className="flex min-h-[55vh] flex-col items-center justify-center gap-3 text-center"
      role="status"
      aria-live="polite"
    >
      <Loader2
        aria-hidden
        className="h-7 w-7 animate-spin text-rose-500"
      />
      <p className="text-sm text-muted-foreground">Loading your workspace…</p>
    </div>
  );
}
