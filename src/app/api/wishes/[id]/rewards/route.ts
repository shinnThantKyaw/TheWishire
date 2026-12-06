import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withDbRetry } from "@/lib/db-retry";
import { ensureUser } from "@/lib/auth";
import { GIFT_BOX_PREFIX } from "@/lib/gift-box";
import { notifyWishChange } from "@/lib/wish-sync-server";

/**
 * DELETE /api/wishes/[id]/rewards?game=spin|gift-box|all — owner-only reset
 * of consumed bonus-game attempts (and their reward proofs) when a creator
 * wants to let the recipient play fresh from 0 used.
 */
export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  let user;
  try {
    user = await ensureUser();
  } catch {
    return NextResponse.json({ error: "Auth unavailable" }, { status: 401 });
  }

  const wish = await withDbRetry(() =>
    prisma.wish.findUnique({ where: { id }, select: { id: true, userId: true, slug: true } }),
  );
  if (!wish || wish.userId !== user.id) {
    return NextResponse.json({ error: "Wish not found" }, { status: 404 });
  }

  const game = new URL(req.url).searchParams.get("game") ?? "all";
  if (game !== "spin" && game !== "gift-box" && game !== "all") {
    return NextResponse.json({ error: "Invalid game filter" }, { status: 400 });
  }

  const where =
    game === "spin"
      ? { wishId: id, NOT: { rewardId: { startsWith: GIFT_BOX_PREFIX } } }
      : game === "gift-box"
        ? { wishId: id, rewardId: { startsWith: GIFT_BOX_PREFIX } }
        : { wishId: id };

  await withDbRetry(() => prisma.rewardProof.deleteMany({ where }));
  notifyWishChange(id, "rewards", wish.slug);

  return NextResponse.json({ ok: true });
}
