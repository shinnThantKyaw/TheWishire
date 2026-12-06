import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withDbRetry } from "@/lib/db-retry";
import { getSessionUser } from "@/lib/auth";
import { buildWishVersion, NO_STORE_HEADERS } from "@/lib/wish-sync-server";

/**
 * GET /api/w/[slug]/sync — ultra-lightweight live version endpoint (~80 bytes).
 * Allows open recipient tabs to verify whether wish content, publish status,
 * media, or reward proofs changed without fetching full payload data.
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  const wish = await withDbRetry(() =>
    prisma.wish.findUnique({
      where: { slug },
      select: {
        id: true,
        userId: true,
        updatedAt: true,
        published: true,
        _count: {
          select: {
            media: true,
            rewardProofs: true,
          },
        },
      },
    }),
  );

  if (!wish) {
    return NextResponse.json(
      { error: "Wish not found" },
      { status: 404, headers: NO_STORE_HEADERS },
    );
  }

  if (!wish.published) {
    const user = await getSessionUser();
    if (!user || user.id !== wish.userId) {
      return NextResponse.json(
        { error: "Wish not found" },
        { status: 404, headers: NO_STORE_HEADERS },
      );
    }
  }

  return NextResponse.json(
    {
      version: buildWishVersion({
        updatedAt: wish.updatedAt,
        published: wish.published,
        mediaCount: wish._count.media,
        rewardCount: wish._count.rewardProofs,
      }),
      published: wish.published,
    },
    { headers: NO_STORE_HEADERS },
  );
}
