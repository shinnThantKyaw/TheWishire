"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { startNavigationProgress } from "@/components/navigation-progress";

/**
 * /dashboard/create — creates a draft immediately (placeholder basics)
 * and hands off to the editor. Creating up-front means the draft gets a
 * slug + id from second one, so autosave and preview always have a home.
 */
export default function CreatePage() {
  const router = useRouter();
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;

    (async () => {
      try {
        const res = await fetch("/api/wishes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            // Empty basics on purpose — placeholders in the editor guide
            // the user; step validity blocks progress until they type.
            title: "",
            occasion: "birthday",
            templateId: "birthday-classic",
            recipientName: "",
            senderName: "",
          }),
        });
        if (!res.ok) throw new Error(`Create failed: ${res.status}`);
        const { wish } = (await res.json()) as { wish: { id: string } };
        startNavigationProgress();
        router.replace(`/dashboard/create/${wish.id}`);
      } catch (error) {
        console.error(error);
        startNavigationProgress();
        router.replace("/dashboard?error=create_failed");
      }
    })();
  }, [router]);

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
      <Loader2 aria-hidden className="h-6 w-6 animate-spin text-rose-500" />
      <p className="text-sm text-muted-foreground" role="status">
        Starting your draft…
      </p>
    </div>
  );
}
