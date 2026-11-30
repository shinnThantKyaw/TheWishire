"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, Copy, Download, ExternalLink, Loader2, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBuilderText } from "@/lib/builder-text";
import {
  buildQrSvg,
  buildQrPngDataUrl,
  svgToDataUrl,
  qrFileName,
  QR_DESIGNS,
  DEFAULT_QR_DESIGN,
  type QrDesignId,
} from "@/lib/qr-design";
import { cn } from "@/lib/utils";
import { StepHeader } from "../step-header";
import type { StepProps } from "../types";

/**
 * Steps 8 — Preview + Publish (4.11/4.12).
 *
 * Preview opens /w/[slug]?preview=1 (owner-only, noindex). Publish runs
 * full server-side validation, flips the status, then reveals the share
 * card: link + copy + QR.
 */
export const PublishStep = ({ wish, onValidityChange, refreshWish }: StepProps) => {
  const t = useBuilderText();
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [qrDesign, setQrDesign] = useState<QrDesignId>(DEFAULT_QR_DESIGN);

  const shareUrl =
    typeof window !== "undefined" && wish.slug
      ? `${window.location.origin}/w/${wish.slug}`
      : null;

  useEffect(() => {
    onValidityChange(true);
  }, [onValidityChange]);

  // Synchronous SVG-based QR — no async effect needed.
  const qrSvgDataUrl = useMemo(() => {
    if (!wish.published || !shareUrl) return null;
    return svgToDataUrl(buildQrSvg(shareUrl, qrDesign));
  }, [wish.published, shareUrl, qrDesign]);

  const handlePublish = async () => {
    if (publishing) return;
    setPublishing(true);
    setError(null);
    try {
      const res = await fetch(`/api/wishes/${wish.id}/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publish: true }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
          issues?: unknown;
        };
        throw new Error(
          data.error ??
            t(`Publish failed (${res.status})`, `မျှဝေလို့မရဘူး (${res.status})`),
        );
      }
      refreshWish();
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : t("Publish failed", "မျှဝေလို့မရဘူး"));
    } finally {
      setPublishing(false);
    }
  };

  const handleUnpublish = async () => {
    setPublishing(true);
    setError(null);
    try {
      const res = await fetch(`/api/wishes/${wish.id}/publish`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publish: false }),
      });
      if (!res.ok)
        throw new Error(
          t(`Unpublish failed (${res.status})`, `မျှဝေမှုရပ်လို့မရဘူး (${res.status})`),
        );
      refreshWish();
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error ? err.message : t("Unpublish failed", "မျှဝေမှုရပ်လို့မရဘူး"),
      );
    } finally {
      setPublishing(false);
    }
  };

  // High-res PNG download — 1024px stays crisp when printed or shared.
  const downloadQr = async () => {
    if (!shareUrl) return;
    try {
      const pngDataUrl = await buildQrPngDataUrl(shareUrl, qrDesign, 1024);
      const link = document.createElement("a");
      link.href = pngDataUrl;
      link.download = qrFileName(wish.slug, qrDesign);
      link.click();
    } catch (err) {
      console.error("QR download failed:", err);
      setError(t("QR download failed — try again.", "QR ဒေါင်းလုဒ်လုပ်လို့မရဘူး။ ထပ်ကြိုးစားပါ။"));
    }
  };

  const copyLink = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setError(
        t(
          "Couldn't copy — select the link manually.",
          "ကော်ပီလုပ်လို့မရဘူး။ Link ကို ကိုယ်တိုင်ရွေးယူပါ။",
        ),
      );
    }
  };

  return (
    <div className="space-y-6">
      <StepHeader
        title={t("Preview & Publish", "အစမ်းကြည့်မယ်၊ မျှဝေမယ်")}
        description={t(
          "Preview how it looks before sharing. Once you are completely satisfied, publish and share it.",
          "မမျှဝေခင် အစမ်းကြည့်လို့ရပါတယ်။ စိတ်တိုင်းကျပြီဆိုရင် မျှဝေလိုက်ပါ။",
        )}
      />

      {/* ── Preview ─────────────────────────────────── */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4">
        <div>
          <h3 className="text-sm font-semibold">
            {t("Preview", "အစမ်းကြည့်မယ်")}
          </h3>
          <p className="text-xs text-muted-foreground">
            {t(
              "Preview the full experience before sharing — this private link can only be viewed by you.",
              "မမျှဝေခင်အစမ်းကြည့်လို့ရပါတယ်။ ဒီlinkကိုသင်တစ်ယောက်ပဲကြည့်လို့ရပါတယ်။",
            )}
          </p>
        </div>
        <Button
          variant="outline"
          render={
            <a href={`/w/${wish.slug ?? ""}?preview=1`} target="_blank" rel="noreferrer" />
          }
          disabled={!wish.slug}
        >
          <ExternalLink className="mr-1.5 h-4 w-4" />
          {t("Open preview", "အစမ်းကြိုကြည့်မယ်")}
        </Button>
      </section>

      {/* ── Publish ─────────────────────────────────── */}
      {!wish.published ? (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4">
          <div>
            <h3 className="text-sm font-semibold">
              {t("Publish", "မျှဝေမယ်")}
            </h3>
            <p className="text-xs text-muted-foreground">
              {t(
                "Once you are completely happy with everything, share the surprise with your loved one!",
                "အားလုံးစိတ်တိုင်းကျပြီဆိုရင် သင်ချစ်ရသူဆီကိုမျှဝေလိုက်ပါ။",
              )}
            </p>
          </div>
          <Button onClick={() => void handlePublish()} disabled={publishing}>
            {publishing ? (
              <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
            ) : (
              <Rocket className="mr-1.5 h-4 w-4" />
            )}
            {t("Publish wish", "မျှဝေမယ်")}
          </Button>
        </section>
      ) : (
        <section className="space-y-4 rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-900/50 dark:bg-green-950/30">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold text-green-800 dark:text-green-300">
                {t("Published 🎉", "မျှဝေလို့ရပါပြီ")}
              </h3>
              <p className="text-xs text-green-700/80 dark:text-green-400/80">
                {t(
                  "Send the link or QR code to the recipient — you can also print out the QR code to gift it in person!",
                  "လက်ခံမယ့်သူဆီ Link လေးကိုပို့လိုက်ပါ။ ဒါမှမဟုတ် QR code လေးကို ပို့လိုက်ပါ။ Print ထုတ်ပြီးပေးလည်းရပါတယ်။",
                )}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => void handleUnpublish()} disabled={publishing}>
              {t("Unpublish", "မျှဝေမှုရပ်မယ်")}
            </Button>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
            {qrSvgDataUrl && (
              <div className="flex shrink-0 flex-col items-center gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={qrSvgDataUrl}
                  alt="Share link QR code"
                  className={cn(
                    "h-44 w-44 object-contain transition-transform duration-200 hover:scale-105",
                    qrDesign === "classic"
                      ? "rounded-xl border bg-white p-2 shadow-sm"
                      : "drop-shadow-[0_8px_24px_rgba(233,30,99,0.22)]",
                  )}
                />

                {/* Design picker */}
                <div className="flex gap-1.5">
                  {QR_DESIGNS.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setQrDesign(d.id)}
                      aria-label={d.hint}
                      title={d.hint}
                      className={cn(
                        "rounded-md border px-2 py-0.5 text-xs font-medium transition-colors",
                        qrDesign === d.id
                          ? "border-pink-500 bg-pink-50 text-pink-700 dark:bg-pink-950/40 dark:text-pink-300"
                          : "border-muted text-muted-foreground hover:border-foreground/40 hover:text-foreground",
                      )}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void downloadQr()}
                >
                  <Download className="mr-1.5 h-4 w-4" />
                  {t("Download QR", "QR ဒေါင်းလုဒ်")}
                </Button>
              </div>
            )}
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center gap-2 rounded-md border bg-background px-3 py-2">
                <input
                  readOnly
                  value={shareUrl ?? ""}
                  aria-label="Share link"
                  className="min-w-0 flex-1 bg-transparent text-sm outline-none"
                  onFocus={(e) => e.currentTarget.select()}
                />
                <button
                  type="button"
                  onClick={() => void copyLink()}
                  aria-label="Copy share link"
                  className="rounded p-1.5 text-muted-foreground hover:text-foreground"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-green-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </button>
              </div>
              <Button
                size="sm"
                render={
                  <a href={`/w/${wish.slug ?? ""}`} target="_blank" rel="noreferrer" />
                }
              >
                <ExternalLink className="mr-1.5 h-4 w-4" />
                {t("Open live wish", "wish ကိုဖွင့်ကြည့်မယ်။")}
              </Button>
            </div>
          </div>
        </section>
      )}

      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
};
