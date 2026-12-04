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

  // Challenge type for gift gate
  const challengeType = config.settings.giftChapter?.challenge?.type ?? "tap";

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
  const defaultGiftChapterIntro = copy.chapters.gift.intro;
  const defaultGiftChapterIntroSub =
    challengeType === "pin"
      ? interpolate(
          `${copy.chapters.gift.introSubLead} ${copy.challenges.instructions.pin}`,
          { recipientNickname: rn, senderNickname: sn },
        )
      : challengeType === "multiple-choice"
        ? interpolate(
            `${copy.chapters.gift.introSubLead} ${copy.challenges.instructions.multipleChoice}`,
            { recipientNickname: rn, senderNickname: sn },
          )
        : challengeType === "heart-catch"
          ? interpolate(
              `${copy.chapters.gift.introSubLead} ${copy.challenges.instructions.heartCatch}`,
              { recipientNickname: rn, senderNickname: sn },
            )
          : interpolate(
              `${copy.chapters.gift.introSubLead} ${copy.challenges.instructions.tap}`,
              { recipientNickname: rn, senderNickname: sn },
            );

  const defaultMainGiftLikeQuestion =
    copy.chapters.gift.bonusTeaser ??
    "မပြီးသေးဘူးနော်။ နောက်မှာ ဘောနပ်စ်တွေကျန်သေးတယ်။ သွားပြီး ကံစမ်းလိုက်ဦးနော်";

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
              <FieldHelp title={t("Greeting message", "နှုတ်ခွန်းဆက်စကား")}>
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
          <FieldHelp title={t("Gift Box Screen", "Gift Box Screen")}>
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
          <FieldHelp title={t("Photo Chapter", "Photo Chapter")}>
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
          <FieldHelp title={t("Timeline Chapter", "Timeline Chapter")}>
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

      {/* ── 5. Gift Chapter Gate ─────────────────────── */}
      <section className="space-y-4 rounded-lg border p-4">
        <div className="flex items-center gap-1.5">
          <h3 className="text-sm font-semibold">
            {t("5. Gift & Challenge Chapter", "၅။ လက်ဆောင်နှင့် Challenge Chapter")}
          </h3>
          <FieldHelp title={t("Gift & Challenge Chapter", "လက်ဆောင်နှင့် Challenge Chapter")}>
            {t(
              "The title and challenge instructions introducing the Gift chapter.",
              "လက်ဆောင် chapter အစတွင် ဖော်ပြမည့် ကြိုဆိုစာသားနှင့် challenge လမ်းညွှန်ချက်ဖြစ်ပါသည်။",
            )}
          </FieldHelp>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <Label htmlFor="gift-intro" className="text-xs font-medium">
                {t("Title above the gate", "ခေါင်းစဉ်")}
              </Label>
              <FieldHelp title={t("Title above the gate", "ခေါင်းစဉ်")}>
                {t(
                  "The title shown above the gate in the Gift chapter.",
                  "Gift chapter မှာမြင်ရမယ့်ခေါင်းစဉ်လေးပါ။ ပုံထဲမှာကြည့်ပါ။",
                )}
              </FieldHelp>
            </div>
            {cc.giftChapterIntro !== undefined && getFieldValue("giftChapterIntro", defaultGiftChapterIntro) !== defaultGiftChapterIntro && (
              <button
                type="button"
                onClick={() => clear("giftChapterIntro")}
                className="inline-flex items-center gap-1 text-[11px] text-rose-600 hover:text-rose-700 dark:text-rose-400 hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                {t("Reset to default", "မူလအတိုင်းထားမယ်")}
              </button>
            )}
          </div>
          <Input
            id="gift-intro"
            value={getFieldValue("giftChapterIntro", defaultGiftChapterIntro)}
            onChange={(e) => update({ giftChapterIntro: e.target.value })}
            className="text-sm"
            maxLength={60}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <Label htmlFor="gift-intro-sub" className="text-xs font-medium">
                {t("Challenge instructions", "Challengeအတွက်စာသား")}
              </Label>
              <FieldHelp title={t("Challenge instruction", "Challengeအတွက်စာသား")}>
                {t(
                  "Instructions explaining how to unlock the gift. If left empty, default wording for your selected challenge will be used automatically.",
                  "challenge instruction လေးပါ။ ပုံထဲမှာကြည့်ပါ။",
                )}
              </FieldHelp>
            </div>
            {cc.giftChapterIntroSub !== undefined && getFieldValue("giftChapterIntroSub", defaultGiftChapterIntroSub) !== defaultGiftChapterIntroSub && (
              <button
                type="button"
                onClick={() => clear("giftChapterIntroSub")}
                className="inline-flex items-center gap-1 text-[11px] text-rose-600 hover:text-rose-700 dark:text-rose-400 hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                {t("Reset to default", "မူလအတိုင်းထားမယ်")}
              </button>
            )}
          </div>
          <Textarea
            id="gift-intro-sub"
            rows={3}
            value={getFieldValue("giftChapterIntroSub", defaultGiftChapterIntroSub)}
            onChange={(e) => update({ giftChapterIntroSub: e.target.value })}
            className="resize-y text-sm"
            maxLength={300}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <Label htmlFor="main-gift-like-q" className="text-xs font-medium">
                {t(
                  "Message before bonus games",
                  "ဘောနပ်စ်ဂိမ်းမသွားခင် ပြမည့်စာသား",
                )}
              </Label>
              <FieldHelp
                title={t(
                  "Message before bonus games",
                  "ဘောနပ်စ်ဂိမ်းမသွားခင် ပြမည့်စာသား",
                )}
              >
                {t(
                  "Shown right below the main gift to invite them into the bonus games (default: Not done yet! Bonus rewards are waiting next — go try your luck!).",
                  "အဓိကလက်ဆောင်အောက်မှာ ဘောနပ်စ်ဂိမ်းဆီ ဖိတ်ခေါ်တဲ့ စာသားလေးပါ။",
                )}
              </FieldHelp>
            </div>
            {cc.mainGiftLikeQuestion !== undefined &&
              getFieldValue("mainGiftLikeQuestion", defaultMainGiftLikeQuestion) !==
                defaultMainGiftLikeQuestion && (
                <button
                  type="button"
                  onClick={() => clear("mainGiftLikeQuestion")}
                  className="inline-flex items-center gap-1 text-[11px] text-rose-600 hover:text-rose-700 dark:text-rose-400 hover:underline"
                >
                  <RotateCcw className="h-3 w-3" />
                  {t("Reset to default", "မူလအတိုင်းထားမယ်")}
                </button>
              )}
          </div>
          <Textarea
            id="main-gift-like-q"
            rows={2}
            value={getFieldValue("mainGiftLikeQuestion", defaultMainGiftLikeQuestion)}
            onChange={(e) => update({ mainGiftLikeQuestion: e.target.value })}
            className="resize-y text-sm"
            maxLength={200}
          />
        </div>
      </section>
    </div>
  );
};
