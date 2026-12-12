"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Loader2, Sparkles } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { useBuilderText } from "@/lib/builder-text";
import { cn } from "@/lib/utils";
import { STEPS } from "./types";

const STEP_PILL_WIDTHS = [
  "w-16",
  "w-14",
  "w-16",
  "w-14",
  "w-20",
  "w-12",
  "w-22",
  "w-20",
  "w-16",
] as const;

/**
 * Branded skeleton & studio loading shell for the wish editor.
 * Mirrors WishEditor's exact layout (action bar, header, 9-step strip,
 * main card, and sticky footer) so there is zero layout jump when data lands.
 */
export const WishEditorLoading = () => {
  const t = useBuilderText();
  const initialProgressPct = Math.round((1 / STEPS.length) * 100);

  return (
    <div
      className="space-y-6 pb-4"
      role="status"
      aria-live="polite"
      aria-label={t("Loading your wish editor", "သင့် Wish တည်းဖြတ်ခန်းကို ဖွင့်နေပါတယ်")}
    >
      {/* ── Top Navigation & Action Bar ──────────────── */}
      <div className="flex flex-col gap-2 rounded-2xl border border-rose-200/70 bg-card/90 p-2.5 shadow-sm backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:gap-3 dark:border-rose-900/45">
        <Link
          href="/dashboard"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "group h-10 w-full justify-center rounded-xl border-border/80 bg-background px-3.5 text-xs font-semibold text-foreground shadow-2xs transition-all hover:border-rose-300/80 hover:bg-rose-50/70 hover:text-rose-700 sm:h-9 sm:w-auto sm:justify-start sm:text-sm dark:hover:border-rose-800/70 dark:hover:bg-rose-950/40 dark:hover:text-rose-300",
          )}
        >
          <ArrowLeft
            className="mr-1.5 h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5"
            aria-hidden
          />
          <span className="truncate">
            {t("Back to Dashboard", "Dashboard သို့ပြန်မယ်")}
          </span>
        </Link>

        <div aria-hidden className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <div className="wishire-shimmer h-10 rounded-xl border border-rose-200/60 bg-rose-50/70 sm:h-9 sm:w-28 dark:border-rose-900/50 dark:bg-rose-950/35" />
          <div className="wishire-shimmer h-10 rounded-xl bg-gradient-to-r from-rose-500/70 to-pink-600/70 shadow-sm sm:h-9 sm:w-24" />
        </div>
      </div>

      {/* ── Header Skeleton + Live Studio Status ─────── */}
      <div className="space-y-2">
        <div aria-hidden className="flex flex-wrap items-center gap-2.5">
          <div className="wishire-shimmer h-8 w-52 rounded-xl bg-rose-100/70 sm:w-72 dark:bg-rose-950/45" />
          <div className="wishire-shimmer h-5 w-16 rounded-full bg-amber-100/80 dark:bg-amber-950/50" />
        </div>
        <div className="inline-flex items-center gap-2 rounded-full border border-rose-200/80 bg-rose-50/80 px-3 py-1 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
          <Loader2 className="h-3 w-3 animate-spin text-rose-500" aria-hidden />
          <span>
            {t(
              "Opening your wish studio…",
              "သင့်ရဲ့ Wish ဖန်တီးခန်းကို ဖွင့်နေပါတယ်…",
            )}
          </span>
        </div>
      </div>

      {/* ── Progress Stepper Skeleton ────────────────── */}
      <div
        aria-hidden
        className="-mx-4 bg-background/95 px-4 pt-1.5 pb-1 backdrop-blur supports-[backdrop-filter]:bg-background/60"
      >
        <div className="overflow-hidden">
          <div className="flex min-w-max items-center">
            {STEPS.map((s, index) => {
              const isFirst = index === 0;
              const pillWidth = STEP_PILL_WIDTHS[index] ?? "w-16";
              return (
                <div key={s.id} className="flex items-center">
                  <div
                    className={cn(
                      "flex items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-3",
                      isFirst
                        ? "border-transparent bg-gradient-to-r from-rose-500 to-pink-600 shadow-md shadow-rose-500/25"
                        : "border-border/70 bg-card",
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold",
                        isFirst
                          ? "bg-white/25 text-white"
                          : "bg-muted text-muted-foreground/70",
                      )}
                    >
                      {index + 1}
                    </span>
                    <span
                      className={cn(
                        "wishire-shimmer h-2.5 rounded-full",
                        pillWidth,
                        isFirst ? "bg-white/45" : "bg-muted/90",
                      )}
                    />
                  </div>
                  {index < STEPS.length - 1 && (
                    <span className="mx-1 h-px w-4 shrink-0 bg-border" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-gradient-to-r from-rose-500 to-pink-600 transition-all duration-500"
            style={{ width: `${initialProgressPct}%` }}
          />
        </div>
      </div>

      {/* ── Main Editor Card Shell ───────────────────── */}
      <div className="relative min-h-[46vh] overflow-hidden rounded-2xl border border-rose-200/70 bg-card shadow-[0_1px_2px_rgba(15,23,42,0.04),0_16px_40px_-24px_rgba(244,63,94,0.25)] dark:border-rose-900/45">
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-rose-500 via-pink-500 to-amber-400"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-rose-400/10 blur-3xl dark:bg-rose-500/10"
        />

        <div className="space-y-6 p-4 pt-5 sm:p-6 sm:pt-7">
          {/* Branded studio loading banner */}
          <div className="flex flex-col gap-3.5 rounded-2xl border border-rose-200/75 bg-gradient-to-r from-rose-50/90 via-pink-50/70 to-amber-50/50 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-rose-900/45 dark:from-rose-950/40 dark:via-pink-950/25 dark:to-amber-950/15">
            <div className="flex items-center gap-3.5">
              <div className="relative flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-100 to-pink-100 shadow-sm ring-1 ring-rose-200/80 dark:from-rose-950 dark:to-pink-950 dark:ring-rose-800/70">
                <Image
                  src="/Logo/Logo.png"
                  alt=""
                  width={96}
                  height={96}
                  className="size-7 motion-safe:animate-pulse"
                />
                <span className="absolute -bottom-1 -right-1 flex size-5 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-xs">
                  <Sparkles aria-hidden className="size-2.5" />
                </span>
              </div>
              <div className="min-w-0 space-y-0.5">
                <p className="text-sm font-semibold tracking-tight text-foreground sm:text-base">
                  {t(
                    "Loading your wish details…",
                    "သင့် Wish အချက်အလက်များကို ဖွင့်နေပါတယ်…",
                  )}
                </p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {t(
                    "Fetching your theme, photos, and saved changes.",
                    "ဒီဇိုင်း၊ ဓာတ်ပုံများနှင့် သိမ်းဆည်းထားသည့် စာသားများကို ရယူနေပါသည်။",
                  )}
                </p>
              </div>
            </div>

            <div aria-hidden className="flex items-center gap-1.5 self-end sm:self-center">
              {[0, 1, 2].map((dot) => (
                <span
                  key={dot}
                  className="size-2 rounded-full bg-rose-400/80 motion-safe:animate-pulse dark:bg-rose-400/70"
                  style={{ animationDelay: `${dot * 180}ms` }}
                />
              ))}
            </div>
          </div>

          {/* Occasion chips skeleton */}
          <div aria-hidden className="space-y-2.5">
            <div className="wishire-shimmer h-3.5 w-24 rounded-full bg-muted" />
            <div className="flex flex-wrap gap-2">
              {["w-24", "w-28", "w-24", "w-32", "w-24"].map((widthClass, i) => (
                <div
                  key={i}
                  className={cn(
                    "wishire-shimmer h-9 rounded-xl border",
                    widthClass,
                    i === 0
                      ? "border-rose-300/70 bg-rose-100/60 dark:border-rose-800/60 dark:bg-rose-950/40"
                      : "border-border/60 bg-muted/50",
                  )}
                />
              ))}
            </div>
          </div>

          {/* Template cards skeleton */}
          <div aria-hidden className="space-y-2.5">
            <div className="wishire-shimmer h-3.5 w-28 rounded-full bg-muted" />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[0, 1, 2].map((card) => (
                <div
                  key={card}
                  className={cn(
                    "rounded-2xl border p-2.5",
                    card === 0
                      ? "border-rose-300/70 bg-rose-50/40 dark:border-rose-800/60 dark:bg-rose-950/20"
                      : "border-border/60 bg-muted/25",
                    card === 2 && "hidden sm:block",
                  )}
                >
                  <div
                    className={cn(
                      "wishire-shimmer h-20 rounded-xl",
                      card === 0
                        ? "bg-gradient-to-br from-rose-200/60 via-pink-100/60 to-amber-100/50 dark:from-rose-900/40 dark:via-pink-900/30 dark:to-amber-900/20"
                        : "bg-muted/70",
                    )}
                  />
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <div className="wishire-shimmer h-3.5 w-2/3 rounded-full bg-muted" />
                    <div className="wishire-shimmer h-3.5 w-8 rounded-full bg-muted/70" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Form inputs skeleton */}
          <div aria-hidden className="grid gap-4 sm:grid-cols-2">
            {[0, 1, 2, 3].map((field) => (
              <div key={field} className="space-y-2">
                <div className="wishire-shimmer h-3.5 w-28 rounded-full bg-muted" />
                <div className="wishire-shimmer h-10 rounded-xl border border-border/60 bg-muted/45" />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Sticky Footer Skeleton ───────────────────── */}
      <div
        aria-hidden
        className="sticky bottom-0 z-30 -mx-4 border-t border-border/60 bg-background/90 backdrop-blur-md supports-[backdrop-filter]:bg-background/75"
      >
        <div className="flex items-center justify-between gap-3 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="wishire-shimmer h-9 w-24 rounded-lg border border-border/70 bg-muted/50" />
          <div className="wishire-shimmer hidden h-3.5 w-20 rounded-full bg-muted/70 sm:block" />
          <div className="wishire-shimmer h-9 w-24 rounded-lg bg-gradient-to-r from-rose-500/70 to-pink-600/70" />
        </div>
      </div>
    </div>
  );
};
