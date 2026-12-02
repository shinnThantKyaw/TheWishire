export type Occasion =
  | "birthday"
  | "anniversary"
  | "valentine"
  | "girlfriend-day"
  | "boyfriend-day"
  | "thadingyut"
  | "thingyan";

export type MediaType = "photo" | "video" | "voice";

export interface WishMedia {
  id: string;
  wishId: string;
  type: MediaType;
  url: string;
  filename?: string;
  sizeBytes?: number;
  sortOrder: number;
  createdAt: Date;
}


/**
 * Creator-editable overrides for recipient-facing strings.
 * Every field is optional — the screens fall back to the default
 * copy.ts value when unset.
 */
export interface WishCustomCopy {
  /** Long paragraph on the introduction screen (below the subtitle). */
  introDescription?: string;
  /** Greeting/message on the start / cake screen (above interaction). */
  startGreeting?: string;
  /** Tagline shown above the gift box on the gift-opening screen. */
  giftBoxIntro?: string;
  /** Heading shown after the box pops open ("gifts for you"). */
  giftsForYou?: string;
  /** Title on photos chapter album (default: "{senderNickname}ရဲ့ အမှတ်တရလေးတွေ"). */
  photosTitle?: string;
  /** Subtitle on photos chapter album (default: "ဒါကတော့ {senderNickname}နဲ့ {recipientNickname}တို့ရဲ့ အမှတ်တရပုံလေးတွေ စုထားတဲ့ ဓာတ်ပုံအယ်လ်ဘမ်လေးပါ"). */
  photosSubtitle?: string;
  /** Eyebrow/heading on timeline chapter (default: "ကျွန်တော်တို့၏ ဇာတ်လမ်း"). */
  timelineTitle?: string;
  /** Subtitle on timeline chapter (default: "{recipientNickname}နဲ့အတူဖြတ်သန်းခဲ့ရတဲ့အချိန်တိုင်း..."). */
  timelineSubtitle?: string;
  /** First paragraph inside the gift chapter (above the gate). */
  giftChapterIntro?: string;
  /** Gate instruction text in the gift chapter (replaces the per-gate default). */
  giftChapterIntroSub?: string;
  /** Playful "Do you like it?" question for the main gift. */
  mainGiftLikeQuestion?: string;
  /** Short thank-you paragraph on the closing / finale screen. */
  closingThankYou?: string;
  /** Headline on the closing screen (overrides the occasion-keyed default). */
  closingHeadline?: string;
}

export interface WishConfig {
  stages: StageContent[];
  content: WishContent;
  settings: WishSettings;
  /** Casual names for copy slots (cake, gift, chapters). Fall back to the
   *  DB-level recipientName/senderName when unset. */
  recipientNickname?: string;
  senderNickname?: string;
  /** Per-wish copy overrides — creator-editable strings for recipient screens. */
  customCopy?: WishCustomCopy;
}


export interface StageContent {
  type: string;
  enabled: boolean;
  config: Record<string, unknown>;
}

import type {
  FlowMode as ExperienceFlowMode,
  GateType,
  StartAction,
  BoxOpenMethod,
  MiniGameConfig,
  MaterialTheme,
} from "./experience";

/**
 * @deprecated Use ExperienceFlowMode from experience.ts instead.
 * Kept for backward compatibility during migration.
 */
export type FlowMode = ExperienceFlowMode;

export interface WishContent {
  /** Recipient's birth date (YYYY-MM-DD) — drives the facts chapter (4.5). */
  birthdate?: string;
  letter?: string;
  poem?: PoemSelection;
  song?: SongSelection;
  music?: MusicSelection;
  voiceMessageUrl?: string;
  videoUrl?: string;
  memoryTimeline?: MemoryTimelineEntry[];
  musicUrl?: string;
  characterGif?: CharacterGifConfig;
  decorations?: DecorationConfig;
  /** User-created full-screen GIF + message cards placed in the wish flow. */
  customScreens?: CustomGifScreen[];
}

export type CustomScreenLayout = "centered" | "split" | "polaroid";
export type CustomScreenPlacement = "before-gift-box" | "after-chapters";

export interface CustomGifScreen {
  id: string;
  title?: string;
  message: string;
  gifUrl: string;
  gifAlt?: string;
  layout: CustomScreenLayout;
  placement: CustomScreenPlacement;
}

export interface CharacterGifConfig {
  src: string;
  position: "bottom-left" | "bottom-right" | "center-bottom";
  alt?: string;
}

