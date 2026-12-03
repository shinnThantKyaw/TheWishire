"use client";

import { copy } from "@/config/copy";
import type { CharacterGifConfig } from "@/types/wish";
import { DraggableMascotGif } from "./draggable-mascot-gif";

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

const bubbleAlign: Record<CharacterGifConfig["position"], "left" | "right" | "center"> = {
  "bottom-left": "left",
  "bottom-right": "right",
  "center-bottom": "center",
};

/**
 * CharacterGif — displays the creator-chosen music-companion GIF as a movable
 * overlay with a gentle first-visit drag hint for the recipient.
 */
export const CharacterGif = ({
  src,
  position = "bottom-right",
  alt = copy.characterGif.defaultAlt,
  hasBottomNav = false,
  hasMusicPlayer = false,
  isMusicPlaying = true,
}: CharacterGifProps) => {
  const bottomClass =
    position === "bottom-right" && hasMusicPlayer
      ? hasBottomNav
        ? "bottom-36"
        : "bottom-22"
      : "bottom-20";

  return (
    <DraggableMascotGif
      src={src}
      alt={alt}
      positionClass={`${bottomClass} ${horizontalClasses[position]}`}
      align={bubbleAlign[position]}
      animateSway={!hasMusicPlayer || isMusicPlaying}
    />
  );
};
