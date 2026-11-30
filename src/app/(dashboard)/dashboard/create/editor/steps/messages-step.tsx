"use client";

import { useEffect } from "react";
import { RotateCcw } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useBuilderText } from "@/lib/builder-text";
import { copy, introductionOccasionCopy, interpolate } from "@/config/copy";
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

  // Occasion & recipient names (guaranteed never empty)
  const occasionCopy = introductionOccasionCopy(wish.occasion);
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
  const defaultIntroDesc = occasionCopy.description;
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

  const defaultMainGiftLikeQuestion = interpolate(
    copy.chapters.gift.doYouLikeItQuestion ?? "{recipientNickname} လက်ဆောင်လေးကို သဘောကျရဲ့လားဟင်? ❤️",
    { recipientNickname: rn, senderNickname: sn },
  );

  const headlineConfig =
    copy.closing.headlines[
      wish.occasion.toLowerCase() as keyof typeof copy.closing.headlines
    ] ?? copy.closing.headlines.fallback;
  const defaultClosingHeadline = rn
    ? interpolate(headlineConfig.withName, { name: rn })
    : headlineConfig.plain;
  const defaultClosingThankYou = copy.closing.thankYou;

  return (
    <div className="space-y-6">
      <StepHeader
        title={t("Messages & Text", "စာသားများပြင်ဆင်ခြင်း")}
        description={t(
          "Personalize every greeting, subtitle, and prompt the recipient sees. The default texts are prefilled so you can edit any words directly.",
          "လက်ခံမယ့်သူ မြင်ရမည့် စာသားများကို ပြင်ဆင်ရန်ဖြစ်ပါသည်။ မူလ default စာသားများကို ကြိုတင်ဖြည့်သွင်းပေးထားပြီး သင်စိတ်ကြိုက် စကားလုံးများကို တိုက်ရိုက် ပြင်ဆင်နိုင်ပါသည်။",
        )}
      />

      {/* ── 1. Introduction Screen ───────────────────── */}
      <section className="space-y-4 rounded-lg border p-4">
        <div className="flex items-center gap-1.5">
          <h3 className="text-sm font-semibold">
            {t("1. Introduction Screen", "၁။ မိတ်ဆက်မျက်နှာပြင်")}
          </h3>
          <FieldHelp title={t("Introduction Screen", "မိတ်ဆက်မျက်နှာပြင်")}>
            {t(
              "The first screen the recipient sees after opening the link. Welcomes them before the surprise begins.",
              "Link ဖွင့်လိုက်ပြီးနောက် အရင်ဆုံးမြင်ရမည့် မျက်နှာပြင်ဖြစ်ပါသည်။ Wish ကို စတင်ကြိုဆိုမည့် ကြေညာစာသားဖြစ်သည်။",
            )}
          </FieldHelp>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <Label htmlFor="intro-desc" className="text-xs font-medium">
                {t("Welcome paragraph (below the title)", "ကြိုဆိုစကား (ခေါင်းစဉ်အောက် စာပိုဒ်)")}
              </Label>
              <FieldHelp title={t("Welcome paragraph", "ကြိုဆိုစကား")}>
                {t(
                  "The warm paragraph introducing the surprise. Defaults to the occasion's story.",
                  "အထိမ်းအမှတ်အလိုက် မူလပါရှိသော စာပိုဒ်အစား သင်ကိုယ်ပိုင် စာသား ရေးနိုင်ပါသည်။",
                )}
              </FieldHelp>
            </div>
            {cc.introDescription !== undefined && getFieldValue("introDescription", defaultIntroDesc) !== defaultIntroDesc && (
              <button
                type="button"
                onClick={() => clear("introDescription")}
                className="inline-flex items-center gap-1 text-[11px] text-rose-600 hover:text-rose-700 dark:text-rose-400 hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                {t("Reset to default", "မူလအတိုင်းထားမယ်")}
              </button>
            )}
          </div>
          <Textarea
            id="intro-desc"
            rows={4}
            value={getFieldValue("introDescription", defaultIntroDesc)}
            onChange={(e) => update({ introDescription: e.target.value })}
            className="resize-y text-sm"
            maxLength={600}
          />
          <p className="text-right text-xs text-muted-foreground">
            {getFieldValue("introDescription", defaultIntroDesc).length}/600
          </p>
        </div>
      </section>

      {/* ── 2. Start / Cake Screen ───────────────────── */}
      <section className="space-y-4 rounded-lg border p-4">
        <div className="flex items-center gap-1.5">
          <h3 className="text-sm font-semibold">
            {t("2. Cake & Start Screen", "၂။ ကိတ်မုန့်နှင့် အဖွင့်မျက်နှာပြင်")}
          </h3>
          <FieldHelp title={t("Cake & Start Screen", "ကိတ်မုန့်နှင့် အဖွင့်မျက်နှာပြင်")}>
            {t(
              "The screen with the celebration cake where candles are lit, or the start greeting before chapters begin.",
              "ကိတ်မုန့်မီးညှိရမည့် အဆင့် သို့မဟုတ် အစပြုမျက်နှာပြင်ပေါ်တွင် ပြသမည့် မက်ဆေ့ခ်ျဖြစ်ပါသည်။",
            )}
          </FieldHelp>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <Label htmlFor="start-greeting" className="text-xs font-medium">
                {t("Greeting message (above the cake/interaction)", "နှုတ်ခွန်းဆက်စကား (ကိတ်မုန့်အပေါ်ရှိ စာသား)")}
              </Label>
              <FieldHelp title={t("Greeting message", "နှုတ်ခွန်းဆက်စကား")}>
                {t(
                  "Greeting shown above the cake. Default: 'ဒါကတော့ {recipientNickname}အတွက် မွေးနေ့ကိတ်လေးပါ။ ကဲ မွေးနေ့ပွဲလေးစလိုက်ရအောင် ဖယောင်းတိုင်လေးတွေ မီးညှိလိုက်တော့နော်။'",
                  "ကိတ်မုန့်အပေါ်ရှိ နှုတ်ခွန်းဆက်စကား။ သင်စိတ်ကြိုက် ပြင်နိုင်ပါသည်။",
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

      {/* ── 3. Gift Box Opening Screen ───────────────── */}
      <section className="space-y-4 rounded-lg border p-4">
        <div className="flex items-center gap-1.5">
          <h3 className="text-sm font-semibold">
            {t("3. Gift Box Screen", "၃။ လက်ဆောင်ပုံးမျက်နှာပြင်")}
          </h3>
          <FieldHelp title={t("Gift Box Screen", "လက်ဆောင်ပုံးမျက်နှာပြင်")}>
            {t(
              "The 3D gift box screen before the chapters start. Controls the tagline above the box and the heading when the box pops open.",
              "Chapter များ မစတင်မီ လက်ဆောင်ပုံး ဖွင့်ဖောက်သည့် မျက်နှာပြင်ဖြစ်ပါသည်။",
            )}
          </FieldHelp>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="gift-box-intro" className="text-xs font-medium">
              {t("Tagline above the gift box (before opening)", "လက်ဆောင်ပုံးအပေါ်ရှိ စာသား (မဖွင့်မီ)")}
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
              {t("\"Gifts for you\" heading (after box pops open)", "လက်ဆောင်ပုံးပွင့်သွားချိန် ပေါ်လာမည့် ခေါင်းစဉ်")}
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

      {/* ── 4. Photos Chapter ────────────────────────── */}
      <section className="space-y-4 rounded-lg border p-4">
        <div className="flex items-center gap-1.5">
          <h3 className="text-sm font-semibold">
            {t("4. Photos Chapter", "၄။ ဓာတ်ပုံအမှတ်တရ Chapter")}
          </h3>
          <FieldHelp title={t("Photos Chapter", "ဓာတ်ပုံအမှတ်တရ Chapter")}>
            {t(
              "The photo album cover title and subtitle shown before and during the flip-album experience.",
              "ဓာတ်ပုံအယ်လ်ဘမ်ပေါ်တွင် ပြသပေးမည့် ခေါင်းစဉ်နှင့် စာသားဖြစ်ပါသည်။",
            )}
          </FieldHelp>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="photos-title" className="text-xs font-medium">
              {t("Album title", "အယ်လ်ဘမ် ခေါင်းစဉ်")}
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
              {t("Album subtitle", "အယ်လ်ဘမ် စာတန်းထိုး")}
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

      {/* ── 5. Timeline Chapter ──────────────────────── */}
      <section className="space-y-4 rounded-lg border p-4">
        <div className="flex items-center gap-1.5">
          <h3 className="text-sm font-semibold">
            {t("5. Timeline Chapter", "၅။ အမှတ်တရနေ့စွဲများ Chapter")}
          </h3>
          <FieldHelp title={t("Timeline Chapter", "အမှတ်တရနေ့စွဲများ Chapter")}>
            {t(
              "The heading and subtitle introducing the memory timeline diary.",
              "အမှတ်တရ နေ့စွဲများ မှတ်တမ်းအစတွင် ပြသမည့် ခေါင်းစဉ်နှင့် စာသားဖြစ်ပါသည်။",
            )}
          </FieldHelp>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="timeline-title" className="text-xs font-medium">
              {t("Timeline header eyebrow", "Timeline ခေါင်းစဉ်ငယ်")}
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
              {t("Timeline subtitle", "Timeline စာတန်းထိုး")}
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

      {/* ── 6. Gift Chapter Gate ─────────────────────── */}
      <section className="space-y-4 rounded-lg border p-4">
        <div className="flex items-center gap-1.5">
          <h3 className="text-sm font-semibold">
            {t("6. Gift & Challenge Chapter", "၆။ လက်ဆောင်နှင့် Challenge Chapter")}
          </h3>
          <FieldHelp title={t("Gift & Challenge Chapter", "လက်ဆောင်နှင့် Challenge Chapter")}>
            {t(
              "Text shown at the start of the gift reveal chapter — the title and the gate prompt guiding the recipient through unlocking their gift.",
              "လက်ဆောင် chapter အစတွင် ဖော်ပြမည့် ကြိုဆိုစာသားနှင့် challenge လမ်းညွှန်ချက်ဖြစ်ပါသည်။",
            )}
          </FieldHelp>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="gift-intro" className="text-xs font-medium">
              {t("Title above the gate", "Gate အပေါ်က ခေါင်းစဉ်")}
            </Label>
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
                {t("Gate instruction text", "Gate လမ်းညွှန်စာသား")}
              </Label>
              <FieldHelp title={t("Gate instruction", "Gate လမ်းညွှန်စာသား")}>
                {t(
                  "Tells the recipient how to unlock their gift. Adapts automatically to the challenge chosen in the Gift step (PIN, multiple choice, heart catch, or tap to open).",
                  "လက်ဆောင်ဖွင့်ရန် ဘာလုပ်ရမလဲ လမ်းညွှန်သော စာသားဖြစ်ပါသည်။ အကယ်၍ ချန်ထားပါက Gift step တွင် ရွေးထားသော challenge အမျိုးအစားအလိုက် သင့်လျော်သော default စာသားကို အလိုအလျောက် သုံးပေးပါမည်။",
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
                {t("\"Do you like it?\" question for main gift", "လက်ဆောင်အတွက် \"သဘောကျရဲ့လား\" မေးခွန်း")}
              </Label>
              <FieldHelp title={t("\"Do you like it?\" question", "\"သဘောကျရဲ့လား\" မေးခွန်း")}>
                {t(
                  "The playful question asked above the response buttons once the gift is revealed.",
                  "လက်ဆောင်ဖွင့်ပြီးသည့်နောက် အဖြေခလုတ်များအပေါ်တွင် စနောက်မေးမြန်းမည့် မေးခွန်းစာသားဖြစ်ပါသည်။",
                )}
              </FieldHelp>
            </div>
            {cc.mainGiftLikeQuestion !== undefined && getFieldValue("mainGiftLikeQuestion", defaultMainGiftLikeQuestion) !== defaultMainGiftLikeQuestion && (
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
          <Input
            id="main-gift-like-q"
            value={getFieldValue("mainGiftLikeQuestion", defaultMainGiftLikeQuestion)}
            onChange={(e) => update({ mainGiftLikeQuestion: e.target.value })}
            className="text-sm"
            maxLength={150}
          />
        </div>
      </section>

      {/* ── 7. Closing / Finale Screen ───────────────── */}
      <section className="space-y-4 rounded-lg border p-4">
        <div className="flex items-center gap-1.5">
          <h3 className="text-sm font-semibold">
            {t("7. Closing & Finale Screen", "၇။ နိဂုံးမျက်နှာပြင်")}
          </h3>
          <FieldHelp title={t("Closing & Finale Screen", "နိဂုံးမျက်နှာပြင်")}>
            {t(
              "The final screen the recipient sees at the very end of the experience.",
              "Experience ပြီးဆုံးချိန်တွင် အဆုံးသတ်အဖြစ် မြင်ရမည့် မျက်နှာပြင်ဖြစ်ပါသည်။",
            )}
          </FieldHelp>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="closing-headline" className="text-xs font-medium">
              {t("Finale headline", "နိဂုံး ခေါင်းစဉ်ကြီး")}
            </Label>
            {cc.closingHeadline !== undefined && getFieldValue("closingHeadline", defaultClosingHeadline) !== defaultClosingHeadline && (
              <button
                type="button"
                onClick={() => clear("closingHeadline")}
                className="inline-flex items-center gap-1 text-[11px] text-rose-600 hover:text-rose-700 dark:text-rose-400 hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                {t("Reset to default", "မူလအတိုင်းထားမယ်")}
              </button>
            )}
          </div>
          <Input
            id="closing-headline"
            value={getFieldValue("closingHeadline", defaultClosingHeadline)}
            onChange={(e) => update({ closingHeadline: e.target.value })}
            className="text-sm"
            maxLength={80}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="closing-thankyou" className="text-xs font-medium">
              {t("Thank-you paragraph", "ကျေးဇူးတင်လွှာ စာပိုဒ်")}
            </Label>
            {cc.closingThankYou !== undefined && getFieldValue("closingThankYou", defaultClosingThankYou) !== defaultClosingThankYou && (
              <button
                type="button"
                onClick={() => clear("closingThankYou")}
                className="inline-flex items-center gap-1 text-[11px] text-rose-600 hover:text-rose-700 dark:text-rose-400 hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                {t("Reset to default", "မူလအတိုင်းထားမယ်")}
              </button>
            )}
          </div>
          <Textarea
            id="closing-thankyou"
            rows={4}
            value={getFieldValue("closingThankYou", defaultClosingThankYou)}
            onChange={(e) => update({ closingThankYou: e.target.value })}
            className="resize-y text-sm"
            maxLength={500}
          />
          <p className="text-right text-xs text-muted-foreground">
            {getFieldValue("closingThankYou", defaultClosingThankYou).length}/500
          </p>
        </div>
      </section>
    </div>
  );
};
