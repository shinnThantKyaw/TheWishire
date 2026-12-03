// ─── Experience Phases ──────────────────────────────────
// Maps to the 11 screens of the recipient surprise experience.

/** Top-level phases of the experience. Each maps to one or more screens. */
export type ExperiencePhase =
  | "introduction" // Screen 1: Introduction + Unlock (context + ribbon cut)
  | "start" // Screen 2: Are You Ready?
  | "facts" // Screen 3: Birthdate fun facts (skipped when no birthdate)
  | "gift-reveal" // Gift Box appears
  | "gift-opening" // Box opens + materials launch
  | "chapters" // The main content experience
  | "closing"; // Final thank you + CTAs

/** The 6 chapters within the "chapters" phase (screens 6-11). */
export type ChapterIndex = 0 | 1 | 2 | 3 | 4 | 5;

export const CHAPTER_NAMES: Record<ChapterIndex, string> = {
  0: "letter",
  1: "photos",
  2: "poem",
  3: "song",
  4: "timeline",
  5: "gift",
};

/** Total number of chapters in the experience. */
export const TOTAL_CHAPTERS = 6;

/** The gift & rewards chapter is always last. */
export const GIFT_CHAPTER_INDEX = 5;

/**
 * Poem chapter position. Skipped entirely when the creator wrote no poem —
 * nav, progress, and every render mode honor this via `skippedChapters`.
 */
export const POEM_CHAPTER_INDEX = 2;

/** Sub-screens within the Gift chapter (screen 10). */
export type GiftSubScreen =
  | "challenge" // 10A: Pre-reveal gate (password/yes-no/action)
  | "main-gift" // 10B: Main gift reveal
  | "bonus-intro" // 10C: Bonus gifts introduction
  | "mini-game" // 10D: Spin wheel / lucky draw
  | "reward-result" // 10E: Won item + download ticket
  | "complete"; // Done with gift chapter

// ─── Flow Modes ─────────────────────────────────────────
// How the recipient navigates through the chapters (screen 6-10).

/**
 * Flow mode — creator's choice for how chapters are experienced.
 *
 * New values: "click-through" | "scroll" | "interactive"
 * Legacy values (mapped): "buttons" → "click-through", "tap-to-reveal" → "interactive"
 */
export type FlowMode =
  | "click-through"
  | "scroll"
  | "interactive"
  | "buttons" // Legacy alias for "click-through"
  | "tap-to-reveal"; // Legacy alias for "interactive"

/** Map legacy FlowMode values to their new equivalents. */
export const normalizeFlowMode = (mode: FlowMode): FlowMode => {
  switch (mode) {
    case "buttons":
      return "click-through";
    case "tap-to-reveal":
      return "interactive";
    default:
      return mode;
  }
};

// ─── Gate Types (Screen 2) ─────────────────────────────
/** The type of lock/unlock mechanism on the Surprise Unlock screen. */
export type GateType = "padlock" | "ribbon" | "wax-seal" | "chain";

// ─── Start Actions (Screen 3) ──────────────────────────
/** The interactive CTA on the Surprise Start / Are You Ready screen. */
export type StartAction =
  | { type: "candles"; count: number; text?: string }
  | { type: "yes-no"; prompt: string }
  | { type: "password"; answer: string }
  | { type: "pin"; pin: string; hint: string }
  | { type: "tap"; prompt: string }
  | { type: "none" };

// ─── Gift Box (Screen 4) ──────────────────────────────
/** How the recipient opens the gift box. */
export type BoxOpenMethod = "tap" | "ribbon-cut" | "shake";

// ─── Mini-Games (Screen 10D) ──────────────────────────
/** Type of mini-game for bonus gifts. */
export type MiniGameType = "spin-wheel" | "lucky-draw";

/** A single reward item that can be won from a mini-game. */
export interface RewardItem {
  id: string;
  label: string;
  emoji: string;
  description: string;
  probability: number;
}

/** Configuration for the mini-game in the gift chapter. */
export interface MiniGameConfig {
  type: MiniGameType;
  attempts: number;
  items: RewardItem[];
}

/** Tier of a mystery gift box slot (nice prize, normal prize, or empty). */
export type GiftBoxTier = "nice" | "normal" | "empty";

/** A single slot inside the mystery gift box picking game. */
export interface GiftBoxItem {
  id: string;
  tier: GiftBoxTier;
  label: string;
  emoji: string;
  description: string;
}

/** Configuration for the mystery gift box picking game in the gift chapter. */
export interface GiftBoxPickingConfig {
  attempts: number;
  boxes: GiftBoxItem[];
}

/** Server-issued proof backing a won prize (GIFT-03). */
export interface SpinProof {
  verifyToken: string;
  signature: string;
  serial: string;
  bonusPoints: number;
  /** ISO timestamp of the win. */
  wonAt: string;
}

/** A won prize plus its server-side proof, as returned by POST /api/w/[slug]/spin. */
export interface WonReward {
  item: RewardItem;
  proof: SpinProof;
}

// ─── Material Themes (Interactive Mode) ────────────────
/** The visual theme set for materials in interactive mode. */
export type MaterialTheme =
  | "chocolates"
  | "flowers"
  | "stars"
  | "hearts"
  | "balloons"
  | "books"
  | "presents"
  | "butterflies"
  | "fireflies";

/** A single material that flies out of the gift box in interactive mode. */
export interface MaterialItem {
  theme: MaterialTheme;
  chapterIndex: ChapterIndex;
  label: string;
  emoji: string;
}

// ─── Phase Order ───────────────────────────────────────
/** The fixed order of experience phases for the slide-by-slide flow. */
export const PHASE_ORDER: ExperiencePhase[] = [
  "introduction",
  "start",
  "facts",
  "gift-opening",
  "chapters",
  "closing",
];

/** Get the next phase in the sequence, or null if at the end. */
export const getNextPhase = (current: ExperiencePhase): ExperiencePhase | null => {
  const index = PHASE_ORDER.indexOf(current);
  return index < PHASE_ORDER.length - 1 ? PHASE_ORDER[index + 1] : null;
};

/** Get the previous phase in the sequence, or null if at the start. */
export const getPrevPhase = (current: ExperiencePhase): ExperiencePhase | null => {
  const index = PHASE_ORDER.indexOf(current);
  return index > 0 ? PHASE_ORDER[index - 1] : null;
};