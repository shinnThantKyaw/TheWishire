"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useOptionalLandingLanguage } from "@/components/landing/language-provider";

const NAV_START_EVENT = "wishire:nav-start";

/** Trigger the global navigation indicator for programmatic `router.push` calls. */
export const startNavigationProgress = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(NAV_START_EVENT));
  }
};

/** Delay before the top bar appears — cached instant routes won't flash. */
const SHOW_DELAY_MS = 80;
/** Delay before showing the compact "Loading…" pill for slower routes. */
const PILL_DELAY_MS = 300;
/** Safety net: hide even if navigation cancels or fails. */
const MAX_VISIBLE_MS = 12_000;
/** Fade-out duration once navigation completes. */
const FADE_MS = 250;

/**
 * Global navigation loading feedback (top progress bar + delayed floating pill).
 *
 * Catches every same-origin `<Link>`/`<a>` click app-wide via a document capture
 * listener, plus programmatic `router.push`/`router.replace` calls via
 * `startNavigationProgress()`.
 */
export const NavigationProgress = () => {
  const pathname = usePathname();
  const langCtx = useOptionalLandingLanguage();
  const loadingText = langCtx?.t.vpnNotice.loadingLabel ?? "Loading…";

  const [state, setState] = useState<"idle" | "shown" | "done">("idle");
  const [showPill, setShowPill] = useState(false);
  const showTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pillTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (showTimer.current) clearTimeout(showTimer.current);
    if (pillTimer.current) clearTimeout(pillTimer.current);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    showTimer.current = null;
    pillTimer.current = null;
    hideTimer.current = null;
  }, []);

  const armProgress = useCallback(() => {
    clearTimers();
    showTimer.current = setTimeout(() => {
      showTimer.current = null;
      setState("shown");
      pillTimer.current = setTimeout(() => {
        pillTimer.current = null;
        setShowPill(true);
      }, PILL_DELAY_MS);
      hideTimer.current = setTimeout(() => {
        hideTimer.current = null;
        setShowPill(false);
        setState("idle");
      }, MAX_VISIBLE_MS);
    }, SHOW_DELAY_MS);
  }, [clearTimers]);

  // Listen to same-origin link clicks AND programmatic nav events.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return; // modified click opens a new tab
      }
      const anchor = (event.target as HTMLElement | null)?.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || !href.startsWith("/")) return; // external / mailto / #hash
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      // Same-page link (e.g. logo or /#how while already on /) → no nav coming.
      const targetPath = href.split("#")[0];
      const currentFull = window.location.pathname + window.location.search;
      if (targetPath === currentFull || targetPath === window.location.pathname) {
        return;
      }

      armProgress();
    };

    const onProgrammaticStart = () => armProgress();

    document.addEventListener("click", onClick, true);
    window.addEventListener(NAV_START_EVENT, onProgrammaticStart);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener(NAV_START_EVENT, onProgrammaticStart);
      clearTimers();
    };
  }, [armProgress, clearTimers]);

  // Route changed → navigation finished: complete the bar, then fade out.
  const firstPath = useRef(pathname);
  useEffect(() => {
    if (pathname === firstPath.current) return;
    firstPath.current = pathname;
    clearTimers();
    setShowPill(false);
    setState((prev) => (prev === "shown" ? "done" : "idle"));
  }, [pathname, clearTimers]);

  // "done" → wait for fade-out, then reset to idle.
  useEffect(() => {
    if (state !== "done") return;
    const t = setTimeout(() => setState("idle"), FADE_MS);
    return () => clearTimeout(t);
  }, [state]);

  const visible = state !== "idle";

  return (
    <>
      <div
        role="progressbar"
        aria-label="Page loading"
        aria-hidden={!visible}
        className={cn(
          "pointer-events-none fixed inset-x-0 top-0 z-[100] h-[3px] overflow-hidden transition-opacity duration-200",
          state === "done" ? "opacity-0" : "opacity-100",
          !visible && "opacity-0",
        )}
      >
        <div
          className={cn(
            "h-full origin-left rounded-full bg-gradient-to-r from-rose-500 via-pink-500 to-amber-400 shadow-[0_0_10px_rgba(244,63,94,0.65)]",
            state === "shown"
              ? "w-4/5 transition-all duration-[2000ms] ease-out"
              : state === "done"
                ? "w-full transition-all duration-200 ease-in"
                : "w-0",
          )}
        />
      </div>

      {state === "shown" && showPill && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed left-1/2 top-3 z-[100] flex -translate-x-1/2 items-center gap-2 rounded-full border border-rose-200/80 bg-background/95 px-3.5 py-1.5 text-xs font-medium text-foreground shadow-lg backdrop-blur-md dark:border-rose-900/70"
        >
          <Loader2
            aria-hidden
            className="h-3.5 w-3.5 animate-spin text-rose-600 dark:text-rose-400"
          />
          <span>{loadingText}</span>
        </div>
      )}
    </>
  );
};
