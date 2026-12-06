import { useState, useCallback, useMemo } from "react";
import type {
  ExperiencePhase,
  ChapterIndex,
  GiftSubScreen,
  FlowMode,
} from "@/types/experience";
import type { GiftChapterConfig } from "@/types/wish";
import { getNextPhase, getPrevPhase, TOTAL_CHAPTERS, GIFT_CHAPTER_INDEX } from "@/types/experience";

/** True when the creator configured at least one bonus mini-game (spin wheel or gift boxes). */
export const hasExplicitBonusGifts = (giftConfig?: GiftChapterConfig): boolean =>
  Boolean(
    giftConfig?.miniGame ||
      (giftConfig?.giftBoxPicking && giftConfig.giftBoxPicking.boxes.length > 0),
  );

/** True when the gift chapter has content to show (main gift or explicit bonus gifts). */
export const hasGiftChapterContent = (giftConfig?: GiftChapterConfig): boolean =>
  !giftConfig?.noMainGift || hasExplicitBonusGifts(giftConfig);

/** Next chapter index strictly after `from`, ignoring skipped chapters. */
export const nextActiveChapter = (
  from: ChapterIndex,
  skipped: readonly ChapterIndex[],
): ChapterIndex | null => {
  for (let i = from + 1; i < TOTAL_CHAPTERS; i++) {
    const idx = i as ChapterIndex;
    if (!skipped.includes(idx)) return idx;
  }
  return null;
};

/** Previous chapter index strictly before `from`, ignoring skipped chapters. */
export const prevActiveChapter = (
  from: ChapterIndex,
  skipped: readonly ChapterIndex[],
): ChapterIndex | null => {
  for (let i = from - 1; i >= 0; i--) {
    const idx = i as ChapterIndex;
    if (!skipped.includes(idx)) return idx;
  }
  return null;
};

// ─── State Shape ────────────────────────────────────────

export interface ExperienceState {
  /** Current top-level phase. */
  phase: ExperiencePhase;
  /** Current chapter index (only meaningful when phase === "chapters"). */
  chapterIndex: ChapterIndex;
  /** Current sub-screen within the gift chapter (only meaningful when chapterIndex === GIFT_CHAPTER_INDEX). */
  giftSubScreen: GiftSubScreen;
  /** The flow mode chosen by the creator. */
  flowMode: FlowMode;
  /** Whether the user can go back from the current position. */
  canGoBack: boolean;
  /** Whether the user can go forward from the current position. */
  canGoForward: boolean;
  /** Overall progress 0-1 for progress bar. */
  progress: number;
}

// ─── Navigation Actions ────────────────────────────────

export interface ExperienceActions {
  /** Advance to the next screen. */
  next: () => void;
  /** Go back to the previous screen. */
  back: () => void;
  /** Jump to a specific phase. */
  goToPhase: (phase: ExperiencePhase) => void;
  /** Jump to a specific chapter (sets phase to "chapters"). */
  goToChapter: (index: ChapterIndex) => void;
  /**
   * Scroll-position sync: record which chapter is most visible without
   * resetting giftSubScreen (unlike goToChapter) — scrolling away from the
   * gift island must not wipe spin-wheel/wallet state.
   */
  observeChapter: (index: ChapterIndex) => void;
  /** Advance within the gift chapter sub-screens. */
  nextGiftSubScreen: () => void;
  /** Restart the entire experience. */
  restart: () => void;
}

// ─── Gift Sub-Screen Order ─────────────────────────────

// "complete" intentionally absent: after the last reward the flow goes
// straight to the closing screen (finale + CTAs live there now)
const GIFT_SUB_ORDER: GiftSubScreen[] = [
  "challenge",
  "main-gift",
  "bonus-intro",
  "mini-game",
  "reward-result",
];

const getActiveGiftSubOrder = (skipped: readonly GiftSubScreen[] = []): GiftSubScreen[] =>
  GIFT_SUB_ORDER.filter((s) => !skipped.includes(s));

