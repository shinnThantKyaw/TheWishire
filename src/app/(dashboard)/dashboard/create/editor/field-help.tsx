"use client";

import { useState, type KeyboardEvent } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Expand,
  Image as ImageIcon,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useBuilderText } from "@/lib/builder-text";
import { cn } from "@/lib/utils";

export interface FieldHelpScreenshot {
  /** Public path under `/ExampleScreenShots/...` */
  src: string;
  /** Optional short label shown beneath the screenshot and on its thumbnail. */
  label?: string;
  /** Optional Myanmar label when UI language is `my`. */
  labelMy?: string;
}

export type FieldHelpScreenshotInput = string | FieldHelpScreenshot;

interface FieldHelpProps {
  /** Dialog heading — usually the field label. */
  title: string;
  /** Explanation body — one short paragraph, plain language. */
  children: React.ReactNode;
  /** Optional example screenshot(s) showing how this field looks to the recipient. */
  screenshots?: FieldHelpScreenshotInput[];
}

const normalizeScreenshots = (
  items?: FieldHelpScreenshotInput[],
): FieldHelpScreenshot[] =>
  (items ?? []).map((item) => (typeof item === "string" ? { src: item } : item));

/**
 * The "?" affordance next to every builder field. Sits beside the Label
 * (never inside it — a button inside a label would also fire the
 * label's focus/click behavior on the input).
 *
 * Supports one or more preview screenshots with carousel controls,
 * interactive thumbnails, and click-to-zoom lightbox inspection.
 */
