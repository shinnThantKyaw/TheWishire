"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Eye,
  Loader2,
  Save,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getTemplate, getAllTemplates } from "@/templates/registry";
import { createDefaultConfig, mergeConfig, type WishConfigPatch } from "@/lib/wish-config";
import type { WishConfig } from "@/types/wish";
import type { CreateWishInput } from "@/lib/validators";
import {
  STEPS,
  type StepId,
  type StepProps,
  type StepValidationIssue,
  type WishRow,
} from "./types";
import { startNavigationProgress } from "@/components/navigation-progress";
import { useBuilderText } from "@/lib/builder-text";
import {
  broadcastSameBrowserWishSync,
  subscribeWishSync,
} from "@/lib/wish-sync-client";
import { useLandingLanguage } from "@/components/landing/language-provider";
import { BasicsStep } from "./steps/basics-step";
import { StoryStep } from "./steps/story-step";
import { MediaStep } from "./steps/media-step";
import { SongStep } from "./steps/song-step";
import { TimelineStep } from "./steps/timeline-step";
import { GiftStep } from "./steps/gift-step";
import { ExperienceStep } from "./steps/experience-step";
import { MessagesStep } from "./steps/messages-step";
import { PublishStep } from "./steps/publish-step";

const AUTOSAVE_DELAY_MS = 400;
const SAVING_INDICATOR_DELAY_MS = 300;
const SAVED_FADE_DELAY_MS = 2000;

type SaveState = "idle" | "dirty" | "saving" | "saved" | "error";

const STEP_MYANMAR_LABELS: Record<StepId, string> = {
  basics: "အခြေခံ အချက်အလက်များ",
  story: "ဆုတောင်းစကား",
  media: "ဓာတ်ပုံများ",
  song: "သီချင်း",
  timeline: "အမှတ်တရနေ့စွဲများ",
  gift: "လက်ဆောင်",
  experience: "ဒီဇိုင်းနဲ့အငွေ့အသက်",
  messages: "စာသားများ",
  publish: "မျှဝေမယ်",
};

/**
 * WishEditor — multi-step builder shell (4.3).
 *
 * Loads the draft once, keeps the config in client state, and persists
 * via PATCH: basics fields save immediately (they gate validation),
 * config patches debounce through mergeConfig so steps only send their
 * own slice. Progress chips allow non-linear navigation; each step
 * reports validity to gate the Next button.
 */
