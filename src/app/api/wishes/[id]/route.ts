import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { withDbRetry } from "@/lib/db-retry";
import { ensureUser, ensureUserRow } from "@/lib/auth";
import { UpdateWishSchema } from "@/lib/validators";
import { rateLimit } from "@/lib/rate-limit";
import { NO_STORE_HEADERS, notifyWishChange } from "@/lib/wish-sync-server";

const PATCH_LIMIT = { max: 120, windowMs: 60_000 };

/**
 * GET/PATCH/DELETE /api/wishes/[id] — owner-only wish access.
 * Non-owners get 404 (not 403) so wish IDs don't leak existence.
 * Config is stored as sent by the editor; the full WishConfigSchema
 * validation runs at publish time.
 */

const loadOwnedWish = async (id: string, userId: string) => {
  const wish = await withDbRetry(() =>
    prisma.wish.findUnique({
      where: { id },
      include: { media: { orderBy: { sortOrder: "asc" } } },
    }),
  );
  if (!wish || wish.userId !== userId) return null;
  return wish;
};

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const metaOnly = new URL(req.url).searchParams.get("meta") === "1";

  let user;
  try {
    user = await ensureUser();
  } catch {
    return NextResponse.json({ error: "Auth unavailable" }, { status: 401 });
  }

  if (metaOnly) {
    const meta = await withDbRetry(() =>
      prisma.wish.findUnique({
        where: { id },
        select: {
          id: true,
          userId: true,
          published: true,
          updatedAt: true,
          _count: { select: { media: true } },
          rewardProofs: { select: { rewardId: true } },
        },
      }),
    );
    if (!meta || meta.userId !== user.id) {
      return NextResponse.json({ error: "Wish not found" }, { status: 404, headers: NO_STORE_HEADERS });
    }
    const proofs = meta.rewardProofs ?? [];
    const giftBoxUsed = proofs.filter((r) => r.rewardId.startsWith("box:")).length;
    const spinUsed = proofs.length - giftBoxUsed;

    return NextResponse.json(
      {
        meta: {
          updatedAt: meta.updatedAt.toISOString(),
          published: meta.published,
          mediaCount: meta._count.media,
          bonusUsage: { spinUsed, giftBoxUsed },
        },
      },
      { headers: NO_STORE_HEADERS },
    );
  }

  const wish = await withDbRetry(() =>
    prisma.wish.findUnique({
      where: { id },
      include: {
        media: { orderBy: { sortOrder: "asc" } },
        rewardProofs: { select: { rewardId: true } },
      },
    }),
  );
  if (!wish || wish.userId !== user.id) {
    return NextResponse.json({ error: "Wish not found" }, { status: 404, headers: NO_STORE_HEADERS });
  }

  const proofs = (wish as { rewardProofs?: Array<{ rewardId: string }> }).rewardProofs ?? [];
  const giftBoxUsed = proofs.filter((r) => r.rewardId.startsWith("box:")).length;
  const spinUsed = proofs.length - giftBoxUsed;

  const { rewardProofs: _omitted, ...wishData } = wish as typeof wish & {
    rewardProofs?: unknown;
  };
  void _omitted;

  return NextResponse.json(
    {
      wish: {
        ...wishData,
        bonusUsage: { spinUsed, giftBoxUsed },
      },
    },
    { headers: NO_STORE_HEADERS },
  );
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  let user;
  try {
    user = await ensureUser();
    await ensureUserRow(user);
  } catch (error) {
    console.error("PATCH /api/wishes/[id] auth failure:", error);
    return NextResponse.json({ error: "Auth unavailable" }, { status: 401 });
  }

  const limit = rateLimit(`wish-patch:${user.id}`, PATCH_LIMIT.max, PATCH_LIMIT.windowMs);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many updates — try again shortly" },
      { status: 429 },
    );
  }

  const wish = await loadOwnedWish(id, user.id);
  if (!wish) {
    return NextResponse.json({ error: "Wish not found" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = UpdateWishSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  await prisma.wish.update({
    where: { id },
    data: {
      ...parsed.data,
      // Prisma's InputJsonValue needs an index signature at the boundary
      ...(parsed.data.config !== undefined
        ? { config: parsed.data.config as object }
        : {}),
    },
    select: { id: true },
  });

  notifyWishChange(id, "wish", wish.slug);

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  let user;
  try {
    user = await ensureUser();
  } catch {
    return NextResponse.json({ error: "Auth unavailable" }, { status: 401 });
  }

  const wish = await loadOwnedWish(id, user.id);
  if (!wish) {
    return NextResponse.json({ error: "Wish not found" }, { status: 404 });
  }

  await prisma.wish.delete({ where: { id } });
  notifyWishChange(id, "all", wish.slug);
  return new NextResponse(null, { status: 204 });
}
