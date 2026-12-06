"use client";

import { createClient } from "@/lib/supabase/client";

export type WishClientSyncScope = "wish" | "rewards" | "all";

export interface WishSyncPayload {
  scope: WishClientSyncScope;
  ts: number;
}

export const WISH_SYNC_EVENT = "wishire:sync";
export const DASHBOARD_SYNC_CHANNEL = "wishire:dashboard-sync";

export const dispatchWishSyncEvent = (detail: WishSyncPayload): void => {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<WishSyncPayload>(WISH_SYNC_EVENT, { detail }));
};

/**
 * Instant same-browser cross-tab signal (<1ms) so open Preview / Dashboard /
 * Editor tabs stay synchronized even offline or before WebSocket reconnects.
 */
export const broadcastSameBrowserWishSync = (
  wishId: string,
  scope: WishClientSyncScope = "wish",
): void => {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") return;
  const payload: WishSyncPayload = { scope, ts: Date.now() };
  try {
    const ch = new BroadcastChannel(`wish-sync:${wishId}`);
    ch.postMessage(payload);
    ch.close();
  } catch {
    // Ignore unsupported environments
  }
  try {
    const dash = new BroadcastChannel(DASHBOARD_SYNC_CHANNEL);
    dash.postMessage({ wishId, ...payload });
    dash.close();
  } catch {
    // Ignore unsupported environments
  }
};

/**
 * Subscribe to real-time updates for a specific wish over both:
 * 1) Same-browser BroadcastChannel (<1ms local tabs)
 * 2) Cross-device Supabase Realtime broadcast WebSocket (<50ms creator <-> recipient)
 */
export const subscribeWishSync = (
  wishId: string,
  onSync: (payload: WishSyncPayload) => void,
): (() => void) => {
  if (typeof window === "undefined") return () => {};

  let active = true;
  let burstTimer: ReturnType<typeof setTimeout> | null = null;
  let queuedPayload: WishSyncPayload | null = null;

  const scheduleEmit = (raw?: Partial<WishSyncPayload>) => {
    if (!active) return;
    const incomingScope = raw?.scope ?? "all";
    const ts = typeof raw?.ts === "number" ? raw.ts : Date.now();
    // Upgrade scope if multiple rapid events coalesce ("wish" + "rewards" -> "all").
    const mergedScope: WishClientSyncScope = !queuedPayload
      ? incomingScope
      : queuedPayload.scope === incomingScope
        ? incomingScope
        : "all";
    queuedPayload = { scope: mergedScope, ts };

    if (burstTimer) return;
    burstTimer = setTimeout(() => {
      burstTimer = null;
      const toDeliver = queuedPayload;
      queuedPayload = null;
      if (active && toDeliver) {
        onSync(toDeliver);
      }
    }, 60);
  };

  let bc: BroadcastChannel | null = null;
  if (typeof BroadcastChannel !== "undefined") {
    try {
      bc = new BroadcastChannel(`wish-sync:${wishId}`);
      bc.onmessage = (event: MessageEvent<WishSyncPayload>) => {
        scheduleEmit(event.data);
      };
    } catch {
      bc = null;
    }
  }

  let supabase: ReturnType<typeof createClient> | null = null;
  let rtChannel: ReturnType<ReturnType<typeof createClient>["channel"]> | null = null;

  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    try {
      supabase = createClient();
      rtChannel = supabase
        .channel(`wish-sync:${wishId}`)
        .on("broadcast", { event: "wish-updated" }, ({ payload }) => {
          scheduleEmit(payload as Partial<WishSyncPayload> | undefined);
        })
        .subscribe();
    } catch {
      rtChannel = null;
    }
  }

  return () => {
    active = false;
    if (burstTimer) {
      clearTimeout(burstTimer);
      burstTimer = null;
    }
    if (bc) {
      bc.close();
    }
    if (supabase && rtChannel) {
      void supabase.removeChannel(rtChannel);
    }
  };
};
