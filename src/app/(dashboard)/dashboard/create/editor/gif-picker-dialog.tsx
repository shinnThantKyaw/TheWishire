"use client";

import { useEffect, useState } from "react";
import {
  ExternalLink,
  Link2,
  Loader2,
  Search,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { CHARACTER_GIFS } from "@/config/character-gifs";
import { useBuilderText } from "@/lib/builder-text";
import { cn } from "@/lib/utils";
import type { TenorGifResult } from "@/app/api/gifs/search/route";

type PickerTab = "library" | "tenor" | "paste";

const QUICK_TENOR_TAGS = [
  "Bubu Dudu",
  "Cute Love",
  "Warm Hug",
  "Happy Birthday",
  "Kiss",
  "Miss You",
  "Celebration",
];

interface GifPickerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentUrl?: string;
  onSelect: (selection: { url: string; alt?: string }) => void;
}

/**
 * Reusable modal GIF picker supporting:
 * 1. Bundled cute GIF library (instant, offline-safe)
 * 2. Live Tenor search via /api/gifs/search (when TENOR_API_KEY is set)
 * 3. Pasting any Tenor page link or direct .gif/.webp URL via /api/gifs/resolve
 */
export const GifPickerDialog = ({
  open,
  onOpenChange,
  currentUrl,
  onSelect,
}: GifPickerDialogProps) => {
  const t = useBuilderText();
  const [tab, setTab] = useState<PickerTab>("library");

  // Tenor search state
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<TenorGifResult[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [tenorConfigured, setTenorConfigured] = useState<boolean | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  // Paste URL state
  const [pasteInput, setPasteInput] = useState("");
  const [resolving, setResolving] = useState(false);
  const [resolveError, setResolveError] = useState<string | null>(null);
  const [resolvedGif, setResolvedGif] = useState<{
    url: string;
    title?: string;
  } | null>(null);

  const runSearch = async (searchTerm: string, pos?: string) => {
    setSearching(true);
    setSearchError(null);
    try {
      const params = new URLSearchParams();
      if (searchTerm.trim()) params.set("q", searchTerm.trim());
      if (pos) params.set("pos", pos);
      const res = await fetch(`/api/gifs/search?${params.toString()}`);
      const data = (await res.json()) as {
        configured?: boolean;
        results?: TenorGifResult[];
        next?: string | null;
        error?: string;
      };

      setTenorConfigured(data.configured ?? false);
      if (!res.ok) {
        setSearchError(
          data.error ??
            t("Could not load Tenor GIFs.", "Tenor GIF များ ခေါ်ယူမရပါ။"),
        );
        return;
      }

      const incoming = data.results ?? [];
      setResults((prev) => (pos ? [...prev, ...incoming] : incoming));
      setNextCursor(data.next ?? null);
    } catch {
      setSearchError(
        t("Network error while searching Tenor.", "Tenor ရှာဖွေရာတွင် ချိတ်ဆက်မှု မအောင်မြင်ပါ။"),
      );
    } finally {
      setSearching(false);
    }
  };

  // Auto-load featured Tenor GIFs / check key availability when opening Tenor tab
  useEffect(() => {
    if (open && tab === "tenor" && tenorConfigured === null && !searching) {
      void runSearch("");
    }
  }, [open, tab, tenorConfigured, searching]);

  // Reset transient paste state when reopened
  useEffect(() => {
    if (!open) {
      setResolveError(null);
    }
  }, [open]);

  const handleResolveUrl = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!pasteInput.trim() || resolving) return;
    setResolving(true);
    setResolveError(null);
    setResolvedGif(null);
    try {
      const res = await fetch("/api/gifs/resolve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: pasteInput.trim() }),
      });
      const data = (await res.json()) as {
        url?: string;
        title?: string;
        error?: string;
      };
      if (!res.ok || !data.url) {
        setResolveError(
          data.error ??
            t("Could not load GIF from that link.", "ထိုလင့်ခ်မှ GIF ရယူမရပါ။"),
        );
        return;
      }
      setResolvedGif({ url: data.url, title: data.title });
    } catch {
      setResolveError(
        t("Network error — please try again.", "ချိတ်ဆက်မှု မအောင်မြင်ပါ — ထပ်ကြိုးစားပါ။"),
      );
    } finally {
      setResolving(false);
    }
  };

  const pickAndClose = (url: string, alt?: string) => {
    onSelect({ url, alt });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[88vh] flex flex-col gap-3 overflow-hidden">
        <DialogHeader>
          <DialogTitle>{t("Choose a GIF", "GIF ရွေးမယ်")}</DialogTitle>
          <DialogDescription>
            {t(
              "Pick from our cute collection, search Tenor, or paste any Tenor link or GIF URL.",
              "အဆင်သင့် GIF များထဲမှ ရွေးပါ၊ Tenor တွင် ရှာပါ၊ သို့မဟုတ် Tenor link / GIF URL ထည့်ပါ။",
            )}
          </DialogDescription>
        </DialogHeader>

        {/* ── Tabs ───────────────────────────────────── */}
        <div className="flex flex-wrap gap-1.5 border-b pb-2.5">
          <button
            type="button"
            onClick={() => setTab("library")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
              tab === "library"
                ? "bg-pink-600 text-white"
                : "bg-muted text-muted-foreground hover:text-foreground",
            )}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {t("Cute Library", "အဆင်သင့် GIF များ")}
          </button>
          <button
            type="button"
            onClick={() => setTab("tenor")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
              tab === "tenor"
                ? "bg-pink-600 text-white"
                : "bg-muted text-muted-foreground hover:text-foreground",
            )}
          >
            <Search className="h-3.5 w-3.5" />
            {t("Search Tenor", "Tenor ရှာမယ်")}
          </button>
          <button
            type="button"
            onClick={() => setTab("paste")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
              tab === "paste"
                ? "bg-pink-600 text-white"
                : "bg-muted text-muted-foreground hover:text-foreground",
            )}
          >
            <Link2 className="h-3.5 w-3.5" />
            {t("Paste Tenor / GIF Link", "Tenor Link ထည့်မယ်")}
          </button>
        </div>

        {/* ── Tab Content ────────────────────────────── */}
        <div className="min-h-0 flex-1 overflow-y-auto pr-1">
          {tab === "library" && (
            <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
              {CHARACTER_GIFS.map((gif) => {
                const active = currentUrl === gif.src;
                return (
                  <button
                    key={gif.id}
                    type="button"
                    onClick={() => pickAndClose(gif.src, gif.title)}
                    className={cn(
                      "group overflow-hidden rounded-lg border-2 p-1.5 text-left transition-all hover:border-pink-400",
                      active
                        ? "border-pink-500 bg-pink-50/50 dark:bg-pink-950/30"
                        : "border-border",
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={gif.src}
                      alt={gif.title}
                      loading="lazy"
                      className="aspect-square w-full rounded object-contain"
                    />
                    <span className="mt-1 block truncate text-[11px] font-medium text-muted-foreground group-hover:text-foreground">
                      {gif.title}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {tab === "tenor" && (
            <div className="space-y-3">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void runSearch(query);
                }}
                className="flex gap-2"
              >
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t(
                    "Search Tenor GIFs (e.g. bubu dudu, cute hug)…",
                    "Tenor GIF ရှာရန် (ဥပမာ- bubu dudu, cute hug)…",
                  )}
                />
                <Button type="submit" size="sm" disabled={searching}>
                  {searching ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Search className="h-4 w-4" />
                  )}
                </Button>
              </form>

              <div className="flex flex-wrap gap-1.5">
                {QUICK_TENOR_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => {
                      setQuery(tag);
                      void runSearch(tag);
                    }}
                    className="rounded-full border px-2.5 py-0.5 text-[11px] text-muted-foreground transition-colors hover:border-pink-400 hover:text-foreground"
                  >
                    {tag}
                  </button>
                ))}
              </div>

              {tenorConfigured === false && (
                <div className="space-y-3 rounded-lg border border-dashed bg-muted/30 p-4 text-center">
                  <p className="text-sm font-medium">
                    {t(
                      "Tenor search isn't connected yet (no TENOR_API_KEY configured)",
                      "Tenor search API key မထည့်ရသေးပါ (TENOR_API_KEY)",
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {t(
                      "No worries! You can browse tenor.com, copy any GIF link (or image URL), and paste it directly — it works right away without an API key.",
                      "စိတ်မပူပါနဲ့! tenor.com မှာ ကြိုက်တဲ့ GIF ကို ရှာပြီး link ကို ကော်ပီယူကာ တိုက်ရိုက် paste လုပ်သုံးနိုင်ပါတယ်။",
                    )}
                  </p>
                  <div className="flex flex-wrap justify-center gap-2 pt-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      render={
                        <a
                          href="https://tenor.com/search/cute-love-gifs"
                          target="_blank"
                          rel="noreferrer"
                        />
                      }
                    >
                      <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                      {t("Browse Tenor.com", "Tenor.com ဖွင့်ကြည့်မယ်")}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => setTab("paste")}
                    >
                      <Link2 className="mr-1.5 h-3.5 w-3.5" />
                      {t("Paste Tenor Link", "Tenor Link ထည့်မယ်")}
                    </Button>
                  </div>
                </div>
              )}

              {searchError && (
                <p className="text-xs text-destructive" role="alert">
                  {searchError}
                </p>
              )}

              {tenorConfigured && results.length > 0 && (
                <>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {results.map((gif) => (
                      <button
                        key={gif.id}
                        type="button"
                        onClick={() => pickAndClose(gif.gifUrl, gif.title)}
                        className="group overflow-hidden rounded-lg border bg-muted/20 transition-all hover:border-pink-500"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={gif.previewUrl}
                          alt={gif.title}
                          loading="lazy"
                          className="h-32 w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] text-muted-foreground">
                      Powered by Tenor
                    </span>
                    {nextCursor && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={searching}
                        onClick={() => void runSearch(query, nextCursor)}
                      >
                        {searching && (
                          <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                        )}
                        {t("Load more", "ထပ်ကြည့်မယ်")}
                      </Button>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {tab === "paste" && (
            <div className="space-y-4">
              <div className="rounded-lg border bg-muted/20 p-3 text-xs text-muted-foreground space-y-1.5">
                <p className="font-medium text-foreground">
                  {t("How to add a GIF from Tenor.com:", "Tenor.com မှ GIF ထည့်နည်း:")}
                </p>
                <ol className="list-decimal pl-4 space-y-1">
                  <li>
                    {t(
                      "Find any cute GIF on tenor.com (e.g. search 'bubu dudu' or 'cute love').",
                      "tenor.com မှာ ကြိုက်တဲ့ GIF ချစ်စရာလေး ရှာပါ။",
                    )}
                  </li>
                  <li>
                    {t(
                      "Copy the page URL (tenor.com/view/...) or right-click → 'Copy image address'.",
                      "Page link (tenor.com/view/...) သို့မဟုတ် ပုံပေါ် right-click နှိပ်ပြီး 'Copy image address' ယူပါ။",
                    )}
                  </li>
                  <li>
                    {t(
                      "Paste the link below and click Load GIF.",
                      "အောက်ကအကွက်မှာ paste ချပြီး Load GIF ကိုနှိပ်ပါ။",
                    )}
                  </li>
                </ol>
                <a
                  href="https://tenor.com/search/cute-gifs"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 pt-1 font-medium text-pink-600 hover:underline dark:text-pink-400"
                >
                  <ExternalLink className="h-3 w-3" />
                  {t("Open Tenor.com in a new tab", "Tenor.com ကို tab အသစ်ဖြင့်ဖွင့်မယ်")}
                </a>
              </div>

              <form onSubmit={handleResolveUrl} className="flex gap-2">
                <Input
                  value={pasteInput}
                  onChange={(e) => setPasteInput(e.target.value)}
                  placeholder="https://tenor.com/view/... or https://media.tenor.com/...gif"
                />
                <Button type="submit" disabled={resolving || !pasteInput.trim()}>
                  {resolving ? (
                    <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                  ) : null}
                  {t("Load GIF", "GIF စစ်မယ်")}
                </Button>
              </form>

              {resolveError && (
                <p className="text-xs text-destructive" role="alert">
                  {resolveError}
                </p>
              )}

              {resolvedGif && (
                <div className="space-y-3 rounded-lg border p-4 text-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={resolvedGif.url}
                    alt={resolvedGif.title ?? "Selected GIF"}
                    onError={() =>
                      setResolveError(
                        t(
                          "That image URL failed to display — try copying the direct image address from Tenor.",
                          "ထိုပုံ link ကို ပြသမရပါ — Tenor မှ direct image address ကို ကော်ပီယူကြည့်ပါ။",
                        ),
                      )
                    }
                    className="mx-auto max-h-48 rounded-lg object-contain"
                  />
                  <div className="flex justify-center gap-2">
                    <Button
                      type="button"
                      onClick={() =>
                        pickAndClose(resolvedGif.url, resolvedGif.title)
                      }
                    >
                      {t("Use this GIF", "ဒီ GIF ကိုသုံးမယ်")}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
