import type { WishConfig } from "@/types/wish";
import type { CreateWishInput } from "@/lib/validators";
import type { WishConfigPatch } from "@/lib/wish-config";

export interface MediaRow {
  id: string;
  type: string;
  url: string;
  filename: string | null;
  sizeBytes: number | null;
  sortOrder: number;
}

/** Wish row shape returned by /api/wishes/[id]. */
export interface WishRow {
  id: string;
  userId: string;
  title: string;
  occasion: string;
  templateId: string;
  recipientName: string;
  senderName: string;
  config: unknown;
  published: boolean;
  slug: string | null;
  publishedAt: Date | string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
  media?: MediaRow[];
  /** Live recipient consumption counts for Spin Wheel & Mystery Gift Boxes. */
  bonusUsage?: {
    spinUsed: number;
    giftBoxUsed: number;
  };
}

export type StepId =
  | "basics"
  | "story"
  | "media"
  | "song"
  | "timeline"
  | "gift"
  | "experience"
  | "messages"
  | "publish";

export interface StepMeta {
  id: StepId;
  label: string;
}

/** Builder steps in order (4.4-4.12). */
export const STEPS: StepMeta[] = [
  { id: "basics", label: "Basics" },
  { id: "story", label: "Wish" },
  { id: "media", label: "Photos" },
  { id: "song", label: "Song" },
  { id: "timeline", label: "Timeline" },
  { id: "gift", label: "Gift" },
  { id: "experience", label: "Experience" },
  { id: "messages", label: "Messages" },
  { id: "publish", label: "Publish" },
];

export interface StepValidationIssue {
  /** DOM element ID to scroll into view & focus when clicked. */
  fieldId?: string;
  /** Human-readable description of what still needs attention. */
  message: string;
}

/** Props every step component receives from the shell. */
export interface StepProps {
  wish: WishRow;
  config: WishConfig;
  /** Patch DB-level fields (title, occasion, names) — saves immediately. */
  updateBasics: (patch: Partial<CreateWishInput>) => void;
  /** Patch the draft config — debounced autosave. */
  updateConfig: (patch: WishConfigPatch) => void;
  /** Steps gate the Next button (empty required fields, bad URLs, …) and report specific issues. */
  onValidityChange: (valid: boolean, issues?: StepValidationIssue[]) => void;
  /** Re-fetch the wish row (media uploads/deletes change it server-side). */
  refreshWish: () => void;
}
