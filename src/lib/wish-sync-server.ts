import { revalidatePath } from "next/cache";
import { after } from "next/server";

export const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
} as const;

export type WishSyncScope = "wish" | "rewards" | "all";

/**
 * Compact canonical version token combining wish timestamp, publish state,
 * media count, and reward proof count — lets live clients check for changes
 * in a single lightweight Postgres query (~80-byte response).
 */
export const buildWishVersion = ({
  updatedAt,
  published,
  mediaCount,
  rewardCount,
}: {
  updatedAt: Date | string;
  published: boolean;
  mediaCount: number;
  rewardCount: number;
}): string => {
  const iso = updatedAt instanceof Date ? updatedAt.toISOString() : String(updatedAt);
  return `${iso}:${published ? 1 : 0}:${mediaCount}:${rewardCount}`;
};

/** Invalidate Next.js route caches for both creator dashboard and recipient link. */
export const revalidateWishRoutes = (slug?: string | null): void => {
  try {
    revalidatePath("/dashboard");
    if (slug) {
      revalidatePath(`/w/${slug}`);
    }
  } catch {
    // Safe no-op outside an active Next.js request context (e.g. Vitest).
  }
};

const sendRealtimeBroadcast = async (
  wishId: string,
  scope: WishSyncScope,
): Promise<void> => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !anonKey) return;

  try {
    const res = await fetch(`${supabaseUrl}/realtime/v1/api/broadcast`, {
      method: "POST",
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messages: [
          {
            topic: `wish-sync:${wishId}`,
            event: "wish-updated",
            payload: { scope, ts: Date.now() },
            private: false,
          },
        ],
      }),
      signal: AbortSignal.timeout(2000),
    });
    await res.body?.cancel();
  } catch {
    // Best-effort real-time push; focus/visibility sync guarantees convergence.
  }
};

/**
 * Revalidates Next.js caches and schedules a non-blocking Realtime broadcast
 * after the HTTP response is sent (zero added latency to API routes).
 */
export const notifyWishChange = (
  wishId: string,
  scope: WishSyncScope,
  slug?: string | null,
): void => {
  revalidateWishRoutes(slug);

  if (process.env.NODE_ENV === "test") return;

  try {
    after(() => sendRealtimeBroadcast(wishId, scope));
  } catch {
    // Safe fallback if invoked outside Next.js request lifecycle.
  }
};
