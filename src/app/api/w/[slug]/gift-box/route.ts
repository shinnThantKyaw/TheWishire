import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withDbRetry } from "@/lib/db-retry";
import { NO_STORE_HEADERS, notifyWishChange } from "@/lib/wish-sync-server";
import { generateSerial, generateVerifyToken, signReward } from "@/lib/rewards";
import { bonusPointsFor } from "@/lib/rewards-shared";
import {
  GIFT_BOX_PREFIX,
  encodeGiftBoxRewardId,
  parseGiftBoxRewardId,
  shuffleBoxesForPlayer,
  sortPrizePool,
} from "@/lib/gift-box";
import type { GiftBoxItem, GiftBoxPickingConfig, SpinProof } from "@/types/experience";
import type { WishConfig } from "@/types/wish";

export interface PickedBoxResponseItem {
  boxIndex: number;
  slot: GiftBoxItem;
  proof?: SpinProof;
}

export interface RevealedBoxResponseItem {
  boxIndex: number;
  slot: GiftBoxItem;
  picked: boolean;
  proof?: SpinProof;
}

const loadWishAndBoxes = async (slug: string) => {
  // Only published wishes persist box picks; draft previews fall back to local
  // offline mode so creator test-plays never consume recipient chances.
  const wish = await withDbRetry(() =>
    prisma.wish.findUnique({
      where: { slug, published: true },
      select: { id: true, config: true },
    }),
  );
  if (!wish) return { error: NextResponse.json({ error: "Wish not found" }, { status: 404 }) };

  const wishConfig = wish.config as unknown as WishConfig;
  const giftBoxConfig = wishConfig?.settings?.giftChapter?.giftBoxPicking as
    | GiftBoxPickingConfig
    | undefined;

  if (!giftBoxConfig || !Array.isArray(giftBoxConfig.boxes) || giftBoxConfig.boxes.length === 0) {
    return {
      error: NextResponse.json(
        { error: "Gift box picking is not configured" },
        { status: 404 },
      ),
    };
  }

  return { wish, giftBoxConfig };
};

const toProof = (row: {
  verifyToken: string;
  signature: string;
  serial: string;
  bonusPoints: number;
  wonAt: Date;
}): SpinProof => ({
  verifyToken: row.verifyToken,
  signature: row.signature,
  serial: row.serial,
  bonusPoints: row.bonusPoints,
  wonAt: row.wonAt.toISOString(),
});

const buildRevealedBoxes = (
  shuffled: GiftBoxItem[],
  pickedMap: Map<number, PickedBoxResponseItem>,
): RevealedBoxResponseItem[] =>
  shuffled.map((slot, boxIndex) => {
    const picked = pickedMap.get(boxIndex);
    return {
      boxIndex,
      slot,
      picked: Boolean(picked),
      proof: picked?.proof,
    };
  });

const mapPickedRows = (
  rows: Array<{
    rewardId: string;
    verifyToken: string;
    signature: string;
    serial: string;
    bonusPoints: number;
    wonAt: Date;
  }>,
  shuffled: GiftBoxItem[],
) => {
  const pickedMap = new Map<number, PickedBoxResponseItem>();
  for (const row of rows) {
    const parsed = parseGiftBoxRewardId(row.rewardId);
    if (!parsed || parsed.boxIndex >= shuffled.length) continue;
    const slot = shuffled[parsed.boxIndex];
    pickedMap.set(parsed.boxIndex, {
      boxIndex: parsed.boxIndex,
      slot,
      proof: slot.tier === "empty" ? undefined : toProof(row),
    });
  }
  return pickedMap;
};