const getNextGiftSubScreen = (
  current: GiftSubScreen,
  skipped: readonly GiftSubScreen[] = [],
): GiftSubScreen | null => {
  const order = getActiveGiftSubOrder(skipped);
  const index = order.indexOf(current);
  if (index === -1) return null;
  return index < order.length - 1 ? order[index + 1] : null;
};

/** True when the gift chapter has no next active sub-screen (last = reward-result). */
export const isFinalGiftSubScreen = (
  current: GiftSubScreen,
  skipped: readonly GiftSubScreen[] = [],
): boolean => getNextGiftSubScreen(current, skipped) === null;

// ─── Progress Calculation ──────────────────────────────

/**
 * Calculates overall progress (0-1) based on current position.
 *
 * The progress bar is only rendered during the "chapters" phase, so
 * chapters span the full range: each chapter = 1 / active-chapter-count,
 * and the gift chapter subdivides its slice across its sub-screens
 * (last sub-screen = 1.0). Earlier phases report 0, closing reports 1.
 *
 * Skipped chapters (e.g. the poem when the creator wrote none) are
 * excluded from both the count and the position, so progress never
 * stalls on a chapter that doesn't exist.
 */
const calculateProgress = (
  phase: ExperiencePhase,
  chapterIndex: ChapterIndex,
  giftSubScreen: GiftSubScreen,
  skipped: readonly ChapterIndex[] = [],
  skippedGiftSubScreens: readonly GiftSubScreen[] = [],
): number => {
  // Closing = finished
  if (phase === "closing") {
    return 1;
  }

  // Before chapters: bar hidden
  if (phase !== "chapters") {
    return 0;
  }

  const active: ChapterIndex[] = [];
  for (let i = 0; i < TOTAL_CHAPTERS; i++) {
    const idx = i as ChapterIndex;
    if (!skipped.includes(idx)) active.push(idx);
  }

  const slice = 1 / active.length;
  const position = active.indexOf(chapterIndex);
  const chapterBase = (position === -1 ? 0 : position) * slice;

  // Gift chapter has sub-progress
  if (chapterIndex === GIFT_CHAPTER_INDEX) {
    const order = getActiveGiftSubOrder(skippedGiftSubScreens);
    const giftIndex = order.indexOf(giftSubScreen);
    const giftFraction =
      order.length > 1 ? Math.max(0, giftIndex) / (order.length - 1) : 1;
    return chapterBase + giftFraction * slice;
  }

  return chapterBase;
};

// ─── The Hook ──────────────────────────────────────────

/**
 * React hook that manages the experience state machine.
 *
 * Usage:
 * ```tsx
 * const { state, actions } = useExperienceState("click-through");
 * // state.phase === "introduction"
 * // actions.next() → advances to "unlock"
 * ```
 */
