"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

interface PreviewBannerProps {
  /** Editor route for this wish — fallback when there is no history to go back to. */
  editorHref: string;
  /** True when previewing an already-published wish (notice copy differs). */
  published?: boolean;
}

/**
 * Amber sticky strip shown above draft previews (?preview=1).
 *
 * "Back to editor" prefers history.back() (same-tab entry from the editor's
 * Preview button keeps its state) and falls back to the editor route when the
 * preview was opened in a fresh tab (publish step / dashboard list), where
 * history has nothing useful to go back to.
 */
export const PreviewBanner = ({
  editorHref,
  published = false,
}: PreviewBannerProps) => {
  const router = useRouter();

  const goBack = () => {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push(editorHref);
    }
  };

  return (
    <div
      role="note"
      className="sticky top-0 z-50 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 bg-amber-400 px-4 py-1.5 text-center text-xs font-semibold text-amber-950"
    >
      <button
        type="button"
        onClick={goBack}
        className="inline-flex min-h-6 items-center gap-1 rounded-md border border-amber-950/25 bg-amber-950/10 px-2.5 py-1 text-[11px] font-bold text-amber-950 transition-colors hover:bg-amber-950/20 focus-visible:ring-2 focus-visible:ring-amber-950/60 focus-visible:outline-none"
      >
        <ArrowLeft aria-hidden className="h-3 w-3" />
        Back to editor
      </button>
      <span>
        {published
          ? "Preview — you&apos;re viewing your published wish."
          : "Preview — this wish isn't published yet."}
      </span>
    </div>
  );
};
