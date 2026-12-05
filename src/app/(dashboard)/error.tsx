"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RefreshCw, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBuilderText } from "@/lib/builder-text";

interface ErrorProps {
  error: Error & { digest?: string };
  retry: () => void;
}

/**
 * Dashboard / editor segment error boundary (Next 16.3 uses `retry()`).
 * Prevents transient server/network hiccups from showing Next's unstyled
 * global 500 screen and gives users clear recovery actions.
 */
export default function DashboardError({ error, retry }: ErrorProps) {
  const t = useBuilderText();

  useEffect(() => {
    console.error("Dashboard segment error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="w-full max-w-md rounded-3xl border border-rose-200/70 bg-gradient-to-br from-rose-50/85 via-card to-pink-50/60 p-7 text-center shadow-lg dark:border-rose-900/45 dark:from-rose-950/30 dark:via-card dark:to-pink-950/20">
        <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 ring-1 ring-rose-500/20 dark:text-rose-400">
          <AlertTriangle className="h-7 w-7" aria-hidden />
        </div>

        <h1 className="text-xl font-bold tracking-tight">
          {t("Couldn't load your studio", "စတူဒီယို စာမျက်နှာ ဖွင့်မရပါ")}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {t(
            "A temporary connection or server error occurred. Please check your internet/VPN connection and try again.",
            "ခေတ္တချိတ်ဆက်မှု အမှားအယွင်းဖြစ်ပွားနေပါသည်။ အင်တာနက် သို့မဟုတ် VPN ချိတ်ဆက်မှုကို စစ်ဆေးပြီး ထပ်မံကြိုးစားကြည့်ပါ။",
          )}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <Button
            type="button"
            className="rounded-full bg-gradient-to-r from-rose-500 to-pink-600 text-white"
            onClick={() => retry()}
          >
            <RotateCcw className="mr-1.5 h-4 w-4" />
            {t("Try again", "ထပ်ကြိုးစားမယ်")}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="rounded-full"
            onClick={() => window.location.reload()}
          >
            <RefreshCw className="mr-1.5 h-4 w-4" />
            {t("Reload", "ပြန်ဖွင့်မယ်")}
          </Button>
          <Button
            variant="ghost"
            className="rounded-full"
            render={<Link href="/" />}
          >
            <Home className="mr-1.5 h-4 w-4" />
            {t("Home", "ပင်မစာမျက်နှာ")}
          </Button>
        </div>

        {error.digest && (
          <p className="mt-5 font-mono text-[11px] text-muted-foreground/60">
            Reference: {error.digest}
          </p>
        )}
      </div>
    </div>
  );
}
