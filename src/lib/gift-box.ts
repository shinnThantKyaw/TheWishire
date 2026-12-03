import { createHash } from "node:crypto";
import { signReward } from "@/lib/rewards";
import type { GiftBoxItem, GiftBoxTier } from "@/types/experience";

export const GIFT_BOX_PREFIX = "box:";

export const encodeGiftBoxRewardId = (
  boxIndex: number,
  tier: GiftBoxTier,
  slotId: string,
): string => `${GIFT_BOX_PREFIX}${boxIndex}:${tier}:${slotId}`;

export interface ParsedGiftBoxRewardId {
  boxIndex: number;
  tier: GiftBoxTier;
  slotId: string;
}

export const parseGiftBoxRewardId = (
  rewardId: string,
): ParsedGiftBoxRewardId | null => {
  if (!rewardId.startsWith(GIFT_BOX_PREFIX)) return null;
  const rest = rewardId.slice(GIFT_BOX_PREFIX.length);
  const firstColon = rest.indexOf(":");
  if (firstColon === -1) return null;
  const secondColon = rest.indexOf(":", firstColon + 1);
  if (secondColon === -1) return null;

  const boxIndex = Number.parseInt(rest.slice(0, firstColon), 10);
  const tier = rest.slice(firstColon + 1, secondColon) as GiftBoxTier;
  const slotId = rest.slice(secondColon + 1);

  if (!Number.isInteger(boxIndex) || boxIndex < 0) return null;
  if (tier !== "nice" && tier !== "normal" && tier !== "empty") return null;
  return { boxIndex, tier, slotId };
};

export const isGiftBoxRewardId = (rewardId: string): boolean =>
  rewardId.startsWith(GIFT_BOX_PREFIX);

export const isEmptyGiftBoxRewardId = (rewardId: string): boolean =>
  parseGiftBoxRewardId(rewardId)?.tier === "empty";

/**
 * Deterministic HMAC-backed Fisher-Yates shuffle so each `(wishId, playerId)`
 * receives a secret, consistent box layout that cannot be guessed client-side.
 */
export const shuffleBoxesForPlayer = (
  wishId: string,
  playerId: string,
  boxes: readonly GiftBoxItem[],
): GiftBoxItem[] => {
  const result = [...boxes];
  // Uses the server HMAC secret via signReward so box order stays unguessable.
  const seed = signReward(wishId, playerId, "gift-box-shuffle-v1", new Date(0));
  for (let i = result.length - 1; i > 0; i--) {
    const hash = createHash("sha256").update(`${seed}:${i}`).digest();
    const j = hash.readUInt32BE(0) % (i + 1);
    const tmp = result[i];
    result[i] = result[j];
    result[j] = tmp;
  }
  return result;
};

const TIER_ORDER: Record<GiftBoxTier, number> = {
  nice: 0,
  normal: 1,
  empty: 2,
};

/**
 * Order configured boxes by tier (nice -> normal -> empty) for the public
 * prize pool list without revealing their shuffled box positions.
 */
export const sortPrizePool = (boxes: readonly GiftBoxItem[]): GiftBoxItem[] =>
  [...boxes].sort((a, b) => TIER_ORDER[a.tier] - TIER_ORDER[b.tier]);
