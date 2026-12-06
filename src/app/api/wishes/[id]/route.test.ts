import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET, PATCH, DELETE } from "./route";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    wish: {
      findUnique: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  },
}));
vi.mock("@/lib/auth", () => ({
  ensureUser: vi.fn(),
  ensureUserRow: vi.fn().mockResolvedValue(undefined),
}));

import { prisma } from "@/lib/prisma";
import { ensureUser } from "@/lib/auth";
import { resetRateLimits } from "@/lib/rate-limit";

const OWNER = { id: "owner-1", email: null } as never;
const OWNED_WISH = {
  id: "w1",
  userId: "owner-1",
  title: "For Julia",
  occasion: "birthday",
  templateId: "birthday-classic",
  recipientName: "ဂျူလီယာ",
  senderName: "ကိုသျှား",
  config: {},
  published: false,
  slug: null,
  publishedAt: null,
  createdAt: new Date("2026-01-01T00:00:00Z"),
  updatedAt: new Date("2026-01-02T00:00:00Z"),
};

const routeArgs = { params: Promise.resolve({ id: "w1" }) };

const jsonRequest = (method: string, body?: unknown) =>
  new Request("http://localhost/api/wishes/w1", {
    method,
    headers: { "Content-Type": "application/json" },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

beforeEach(() => {
  vi.clearAllMocks();
  resetRateLimits();
  vi.mocked(ensureUser).mockResolvedValue(OWNER);
});

describe("GET /api/wishes/[id]", () => {
  it("returns the owner's wish", async () => {
    vi.mocked(prisma.wish.findUnique).mockResolvedValue(OWNED_WISH);
    const res = await GET(jsonRequest("GET"), routeArgs);
    expect(res.status).toBe(200);
    expect((await res.json()).wish.id).toBe("w1");
  });

  it("returns lightweight meta when ?meta=1 is passed", async () => {
    vi.mocked(prisma.wish.findUnique).mockResolvedValue({
      id: "w1",
      userId: "owner-1",
      published: true,
      updatedAt: new Date("2026-12-06T00:00:00Z"),
      _count: { media: 3 },
      rewardProofs: [{ rewardId: "spin-1" }, { rewardId: "box:0:nice:1" }],
    } as never);

    const res = await GET(
      new Request("http://localhost/api/wishes/w1?meta=1", { method: "GET" }),
      routeArgs,
    );
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("no-store, max-age=0");
    const data = (await res.json()) as {
      meta: {
        published: boolean;
        mediaCount: number;
        bonusUsage: { spinUsed: number; giftBoxUsed: number };
      };
    };
    expect(data.meta).toMatchObject({
      published: true,
      mediaCount: 3,
      bonusUsage: { spinUsed: 1, giftBoxUsed: 1 },
    });
  });

  it("404s for a wish the caller doesn't own", async () => {
    vi.mocked(prisma.wish.findUnique).mockResolvedValue({ ...OWNED_WISH, userId: "someone-else" });
    const res = await GET(jsonRequest("GET"), routeArgs);
    expect(res.status).toBe(404);
  });
});

describe("PATCH /api/wishes/[id]", () => {
  it("updates owned fields and config and returns ok", async () => {
    vi.mocked(prisma.wish.findUnique).mockResolvedValue(OWNED_WISH);
    vi.mocked(prisma.wish.update).mockResolvedValue({ id: "w1" } as never);

    const res = await PATCH(
      jsonRequest("PATCH", {
        title: "Updated",
        config: { content: { letter: "Hello" } },
      }),
      routeArgs,
    );

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(prisma.wish.update).toHaveBeenCalledWith({
      where: { id: "w1" },
      data: expect.objectContaining({
        title: "Updated",
        config: { content: { letter: "Hello" } },
      }),
      select: { id: true },
    });
  });

  it("400s on invalid partial data", async () => {
    vi.mocked(prisma.wish.findUnique).mockResolvedValue(OWNED_WISH);
    const res = await PATCH(jsonRequest("PATCH", { title: "" }), routeArgs);
    expect(res.status).toBe(400);
    expect(prisma.wish.update).not.toHaveBeenCalled();
  });

  it("404s for non-owners", async () => {
    vi.mocked(prisma.wish.findUnique).mockResolvedValue({ ...OWNED_WISH, userId: "intruder" });
    const res = await PATCH(jsonRequest("PATCH", { title: "Hacked" }), routeArgs);
    expect(res.status).toBe(404);
    expect(prisma.wish.update).not.toHaveBeenCalled();
  });

  it("429s when rate limit is exceeded", async () => {
    vi.mocked(prisma.wish.findUnique).mockResolvedValue(OWNED_WISH);
    vi.mocked(prisma.wish.update).mockResolvedValue({ id: "w1" } as never);

    for (let i = 0; i < 120; i++) {
      const res = await PATCH(jsonRequest("PATCH", { title: `Update ${i}` }), routeArgs);
      expect(res.status).toBe(200);
    }

    const blocked = await PATCH(jsonRequest("PATCH", { title: "Over limit" }), routeArgs);
    expect(blocked.status).toBe(429);
    expect(await blocked.json()).toEqual({
      error: "Too many updates — try again shortly",
    });
  });
});

describe("DELETE /api/wishes/[id]", () => {
  it("deletes an owned wish with 204", async () => {
    vi.mocked(prisma.wish.findUnique).mockResolvedValue(OWNED_WISH);
    vi.mocked(prisma.wish.delete).mockResolvedValue(OWNED_WISH);
    const res = await DELETE(jsonRequest("DELETE"), routeArgs);
    expect(res.status).toBe(204);
    expect(prisma.wish.delete).toHaveBeenCalledWith({ where: { id: "w1" } });
  });

  it("404s for non-owners without deleting", async () => {
    vi.mocked(prisma.wish.findUnique).mockResolvedValue({ ...OWNED_WISH, userId: "intruder" });
    const res = await DELETE(jsonRequest("DELETE"), routeArgs);
    expect(res.status).toBe(404);
    expect(prisma.wish.delete).not.toHaveBeenCalled();
  });
});
