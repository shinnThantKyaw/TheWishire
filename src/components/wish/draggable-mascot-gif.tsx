"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Eye, EyeOff, Move, X } from "lucide-react";

import { copy } from "@/config/copy";

const HINT_STORAGE_KEY = "wishire-gif-move-hint-dismissed-v1";
const HINT_SHOW_DELAY_MS = 450;

interface DraggableMascotGifProps {
  src: string;
  alt: string;
  /** Fixed corner/edge placement classes for initial position. */
  positionClass: string;
  /** Alignment for the onboarding speech bubble so it stays within narrow mobile screens. */
  align: "left" | "right" | "center";
  /** Gentle sway/bounce animation while music is active. */
  animateSway?: boolean;
  /** Decorative mascot (e.g. default violin player) can hide image from screen readers. */
  imgAriaHidden?: boolean;
}

const BUBBLE_ALIGN: Record<"left" | "right" | "center", string> = {
  left: "left-0",
  right: "right-0",
  center: "left-1/2 -translate-x-1/2",
};

const TAIL_ALIGN: Record<"left" | "right" | "center", string> = {
  left: "left-7",
  right: "right-7",
  center: "left-1/2 -translate-x-1/2",
};

/**
 * DraggableMascotGif — shared floating, viewport-constrained draggable GIF
 * with an interactive speech-bubble callout letting recipients know they can
 * move it anywhere on the screen. Dismisses as soon as the recipient drags
 * the GIF or taps close.
 */
export const DraggableMascotGif = ({
  src,
  alt,
  positionClass,
  align,
  animateSway = true,
  imgAriaHidden = false,
}: DraggableMascotGifProps) => {
  const boundsRef = useRef<HTMLDivElement>(null);
  const [showHint, setShowHint] = useState(false);
  const [hiddenByViewer, setHiddenByViewer] = useState(false);

  const dismissHint = () => {
    setShowHint(false);
    try {
      window.sessionStorage.setItem(HINT_STORAGE_KEY, "1");
    } catch {
      // Ignore storage errors in restricted contexts
    }
  };

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(HINT_STORAGE_KEY) === "1") return;
    } catch {
      // Ignore storage errors and show hint normally
    }

    const showTimer = setTimeout(() => setShowHint(true), HINT_SHOW_DELAY_MS);
    return () => clearTimeout(showTimer);
  }, []);

  if (hiddenByViewer) {
    return (
      <div className={`pointer-events-auto fixed z-[45] ${positionClass}`}>
        <button
          type="button"
          onClick={() => setHiddenByViewer(false)}
          aria-label="Show GIF"
          title="Show GIF"
          className="flex h-9 items-center gap-1.5 rounded-full border border-rose-200/80 bg-white/90 px-3 text-xs font-medium text-rose-600 shadow-md backdrop-blur-sm transition-transform hover:scale-105 active:scale-95"
        >
          <Eye className="h-3.5 w-3.5" aria-hidden />
          <span>GIF</span>
        </button>
      </div>
    );
  }

  return (
    <div ref={boundsRef} className="pointer-events-none fixed inset-3 z-[45]">
      <motion.div
        drag
        dragConstraints={boundsRef}
        dragMomentum={false}
        dragElastic={0.05}
        whileDrag={{ scale: 1.06 }}
        onDragStart={() => {
          if (showHint) dismissHint();
        }}
        title={copy.characterGif.dragHintTitle}
        aria-label={copy.characterGif.dragAriaLabel}
        className={`group pointer-events-auto fixed cursor-grab touch-none select-none active:cursor-grabbing ${positionClass}`}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.45, type: "spring", stiffness: 130 }}
      >
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => {
            dismissHint();
            setHiddenByViewer(true);
          }}
          aria-label="Hide GIF"
          title="Hide GIF"
          className="absolute -right-1 -top-1 z-10 flex h-6 w-6 items-center justify-center rounded-full border border-rose-200/80 bg-white/90 text-slate-500 shadow-sm transition-colors hover:bg-rose-50 hover:text-rose-600"
        >
          <EyeOff className="h-3.5 w-3.5" aria-hidden />
        </button>
        {/* Onboarding speech-bubble callout */}
        <AnimatePresence>
          {showHint && (
            <motion.div
              role="status"
              initial={{ opacity: 0, y: 8, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 260, damping: 22 }}
              onPointerDown={(e) => e.stopPropagation()}
              className={`absolute bottom-full mb-3 w-60 rounded-2xl border border-rose-200/90 bg-white/95 px-3.5 py-3 text-left text-slate-800 shadow-[0_12px_32px_-8px_rgba(244,63,94,0.3)] backdrop-blur-md sm:w-64 ${BUBBLE_ALIGN[align]}`}
            >
              <div className="flex items-start gap-2.5">
                <motion.span
                  animate={{ x: [0, 2, -2, 0] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                  className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600"
                >
                  <Move className="h-3.5 w-3.5" aria-hidden />
                </motion.span>
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="text-xs font-bold tracking-tight text-rose-600">
                    {copy.characterGif.dragHintTitle}
                  </p>
                  <p className="text-xs leading-relaxed text-slate-700">
                    {copy.characterGif.dragHintBody}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={dismissHint}
                  aria-label={copy.characterGif.dismissHintAria}
                  className="-mr-1.5 -mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-rose-50 hover:text-slate-700"
                >
                  <X className="h-4 w-4" aria-hidden />
                </button>
              </div>
              {/* Speech-bubble pointer tail */}
              <span
                aria-hidden
                className={`absolute -bottom-1.5 h-3 w-3 rotate-45 border-b border-r border-rose-200/90 bg-white/95 ${TAIL_ALIGN[align]}`}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <motion.img
          src={src}
          alt={imgAriaHidden ? "" : alt}
          aria-hidden={imgAriaHidden || undefined}
          draggable={false}
          className="h-28 w-28 select-none object-contain sm:h-40 sm:w-40"
          style={{
            filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.12))",
          }}
          animate={
            animateSway
              ? {
                  y: [0, -6, 0, -3, 0],
                  rotate: [-2, 2, -2],
                }
              : { y: 0, rotate: 0 }
          }
          transition={
            animateSway
              ? {
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
              : { duration: 0.3 }
          }
        />
      </motion.div>
    </div>
  );
};