export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const playerId = new URL(req.url).searchParams.get("playerId")?.trim() ?? "";
  if (!playerId) {
    return NextResponse.json({ error: "playerId is required" }, { status: 400 });
  }

  const loaded = await loadWishAndBoxes(slug);
  if ("error" in loaded) return loaded.error;
  const { wish, giftBoxConfig } = loaded;

  const shuffled = shuffleBoxesForPlayer(wish.id, wish.id, giftBoxConfig.boxes);
  const picksAllowed = Math.min(Math.max(1, giftBoxConfig.attempts), shuffled.length);

  // Persist picks across the wish itself so revisiting the link preserves
  // opened boxes and remaining chances regardless of tab/browser session.
  const rows = await withDbRetry(() =>
    prisma.rewardProof.findMany({
      where: {
        wishId: wish.id,
        rewardId: { startsWith: GIFT_BOX_PREFIX },
      },
      orderBy: { wonAt: "asc" },
      select: {
        rewardId: true,
        verifyToken: true,
        signature: true,
        serial: true,
        bonusPoints: true,
        wonAt: true,
      },
    }),
  );

  const pickedMap = mapPickedRows(rows, shuffled);
  const pickedBoxes = Array.from(pickedMap.values());
  const usedCount = Math.max(pickedMap.size, rows.length);
  const remaining = Math.max(0, picksAllowed - usedCount);

  return NextResponse.json(
    {
      boxCount: shuffled.length,
      picksAllowed,
      remaining,
      prizePool: sortPrizePool(giftBoxConfig.boxes),
      pickedBoxes,
      revealedBoxes: remaining === 0 ? buildRevealedBoxes(shuffled, pickedMap) : undefined,
    },
    { headers: NO_STORE_HEADERS },
  );
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  let body: { playerId?: unknown; boxIndex?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const playerId = typeof body.playerId === "string" ? body.playerId.trim() : "";
  const boxIndex = typeof body.boxIndex === "number" ? body.boxIndex : -1;
  if (!playerId || !Number.isInteger(boxIndex) || boxIndex < 0) {
    return NextResponse.json({ error: "Invalid pick payload" }, { status: 400 });
  }

  const loaded = await loadWishAndBoxes(slug);
  if ("error" in loaded) return loaded.error;
  const { wish, giftBoxConfig } = loaded;

  const shuffled = shuffleBoxesForPlayer(wish.id, wish.id, giftBoxConfig.boxes);
  if (boxIndex >= shuffled.length) {
    return NextResponse.json({ error: "Invalid box index" }, { status: 400 });
  }

  const picksAllowed = Math.min(Math.max(1, giftBoxConfig.attempts), shuffled.length);
  const existingRows = await withDbRetry(() =>
    prisma.rewardProof.findMany({
      where: {
        wishId: wish.id,
        rewardId: { startsWith: GIFT_BOX_PREFIX },
      },
      orderBy: { wonAt: "asc" },
      select: {
        rewardId: true,
        verifyToken: true,
        signature: true,
        serial: true,
        bonusPoints: true,
        wonAt: true,
      },
    }),
  );

  const pickedMap = mapPickedRows(existingRows, shuffled);
  if (pickedMap.has(boxIndex)) {
    return NextResponse.json({ error: "Box already picked" }, { status: 409 });
  }
  const usedCount = Math.max(pickedMap.size, existingRows.length);
  if (usedCount >= picksAllowed) {
    return NextResponse.json({ error: "No attempts left", remaining: 0 }, { status: 403 });
  }

  const slot = shuffled[boxIndex];
  const wonAt = new Date();
  const verifyToken = generateVerifyToken();
  const serial = generateSerial();
  const points =
    slot.tier === "empty"
      ? 0
      : slot.tier === "nice"
        ? Math.max(500, bonusPointsFor(slot.label))
        : bonusPointsFor(slot.label);
  const storedLabel = slot.label.trim() || (slot.tier === "empty" ? "Empty" : "Bonus Gift");
  const signature = signReward(wish.id, verifyToken, storedLabel, wonAt);

  await prisma.rewardProof.create({
    data: {
      wishId: wish.id,
      playerId,
      rewardId: encodeGiftBoxRewardId(boxIndex, slot.tier, slot.id),
      label: storedLabel,
      emoji: slot.emoji || (slot.tier === "empty" ? "📭" : "🎁"),
      description: slot.description || "",
      verifyToken,
      signature,
      serial,
      bonusPoints: points,
      wonAt,
    },
  });

  const proof: SpinProof | undefined =
    slot.tier === "empty"
      ? undefined
      : {
          verifyToken,
          signature,
          serial,
          bonusPoints: points,
          wonAt: wonAt.toISOString(),
        };

  pickedMap.set(boxIndex, { boxIndex, slot, proof });
  const remaining = Math.max(0, picksAllowed - Math.max(pickedMap.size, usedCount + 1));

  notifyWishChange(wish.id, "rewards", slug);

  return NextResponse.json({
    boxIndex,
    slot,
    proof,
    remaining,
    picksAllowed,
    revealedBoxes: remaining === 0 ? buildRevealedBoxes(shuffled, pickedMap) : undefined,
  });
}