export type DecorationElement =
  | "flowers"
  | "sparkles"
  | "confetti"
  | "balloons"
  | "stars"
  | "hearts"
  | "lanterns"
  | "water-drops";

export interface DecorationConfig {
  elements: DecorationElement[];
  density: "light" | "medium" | "heavy";
}

export interface PoemSelection {
  id: string;
  title: string;
  author: string;
  text: string;
}

/** A YouTube video the creator picked for the song chapter. */
export interface SongSelection {
  /** Any YouTube URL (watch, youtu.be, shorts, embed) or a bare video ID. */
  youtubeUrl: string;
  title?: string;
  artist?: string;
}

export interface MusicSelection {
  id: string;
  title: string;
  artist: string;
  url: string;
  mood: string;
}

export interface MemoryTimelineEntry {
  date: string;
  title: string;
  description?: string;
  photoUrl?: string;
  videoUrl?: string;
}

export interface WishSettings {
  intensity: "subtle" | "celebration";
  flowMode: FlowMode;
  // ── Legacy stage toggles (kept for backward compat) ──
  enableGiftBox: boolean;
  enableCake: boolean;
  enableRibbon: boolean;
  enableVoiceMessage: boolean;
  enableMusic: boolean;
  enablePoem: boolean;
  enableTimeline: boolean;
  enableGiftChallenge: boolean;
  enableSpinWheel: boolean;
  surpriseLock?: SurpriseLock;
  // ── New experience settings (Phase 2 redesign) ──
  gateType?: GateType;
  startAction?: StartAction;
  boxOpenMethod?: BoxOpenMethod;
  giftChapter?: GiftChapterConfig;
  materialTheme?: MaterialTheme;
}

/**
 * The gift-challenge gate (Wave 2). When present it takes precedence over
 * the legacy `gateAction` pin/password flow; when absent the legacy path runs.
 * The correct multiple-choice answer never reaches the client — it is
 * validated server-side by POST /api/w/[slug]/challenge.
 */
export type GiftChallengeConfig =
  | { type: "pin"; pin: string; hint: string }
  | {
      type: "multiple-choice";
      question: string;
      /** 2-4 answer options; correct one identified only server-side. */
      options: string[];
      correctIndex: number;
    }
  | {
      type: "heart-catch";
      /** Hearts the recipient must catch (N). */
      heartsToCatch: number;
      /** Time limit in seconds (T). */
      timeLimitSeconds: number;
      /** Milliseconds between heart spawns — lower = harder. */
      spawnIntervalMs?: number;
    };

/** Configuration for the Gift & Rewards chapter (Screen 10). */
export interface GiftChapterConfig {
  /** The pre-reveal gate challenge. */
  gateAction?: StartAction;
  /** Wave 2 challenge gate; overrides gateAction when present. */
  challenge?: GiftChallengeConfig;
  /** Main gift message from the creator. */
  mainGiftMessage?: string;
  /** Photos of the physical gift (URLs from WishMedia). */
  mainGiftPhotoIds?: string[];
  /** Mini-game configuration. */
  miniGame?: MiniGameConfig;
  /** Whether to show the playful "Do you like it?" question exchange (defaults to true). */
  askDoYouLikeIt?: boolean;
  /** Custom "Do you like it?" question text. */
  doYouLikeItQuestion?: string;
}

export interface SurpriseLock {
  unlockAt: string; // ISO datetime
  message?: string;
}




export interface Wish {
  id: string;
  userId: string;
  title: string;
  occasion: Occasion;
  templateId: string;
  recipientName: string;
  senderName: string;
  config: WishConfig;
  published: boolean;
  slug?: string;
  publishedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// ─── Merge Output ───────────────────────────────────────
// Produced by mergeWishWithTemplate — combines template structure
// with wish content into a render-ready shape for client components.

import type { StageType, AnimationConfig } from "./template";

export interface MergedStage {
  type: StageType;
  enabled: boolean;
  props: Record<string, unknown>;
  animation?: AnimationConfig;
  content: {
    letter?: string;
    poem?: PoemSelection;
    song?: SongSelection;
    photos: { id: string; url: string; type: "photo" }[];
    voiceMessageUrl?: string;
    videoUrl?: string;
    memoryTimeline?: MemoryTimelineEntry[];
    music?: MusicSelection;
    musicUrl?: string;
    characterGif?: CharacterGifConfig;
    decorations?: DecorationConfig;
  };
}
