"use client";

import { useState } from "react";
import { copy } from "@/config/copy";
import type { WonReward } from "@/types/experience";
import type { GiftChapterConfig } from "@/types/wish";
import { SpinWheelGame } from "./spin-wheel-game";
import { GiftBoxPickingGame } from "./gift-box-picking-game";

/**
 * Orchestrates bonus games in the Gift chapter ("mini-game" sub-screen):
 * - Spin Wheel only (including default fallback when neither is explicitly configured)
 * - Mystery Gift Box Picking only
 * - Both Spin Wheel AND Gift Box Picking sequentially or via top switcher pills
 */
export const BonusMiniGames = ({
  config,
  senderName,
  onComplete,
  onWin,
  initialRemaining,
  onSpinRemainingChange,
  onGiftBoxRemainingChange,
  primaryColor,
  foregroundColor,
}: {
  config?: GiftChapterConfig;
  senderName?: string;
  onComplete: () => void;
  onWin: (won: WonReward) => void;
  initialRemaining?: number | null;
  onSpinRemainingChange?: (remaining: number) => void;
  onGiftBoxRemainingChange?: (remaining: number) => void;
  primaryColor: string;
  foregroundColor: string;
}) => {
  const hasGiftBox = Boolean(
    config?.giftBoxPicking && config.giftBoxPicking.boxes.length > 0,
  );
  const hasSpinWheel = Boolean(config?.miniGame) || !hasGiftBox;

  const [activeGame, setActiveGame] = useState<"spin" | "gift-box">(() =>
    hasSpinWheel ? "spin" : "gift-box",
  );

  const resolvedGame =
    activeGame === "spin" && !hasSpinWheel
      ? "gift-box"
      : activeGame === "gift-box" && !hasGiftBox
        ? "spin"
        : activeGame;

  return (
    <div className="flex w-full flex-col items-center">
      {hasSpinWheel && hasGiftBox && (
        <div
          className="mb-3 inline-flex items-center gap-1 rounded-full border p-1 backdrop-blur-sm"
          style={{
            borderColor: `${primaryColor}30`,
            background: "rgba(255,255,255,0.68)",
          }}
        >
          <button
            type="button"
            onClick={() => setActiveGame("spin")}
            className="rounded-full px-3.5 py-1 text-xs font-semibold transition-all"
            style={{
              background: resolvedGame === "spin" ? primaryColor : "transparent",
              color: resolvedGame === "spin" ? "#FFFFFF" : foregroundColor,
            }}
          >
            🎡 Spin Wheel
          </button>
          <button
            type="button"
            onClick={() => setActiveGame("gift-box")}
            className="rounded-full px-3.5 py-1 text-xs font-semibold transition-all"
            style={{
              background: resolvedGame === "gift-box" ? primaryColor : "transparent",
              color: resolvedGame === "gift-box" ? "#FFFFFF" : foregroundColor,
            }}
          >
            🎁 Gift Boxes
          </button>
        </div>
      )}

      {resolvedGame === "spin" && (
        <SpinWheelGame
          config={config}
          senderName={senderName}
          onComplete={hasGiftBox ? () => setActiveGame("gift-box") : onComplete}
          onWin={onWin}
          initialRemaining={initialRemaining}
          onRemainingChange={onSpinRemainingChange}
          primaryColor={primaryColor}
          foregroundColor={foregroundColor}
          nextButtonLabel={
            hasGiftBox ? copy.chapters.gift.nextGiftBoxesCta : undefined
          }
        />
      )}

      {resolvedGame === "gift-box" && config?.giftBoxPicking && (
        <GiftBoxPickingGame
          config={config.giftBoxPicking}
          senderName={senderName}
          onComplete={onComplete}
          onWin={onWin}
          onRemainingChange={onGiftBoxRemainingChange}
          primaryColor={primaryColor}
          foregroundColor={foregroundColor}
        />
      )}
    </div>
  );
};
