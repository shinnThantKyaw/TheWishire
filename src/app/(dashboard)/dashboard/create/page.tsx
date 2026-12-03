"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, Sparkles } from "lucide-react";
import { startNavigationProgress } from "@/components/navigation-progress";
import { useBuilderText } from "@/lib/builder-text";

/**
 * /dashboard/create — creates a draft immediately (placeholder basics)
 * and hands off to the editor. Creating up-front means the draft gets a
 * slug + id from second one, so autosave and preview always have a home.
 */
export default function CreatePage() {
  const router = useRouter();
  const t = useBuilderText();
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
    <div className="flex min-h-[60vh] items-center justify-center px-4">
      <div
        role="status"
        aria-live="polite"
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-rose-200/70 bg-gradient-to-br from-rose-50/90 via-background to-pink-50/70 p-7 text-center shadow-xl dark:border-rose-900/50 dark:from-rose-950/30 dark:via-background dark:to-pink-950/20"
      >
        {/* Top subtle glow */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-16 left-1/2 h-36 w-56 -translate-x-1/2 rounded-full bg-rose-400/20 blur-2xl"
        />

        {/* Animated brand medallion */}
        <div className="relative mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-100 to-pink-100 shadow-md ring-1 ring-rose-200/80 dark:from-rose-950 dark:to-pink-950 dark:ring-rose-800/70">
          <Image
            src="/Logo/Logo.png"
            alt=""
            width={128}
            height={128}
            className="size-9 animate-pulse"
          />
          <span className="absolute -bottom-1.5 -right-1.5 flex size-6 items-center justify-center rounded-full bg-rose-500 text-white shadow">
            <Loader2 aria-hidden className="size-3.5 animate-spin" />
          </span>
        </div>

        <h1 className="text-lg font-bold tracking-tight sm:text-xl">
          {t(
            "Setting up your surprise studio…",
            "သင့်ရဲ့ Surprise Wish ဖန်တီးခန်းလေးကို ပြင်ဆင်နေပါတယ်…",
          )}
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {t(
            "Preparing a private workspace so your edits save automatically.",
            "သင်ရေးသမျှ အလိုအလျောက် သိမ်းဆည်းပေးမယ့် ကိုယ်ပိုင်ဖန်တီးမှုစာမျက်နှာကို ဖွင့်ပေးနေပါတယ်။",
          )}
        </p>

        {/* Step-by-step reassurance list */}
        <ul className="mt-6 space-y-2.5 rounded-2xl border border-border/60 bg-background/80 p-4 text-left text-xs backdrop-blur-sm sm:text-sm">
          <li className="flex items-center gap-2.5 font-medium text-foreground">
            <Loader2 aria-hidden className="size-4 shrink-0 animate-spin text-rose-500" />
            <span>
              {t(
                "Creating your unique wish link & draft workspace",
                "သင့်အတွက် ကိုယ်ပိုင် Wish Link နဲ့ Draft ကို တည်ဆောက်နေပါတယ်",
              )}
            </span>
          </li>
          <li className="flex items-center gap-2.5 text-muted-foreground">
            <Sparkles aria-hidden className="size-4 shrink-0 text-amber-500" />
            <span>
              {t(
                "Next: customize colors, letters, photos, music & gift games",
                "ပြီးရင် အရောင်၊ စာသား၊ ဓာတ်ပုံ၊ သီချင်းနဲ့ လက်ဆောင်ဂိမ်းတွေ ထည့်လို့ရပါပြီ",
              )}
            </span>
          </li>
          <li className="flex items-center gap-2.5 text-muted-foreground">
            <CheckCircle2 aria-hidden className="size-4 shrink-0 text-emerald-500" />
            <span>
              {t(
                "Auto-save enabled — you can preview anytime before sharing",
                "Auto-save ပါဝင်လို့ Share မလုပ်ခင် အချိန်မရွေး Preview ကြည့်နိုင်ပါတယ်",
              )}
            </span>
          </li>
        </ul>
      </div>
    </div>
  );
}
