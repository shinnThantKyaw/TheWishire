import type { StageConfig, AnimationType } from "@/types/template";

export interface StageOptions {
  startActionType?: "candles" | "tap" | "none";
  candleCount?: number;
  openMethod?: "tap" | "ribbon-cut";
  openingAnimation?: AnimationType;
  closingStyle?: string;
  miniGameType?: string;
}

/**
 * Standard 11-screen stage sequence builder for templates.
 * Produces clean, type-safe stage configs matching the Phase 2 redesign.
 */
export function createStandardStages(options: StageOptions = {}): StageConfig[] {
  const {
    startActionType = "candles",
    candleCount = 3,
    openMethod = "tap",
    openingAnimation = "confetti",
    closingStyle = "warm-wishes",
    miniGameType = "spin-wheel",
  } = options;

  return [
    {
      type: "introduction",
      enabled: true,
      props: {},
      animation: { type: "fade", duration: 0.8 },
    },
    {
      type: "start",
      enabled: true,
      props:
        startActionType === "candles"
          ? { actionType: "candles", candleCount }
          : { actionType: startActionType },
      animation: { type: "fade", duration: 0.8 },
    },
    {
      type: "gift-reveal",
      enabled: true,
      props: { openMethod },
      animation: { type: "scale", duration: 0.6, delay: 0.3 },
    },
    {
      type: "gift-opening",
      enabled: true,
      props: {},
      animation: { type: openingAnimation, duration: 0.7 },
    },
    {
      type: "letter",
      enabled: true,
      props: { showPhotos: true },
      animation: { type: "slide-up", duration: 0.5 },
    },
    {
      type: "photos",
      enabled: true,
      props: {},
      animation: { type: "slide-up", duration: 0.5 },
    },
    {
      type: "poem",
      enabled: true,
      props: {},
      animation: { type: "fade", duration: 0.8 },
    },
    {
      type: "song",
      enabled: true,
      props: {},
      animation: { type: "fade", duration: 0.8 },
    },
    {
      type: "timeline",
      enabled: true,
      props: {},
      animation: { type: "slide-up", duration: 0.6 },
    },
    {
      type: "gift",
      enabled: true,
      props: { miniGameType, attempts: 3 },
      animation: { type: "scale", duration: 0.7 },
    },
    {
      type: "closing",
      enabled: true,
      props: { style: closingStyle },
      animation: { type: "fade", duration: 1 },
    },
  ];
}
