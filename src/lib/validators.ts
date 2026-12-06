import { z } from "zod";

// ──────────────────────────────────────────────
// Animation Schema
// ──────────────────────────────────────────────

export const AnimationTypeSchema = z.enum([
  "fade",
  "slide",
  "scale",
  "confetti",
  "slide-up",
  "slide-down",
  "zoom-in",
]);

export const AnimationConfigSchema = z.object({
  type: AnimationTypeSchema,
  duration: z.number().min(0.1).max(5).optional(),
  delay: z.number().min(0).max(3).optional(),
  stagger: z.number().min(0).max(1).optional(),
});

// ──────────────────────────────────────────────
// Theme Schema
// ──────────────────────────────────────────────

export const ThemeConfigSchema = z.object({
  colors: z.object({
    primary: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    secondary: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    accent: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    background: z.string().regex(/^#[0-9a-fA-F]{6}$/),
    foreground: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  }),
  fonts: z.object({
    heading: z.string().min(1),
    body: z.string().min(1),
  }),
  decorations: z.object({
    style: z.string().min(1),
    density: z.enum(["light", "medium", "heavy"]),
  }),
});

// ──────────────────────────────────────────────
// Stage Schema
// ──────────────────────────────────────────────

export const StageTypeSchema = z.enum([
  "envelope",
  "gift-box",
  "cake",
  "ribbon",
  "main-content",
  "letter",
  "photo-gallery",
  "video-player",
  "voice-message",
  "music-player",
  "poem-display",
  "memory-timeline",
  "gift-challenge",
  "spin-wheel",
  "closing",
]);

export const StageConfigSchema = z.object({
  type: StageTypeSchema,
  enabled: z.boolean(),
  props: z.record(z.string(), z.unknown()),
  animation: AnimationConfigSchema.optional(),
});

// ──────────────────────────────────────────────
// Template Schema
// ──────────────────────────────────────────────

export const TemplateConfigSchema = z.object({
  id: z.string().min(1).max(50),
  name: z.string().min(1).max(100),
  description: z.string().min(1).max(300),
  occasion: z.string().min(1),
  thumbnail: z.string().url(),
  stages: z.array(StageConfigSchema).min(1).max(15),
  theme: ThemeConfigSchema,
});

// ──────────────────────────────────────────────
// Wish Config Schema
// ──────────────────────────────────────────────

export const WishContentSchema = z.object({
  birthdate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD")
    .optional(),
  letter: z.string().max(5000).optional(),
  poem: z
    .object({
      id: z.string(),
      title: z.string(),
      author: z.string(),
      text: z.string(),
    })
    .optional(),
  music: z
    .object({
      id: z.string(),
      title: z.string(),
      artist: z.string(),
      url: z.string().url(),
      mood: z.string(),
    })
    .optional(),
  song: z
    .object({
      youtubeUrl: z.string().min(1).max(300),
      title: z.string().max(100).optional(),
      artist: z.string().max(100).optional(),
    })
    .optional(),
  voiceMessageUrl: z.string().url().optional(),
  videoUrl: z.string().url().optional(),
  memoryTimeline: z
    .array(
      z.object({
        date: z.string(),
        title: z.string().max(100),
        description: z.string().max(500).optional(),
        photoUrl: z.string().url().optional(),
        videoUrl: z.string().url().optional(),
      })
    )
    .max(20)
    .optional(),
});

// ── Experience settings (mirrors src/types/experience.ts) ──

/** Flow modes including legacy aliases stored in older wish configs. */
export const FlowModeSchema = z.enum([
  "click-through",
  "scroll",
  "interactive",
  "buttons",
  "tap-to-reveal",
]);

/** Gate/start action union (StartAction in src/types/experience.ts). */
export const StartActionSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("candles"),
    count: z.number().int().min(1),
    text: z.string().optional(),
  }),
  z.object({ type: z.literal("yes-no"), prompt: z.string() }),
  z.object({ type: z.literal("password"), answer: z.string() }),
  z.object({ type: z.literal("pin"), pin: z.string(), hint: z.string() }),
  z.object({ type: z.literal("tap"), prompt: z.string() }),
  z.object({ type: z.literal("none") }),
]);

/** Bonus mini-game config (MiniGameConfig in src/types/experience.ts). */
export const MiniGameConfigSchema = z.object({
  type: z.enum(["spin-wheel", "lucky-draw"]),
  attempts: z.number().int().min(1),
  items: z.array(
    z.object({
      id: z.string(),
      label: z.string(),
      emoji: z.string(),
      description: z.string(),
      probability: z.number(),
    })
  ),
});

/** Mystery gift box picking game config (GiftBoxPickingConfig in src/types/experience.ts). */
export const GiftBoxItemSchema = z.object({
  id: z.string().min(1),
  tier: z.enum(["nice", "normal", "empty"]),
  label: z.string(),
  emoji: z.string(),
  description: z.string(),
});

export const GiftBoxPickingConfigSchema = z
  .object({
    attempts: z.number().int().min(1).max(12),
    boxes: z.array(GiftBoxItemSchema).min(2).max(12),
  })
  .refine((cfg) => cfg.attempts <= cfg.boxes.length, {
    message: "Attempts cannot exceed number of gift boxes",
  });

