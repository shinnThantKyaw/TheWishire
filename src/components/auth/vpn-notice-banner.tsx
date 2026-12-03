"use client";

import { useEffect, useState } from "react";
import { GlobeLock, X } from "lucide-react";
import { useOptionalLandingLanguage } from "@/components/landing/language-provider";
import { landingCopy } from "@/config/landing-copy";
import { cn } from "@/lib/utils";

const DISMISS_KEY = "wishire_vpn_banner_dismissed";

interface VpnNoticeBannerProps {
  /**
   * - `banner`: Top dismissible announcement strip on the landing page.
   * - `inline`: Compact pill shown directly near Start Creating / Dashboard CTAs.
   * - `auth`: Calm info card inside login / signup / guest-session forms.
   */
  variant?: "banner" | "inline" | "auth";
  className?: string;
}

/**
 * Informs creators that Supabase authentication (anonymous Start Creating,
 * Google sign-in, and magic links) requires a VPN connection in restricted regions.
 */
export const VpnNoticeBanner = ({
  variant = "banner",
  className,
}: VpnNoticeBannerProps) => {
  const langCtx = useOptionalLandingLanguage();
  const copy = langCtx?.t.vpnNotice ?? landingCopy.en.vpnNotice;
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (variant !== "banner") return;
    try {
      if (window.sessionStorage.getItem(DISMISS_KEY) === "1") {
        setDismissed(true);
      }
    } catch {
      // Ignore storage access failures
    }
  }, [variant]);

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Ignore storage access failures
    }
  };

  if (variant === "banner") {
    if (dismissed) return null;
    return (
      <div
        role="note"
        aria-label={copy.badge}
        className={cn(
          "border-b border-amber-200/80 bg-gradient-to-r from-amber-50/90 via-rose-50/70 to-amber-50/90 text-amber-950 dark:border-amber-900/50 dark:from-amber-950/40 dark:via-rose-950/30 dark:to-amber-950/40 dark:text-amber-100",
          className,
        )}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2 text-xs sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:justify-center">
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-400/15 dark:text-amber-300">
              <GlobeLock className="h-3 w-3" aria-hidden />
              {copy.badge}
            </span>
            <p className="leading-snug">{copy.banner}</p>
          </div>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label={copy.dismiss}
            className="shrink-0 rounded-md p-1 text-amber-700/80 transition-colors hover:bg-amber-500/15 hover:text-amber-950 dark:text-amber-300/80 dark:hover:text-amber-100"
          >
            <X className="h-3.5 w-3.5" aria-hidden />
          </button>
        </div>
      </div>
    );
  }

  if (variant === "inline") {
    return (
      <p
        role="note"
        className={cn(
          "inline-flex max-w-full items-center gap-1.5 rounded-full border border-amber-300/70 bg-amber-50/85 px-3.5 py-1.5 text-xs font-medium text-amber-900 shadow-xs backdrop-blur-sm dark:border-amber-800/70 dark:bg-amber-950/45 dark:text-amber-200",
          className,
        )}
      >
        <GlobeLock className="h-3.5 w-3.5 shrink-0 text-amber-700 dark:text-amber-300" aria-hidden />
        <span>{copy.short}</span>
      </p>
    );
  }

  return (
    <div
      role="note"
      className={cn(
        "flex items-start gap-2.5 rounded-lg border border-amber-200/80 bg-amber-50/75 px-3 py-2.5 text-xs leading-relaxed text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/35 dark:text-amber-200",
        className,
      )}
    >
      <GlobeLock className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300" aria-hidden />
      <p>{copy.authCard}</p>
    </div>
  );
};
