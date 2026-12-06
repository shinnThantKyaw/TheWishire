"use client";

import { useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  dispatchWishSyncEvent,
  subscribeWishSync,
} from "@/lib/wish-sync-client";

interface WishLiveSyncProps {
  wishId: string;
  wishSlug: string;
  wishVersion?: string;
}

/**
 * Headless real-time listener mounted on `/w/[slug]` so edits, media changes,
 * publish/unpublish, and bonus-game chance updates made by the creator appear
 * immediately without losing the recipient's current chapter or audio state.
 */
export const WishLiveSync = ({
  wishId,
  wishSlug,
  wishVersion,
}: WishLiveSyncProps) => {
  const router = useRouter();
  const versionRef = useRef<string | undefined>(wishVersion);

  useEffect(() => {
    versionRef.current = wishVersion;
  }, [wishVersion]);

  const checkLiveVersion = useCallback(async () => {
    if (typeof document === "undefined" || document.visibilityState === "hidden") {
      return;
    }
    try {
      const res = await fetch(`/api/w/${encodeURIComponent(wishSlug)}/sync`, {
        cache: "no-store",
      });
      if (res.status === 404) {
        router.refresh();
        return;
      }
      if (!res.ok) return;
      const data = (await res.json()) as { version?: string };
      if (data.version && data.version !== versionRef.current) {
        versionRef.current = data.version;
        dispatchWishSyncEvent({ scope: "all", ts: Date.now() });
        router.refresh();
      }
    } catch {
      // Transient network issues shouldn't interrupt the wish experience.
    }
  }, [wishSlug, router]);

  useEffect(() => {
    const unsubscribe = subscribeWishSync(wishId, ({ scope, ts }) => {
      dispatchWishSyncEvent({ scope, ts });
      if (scope !== "rewards") {
        router.refresh();
      } else {
        void checkLiveVersion();
      }
    });

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === "visible") {
        void checkLiveVersion();
      }
    };

    window.addEventListener("focus", handleVisibilityOrFocus);
    document.addEventListener("visibilitychange", handleVisibilityOrFocus);

    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void checkLiveVersion();
      }
    }, 15_000);

    return () => {
      unsubscribe();
      window.removeEventListener("focus", handleVisibilityOrFocus);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
      window.clearInterval(timer);
    };
  }, [wishId, router, checkLiveVersion]);

  return null;
};