export const WishEditor = ({ id }: { id: string }) => {
  const t = useBuilderText();
  const { lang } = useLandingLanguage();
  const router = useRouter();
  const [wish, setWish] = useState<WishRow | null>(null);
  const [config, setConfig] = useState<WishConfig | null>(null);
  const [step, setStep] = useState<StepId>("basics");
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const saveStateRef = useRef<SaveState>("idle");
  const updateSaveState = useCallback((next: SaveState) => {
    saveStateRef.current = next;
    setSaveState(next);
  }, []);

  const [leavingToDashboard, setLeavingToDashboard] = useState(false);
  const [stepValid, setStepValid] = useState(true);
  const [stepIssues, setStepIssues] = useState<StepValidationIssue[]>([]);
  const [pulseIssues, setPulseIssues] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const configRef = useRef<WishConfig | null>(null);
  const wishMetaRef = useRef<{
    spinUsed: number;
    giftBoxUsed: number;
    published: boolean;
    mediaCount: number;
  } | null>(null);
  const pendingPatchRef = useRef<
    (Partial<CreateWishInput> & { config?: WishConfig }) | null
  >(null);
  const isSavingRef = useRef(false);
  const currentSavePromiseRef = useRef<Promise<void> | null>(null);

  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savingIndicatorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savedFadeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mountedRef = useRef(false);
  const navRef = useRef<HTMLElement | null>(null);

  // Keep the active chip in view on step jumps (e.g. Basics → Publish).
  // The chip itself is sticky-left inside the strip, so this only has to
  // handle jumps that land it off the right edge; block:"nearest" stops
  // the page itself from scrolling — the sticky strip is always visible.
  useEffect(() => {
    const active = navRef.current?.querySelector('[data-step-active="true"]');
    active?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "nearest",
      inline: "nearest",
    });
  }, [step, prefersReducedMotion]);

  // ── Load draft ────────────────────────────────────────
  useEffect(() => {
    if (mountedRef.current) return;
    mountedRef.current = true;

    (async () => {
      try {
        const res = await fetch(`/api/wishes/${id}`);
        if (res.status === 404) {
          router.replace("/dashboard");
          return;
        }
        if (!res.ok) throw new Error(`Load failed: ${res.status}`);
        const data = (await res.json()) as { wish: WishRow };
        const row = data.wish;

        // Seed an empty draft config from the template so every step
        // always sees a valid WishConfig.
        let draft = row.config as WishConfig | null;
        if (!draft?.stages?.length || !draft.settings) {
          const template =
            getTemplate(row.templateId) ?? getAllTemplates()[0];
          if (!template) throw new Error("No templates registered");
          draft = createDefaultConfig(template);
          const seedRes = await fetch(`/api/wishes/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ config: draft }),
          });
          if (!seedRes.ok) throw new Error("Seed failed");
        }

        setWish(row);
        configRef.current = draft;
        setConfig(draft);
      } catch (error) {
        console.error(error);
        setLoadError("Couldn't load your wish. Please check your connection and try again.");
      }
    })();
  }, [id, router]);

  // ── Persistence ───────────────────────────────────────
  const executeSave = useCallback(async () => {
    if (isSavingRef.current) return;
    isSavingRef.current = true;

    try {
      // Drain coalesced edits sequentially if new changes arrive while a save is in flight.
      while (pendingPatchRef.current && Object.keys(pendingPatchRef.current).length > 0) {
        const toSend = pendingPatchRef.current;
        pendingPatchRef.current = null;

        try {
          const promise = (async () => {
            const res = await fetch(`/api/wishes/${id}`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(toSend),
            });
            if (!res.ok) throw new Error(`Save failed: ${res.status}`);
          })();

          currentSavePromiseRef.current = promise;
          await promise;
          currentSavePromiseRef.current = null;
          broadcastSameBrowserWishSync(id, "wish");
        } catch (error) {
          console.error("Autosave failed:", error);
          currentSavePromiseRef.current = null;
          // Re-queue unsent patch so edits are not lost
          pendingPatchRef.current = { ...toSend, ...(pendingPatchRef.current ?? {}) };
          if (savingIndicatorTimerRef.current) {
            clearTimeout(savingIndicatorTimerRef.current);
            savingIndicatorTimerRef.current = null;
          }
          updateSaveState("error");
          return;
        }
      }

      if (savingIndicatorTimerRef.current) {
        clearTimeout(savingIndicatorTimerRef.current);
        savingIndicatorTimerRef.current = null;
      }
      updateSaveState("saved");
      if (savedFadeTimerRef.current) clearTimeout(savedFadeTimerRef.current);
      savedFadeTimerRef.current = setTimeout(() => {
        updateSaveState("idle");
      }, SAVED_FADE_DELAY_MS);
    } finally {
      isSavingRef.current = false;
    }
  }, [id, updateSaveState]);

  const scheduleSave = useCallback(() => {
    if (savedFadeTimerRef.current) {
      clearTimeout(savedFadeTimerRef.current);
      savedFadeTimerRef.current = null;
    }

    if (saveStateRef.current !== "saving") {
      updateSaveState("dirty");
    }

    // Delay showing "Saving…" by ~300ms to eliminate status flicker
    if (!savingIndicatorTimerRef.current && saveStateRef.current !== "saving") {
      savingIndicatorTimerRef.current = setTimeout(() => {
        updateSaveState("saving");
      }, SAVING_INDICATOR_DELAY_MS);
    }

    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = setTimeout(() => {
      void executeSave();
    }, AUTOSAVE_DELAY_MS);
  }, [executeSave, updateSaveState]);

  const flush = useCallback(async () => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    if (savingIndicatorTimerRef.current) {
      clearTimeout(savingIndicatorTimerRef.current);
      savingIndicatorTimerRef.current = null;
    }

    // Wait for in-flight request if present
    if (currentSavePromiseRef.current) {
      try {
        await currentSavePromiseRef.current;
      } catch {
        // ignore in-flight error so flush can still attempt its own save
      }
    }

    const toSend = pendingPatchRef.current;
    if (!toSend || Object.keys(toSend).length === 0) return;
    pendingPatchRef.current = null;
    updateSaveState("saving");

    try {
      const res = await fetch(`/api/wishes/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toSend),
        keepalive: true,
      });
      if (!res.ok) throw new Error(`Save failed: ${res.status}`);
      broadcastSameBrowserWishSync(id, "wish");
      updateSaveState("saved");
    } catch (error) {
      console.error("Flush failed:", error);
      pendingPatchRef.current = { ...toSend, ...(pendingPatchRef.current ?? {}) };
      updateSaveState("error");
    }
  }, [id, updateSaveState]);

  const updateBasics = useCallback(
    (patch: Partial<CreateWishInput>) => {
      // Optimistic update for responsive inputs
      setWish((prev) => (prev ? { ...prev, ...patch } : prev));
      pendingPatchRef.current = {
        ...(pendingPatchRef.current ?? {}),
        ...patch,
      };
      scheduleSave();
    },
    [scheduleSave],
  );

  const updateConfig = useCallback(
    (patch: WishConfigPatch) => {
      const current = configRef.current;
      if (!current) return;
      const next = mergeConfig(current, patch);
      configRef.current = next;
      setConfig(next);

      pendingPatchRef.current = {
        ...(pendingPatchRef.current ?? {}),
        config: next,
      };
      scheduleSave();
    },
    [scheduleSave],
  );

  // Flush any pending autosave on leave / tab close / unmount
  useEffect(() => {
    const handleBeforeUnload = () => {
      const toSend = pendingPatchRef.current;
      if (toSend && Object.keys(toSend).length > 0) {
        pendingPatchRef.current = null;
        try {
          fetch(`/api/wishes/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(toSend),
            keepalive: true,
          });
        } catch (e) {
          console.error("beforeunload flush failed:", e);
        }
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("pagehide", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("pagehide", handleBeforeUnload);
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
      if (savingIndicatorTimerRef.current) {
        clearTimeout(savingIndicatorTimerRef.current);
        savingIndicatorTimerRef.current = null;
      }
      if (savedFadeTimerRef.current) {
        clearTimeout(savedFadeTimerRef.current);
        savedFadeTimerRef.current = null;
      }
      void flush();
    };
  }, [flush, id]);

  // ── Step navigation ───────────────────────────────────
  const stepIndex = STEPS.findIndex((s) => s.id === step);

  const goTo = (target: StepId) => {
    setStep(target);
    setStepValid(true);
    setStepIssues([]);
    window.scrollTo({ top: 0 });
  };

  const focusIssueField = useCallback((fieldId?: string) => {
    if (!fieldId) return;
    const el = document.getElementById(fieldId);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => {
      if (typeof (el as HTMLElement).focus === "function") {
        (el as HTMLElement).focus({ preventScroll: true });
      }
    }, 180);
    el.classList.add("ring-2", "ring-amber-500", "ring-offset-2");
    setTimeout(() => {
      el.classList.remove("ring-2", "ring-amber-500", "ring-offset-2");
    }, 1700);
  }, []);

  const goNext = () => {
    if (!stepValid) {
      setPulseIssues(true);
      setTimeout(() => setPulseIssues(false), 600);
      const firstWithField = stepIssues.find((issue) => Boolean(issue.fieldId));
      focusIssueField(firstWithField?.fieldId);
      return;
    }
    if (stepIndex < STEPS.length - 1) goTo(STEPS[stepIndex + 1].id);
  };
  const goPrev = () => {
    if (stepIndex > 0) goTo(STEPS[stepIndex - 1].id);
  };

  const onValidityChange = useCallback(
    (valid: boolean, issues: StepValidationIssue[] = []) => {
      setStepValid(valid);
      setStepIssues(valid ? [] : issues);
    },
    [],
  );

  const refreshWish = useCallback(async () => {
    try {
      const res = await fetch(`/api/wishes/${id}`, { cache: "no-store" });
      if (!res.ok) throw new Error(`Refresh failed: ${res.status}`);
      const data = (await res.json()) as { wish: WishRow };
      setWish(data.wish);
      broadcastSameBrowserWishSync(id, "wish");
    } catch (error) {
      console.error(error);
    }
  }, [id]);

  // Keep lightweight snapshot of server state that can change from the recipient
  // side (bonus chances used) or other creator tabs (media / publish status).
  useEffect(() => {
    if (!wish) return;
    wishMetaRef.current = {
      spinUsed: wish.bonusUsage?.spinUsed ?? 0,
      giftBoxUsed: wish.bonusUsage?.giftBoxUsed ?? 0,
      published: wish.published,
      mediaCount: wish.media?.length ?? 0,
    };
  }, [wish]);

  const checkLiveCreatorMeta = useCallback(async () => {
    if (typeof document === "undefined" || document.visibilityState === "hidden") return;
    try {
      const res = await fetch(`/api/wishes/${id}?meta=1`, { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as {
        meta?: {
          published: boolean;
          mediaCount: number;
          bonusUsage: { spinUsed: number; giftBoxUsed: number };
        };
      };
      const nextMeta = data.meta;
      const cur = wishMetaRef.current;
      if (!nextMeta || !cur) return;
      if (
        nextMeta.bonusUsage.spinUsed !== cur.spinUsed ||
        nextMeta.bonusUsage.giftBoxUsed !== cur.giftBoxUsed ||
        nextMeta.published !== cur.published ||
        nextMeta.mediaCount !== cur.mediaCount
      ) {
        await refreshWish();
      }
    } catch {
      // Non-fatal; next focus/sync event will catch up.
    }
  }, [id, refreshWish]);

  const isWishPublished = Boolean(wish?.published);
  useEffect(() => {
    const unsubscribe = subscribeWishSync(id, ({ scope }) => {
      if (scope === "rewards" || scope === "all") {
        void refreshWish();
      }
    });

    const handleVisible = () => {
      if (document.visibilityState === "visible") {
        void checkLiveCreatorMeta();
      }
    };

    window.addEventListener("focus", handleVisible);
    document.addEventListener("visibilitychange", handleVisible);

    const timer = isWishPublished
      ? window.setInterval(() => {
          if (document.visibilityState === "visible") {
            void checkLiveCreatorMeta();
          }
        }, 15_000)
      : null;

    return () => {
      unsubscribe();
      window.removeEventListener("focus", handleVisible);
      document.removeEventListener("visibilitychange", handleVisible);
      if (timer !== null) window.clearInterval(timer);
    };
  }, [id, isWishPublished, refreshWish, checkLiveCreatorMeta]);

  // ── Render ────────────────────────────────────────────
  if (loadError) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
        <p className="text-sm text-destructive" role="alert">
          {loadError}
        </p>
        <Button
          variant="outline"
          onClick={() => {
            startNavigationProgress();
            router.replace("/dashboard");
          }}
        >
          Back to dashboard
        </Button>
      </div>
    );
  }

  if (!wish || !config) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-label="Loading" />
      </div>
    );
  }

  const stepProps: StepProps = {
    wish,
    config,
    updateBasics,
    updateConfig,
    onValidityChange,
    refreshWish,
  };

  const renderStep = () => {
    switch (step) {
      case "basics":
        return <BasicsStep {...stepProps} />;
      case "story":
        return <StoryStep {...stepProps} />;
      case "media":
        return <MediaStep {...stepProps} />;
      case "song":
        return <SongStep {...stepProps} />;
      case "timeline":
        return <TimelineStep {...stepProps} />;
      case "gift":
        return <GiftStep {...stepProps} />;
      case "experience":
        return <ExperienceStep {...stepProps} />;
      case "messages":
        return <MessagesStep {...stepProps} />;
      case "publish":
        return <PublishStep {...stepProps} />;
    }
  };

  const handleManualSave = async () => {
    if (saveState === "saving") return;
    if (pendingPatchRef.current && Object.keys(pendingPatchRef.current).length > 0) {
      await flush();
    } else if (saveState !== "error") {
      updateSaveState("saved");
    }
    if (saveStateRef.current === "saved") {
      if (savedFadeTimerRef.current) clearTimeout(savedFadeTimerRef.current);
      savedFadeTimerRef.current = setTimeout(() => {
        updateSaveState("idle");
      }, SAVED_FADE_DELAY_MS);
    }
  };

  const handleBackToDashboard = async () => {
    if (leavingToDashboard) return;
    setLeavingToDashboard(true);
    startNavigationProgress();
    await flush();
    router.push("/dashboard");
    router.refresh();
  };

  const handlePreview = async () => {
    startNavigationProgress();
    await flush();
    router.push(`/w/${wish.slug ?? ""}?preview=1`);
  };

  const hasUnsavedChanges = saveState === "dirty";
  const saveLabel =
    saveState === "saving"
      ? t("Saving changes…", "ပြောင်းလဲမှုများကို သိမ်းဆည်းနေသည်…")
      : saveState === "error"
        ? t(
            "Save failed — click Save to retry",
            "သိမ်းဆည်းမရပါ — Save ကိုနှိပ်ပြီး ထပ်ကြိုးစားပါ",
          )
        : saveState === "dirty"
          ? t("Unsaved changes…", "မသိမ်းရသေးသော ပြောင်းလဲမှုများ…")
          : t("All changes saved", "ပြောင်းလဲမှုအားလုံး သိမ်းဆည်းပြီးပါပြီ");

  const progressPct = ((stepIndex + 1) / STEPS.length) * 100;

  return (
    <div className="space-y-6 pb-4">
      {/* ── Top Navigation & Action Bar ──────────────── */}
      <div className="flex flex-col gap-2 rounded-2xl border border-rose-200/70 bg-card/90 p-2.5 shadow-sm backdrop-blur-md sm:flex-row sm:items-center sm:justify-between sm:gap-3 dark:border-rose-900/45">
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => void handleBackToDashboard()}
          disabled={leavingToDashboard}
          className="group h-10 w-full justify-center rounded-xl border-border/80 bg-background px-3.5 text-xs font-semibold text-foreground shadow-2xs transition-all hover:border-rose-300/80 hover:bg-rose-50/70 hover:text-rose-700 sm:h-9 sm:w-auto sm:justify-start sm:text-sm dark:hover:border-rose-800/70 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
        >
          {leavingToDashboard ? (
            <Loader2 className="mr-1.5 h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <ArrowLeft
              className="mr-1.5 h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5"
              aria-hidden
            />
          )}
          <span className="truncate">
            {t("Back to Dashboard", "Dashboard သို့ပြန်မယ်")}
          </span>
        </Button>

        <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={handlePreview}
            disabled={!wish.slug}
            className="h-10 w-full justify-center rounded-xl border-rose-200/80 bg-rose-50/60 px-3 text-xs font-semibold text-rose-700 shadow-2xs transition-all hover:border-rose-300 hover:bg-rose-100/80 sm:h-9 sm:w-auto sm:px-3.5 sm:text-sm dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-900/50"
          >
            <Eye className="mr-1.5 h-4 w-4 shrink-0" />
            <span className="truncate">{t("Preview", "အစမ်းကြည့်မယ်")}</span>
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={() => void handleManualSave()}
            disabled={saveState === "saving"}
            className={cn(
              "relative h-10 w-full justify-center rounded-xl border-0 px-3 text-xs font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 active:translate-y-0 sm:h-9 sm:w-auto sm:px-4 sm:text-sm",
              saveState === "error"
                ? "bg-destructive shadow-destructive/25 hover:bg-destructive/90"
                : saveState === "saved"
                  ? "bg-gradient-to-r from-emerald-500 to-teal-600 shadow-emerald-500/25 hover:from-emerald-600 hover:to-teal-700"
                  : "bg-gradient-to-r from-rose-500 to-pink-600 shadow-rose-500/25 hover:from-rose-600 hover:to-pink-700 hover:shadow-lg hover:shadow-rose-500/30",
            )}
          >
            {saveState === "saving" ? (
              <Loader2 className="mr-1.5 h-4 w-4 shrink-0 animate-spin" aria-hidden />
            ) : saveState === "saved" ? (
              <CheckCircle2 className="mr-1.5 h-4 w-4 shrink-0" aria-hidden />
            ) : (
              <Save className="mr-1.5 h-4 w-4 shrink-0" aria-hidden />
            )}
            <span className="truncate">
              {saveState === "saving"
                ? t("Saving…", "သိမ်းနေသည်…")
                : saveState === "saved"
                  ? t("Saved!", "သိမ်းပြီးပါပြီ!")
                  : saveState === "error"
                    ? t("Retry Save", "ထပ်သိမ်းမယ်")
                    : t("Save", "သိမ်းမယ်")}
            </span>
            {hasUnsavedChanges && (
              <span
                aria-hidden
                className="ml-1.5 h-2 w-2 shrink-0 rounded-full bg-amber-300 ring-2 ring-white/60 motion-safe:animate-pulse"
              />
            )}
          </Button>
        </div>
      </div>

      {/* ── Header ─────────────────────────────────── */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="truncate text-2xl font-bold tracking-tight">
              {wish.title || "Untitled wish"}
            </h1>
            <span
              className={cn(
                "shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide",
                wish.published
                  ? "border-green-200 bg-green-50 text-green-700 dark:border-green-900 dark:bg-green-950/40 dark:text-green-400"
                  : "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-400",
              )}
            >
              {wish.published
                ? t("Published", "မျှဝေလို့ရပါပြီ")
                : t("Draft", "မူကြမ်းအဆင့်")}
            </span>
          </div>
          <p
            role="status"
            aria-live="polite"
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
              saveState === "error"
                ? "border-destructive/30 bg-destructive/10 text-destructive"
                : saveState === "saving" || saveState === "dirty"
                  ? "border-amber-200 bg-amber-50/70 text-amber-700 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300"
                  : "border-emerald-200/80 bg-emerald-50/70 text-emerald-700 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-400",
            )}
          >
            {saveState === "saving" ? (
              <Loader2 className="h-3 w-3 animate-spin" aria-hidden />
            ) : saveState === "error" ? (
              <AlertCircle className="h-3 w-3" aria-hidden />
            ) : saveState === "dirty" ? (
              <Save className="h-3 w-3" aria-hidden />
            ) : (
              <CheckCircle2 className="h-3 w-3" aria-hidden />
            )}
            {saveLabel}
          </p>
        </div>
      </div>

      {/* ── Help affordance callout ─────────────────── */}
      <div className="flex items-start gap-2.5 rounded-xl border border-rose-200/80 bg-gradient-to-r from-rose-50 to-pink-50 px-3.5 py-2.5 text-xs leading-relaxed text-rose-700 shadow-sm dark:border-rose-900/70 dark:from-rose-950/40 dark:to-pink-950/40 dark:text-rose-300">
        <span
          aria-hidden
          className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-pink-600 text-[11px] font-bold text-white shadow-sm"
        >
          ?
        </span>
        <p>
          {lang === "my" ? (
            <>
              ဘယ်ဟာက ဘာအတွက် ဖြည့်ရတာလဲ သေချာမသိဘူးဖြစ်နေသလား။{" "}
              <CircleHelp className="inline size-4 align-[-2px] text-rose-600 dark:text-rose-400 mx-0.5" aria-hidden />{" "}
              သင်္ကေတလေးကို နှိပ်လိုက်ပါ။ ရှင်းပြချက်လေးပေါ်လာပါလိမ့်မယ်။
            </>
          ) : (
            <>
              <span className="font-semibold">Wondering what to enter for any field?</span>{" "}
              Click the{" "}
              <CircleHelp className="inline size-4 align-[-2px] text-rose-600 dark:text-rose-400 mx-0.5" aria-hidden />{" "}
              icon beside it for tips and examples.
            </>
          )}
        </p>
      </div>

      {/* ── Progress stepper — sticky under the header so it stays
           visible while the step content scrolls (horizontal tab
           scroll stays self-contained in overflow-x-auto) ── */}
      <nav
        ref={navRef}
        aria-label="Builder steps"
        className="sticky top-14 z-40 -mx-4 mt-0 bg-background/95 px-4 pt-1.5 pb-1 backdrop-blur supports-[backdrop-filter]:bg-background/60"
      >
        {/* Chips scroll horizontally on narrow screens; the progress bar
            below stays outside this scroll container so it never slides
            with the tabs. */}
        <div className="overflow-x-auto">
        <ol className="flex min-w-max items-center">
          {STEPS.map((s, index) => {
            const isCurrent = s.id === step;
            const isDone = index < stepIndex;
            return (
              <li
                key={s.id}
                className={cn(
                  "flex items-center",
                  // Pink active chip pins to the strip's left edge while
                  // the rest of the tabs scroll past underneath it.
                  isCurrent && "sticky left-0 z-10",
                )}
              >
                <button
                  type="button"
                  onClick={() => goTo(s.id)}
                  aria-current={isCurrent ? "step" : undefined}
                  data-step-active={isCurrent ? "true" : undefined}
                  className={cn(
                    "flex items-center gap-2 rounded-full border py-1.5 pl-1.5 pr-3 text-xs font-medium transition-all duration-200",
                    isCurrent &&
                      "border-transparent bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-md shadow-rose-500/30",
                    isDone &&
                      !isCurrent &&
                      "border-rose-200 bg-rose-50 text-rose-700 hover:border-rose-300 hover:shadow-sm dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:border-rose-800",
                    !isCurrent &&
                      !isDone &&
                      "border-border bg-card text-muted-foreground hover:border-rose-200 hover:text-foreground dark:hover:border-rose-800",
                  )}
                >
                  <span
                    className={cn(
                      "flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold",
                      isCurrent && "bg-white/25 text-white",
                      isDone && !isCurrent && "bg-rose-500 text-white",
                      !isCurrent && !isDone && "bg-muted text-muted-foreground",
                    )}
                    aria-hidden
                  >
                    {isDone && !isCurrent ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      index + 1
                    )}
                  </span>
                  {t(s.label, STEP_MYANMAR_LABELS[s.id])}
                </button>
                {index < STEPS.length - 1 && (
                  <span
                    aria-hidden
                    className={cn(
                      "mx-1 h-px w-4 shrink-0",
                      index < stepIndex
                        ? "bg-rose-400 dark:bg-rose-700"
                        : "bg-border",
                    )}
                  />
                )}
              </li>
            );
          })}
        </ol>
        </div>
        {/* Overall progress bar */}
        <div
          className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-label="Builder progress"
          aria-valuenow={Math.round(progressPct)}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-rose-500 to-pink-600 transition-all duration-500 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </nav>

      {/* ── Step content ───────────────────────────── */}
      <motion.div
        key={step}
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: "easeOut" }}
        className="relative min-h-[40vh] overflow-hidden rounded-2xl border border-border/70 bg-card shadow-[0_1px_2px_rgba(15,23,42,0.04),0_16px_40px_-24px_rgba(244,63,94,0.25)]"
      >
        <div
          aria-hidden
          className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-rose-500 via-pink-500 to-amber-400"
        />
        <div className="p-4 pt-5 sm:p-6 sm:pt-7">
          <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
            {t(`Step ${stepIndex + 1} of ${STEPS.length}`, `အဆင့် ${stepIndex + 1} / ${STEPS.length}`)}
          </p>
          {renderStep()}
        </div>
      </motion.div>

      {/* ── Sticky footer nav ──────────────────────── */}
      <div className="sticky bottom-0 z-30 -mx-4 border-t border-border/60 bg-background/90 backdrop-blur-md supports-[backdrop-filter]:bg-background/75">
        {!stepValid && (
          <div
            role="status"
            aria-live="polite"
            className={cn(
              "border-b border-amber-200/80 bg-amber-50/95 px-4 py-2.5 text-xs transition-transform dark:border-amber-900/50 dark:bg-amber-950/55",
              pulseIssues && "scale-[1.01] bg-amber-100/95 dark:bg-amber-900/65",
            )}
          >
            <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 font-semibold text-amber-800 dark:text-amber-200">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden />
                {t(
                  "Fill in to continue:",
                  "ရှေ့ဆက်ရန် ဖြည့်ပေးရမည့်အချက်များ-",
                )}
              </span>
              {stepIssues.length > 0 ? (
                <div className="flex flex-wrap items-center gap-1.5">
                  {stepIssues.map((issue, idx) =>
                    issue.fieldId ? (
                      <button
                        key={`${issue.fieldId}-${idx}`}
                        type="button"
                        onClick={() => focusIssueField(issue.fieldId)}
                        className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-white px-2.5 py-0.5 text-[11px] font-medium text-amber-900 shadow-xs transition-colors hover:border-amber-500 hover:bg-amber-50 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100 dark:hover:bg-amber-900"
                      >
                        <span>{issue.message}</span>
                        <ArrowUpRight className="h-3 w-3 opacity-70" aria-hidden />
                      </button>
                    ) : (
                      <span
                        key={`${issue.message}-${idx}`}
                        className="inline-flex items-center rounded-full border border-amber-300/80 bg-white/80 px-2.5 py-0.5 text-[11px] font-medium text-amber-900 dark:border-amber-700 dark:bg-amber-950/70 dark:text-amber-100"
                      >
                        {issue.message}
                      </span>
                    ),
                  )}
                </div>
              ) : (
                <span className="text-amber-800/80 dark:text-amber-200/80">
                  {t(
                    "Please complete the required fields above.",
                    "အပေါ်မှ လိုအပ်သည့်အချက်များ ဖြည့်ပေးပါ။",
                  )}
                </span>
              )}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <Button variant="outline" onClick={goPrev} disabled={stepIndex === 0}>
            <ChevronLeft className="mr-1 h-4 w-4" />
            {t("Back", "နောက်သို့")}
          </Button>
          <p
            className="hidden text-xs text-muted-foreground sm:block"
            role="status"
          >
            {t(
              `Step ${stepIndex + 1} of ${STEPS.length}`,
              `အဆင့် ${stepIndex + 1} / ${STEPS.length}`,
            )}
          </p>
          <Button
            onClick={goNext}
            disabled={stepIndex === STEPS.length - 1}
            aria-disabled={stepIndex === STEPS.length - 1 || !stepValid}
            className={cn(
              "bg-gradient-to-r from-rose-500 to-pink-600 text-white shadow-md shadow-rose-500/25 hover:from-rose-600 hover:to-pink-700 hover:shadow-lg hover:shadow-rose-500/30",
              !stepValid &&
                "cursor-not-allowed opacity-55 shadow-none hover:from-rose-500 hover:to-pink-600 hover:shadow-none",
            )}
          >
            {t("Next", "ရှေ့သို့")}
            <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};