/** Gift-challenge gate (GiftChallengeConfig in src/types/wish.ts). */
export const GiftChallengeConfigSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("pin"),
    pin: z.string().min(1),
    hint: z.string(),
  }),
  z.object({
    type: z.literal("multiple-choice"),
    question: z.string().min(1),
    options: z.array(z.string().min(1)).min(2).max(4),
    correctIndex: z.number().int().min(0).max(3),
  }),
  z.object({
    type: z.literal("heart-catch"),
    heartsToCatch: z.number().int().min(1).max(50),
    timeLimitSeconds: z.number().int().min(3).max(120),
    spawnIntervalMs: z.number().int().min(200).max(5000).optional(),
  }),
]);

/** Gift & rewards chapter config (GiftChapterConfig in src/types/wish.ts). */
export const GiftChapterConfigSchema = z.object({
  noMainGift: z.boolean().optional(),
  gateAction: StartActionSchema.optional(),
  challenge: GiftChallengeConfigSchema.optional(),
  mainGiftMessage: z.string().optional(),
  mainGiftPhotoIds: z.array(z.string()).optional(),
  miniGame: MiniGameConfigSchema.optional(),
  giftBoxPicking: GiftBoxPickingConfigSchema.optional(),
  askDoYouLikeIt: z.boolean().optional(),
  doYouLikeItQuestion: z.string().optional(),
});

const HexColorSchema = z.string().regex(/^#[0-9a-fA-F]{6}$/);

export const ThemeColorsSchema = z.object({
  primary: HexColorSchema,
  secondary: HexColorSchema,
  accent: HexColorSchema,
  background: HexColorSchema,
  foreground: HexColorSchema,
});

export const WishSettingsSchema = z.object({
  intensity: z.enum(["subtle", "celebration"]),
  flowMode: FlowModeSchema,
  gateType: z.enum(["padlock", "ribbon", "wax-seal", "chain"]).optional(),
  startAction: StartActionSchema.optional(),
  boxOpenMethod: z.enum(["tap", "ribbon-cut", "shake"]).optional(),
  giftChapter: GiftChapterConfigSchema.optional(),
  themeColors: ThemeColorsSchema.optional(),
  enableGiftBox: z.boolean(),
  enableCake: z.boolean(),
  enableRibbon: z.boolean(),
  enableVoiceMessage: z.boolean(),
  enableMusic: z.boolean(),
  enablePoem: z.boolean(),
  enableTimeline: z.boolean(),
  enableGiftChallenge: z.boolean(),
  enableSpinWheel: z.boolean(),
  surpriseLock: z
    .object({
      unlockAt: z.string().datetime(),
      message: z.string().max(200).optional(),
    })
    .optional(),
});

export const WishConfigSchema = z
  .object({
    stages: z.array(
      z.object({
        type: z.string(),
        enabled: z.boolean(),
        config: z.record(z.string(), z.unknown()),
      }),
    ),
    content: WishContentSchema,
    settings: WishSettingsSchema,
    recipientNickname: z.string().optional(),
    senderNickname: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.settings.enableGiftBox !== false) {
      const gift = data.settings.giftChapter;
      if (!gift?.noMainGift && (gift?.mainGiftPhotoIds?.length ?? 0) === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["settings", "giftChapter", "mainGiftPhotoIds"],
          message: "Gift photo is required unless 'No main gift' is selected",
        });
      }
    }
  });

// ──────────────────────────────────────────────
// Wish Creation Schema
// ──────────────────────────────────────────────

export const CreateWishSchema = z.object({
  title: z.string().min(1).max(100),
  occasion: z.string().min(1),
  templateId: z.string().min(1),
  recipientName: z.string().min(1).max(100),
  senderName: z.string().min(1).max(100),
});

/** Draft creation lets basics start empty (placeholders guide the user;
 *  the editor's step gate blocks progress until they're filled). Publish
 *  re-validates with the strict CreateWishSchema. */
export const CreateDraftSchema = z.object({
  title: z.string().max(100),
  occasion: z.string().min(1),
  templateId: z.string().min(1),
  recipientName: z.string().max(100),
  senderName: z.string().max(100),
});

/** Partial wish update (editor autosave). Config stays loose here —
 *  the full WishConfigSchema runs at publish time (4.12). */
export const UpdateWishSchema = z.object({
  title: z.string().min(1).max(100).optional(),
  occasion: z.string().min(1).optional(),
  templateId: z.string().min(1).optional(),
  recipientName: z.string().min(1).max(100).optional(),
  senderName: z.string().min(1).max(100).optional(),
  config: z.record(z.string(), z.unknown()).optional(),
});

// ──────────────────────────────────────────────
// Inferred Types
// ──────────────────────────────────────────────

export type AnimationConfigInput = z.infer<typeof AnimationConfigSchema>;
export type ThemeConfigInput = z.infer<typeof ThemeConfigSchema>;
export type StageConfigInput = z.infer<typeof StageConfigSchema>;
export type TemplateConfigInput = z.infer<typeof TemplateConfigSchema>;
export type WishConfigInput = z.infer<typeof WishConfigSchema>;
export type CreateWishInput = z.infer<typeof CreateWishSchema>;
