"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import {
  Check,
  Clock,
  ExternalLink,
  Heart,
  Images,
  Link2,
  Loader2,
  Pencil,
  Search,
  Share2,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { occasions } from "@/config/occasions";
import { useBuilderText } from "@/lib/builder-text";
import { useLandingLanguage } from "@/components/landing/language-provider";
import { DASHBOARD_SYNC_CHANNEL } from "@/lib/wish-sync-client";
import { cn } from "@/lib/utils";

export interface WishSummary {
  id: string;
  title: string;
  occasion: string;
  recipientName: string;
  senderName: string;
  published: boolean;
  slug: string | null;
  updatedAt: string;
  mediaCount: number;
  colors: {
    primary: string;
    secondary: string;
    background: string;
    foreground: string;
  };
}

type StatusFilter = "all" | "published" | "draft";

const getOccasionMeta = (id: string) =>
  occasions.find((o) => o.id === id);

const formatDate = (iso: string, lang: "en" | "my"): string =>
  new Date(iso).toLocaleDateString(lang === "my" ? "en-GB" : "en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

/**
 * Dashboard wish cards: filter tabs, search, miniature live-themed wish
 * preview cards, quick share-link copy, open/preview, edit, and delete modal.
 */
export const WishList = ({ wishes }: { wishes: WishSummary[] }) => {
  const router = useRouter();
  const t = useBuilderText();
  const { lang } = useLandingLanguage();
  const reduceMotion = useReducedMotion();

  const [filter, setFilter] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [openingWishId, setOpeningWishId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmWish, setConfirmWish] = useState<WishSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const lastRefreshRef = useRef(0);

  // Reset opening indicator if a navigation is cancelled or stalls.
  useEffect(() => {
    if (!openingWishId) return;
    const timer = window.setTimeout(() => setOpeningWishId(null), 8000);
    return () => window.clearTimeout(timer);
  }, [openingWishId]);

  // Keep dashboard cards fresh when navigating back from Editor or across open tabs.
  useEffect(() => {
    const triggerRefresh = () => {
      const now = Date.now();
      if (now - lastRefreshRef.current < 1500) return;
      lastRefreshRef.current = now;
      router.refresh();
    };

    const handleVisible = () => {
      if (document.visibilityState === "visible") {
        triggerRefresh();
      }
    };

    window.addEventListener("focus", handleVisible);
    document.addEventListener("visibilitychange", handleVisible);

    let bc: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      try {
        bc = new BroadcastChannel(DASHBOARD_SYNC_CHANNEL);
        bc.onmessage = () => triggerRefresh();
      } catch {
        bc = null;
      }
    }

    return () => {
      window.removeEventListener("focus", handleVisible);
      document.removeEventListener("visibilitychange", handleVisible);
      bc?.close();
    };
  }, [router]);

  const counts = useMemo(() => {
    const published = wishes.filter((w) => w.published).length;
    return {
      all: wishes.length,
      published,
      draft: wishes.length - published,
    };
  }, [wishes]);

  const filteredWishes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return wishes.filter((wish) => {
      if (filter === "published" && !wish.published) return false;
      if (filter === "draft" && wish.published) return false;
      if (!q) return true;
      const occasion = getOccasionMeta(wish.occasion);
      return (
        wish.title.toLowerCase().includes(q) ||
        wish.recipientName.toLowerCase().includes(q) ||
        (occasion?.name.toLowerCase().includes(q) ?? false) ||
        (occasion?.myanmar?.includes(q) ?? false)
      );
    });
  }, [wishes, filter, query]);

  const handleConfirmDelete = async () => {
    if (!confirmWish) return;
    const target = confirmWish;
    setBusyId(target.id);
    setError(null);
    try {
      const res = await fetch(`/api/wishes/${target.id}`, { method: "DELETE" });
      if (!res.ok && res.status !== 204) {
        throw new Error(`Delete failed (${res.status})`);
      }
      setConfirmWish(null);
      router.refresh();
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error
          ? err.message
          : t("Could not delete wish.", "Wish ကို ဖျက်၍မရပါ။"),
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleCopy = async (wish: WishSummary) => {
    if (!wish.slug) return;
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/w/${wish.slug}`,
      );
      setCopiedId(wish.id);
      setTimeout(() => {
        setCopiedId((prev) => (prev === wish.id ? null : prev));
      }, 1800);
    } catch {
      setError(
        t(
          "Couldn't copy link to clipboard.",
          "လင့်ခ်ကို clipboard သို့ ကူးယူ၍မရပါ။",
        ),
      );
    }
  };

  const filterTabs: { id: StatusFilter; label: string; count: number }[] = [
    { id: "all", label: t("All", "အားလုံး"), count: counts.all },
    {
      id: "published",
      label: t("Published", "လွှင့်တင်ပြီး"),
      count: counts.published,
    },
    { id: "draft", label: t("Drafts", "မူကြမ်း"), count: counts.draft },
  ];

  return (
    <div className="space-y-6">
      {/* Toolbar: Filter tabs + Search */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="inline-flex w-fit items-center gap-1 rounded-full border border-border/70 bg-card/85 p-1 shadow-xs backdrop-blur-md"
          role="tablist"
          aria-label={t("Filter wishes", "Wish များ စစ်ထုတ်ရန်")}
        >
          {filterTabs.map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.id)}
                className={cn(
                  "relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                  active
                    ? "text-white"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="dashboard-filter-pill"
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 420, damping: 32 }
                    }
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-rose-500 to-pink-600 shadow-xs"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
                <span
                  className={cn(
                    "relative z-10 rounded-full px-1.5 py-0.2 text-[10px] tabular-nums",
                    active
                      ? "bg-white/20 text-white"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-68">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("Search wishes…", "Wish ရှာဖွေမယ်…")}
            className="h-9 rounded-full border-border/70 bg-card/85 pl-9 pr-8 text-xs shadow-xs backdrop-blur-md"
            aria-label={t("Search wishes", "Wish ရှာဖွေရန်")}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
              aria-label={t("Clear search", "ရှာဖွေမှု ရှင်းမယ်")}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-2.5 text-sm text-destructive"
        >
          {error}
        </div>
      )}

      {filteredWishes.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border/80 bg-card/60 px-6 py-12 text-center">
          <p className="text-sm font-medium text-foreground">
            {t(
              "No wishes match this filter.",
              "ရွေးချယ်ထားသော စစ်ထုတ်မှုနှင့် ကိုက်ညီသော Wish မရှိပါ။",
            )}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {t(
              "Try clearing your search or switching tabs.",
              "ရှာဖွေစာသားကို ရှင်းကြည့်ပါ သို့မဟုတ် အခြား tab သို့ ပြောင်းကြည့်ပါ။",
            )}
          </p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="mt-4 rounded-full"
            onClick={() => {
              setFilter("all");
              setQuery("");
            }}
          >
            {t("Show all wishes", "Wish အားလုံးပြန်ပြမယ်")}
          </Button>
        </div>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredWishes.map((wish, index) => {
            const occ = getOccasionMeta(wish.occasion);
            const occLabel =
              lang === "my"
                ? (occ?.myanmar ?? occ?.name ?? wish.occasion)
                : (occ?.name ?? wish.occasion);
            const isCopied = copiedId === wish.id;
            const previewHeadline = wish.recipientName
              ? lang === "my"
                ? `${wish.recipientName} အတွက်`
                : `For ${wish.recipientName}`
              : wish.title;

            return (
              <motion.li
                key={wish.id}
                initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: Math.min(index * 0.04, 0.24),
                  duration: 0.25,
                }}
                className="group relative flex flex-col overflow-hidden rounded-3xl border border-border/70 bg-card shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-rose-300/80 hover:shadow-2xl hover:shadow-rose-500/12 dark:hover:border-rose-800/70"
              >
                {/* Live-themed miniature invitation showcase header */}
                <div
                  className="relative flex h-40 flex-col justify-between overflow-hidden border-b border-border/50 p-3.5"
                  style={{
                    background: `radial-gradient(circle at 80% 15%, ${wish.colors.primary}38, transparent 58%), radial-gradient(circle at 18% 85%, ${wish.colors.secondary}38, transparent 55%), linear-gradient(155deg, ${wish.colors.background} 0%, ${wish.colors.secondary}1f 100%)`,
                  }}
                >
                  {/* Subtle texture pattern */}
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-0 opacity-[0.14]"
                    style={{
                      backgroundImage: `radial-gradient(circle at 1px 1px, ${wish.colors.foreground} 0.85px, transparent 0)`,
                      backgroundSize: "16px 16px",
                    }}
                  />

                  {/* Top corner pills (clean, minimal 2-badge header) */}
                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <span className="inline-flex max-w-[66%] items-center gap-1.5 truncate rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-zinc-900 shadow-xs backdrop-blur-md">
                      <span aria-hidden>{occ?.icon ?? "🎁"}</span>
                      <span className="truncate">{occLabel}</span>
                    </span>

                    <span
                      className={cn(
                        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-xs backdrop-blur-md",
                        wish.published
                          ? "bg-emerald-500/95 text-white"
                          : "bg-zinc-900/75 text-zinc-100",
                      )}
                    >
                      <span
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          wish.published
                            ? "bg-white motion-safe:animate-pulse"
                            : "bg-zinc-400",
                        )}
                      />
                      {wish.published
                        ? t("Live", "လွှင့်တင်ပြီး")
                        : t("Draft", "မူကြမ်း")}
                    </span>
                  </div>

                  {/* Stylized miniature wish-card preview framed inside cover */}
                  <div className="relative z-10 mt-2 flex items-end justify-center">
                    <div
                      className="w-[84%] translate-y-1.5 rounded-t-xl border border-b-0 px-3.5 py-2.5 shadow-lg transition-transform duration-500 group-hover:translate-y-0.5 group-hover:scale-[1.03]"
                      style={{
                        backgroundColor: wish.colors.background,
                        color: wish.colors.foreground,
                        borderColor: `${wish.colors.primary}38`,
                        boxShadow: `0 10px 25px -8px ${wish.colors.primary}40`,
                      }}
                    >
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1" aria-hidden>
                          <span
                            className="size-1.5 rounded-full"
                            style={{ backgroundColor: wish.colors.primary }}
                          />
                          <span
                            className="size-1.5 rounded-full"
                            style={{ backgroundColor: wish.colors.secondary }}
                          />
                          <span
                            className="size-1.5 rounded-full opacity-25"
                            style={{ backgroundColor: wish.colors.foreground }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Sparkles
                          className="h-3 w-3 shrink-0"
                          style={{ color: wish.colors.primary }}
                          aria-hidden
                        />
                        <p className="truncate text-xs font-bold">
                          {previewHeadline}
                        </p>
                      </div>

                      <div
                        className="mt-1.5 h-1 w-10 rounded-full"
                        style={{
                          background: `linear-gradient(90deg, ${wish.colors.primary}, ${wish.colors.secondary})`,
                        }}
                        aria-hidden
                      />
                    </div>
                  </div>
                </div>

                {/* Editorial Card Body */}
                <div className="flex flex-1 flex-col gap-3.5 p-5">
                  <div className="space-y-1.5">
                    <h2
                      className="truncate text-base font-bold tracking-tight text-foreground"
                      title={wish.title}
                    >
                      {wish.title}
                    </h2>

                    <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <Heart
                          className="h-3.5 w-3.5 shrink-0 fill-rose-500/15 text-rose-500"
                          aria-hidden
                        />
                        {wish.recipientName ? (
                          <span className="truncate font-medium text-foreground/80">
                            {lang === "my"
                              ? `${wish.recipientName} အတွက်`
                              : `For ${wish.recipientName}`}
                          </span>
                        ) : (
                          <span className="italic opacity-70">
                            {t("No recipient yet", "လက်ခံသူ မထည့်ရသေးပါ")}
                          </span>
                        )}
                      </div>

                      {wish.mediaCount > 0 && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-muted/70 px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                          <Images className="h-3 w-3" aria-hidden />
                          {wish.mediaCount}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Updated date + quick copy share link */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <Clock className="h-3 w-3 shrink-0" aria-hidden />
                      <span>
                        {lang === "my"
                          ? `${formatDate(wish.updatedAt, lang)}တွင် နောက်ဆုံးပြင်ထားသည်`
                          : `Updated ${formatDate(wish.updatedAt, lang)}`}
                      </span>
                    </div>

                    {wish.published && wish.slug && (
                      <button
                        type="button"
                        onClick={() => void handleCopy(wish)}
                        className={cn(
                          "flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-1.5 text-left text-[11px] font-mono transition-colors",
                          isCopied
                            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                            : "border-border/70 bg-muted/40 text-muted-foreground hover:border-rose-300/70 hover:bg-rose-50/60 hover:text-foreground dark:hover:bg-rose-950/30",
                        )}
                        aria-label={t(
                          `Copy link /w/${wish.slug}`,
                          `/w/${wish.slug} လင့်ခ်ကူးမယ်`,
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-1.5">
                          <Link2 className="h-3 w-3 shrink-0" aria-hidden />
                          <span className="truncate">/w/{wish.slug}</span>
                        </span>
                        <span className="shrink-0 font-sans text-[10px] font-semibold">
                          {isCopied
                            ? t("Copied!", "ကူးပြီး!")
                            : t("Copy", "ကူးမယ်")}
                        </span>
                      </button>
                    )}
                  </div>

                  {/* Action Footer */}
                  <div className="mt-auto flex items-center gap-2 border-t border-border/60 pt-3.5">
                    <Button
                      size="sm"
                      variant="outline"
                      className={cn(
                        "h-9 flex-1 rounded-xl font-medium transition-colors",
                        openingWishId === wish.id &&
                          "border-rose-300 bg-rose-50/70 text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300",
                      )}
                      render={
                        <Link
                          href={`/dashboard/create/${wish.id}`}
                          onClick={(e) => {
                            if (
                              e.metaKey ||
                              e.ctrlKey ||
                              e.shiftKey ||
                              e.altKey ||
                              e.button !== 0
                            ) {
                              return;
                            }
                            setOpeningWishId(wish.id);
                          }}
                        />
                      }
                    >
                      {openingWishId === wish.id ? (
                        <>
                          <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" aria-hidden />
                          {t("Opening…", "ဖွင့်နေသည်…")}
                        </>
                      ) : (
                        <>
                          <Pencil className="mr-1.5 h-3.5 w-3.5" aria-hidden />
                          {t("Edit", "ပြင်မယ်")}
                        </>
                      )}
                    </Button>

                    <Button
                      size="sm"
                      variant={wish.published ? "default" : "outline"}
                      className={cn(
                        "h-9 flex-1 rounded-xl font-medium",
                        wish.published &&
                          "border-0 bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-xs shadow-rose-500/20 hover:from-rose-600 hover:to-pink-700",
                      )}
                      render={
                        <a
                          href={
                            wish.published && wish.slug
                              ? `/w/${wish.slug}`
                              : `/w/${wish.slug ?? ""}?preview=1`
                          }
                          target="_blank"
                          rel="noreferrer"
                        />
                      }
                      disabled={!wish.slug}
                    >
                      <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                      {wish.published
                        ? t("Open", "ဖွင့်မယ်")
                        : t("Preview", "ကြည့်မယ်")}
                    </Button>

                    {wish.published && wish.slug && (
                      <Button
                        size="icon-sm"
                        variant="outline"
                        className="h-9 w-9 shrink-0 rounded-xl"
                        onClick={() => void handleCopy(wish)}
                        aria-label={`Copy share link for ${wish.title}`}
                        title={t("Copy share link", "လင့်ခ်ကူးမယ်")}
                      >
                        {isCopied ? (
                          <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <Share2 className="h-3.5 w-3.5" />
                        )}
                      </Button>
                    )}

                    <Button
                      size="icon-sm"
                      variant="ghost"
                      className="h-9 w-9 shrink-0 rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => setConfirmWish(wish)}
                      disabled={busyId === wish.id}
                      aria-label={`Delete ${wish.title}`}
                      title={t("Delete wish", "ဖျက်မယ်")}
                    >
                      {busyId === wish.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                    </Button>
                  </div>
                </div>
              </motion.li>
            );
          })}
        </ul>
      )}

      {/* Confirmation dialog for deletion */}
      <Dialog
        open={Boolean(confirmWish)}
        onOpenChange={(open) => {
          if (!open && busyId === null) setConfirmWish(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {t("Delete this wish?", "ဒီ Wish ကို ဖျက်မှာသေချာပါသလား?")}
            </DialogTitle>
            <DialogDescription>
              {confirmWish &&
                t(
                  `"${confirmWish.title}" and all of its media will be permanently removed. This cannot be undone.`,
                  `"${confirmWish.title}" နှင့် ၎င်းထဲရှိ ဓာတ်ပုံများအားလုံးကို အပြီးတိုင် ဖျက်ပစ်ပါမည်။ ပြန်ယူ၍မရပါ။`,
                )}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={busyId !== null}
              onClick={() => setConfirmWish(null)}
            >
              {t("Cancel", "မဖျက်တော့ပါ")}
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={busyId !== null}
              onClick={() => void handleConfirmDelete()}
            >
              {busyId !== null && (
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              )}
              {t("Delete permanently", "အပြီးတိုင်ဖျက်မယ်")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
