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
          "relative overflow-hidden border-b border-amber-300/60 bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50/60 text-amber-950 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-2 motion-safe:duration-300 dark:border-amber-900/60 dark:from-amber-950/70 dark:via-orange-950/50 dark:to-rose-950/40 dark:text-amber-100",
          className,
        )}
      >
        {/* Decorative depth — glow blob + left accent rail */}
        <span
          aria-hidden
          className="pointer-events-none absolute -right-8 -top-10 size-28 rounded-full bg-amber-300/40 blur-2xl dark:bg-amber-500/20"
        />
        <span
          aria-hidden
          className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-amber-400 via-orange-400 to-rose-400"
        />
        <div className="relative mx-auto flex max-w-6xl items-start gap-3 px-4 py-3 sm:gap-4 sm:px-6 sm:py-3.5">
          <span
            aria-hidden
            className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-md shadow-amber-500/30"
          >
            <GlobeLock className="h-4 w-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold leading-snug">{copy.badge}</p>
            <p className="mt-1 text-sm leading-relaxed text-amber-800 dark:text-amber-200/90">
              {copy.banner}
            </p>
          </div>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label={copy.dismiss}
            className="shrink-0 rounded-lg p-2 text-amber-700/80 transition-colors hover:bg-amber-500/15 hover:text-amber-950 focus-visible:ring-2 focus-visible:ring-amber-500/70 focus-visible:outline-none dark:text-amber-300/80 dark:hover:bg-amber-400/15 dark:hover:text-amber-100"
          >
            <X className="h-4 w-4" aria-hidden />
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
          "inline-flex max-w-full items-start gap-2 rounded-xl border border-amber-300/70 bg-gradient-to-r from-amber-50 to-orange-50/80 px-3.5 py-2.5 text-sm font-medium leading-snug text-amber-900 shadow-xs backdrop-blur-sm dark:border-amber-800/70 dark:from-amber-950/50 dark:to-orange-950/40 dark:text-amber-200",
          className,
        )}
      >
        <GlobeLock
          className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300"
          aria-hidden
        />
        <span>{copy.short}</span>
      </p>
    );
  }

  return (
    <div
      role="note"
      className={cn(
        "flex items-start gap-2.5 rounded-xl border border-amber-200/80 bg-gradient-to-r from-amber-50/80 to-orange-50/60 px-3.5 py-3 text-sm leading-relaxed text-amber-900 dark:border-amber-900/60 dark:from-amber-950/40 dark:to-orange-950/30 dark:text-amber-200",
        className,
      )}
    >
      <GlobeLock
        className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300"
        aria-hidden
      />
      <p>{copy.authCard}</p>
    </div>
  );
};
