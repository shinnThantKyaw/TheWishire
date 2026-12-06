import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET } from "./route";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    wish: {
      findUnique: vi.fn(),
    },
  },
}));
vi.mock("@/lib/auth", () => ({
  getSessionUser: vi.fn(),
}));

import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

const routeArgs = { params: Promise.resolve({ slug: "happy-bday" }) };
const req = () => new Request("http://localhost/api/w/happy-bday/sync");

beforeEach(() => {
  vi.clearAllMocks();
});

describe("GET /api/w/[slug]/sync", () => {
  it("returns version and no-store header for published wishes", async () => {
    vi.mocked(prisma.wish.findUnique).mockResolvedValue({
      id: "w1",
      userId: "owner-1",
      updatedAt: new Date("2026-12-06T00:00:00Z"),
      published: true,
      _count: { media: 2, rewardProofs: 1 },
    } as never);

    const res = await GET(req(), routeArgs);
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("no-store, max-age=0");
    const data = (await res.json()) as { version: string; published: boolean };
    expect(data.published).toBe(true);
    expect(data.version).toBe("2026-12-06T00:00:00.000Z:1:2:1");
  });

  it("hides unpublished drafts from non-owners", async () => {
    vi.mocked(prisma.wish.findUnique).mockResolvedValue({
      id: "w1",
      userId: "owner-1",
      updatedAt: new Date("2026-12-06T00:00:00Z"),
      published: false,
      _count: { media: 0, rewardProofs: 0 },
    } as never);
    vi.mocked(getSessionUser).mockResolvedValue(null);

    const res = await GET(req(), routeArgs);
    expect(res.status).toBe(404);
  });

  it("returns draft version to the wish owner", async () => {
    vi.mocked(prisma.wish.findUnique).mockResolvedValue({
      id: "w1",
      userId: "owner-1",
      updatedAt: new Date("2026-12-06T00:00:00Z"),
      published: false,
      _count: { media: 1, rewardProofs: 0 },
    } as never);
    vi.mocked(getSessionUser).mockResolvedValue({ id: "owner-1" } as never);

    const res = await GET(req(), routeArgs);
    expect(res.status).toBe(200);
    const data = (await res.json()) as { version: string; published: boolean };
    expect(data.published).toBe(false);
    expect(data.version).toBe("2026-12-06T00:00:00.000Z:0:1:0");
  });
});
