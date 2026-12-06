"use client";

import { useEffect } from "react";
import { RotateCcw } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useBuilderText } from "@/lib/builder-text";
import { copy, interpolate } from "@/config/copy";
import { resolveNicknames, injectNicknamesIntoText } from "@/lib/nickname-sync";
import { FieldHelp } from "../field-help";
import { StepHeader } from "../step-header";
import type { StepProps } from "../types";
import type { WishCustomCopy } from "@/types/wish";

/**
 * Step 8 — Messages & Text: creator-editable copy for every text
 * the recipient sees throughout the surprise experience.
 *
 * All fields are pre-filled with their natural default texts so creators
 * can easily edit, tweak, or replace any part without losing the original text.
 */
export const MessagesStep = ({
  wish,
  config,
  updateConfig,
  onValidityChange,
}: StepProps) => {
  const t = useBuilderText();
  const cc = config.customCopy ?? {};

  useEffect(() => {
    onValidityChange(true);
  }, [onValidityChange]);

  const update = (patch: Partial<WishCustomCopy>) => {
    updateConfig({ customCopy: { ...cc, ...patch } });
  };

  const clear = (key: keyof WishCustomCopy) => {
    const next = { ...cc };
    delete next[key];
    updateConfig({ customCopy: next });
  };

  // Recipient & sender names (guaranteed never empty)
  const { rn, sn } = resolveNicknames(config, wish);

  // Helper to get field value with auto-injected nicknames
  const getFieldValue = (key: keyof WishCustomCopy, defaultVal: string): string => {
    if (cc[key] !== undefined) {
      return injectNicknamesIntoText(cc[key]!, rn, sn);
    }
    return defaultVal;
  };

  // Natural defaults for each field
  const defaultStartGreeting = interpolate(copy.start.birthdayGreeting, {
    recipientNickname: rn,
  });
  const defaultGiftBoxIntro = interpolate(copy.giftOpening.boxIntro, {
    recipientNickname: rn,
    senderNickname: sn,
  });
  const defaultGiftsForYou = interpolate(copy.giftOpening.giftsForYou, {
    recipientNickname: rn,
  });
  const defaultPhotosTitle = interpolate(copy.chapters.photos.title, {
    senderNickname: sn,
  });
  const defaultPhotosSubtitle = interpolate(copy.chapters.photos.subtitle, {
    senderNickname: sn,
    recipientNickname: rn,
  });
  const defaultTimelineTitle = interpolate(copy.chapters.timeline.chapterLabel, {
    senderNickname: sn,
  });
  const defaultTimelineSubtitle = interpolate(copy.stages.timeline.subtitleMine, {
    recipientNickname: rn,
    senderNickname: sn,
  });

  return (
    <div className="space-y-6">
      <StepHeader
        title={t("Messages and text", "စာသားများပြင်ရန်")}
        description={t(
          "Customize all messages and greetings your recipient will see throughout their surprise journey. Default texts are pre-filled so you can easily edit or personalize them.",
          "လက်ခံမယ့်သူမြင်ရမယ့် စာသားတွေ၊ message တွေကိုပြင်ဆင်လို့ရပါတယ်။",
        )}
      />

      {/* ── 1. Start / Cake Screen ───────────────────── */}
      <section className="space-y-4 rounded-lg border p-4">
        <div className="flex items-center gap-1.5">
          <h3 className="text-sm font-semibold">
            {t("1. Cake Screen", "1. Cake Screen")}
          </h3>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <Label htmlFor="start-greeting" className="text-xs font-medium">
                {t("Greeting message (above the cake)", "ကိတ်ရဲ့အထက်မှာ ပြထားမယ် စာသား")}
              </Label>
              <FieldHelp
                title={t("Greeting message", "နှုတ်ခွန်းဆက်စကား")}
                screenshots={["/ExampleScreenShots/Greeting-Message(Above-the-cake).jpg"]}
              >
                {t(
                  "A small message shown above the cake. See the picture.",
                  "ကိတ်ရဲ့အထက်မှာ ပြထားမယ့်စာသေးလေးပါ။ ပုံထဲမှာကြည့်ပါ။",
                )}
              </FieldHelp>
            </div>
            {cc.startGreeting !== undefined && getFieldValue("startGreeting", defaultStartGreeting) !== defaultStartGreeting && (
              <button
                type="button"
                onClick={() => clear("startGreeting")}
                className="inline-flex items-center gap-1 text-[11px] text-rose-600 hover:text-rose-700 dark:text-rose-400 hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                {t("Reset to default", "မူလအတိုင်းထားမယ်")}
              </button>
            )}
          </div>
          <Textarea
            id="start-greeting"
            rows={3}
            value={getFieldValue("startGreeting", defaultStartGreeting)}
            onChange={(e) => update({ startGreeting: e.target.value })}
            className="resize-y text-sm"
            maxLength={300}
          />
        </div>
      </section>

      {/* ── 2. Gift Box Opening Screen ───────────────── */}
      <section className="space-y-4 rounded-lg border p-4">
        <div className="flex items-center gap-1.5">
          <h3 className="text-sm font-semibold">
            {t("2. Gift Box Screen", "2. Gift Box Screen")}
          </h3>
          <FieldHelp
            title={t("Gift Box Screen", "Gift Box Screen")}
            screenshots={[
              {
                src: "/ExampleScreenShots/Gift-Box-intro(Before-opening).jpg",
                label: "Before opening",
                labelMy: "ဘူးမဖွင့်ခင်",
              },
              {
                src: "/ExampleScreenShots/Heading-Revealed-When-Box-Open.jpg",
                label: "When box opens",
                labelMy: "ဘူးဖွင့်ပြီးချိန်",
              },
            ]}
          >
            {t(
              "The playful gift box reveal presented before your chapters unfold.",
              "လက်ဆောင်ပုံးမဖွင့်ခင် နဲ့ ဖွင့်ပြီးတဲ့အခါတွေမှာပြထားမယ့်စာသားလေးတွေပါ။ ပုံထဲမှာကြည့်ပါ။",
            )}
          </FieldHelp>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="gift-box-intro" className="text-xs font-medium">
              {t("Gift box intro (before opening)", "Gift box intro (before opening)")}
            </Label>
            {cc.giftBoxIntro !== undefined && getFieldValue("giftBoxIntro", defaultGiftBoxIntro) !== defaultGiftBoxIntro && (
              <button
                type="button"
                onClick={() => clear("giftBoxIntro")}
                className="inline-flex items-center gap-1 text-[11px] text-rose-600 hover:text-rose-700 dark:text-rose-400 hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                {t("Reset to default", "မူလအတိုင်းထားမယ်")}
              </button>
            )}
          </div>
          <Textarea
            id="gift-box-intro"
            rows={3}
            value={getFieldValue("giftBoxIntro", defaultGiftBoxIntro)}
            onChange={(e) => update({ giftBoxIntro: e.target.value })}
            className="resize-y text-sm"
            maxLength={300}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="gifts-for-you" className="text-xs font-medium">
              {t("Heading revealed when box opens", "Heading revealed when box opens")}
            </Label>
            {cc.giftsForYou !== undefined && getFieldValue("giftsForYou", defaultGiftsForYou) !== defaultGiftsForYou && (
              <button
                type="button"
                onClick={() => clear("giftsForYou")}
                className="inline-flex items-center gap-1 text-[11px] text-rose-600 hover:text-rose-700 dark:text-rose-400 hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                {t("Reset to default", "မူလအတိုင်းထားမယ်")}
              </button>
            )}
          </div>
          <Input
            id="gifts-for-you"
            value={getFieldValue("giftsForYou", defaultGiftsForYou)}
            onChange={(e) => update({ giftsForYou: e.target.value })}
            className="text-sm"
            maxLength={120}
          />
        </div>
      </section>

      {/* ── 3. Photos Chapter ────────────────────────── */}
      <section className="space-y-4 rounded-lg border p-4">
        <div className="flex items-center gap-1.5">
          <h3 className="text-sm font-semibold">
            {t("3. Photo Chapter", "3. Photo Chapter")}
          </h3>
          <FieldHelp
            title={t("Photo Chapter", "Photo Chapter")}
            screenshots={["/ExampleScreenShots/Photo Chapter(At the messages chapter).jpg"]}
          >
            {t(
              "The title and heartfelt subtitle displayed on your photo album.",
              "Photo Chapter မှာ မြင်ရမယ့် စာသားတွေပါ။ ပုံထဲမှာကြည့်ပါ။",
            )}
          </FieldHelp>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="photos-title" className="text-xs font-medium">
              {t("Photo album title", "Photo album title")}
            </Label>
            {cc.photosTitle !== undefined && getFieldValue("photosTitle", defaultPhotosTitle) !== defaultPhotosTitle && (
              <button
                type="button"
                onClick={() => clear("photosTitle")}
                className="inline-flex items-center gap-1 text-[11px] text-rose-600 hover:text-rose-700 dark:text-rose-400 hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                {t("Reset to default", "မူလအတိုင်းထားမယ်")}
              </button>
            )}
          </div>
          <Input
            id="photos-title"
            value={getFieldValue("photosTitle", defaultPhotosTitle)}
            onChange={(e) => update({ photosTitle: e.target.value })}
            className="text-sm"
            maxLength={80}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="photos-subtitle" className="text-xs font-medium">
              {t("Photo album subtitle", "Photo album subtitle")}
            </Label>
            {cc.photosSubtitle !== undefined && getFieldValue("photosSubtitle", defaultPhotosSubtitle) !== defaultPhotosSubtitle && (
              <button
                type="button"
                onClick={() => clear("photosSubtitle")}
                className="inline-flex items-center gap-1 text-[11px] text-rose-600 hover:text-rose-700 dark:text-rose-400 hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                {t("Reset to default", "မူလအတိုင်းထားမယ်")}
              </button>
            )}
          </div>
          <Textarea
            id="photos-subtitle"
            rows={2}
            value={getFieldValue("photosSubtitle", defaultPhotosSubtitle)}
            onChange={(e) => update({ photosSubtitle: e.target.value })}
            className="resize-y text-sm"
            maxLength={200}
          />
        </div>
      </section>

      {/* ── 4. Timeline Chapter ──────────────────────── */}
      <section className="space-y-4 rounded-lg border p-4">
        <div className="flex items-center gap-1.5">
          <h3 className="text-sm font-semibold">
            {t("4. Timeline Chapter", "4. Timeline Chapter")}
          </h3>
          <FieldHelp
            title={t("Timeline Chapter", "Timeline Chapter")}
            screenshots={["/ExampleScreenShots/Timeline-Chapter-(At the messages chapter).jpg"]}
          >
            {t(
              "The title and caption introducing your shared memories timeline.",
              "Timeline Chapter( အမှတ်တရနေ့စွဲများ) မှာ မြင်ရမယ့် စာသားလေးတွေပါ။ ပုံထဲမှာကြည့်ပါ။",
            )}
          </FieldHelp>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="timeline-title" className="text-xs font-medium">
              {t("Timeline title", "Timeline title")}
            </Label>
            {cc.timelineTitle !== undefined && getFieldValue("timelineTitle", defaultTimelineTitle) !== defaultTimelineTitle && (
              <button
                type="button"
                onClick={() => clear("timelineTitle")}
                className="inline-flex items-center gap-1 text-[11px] text-rose-600 hover:text-rose-700 dark:text-rose-400 hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                {t("Reset to default", "မူလအတိုင်းထားမယ်")}
              </button>
            )}
          </div>
          <Input
            id="timeline-title"
            value={getFieldValue("timelineTitle", defaultTimelineTitle)}
            onChange={(e) => update({ timelineTitle: e.target.value })}
            className="text-sm"
            maxLength={80}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="timeline-subtitle" className="text-xs font-medium">
              {t("Timeline caption", "Timeline caption")}
            </Label>
            {cc.timelineSubtitle !== undefined && getFieldValue("timelineSubtitle", defaultTimelineSubtitle) !== defaultTimelineSubtitle && (
              <button
                type="button"
                onClick={() => clear("timelineSubtitle")}
                className="inline-flex items-center gap-1 text-[11px] text-rose-600 hover:text-rose-700 dark:text-rose-400 hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                {t("Reset to default", "မူလအတိုင်းထားမယ်")}
              </button>
            )}
          </div>
          <Textarea
            id="timeline-subtitle"
            rows={2}
            value={getFieldValue("timelineSubtitle", defaultTimelineSubtitle)}
            onChange={(e) => update({ timelineSubtitle: e.target.value })}
            className="resize-y text-sm"
            maxLength={250}
          />
        </div>
      </section>
    </div>
  );
};
