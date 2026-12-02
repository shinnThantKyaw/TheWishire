"use client";

import { useEffect, useRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

interface GifOpacityControlProps {
  /** Current opacity from 0 to 1. */
  opacity: number;
  onChange: (next: number) => void;
  /** Horizontal anchor for the popover so it stays within narrow mobile screens. */
  align?: "left" | "right" | "center";
}

const POPOVER_ALIGN: Record<"left" | "right" | "center", string> = {
  left: "left-0",
  right: "right-0",
  center: "left-1/2 -translate-x-1/2",
};

const PRESETS = [
  { label: "0%", value: 0 },
  { label: "30%", value: 0.3 },
  { label: "60%", value: 0.6 },
  { label: "100%", value: 1 },
];

/**
 * Compact recipient control to adjust or hide the floating music mascot GIF
 * so it never obscures content on mobile screens.
 */
export const GifOpacityControl = ({
  opacity,
  onChange,
  align = "left",
}: GifOpacityControlProps) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  const pct = Math.round(opacity * 100);
  const hidden = pct === 0;

  return (
    <div ref={containerRef} className="pointer-events-auto relative mt-0.5 flex justify-center">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={`Adjust GIF opacity (${pct}%)`}
        className={`inline-flex items-center gap-1 rounded-full border border-pink-200/80 bg-white/80 px-1.5 py-0.5 text-[10px] font-medium text-rose-700 shadow-xs backdrop-blur-sm transition-opacity hover:opacity-100 ${
          hidden && !open ? "opacity-55" : "opacity-75"
        }`}
      >
        {hidden ? (
          <EyeOff className="h-2.5 w-2.5 shrink-0" aria-hidden />
        ) : (
          <Eye className="h-2.5 w-2.5 shrink-0" aria-hidden />
        )}
        <span>{hidden ? "GIF" : `${pct}%`}</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="GIF opacity"
          className={`absolute bottom-full z-50 mb-1.5 w-44 rounded-xl border border-pink-200/80 bg-white/95 p-2.5 text-left text-slate-800 shadow-lg backdrop-blur-md ${POPOVER_ALIGN[align]}`}
        >
          <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium">
            <span>GIF opacity</span>
            <span className="tabular-nums text-rose-600">{pct}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={pct}
            aria-label="GIF opacity percentage"
            onChange={(e) => onChange(Number(e.target.value) / 100)}
            className="h-1.5 w-full cursor-pointer accent-pink-500"
          />
          <div className="mt-2 grid grid-cols-4 gap-1">
            {PRESETS.map((preset) => {
              const active = Math.abs(opacity - preset.value) < 0.03;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => onChange(preset.value)}
                  className={`rounded-md border px-1 py-0.5 text-[10px] font-medium transition-colors ${
                    active
                      ? "border-pink-500 bg-pink-50 text-pink-700"
                      : "border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