export const useExperienceState = (
  flowMode: FlowMode = "click-through",
  /** Chapter indexes with no content this run (e.g. poem-less wishes) —
   *  next/back/progress skip them entirely. */
  skippedChapters: readonly ChapterIndex[] = [],
  /** Phases with nothing to show this run (e.g. fun-facts without a
   *  birthdate) — next/back step over them like they don't exist. */
  hiddenPhases: readonly ExperiencePhase[] = [],
  /** Gift chapter sub-screens to skip (e.g. "main-gift" when noMainGift is true). */
  skippedGiftSubScreens: readonly GiftSubScreen[] = [],
) => {
  const firstGiftSubScreen = useMemo<GiftSubScreen>(
    () => getActiveGiftSubOrder(skippedGiftSubScreens)[0] ?? "challenge",
    [skippedGiftSubScreens],
  );
  const [phase, setPhase] = useState<ExperiencePhase>("introduction");
  const [chapterIndex, setChapterIndex] = useState<ChapterIndex>(0);
  const [giftSubScreen, setGiftSubScreen] = useState<GiftSubScreen>(firstGiftSubScreen);

  const next = useCallback(() => {
    if (phase === "chapters") {
      // Within chapters phase, advance to next active chapter or closing
      const nextIdx = nextActiveChapter(chapterIndex, skippedChapters);
      if (nextIdx !== null) {
        setChapterIndex(nextIdx);
        setGiftSubScreen(firstGiftSubScreen); // Reset gift sub-screen for new chapter
      } else {
        // Last chapter done → closing
        setPhase("closing");
      }
    } else {
      // Advance to next visible phase (hidden ones are stepped over)
      let nextPhase = getNextPhase(phase);
      let guard = 0;
      while (nextPhase && hiddenPhases.includes(nextPhase) && guard++ < 10) {
        nextPhase = getNextPhase(nextPhase);
      }
      if (nextPhase && !hiddenPhases.includes(nextPhase)) {
        setPhase(nextPhase);
      }
    }
  }, [phase, chapterIndex, skippedChapters, hiddenPhases, firstGiftSubScreen]);

  const back = useCallback(() => {
    if (phase === "chapters") {
      const prevIdx = prevActiveChapter(chapterIndex, skippedChapters);
      if (prevIdx !== null) {
        setChapterIndex(prevIdx);
      } else {
        // First chapter → go back to gift-opening
        setPhase("gift-opening");
      }
    } else {
      let prevPhase = getPrevPhase(phase);
      let guard = 0;
      while (prevPhase && hiddenPhases.includes(prevPhase) && guard++ < 10) {
        prevPhase = getPrevPhase(prevPhase);
      }
      if (prevPhase && !hiddenPhases.includes(prevPhase)) {
        setPhase(prevPhase);
        // If going back to chapters, reset to last active chapter
        if (prevPhase === "chapters") {
          const lastIdx = !skippedChapters.includes(GIFT_CHAPTER_INDEX)
            ? GIFT_CHAPTER_INDEX
            : (prevActiveChapter(GIFT_CHAPTER_INDEX, skippedChapters) ?? 0);
          setChapterIndex(lastIdx);
        }
      }
    }
  }, [phase, chapterIndex, skippedChapters, hiddenPhases]);

  const goToPhase = useCallback((target: ExperiencePhase) => {
    setPhase(target);
  }, []);

  const goToChapter = useCallback(
    (index: ChapterIndex) => {
      setPhase("chapters");
      setChapterIndex(index);
      setGiftSubScreen(firstGiftSubScreen);
    },
    [firstGiftSubScreen],
  );

  const observeChapter = useCallback((index: ChapterIndex) => {
    setPhase("chapters");
    setChapterIndex(index);
  }, []);

  const nextGiftSubScreen = useCallback(() => {
    const nextSub = getNextGiftSubScreen(giftSubScreen, skippedGiftSubScreens);
    if (nextSub) {
      setGiftSubScreen(nextSub);
    } else {
      // Gift chapter complete → advance to next chapter or closing
      next();
    }
  }, [giftSubScreen, skippedGiftSubScreens, next]);

  const restart = useCallback(() => {
    setPhase("introduction");
    setChapterIndex(0);
    setGiftSubScreen(firstGiftSubScreen);
  }, [firstGiftSubScreen]);

  const state: ExperienceState = useMemo(
    () => ({
      phase,
      chapterIndex,
      giftSubScreen,
      flowMode,
      canGoBack:
        phase !== "introduction" &&
        !(phase === "chapters" && chapterIndex === 0 && giftSubScreen === firstGiftSubScreen),
      canGoForward: phase !== "closing",
      progress: calculateProgress(
        phase,
        chapterIndex,
        giftSubScreen,
        skippedChapters,
        skippedGiftSubScreens,
      ),
    }),
    [
      phase,
      chapterIndex,
      giftSubScreen,
      flowMode,
      skippedChapters,
      skippedGiftSubScreens,
      firstGiftSubScreen,
    ],
  );

  const actions: ExperienceActions = useMemo(
    () => ({
      next,
      back,
      goToPhase,
      goToChapter,
      observeChapter,
      nextGiftSubScreen,
      restart,
    }),
    [next, back, goToPhase, goToChapter, observeChapter, nextGiftSubScreen, restart],
  );

  return { state, actions };
};