export const FieldHelp = ({ title, children, screenshots }: FieldHelpProps) => {
  const t = useBuilderText();
  const normalized = normalizeScreenshots(screenshots);
  const hasScreenshots = normalized.length > 0;
  const hasMultiple = normalized.length > 1;

  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});

  const safeIndex = activeIndex < normalized.length ? activeIndex : 0;
  const activeShot = normalized[safeIndex];
  const activeUrl = activeShot ? encodeURI(activeShot.src) : "";
  const activeLabel = activeShot
    ? activeShot.label && activeShot.labelMy
      ? t(activeShot.label, activeShot.labelMy)
      : activeShot.label ?? activeShot.labelMy
    : undefined;

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      setZoomed(false);
    } else {
      setActiveIndex(0);
    }
  };

  const goPrev = () => {
    if (!hasMultiple) return;
    setZoomed(false);
    setActiveIndex((prev) => (prev - 1 + normalized.length) % normalized.length);
  };

  const goNext = () => {
    if (!hasMultiple) return;
    setZoomed(false);
    setActiveIndex((prev) => (prev + 1) % normalized.length);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!hasMultiple) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goPrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goNext();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label={`Help for ${title}`}
            className="text-muted-foreground hover:text-rose-600 dark:hover:text-rose-400"
          />
        }
      >
        <CircleHelp aria-hidden className="size-3.5" />
      </DialogTrigger>

      <DialogContent
        onKeyDown={handleKeyDown}
        className={cn(
          "max-h-[90vh] overflow-y-auto",
          hasScreenshots ? "sm:max-w-lg" : "sm:max-w-sm",
        )}
      >
        <DialogHeader className="pr-6">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="leading-relaxed">
            {children}
          </DialogDescription>
        </DialogHeader>

        {open && hasScreenshots && activeShot && (
          <div className="space-y-3">
            {/* Showcase header bar */}
            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 font-medium text-foreground/80">
                <ImageIcon className="size-3.5 text-rose-500" aria-hidden />
                {t("Recipient preview", "လက်ခံသူမြင်ရမည့်ပုံစံ")}
              </span>
              <div className="flex items-center gap-2">
                {activeLabel && (
                  <span className="max-w-[200px] truncate rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-medium text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
                    {activeLabel}
                  </span>
                )}
                {hasMultiple && (
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold tabular-nums text-foreground/75">
                    {safeIndex + 1} / {normalized.length}
                  </span>
                )}
              </div>
            </div>

            {/* Preview frame */}
            <div className="group relative flex min-h-[220px] items-center justify-center overflow-hidden rounded-2xl border border-border/80 bg-gradient-to-b from-muted/50 via-muted/25 to-muted/50 p-3 shadow-inner">
              {failedSrcs[activeShot.src] ? (
                <div className="flex flex-col items-center gap-2 py-8 text-center text-xs text-muted-foreground">
                  <ImageIcon className="size-8 opacity-40" aria-hidden />
                  <span>{t("Preview unavailable", "ပုံပြသ၍မရပါ")}</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setZoomed(true)}
                  aria-label={t("Enlarge preview image", "ပုံကိုချဲ့ကြည့်မယ်")}
                  className="relative flex cursor-zoom-in items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 rounded-xl"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeUrl}
                    alt={activeLabel ? `${title} — ${activeLabel}` : title}
                    onError={() =>
                      setFailedSrcs((prev) => ({
                        ...prev,
                        [activeShot.src]: true,
                      }))
                    }
                    className="max-h-[50vh] w-auto max-w-full rounded-xl object-contain shadow-md ring-1 ring-black/10 transition-transform duration-200 group-hover:scale-[1.01] dark:ring-white/10"
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-[10px] font-medium text-white opacity-80 backdrop-blur-xs transition-opacity group-hover:opacity-100"
                  >
                    <Expand className="size-3" />
                    {t("Zoom", "ချဲ့ကြည့်")}
                  </span>
                </button>
              )}

              {hasMultiple && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label={t("Previous screenshot", "ရှေ့ပုံ")}
                    className="absolute left-2 top-1/2 -translate-y-1/2 flex size-8 items-center justify-center rounded-full border border-border/70 bg-background/90 text-foreground shadow-md backdrop-blur-xs transition-all hover:scale-105 hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                  >
                    <ChevronLeft className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label={t("Next screenshot", "နောက်ပုံ")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 flex size-8 items-center justify-center rounded-full border border-border/70 bg-background/90 text-foreground shadow-md backdrop-blur-xs transition-all hover:scale-105 hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                  >
                    <ChevronRight className="size-4" />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnail & label selector strip when multiple screenshots exist */}
            {hasMultiple && (
              <div
                className="flex items-center justify-center gap-2 overflow-x-auto py-1"
                role="tablist"
                aria-label={t("Example screenshots", "နမူနာပုံများ")}
              >
                {normalized.map((shot, idx) => {
                  const active = idx === safeIndex;
                  const labelText =
                    shot.label && shot.labelMy
                      ? t(shot.label, shot.labelMy)
                      : shot.label ?? shot.labelMy;
                  return (
                    <button
                      key={shot.src}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setZoomed(false);
                        setActiveIndex(idx);
                      }}
                      className={cn(
                        "group/thumb flex shrink-0 items-center gap-2 rounded-xl border p-1 pr-2.5 text-left transition-all",
                        active
                          ? "border-rose-500 bg-rose-50/80 shadow-xs dark:border-rose-500 dark:bg-rose-950/40"
                          : "border-border/70 bg-card hover:border-foreground/30",
                      )}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={encodeURI(shot.src)}
                        alt=""
                        className="h-9 w-7 shrink-0 rounded-md object-cover ring-1 ring-black/10"
                      />
                      <span
                        className={cn(
                          "max-w-[110px] truncate text-[11px] font-medium",
                          active ? "text-rose-700 dark:text-rose-300" : "text-muted-foreground",
                        )}
                      >
                        {labelText ?? `${idx + 1}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Expanded lightbox zoom overlay inside dialog */}
            {zoomed && !failedSrcs[activeShot.src] && (
              <div
                role="dialog"
                aria-label={t("Zoomed preview", "အကျယ်ချဲ့ကြည့်ရှုမှု")}
                onClick={() => setZoomed(false)}
                className="fixed inset-0 z-[60] flex cursor-zoom-out flex-col items-center justify-center gap-3 bg-black/85 p-4 backdrop-blur-sm"
              >
                <button
                  type="button"
                  onClick={() => setZoomed(false)}
                  aria-label={t("Close zoom", "ပိတ်မယ်")}
                  className="absolute top-4 right-4 flex size-9 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
                >
                  <X className="size-5" />
                </button>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeUrl}
                  alt={activeLabel ? `${title} — ${activeLabel}` : title}
                  className="max-h-[85vh] max-w-[92vw] rounded-2xl object-contain shadow-2xl"
                />
                {activeLabel && (
                  <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium text-white">
                    {activeLabel}
                  </span>
                )}
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
