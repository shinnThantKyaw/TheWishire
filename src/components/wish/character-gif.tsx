"use client";

import { useRef } from "react";
import { motion } from "motion/react";

import { copy } from "@/config/copy";
import type { CharacterGifConfig } from "@/types/wish";

interface CharacterGifProps extends CharacterGifConfig {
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

/**
 * CharacterGif — displays the animated music-companion GIF as a movable overlay.
 *
 * The recipient can drag the GIF anywhere inside the viewport so it never
 * blocks text or buttons while remaining clearly visible.
 */
export const CharacterGif = ({
  src,
  position,
  alt = copy.characterGif.defaultAlt,
  hasBottomNav = false,
  hasMusicPlayer = false,
  isMusicPlaying = true,
}: CharacterGifProps) => {
  const boundsRef = useRef<HTMLDivElement>(null);

  const bottomClass =
    position === "bottom-right" && hasMusicPlayer
      ? hasBottomNav
        ? "bottom-36"
        : "bottom-22"
      : "bottom-20";

  const shouldAnimate = !hasMusicPlayer || isMusicPlaying;

  return (
    <div
      ref={boundsRef}
      className="pointer-events-none fixed inset-3 z-30"
    >
      <motion.div
        drag
        dragConstraints={boundsRef}
        dragMomentum={false}
        dragElastic={0.05}
        whileDrag={{ scale: 1.06 }}
        title="Drag to move"
        aria-label={`${alt} — drag to move`}
        className={`pointer-events-auto fixed cursor-grab touch-none select-none active:cursor-grabbing ${bottomClass} ${horizontalClasses[position]}`}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.5, type: "spring", stiffness: 120 }}
      >
        <motion.img
          src={src}
          alt={alt}
          draggable={false}
          className="h-28 w-28 select-none object-contain sm:h-40 sm:w-40"
          style={{
            filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.12))",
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
      </motion.div>
    </div>
  );
};
