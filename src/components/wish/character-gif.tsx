"use client";

import { useState } from "react";
import { motion } from "motion/react";

import { copy } from "@/config/copy";
import type { CharacterGifConfig } from "@/types/wish";
import { GifOpacityControl } from "./gif-opacity-control";

interface CharacterGifProps extends CharacterGifConfig {
  /** Controlled opacity (0..1) managed by orchestrator so it persists across phases. */
  opacity?: number;
  onOpacityChange?: (next: number) => void;
  /** Shift up when click-through bottom navigation bar is visible. */
  hasBottomNav?: boolean;
  /** Avoid colliding with the bottom-right MusicPlayer toggle when both sit bottom-right. */
  hasMusicPlayer?: boolean;
  /** When false (and music is present), keeps the mascot calm instead of bouncing. */
  isMusicPlaying?: boolean;
}

const horizontalClasses: Record<CharacterGifConfig["position"], string> = {
  "bottom-left": "left-3 sm:left-6",
  "bottom-right": "right-4 sm:right-6",
  "center-bottom": "left-1/2 -translate-x-1/2",
};

const popoverAlign: Record<CharacterGifConfig["position"], "left" | "right" | "center"> = {
  "bottom-left": "left",
  "bottom-right": "right",
  "center-bottom": "center",
};

/**
 * CharacterGif — displays the animated music-companion GIF as a compact floating overlay.
 *
 * Sized delicately for mobile viewports and paired with a tiny opacity control so the
 * recipient can fade or hide it at any time without blocking underlying content.
 */
export const CharacterGif = ({
  src,
  position,
  alt = copy.characterGif.defaultAlt,
  opacity,
  onOpacityChange,
  hasBottomNav = false,
  hasMusicPlayer = false,
  isMusicPlaying = true,
}: CharacterGifProps) => {
  const [localOpacity, setLocalOpacity] = useState(0.9);
  const effectiveOpacity = opacity ?? localOpacity;
  const handleOpacityChange = onOpacityChange ?? setLocalOpacity;

  const bottomClass =
    position === "bottom-right" && hasMusicPlayer
      ? hasBottomNav
        ? "bottom-36"
        : "bottom-22"
      : hasBottomNav
        ? "bottom-20"
        : "bottom-4 sm:bottom-6";

  const hidden = Math.round(effectiveOpacity * 100) === 0;
  const shouldAnimate = !hidden && (!hasMusicPlayer || isMusicPlaying);

  return (
    <motion.div
      className={`pointer-events-none fixed z-30 flex flex-col items-center ${bottomClass} ${horizontalClasses[position]}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6, duration: 0.5, type: "spring", stiffness: 120 }}
    >
      {!hidden && (
        <motion.img
          src={src}
          alt={alt}
          draggable={false}
          className="h-14 w-14 select-none object-contain transition-opacity duration-200 sm:h-20 sm:w-20"
          style={{
            opacity: effectiveOpacity,
            filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.1))",
          }}
          animate={
            shouldAnimate
              ? {
                  y: [0, -6, 0, -3, 0],
                  rotate: [-2, 2, -2],
                }
              : { y: 0, rotate: 0 }
          }
          transition={
            shouldAnimate
              ? {
                  duration: 4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }
              : { duration: 0.3 }
          }
        />
      )}

      <GifOpacityControl
        opacity={effectiveOpacity}
        onChange={handleOpacityChange}
        align={popoverAlign[position]}
      />
    </motion.div>
  );
};
