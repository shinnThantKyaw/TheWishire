"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Gift, Plus, Trash2, Upload, Loader2, RotateCcw, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { copy, interpolate } from "@/config/copy";
import { resolveNicknames, injectNicknamesIntoText } from "@/lib/nickname-sync";
import { useBuilderText } from "@/lib/builder-text";
import { useLandingLanguage } from "@/components/landing/language-provider";
import { uploadFile } from "@/lib/supabase/storage";
import { MAX_FILE_BYTES, formatBytes } from "@/lib/media-limits";
import { removeOptionAt } from "@/lib/challenge-options";
import { normalizeWeights, rebalanceWeights } from "@/lib/weight-distribution";
import type { GiftChapterConfig, GiftChallengeConfig } from "@/types/wish";
import type {
  GiftBoxItem,
  GiftBoxPickingConfig,
  GiftBoxTier,
  MiniGameConfig,
  RewardItem,
} from "@/types/experience";
import { StepHeader } from "../step-header";
import { FieldHelp } from "../field-help";
import type { StepProps, StepValidationIssue } from "../types";

type ChallengeType = "none" | GiftChallengeConfig["type"];

const CHALLENGE_OPTIONS: { value: ChallengeType; label: string; my: string }[] = [
  {
    value: "none",
    label: "No challenge — tap to reveal the gift",
    my: "Challenge မထားတော့ဘူး။ screen ကိုထိလိုက်ရုံနဲ့ လက်ဆောင်ကိုမြင်ရမယ်။",
  },
  {
    value: "pin",
    label: "PIN passcode with a helpful hint",
    my: "နံပါတ် PIN လေး ခံထားမယ်။ hint(အရိပ်အမြွက်) ပေးထားမယ်။",
  },
  {
    value: "multiple-choice",
    label: "Multiple-choice question",
    my: "မေးခွန်းတစ်ခုမေးပြီး ရွေးစရာအဖြေတွေပေးထားမယ်။",
  },
  {
    value: "heart-catch",
    label: "Heart catch mini-game",
    my: "အသည်းလေးတွေ လိုက်ဖမ်းရတဲ့ ဂိမ်းလေးကစားခိုင်းမယ်။",
  },
];

const DEFAULT_ITEMS: RewardItem[] = [
  { id: "1", label: "Love Note", emoji: "💌", description: "A sweet handwritten note", probability: 30 },
  { id: "2", label: "Flowers", emoji: "🌸", description: "A bouquet of virtual flowers", probability: 30 },
  { id: "3", label: "Chocolate", emoji: "🍫", description: "Your favorite chocolate box", probability: 40 },
];

const makeItem = (): RewardItem => ({
  id: `r-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
  label: "",
  emoji: "🎁",
  description: "",
  probability: 10,
});

const DEFAULT_GIFT_BOXES: GiftBoxItem[] = [
  { id: "gb-1", tier: "nice", emoji: "🌟", label: "Grand Surprise", description: "Special wish reward" },
  { id: "gb-2", tier: "normal", emoji: "🍫", label: "Sweet Treat", description: "Chocolate or favorite snack" },
  { id: "gb-3", tier: "normal", emoji: "💌", label: "Love Note", description: "A heartfelt little note" },
  { id: "gb-4", tier: "normal", emoji: "🧋", label: "Drink Date", description: "Coffee or boba on me" },
  { id: "gb-5", tier: "empty", emoji: "💨", label: "Empty", description: "" },
  { id: "gb-6", tier: "empty", emoji: "💨", label: "Empty", description: "" },
];

const makeGiftBox = (index: number, tier: GiftBoxTier = "normal"): GiftBoxItem => ({
  id: `gb-${Date.now()}-${index}-${Math.floor(Math.random() * 1000)}`,
  tier,
  emoji: tier === "nice" ? "🌟" : tier === "empty" ? "💨" : "🎁",
  label: tier === "empty" ? "Empty" : "",
  description: "",
});

/**
 * Percentage input for one prize weight. Keeps its own text so the field
 * can be cleared and retyped — the previous `Number(value) || 1` snapped
 * straight back to 1, making it impossible to replace a value cleanly.
 * The value is committed (and the others rebalanced) on blur / Enter.
 */
const WeightInput = ({
  value,
  max,
  ariaLabel,
  className,
  onCommit,
}: {
  value: number;
  max: number;
  ariaLabel: string;
  className?: string;
  onCommit: (next: number) => void;
}) => {
  const [text, setText] = useState(() => String(value));
  const [prevValue, setPrevValue] = useState(value);

  // External changes (e.g. the others rebalanced) should update the field.
  if (prevValue !== value) {
    setPrevValue(value);
    setText(String(value));
  }

  const commit = () => {
    const parsed = Number.parseInt(text, 10);
    const next = Number.isFinite(parsed) ? Math.min(Math.max(parsed, 1), max) : 1;
    setText(String(next));
    onCommit(next);
  };

  return (
    <Input
      type="text"
      inputMode="numeric"
      pattern="[0-9]*"
      value={text}
      onChange={(e) => setText(e.target.value.replace(/[^\d]/g, ""))}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          commit();
          (e.target as HTMLInputElement).blur();
        }
      }}
      maxLength={3}
      aria-label={ariaLabel}
      className={className}
    />
  );
};

/**
 * Step 6 — Gift (4.9): challenge gate (all three types), main gift
 * message + photos, and the spin-wheel bonus config. Everything lands in
 * config.settings.giftChapter.
 */
export const GiftStep = ({
  wish,
  config,
  updateConfig,
  onValidityChange,
  refreshWish,
}: StepProps) => {
  const t = useBuilderText();
  const { lang } = useLandingLanguage();
  const gift: GiftChapterConfig = config.settings.giftChapter ?? {};
  const challenge = gift.challenge;
  const miniGame = gift.miniGame;
  const giftBoxPicking = gift.giftBoxPicking;
  const giftPhotoInputRef = useRef<HTMLInputElement>(null);
  const [uploadingGift, setUploadingGift] = useState(false);
  const [giftError, setGiftError] = useState<string | null>(null);
  const [confirmRemoveSpin, setConfirmRemoveSpin] = useState(false);
  const [confirmRemoveBoxes, setConfirmRemoveBoxes] = useState(false);
  const [confirmResetSpinUsage, setConfirmResetSpinUsage] = useState(false);
  const [confirmResetBoxUsage, setConfirmResetBoxUsage] = useState(false);
  const [resettingUsage, setResettingUsage] = useState<"spin" | "gift-box" | null>(null);

  const spinUsed = wish.bonusUsage?.spinUsed ?? 0;
  const giftBoxUsed = wish.bonusUsage?.giftBoxUsed ?? 0;

  const handleResetBonusUsage = async (game: "spin" | "gift-box") => {
    setResettingUsage(game);
    setGiftError(null);
    try {
      const res = await fetch(`/api/wishes/${wish.id}/rewards?game=${game}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error(`Reset failed (${res.status})`);
      if (game === "spin") setConfirmResetSpinUsage(false);
      else setConfirmResetBoxUsage(false);
      refreshWish();
    } catch (err) {
      console.error(err);
      setGiftError(
        t(
          "Could not reset used chances — please try again.",
          " resetလုပ်၍မရသေးပါ — ထပ်ကြိုးစားကြည့်ပါ။",
        ),
      );
    } finally {
      setResettingUsage(null);
    }
  };

  const challengeType: ChallengeType = challenge?.type ?? "none";

  const { rn, sn } = resolveNicknames(config, wish);

  const defaultGateIntroSub =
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

  const defaultBonusTeaser =
    copy.chapters.gift.bonusTeaser ??
    "မပြီးသေးဘူးနော်။ နောက်မှာ ဘောနပ်စ်တွေကျန်သေးတယ်။ သွားပြီး ကံစမ်းလိုက်ဦးနော်";
  const bonusTeaserValue =
    gift.doYouLikeItQuestion !== undefined
      ? injectNicknamesIntoText(gift.doYouLikeItQuestion, rn, sn)
      : defaultBonusTeaser;
  const bonusTeaserCustomized =
    gift.doYouLikeItQuestion !== undefined &&
    bonusTeaserValue !== defaultBonusTeaser;
  const defaultMainGiftMessage = `${rn} သဘောကျမယ်လိုမျှော်လင့်ပါတယ်။`;
  const mainGiftMessageValue =
    gift.mainGiftMessage !== undefined
      ? injectNicknamesIntoText(gift.mainGiftMessage, rn, sn)
      : defaultMainGiftMessage;
  const mainGiftMessageCustomized =
    gift.mainGiftMessage !== undefined &&
    mainGiftMessageValue !== defaultMainGiftMessage;

  const setGift = (patch: Partial<GiftChapterConfig>) => {
    updateConfig({
      settings: {
        ...config.settings,
        giftChapter: { ...gift, ...patch },
      },
    });
  };

  const customCopy = config.customCopy ?? {};
  const updateCustomCopy = (patch: Partial<typeof customCopy>) => {
    updateConfig({
      customCopy: { ...customCopy, ...patch },
    });
  };

  const setChallenge = (type: ChallengeType) => {
    if (type === "none") {
      setGift({ challenge: undefined });
      return;
    }
    const fresh: GiftChallengeConfig =
      type === "pin"
        ? { type: "pin", pin: "", hint: "" }
        : type === "multiple-choice"
          ? {
              type: "multiple-choice",
              question: "",
              options: ["", ""],
              correctIndex: 0,
            }
          : { type: "heart-catch", heartsToCatch: 8, timeLimitSeconds: 15 };
    setGift({ challenge: fresh });
  };

  const updateChallenge = (patch: Partial<GiftChallengeConfig>) => {
    if (!challenge) return;
    setGift({ challenge: { ...challenge, ...patch } as GiftChallengeConfig });
  };

  const setMiniGame = (patch: Partial<MiniGameConfig>) => {
    setGift({
      miniGame: {
        type: "spin-wheel",
        attempts: 3,
        items: DEFAULT_ITEMS,
        ...miniGame,
        ...patch,
      },
    });
  };

  const setGiftBoxPicking = (patch: Partial<GiftBoxPickingConfig>) => {
    const current: GiftBoxPickingConfig = giftBoxPicking ?? {
      attempts: 2,
      boxes: DEFAULT_GIFT_BOXES,
    };
    const nextBoxes = patch.boxes ?? current.boxes;
    const maxAttempts = Math.max(1, nextBoxes.length);
    const nextAttempts = Math.min(
      Math.max(1, patch.attempts ?? current.attempts),
      maxAttempts,
    );
    setGift({
      giftBoxPicking: {
        boxes: nextBoxes,
        attempts: nextAttempts,
      },
    });
  };

  const setGiftBoxCount = (count: number) => {
    const clamped = Math.min(12, Math.max(2, count));
    const current = giftBoxPicking?.boxes ?? DEFAULT_GIFT_BOXES;
    if (clamped === current.length) return;
    const nextBoxes =
      clamped < current.length
        ? current.slice(0, clamped)
        : [
            ...current,
            ...Array.from({ length: clamped - current.length }, (_, i) =>
              makeGiftBox(current.length + i, "empty"),
            ),
          ];
    setGiftBoxPicking({ boxes: nextBoxes });
  };

  // ── Weight editing ──────────────────────────────────
  const weightTotal = miniGame
    ? miniGame.items.reduce((sum, item) => sum + item.probability, 0)
    : 100;
  const weightsBalanced = weightTotal === 100;

  /** Persist a full item list after scaling its weights back to 100%. */
  const balanceItems = (items: RewardItem[]) => {
    const values = normalizeWeights(items.map((item) => item.probability));
    setMiniGame({
      items: items.map((item, i) => ({ ...item, probability: values[i] })),
    });
  };

  /** Apply one edited weight and redistribute the rest proportionally. */
  const commitWeight = (index: number, nextValue: number) => {
    if (!miniGame) return;
    const values = rebalanceWeights(
      miniGame.items.map((item) => item.probability),
      index,
      nextValue,
    );
    setMiniGame({
      items: miniGame.items.map((item, i) => ({
        ...item,
        probability: values[i],
      })),
    });
  };

  const addPrize = () => {
    if (!miniGame) return;
    balanceItems([...miniGame.items, makeItem()]);
  };

  const removePrize = (index: number) => {
    if (!miniGame) return;
    balanceItems(miniGame.items.filter((_, i) => i !== index));
  };

  // ── Validity ─────────────────────────────────────────
  const giftChapterConfig = config.settings.giftChapter;

  const issues = useMemo<StepValidationIssue[]>(() => {
    const g = giftChapterConfig ?? {};
    const c = g.challenge;
    const mg = g.miniGame;
    const gbp = g.giftBoxPicking;
    const mgBalanced = mg
      ? mg.items.reduce((sum, item) => sum + item.probability, 0) === 100
      : true;
    const list: StepValidationIssue[] = [];
    if (!g.noMainGift && (g.mainGiftPhotoIds?.length ?? 0) === 0) {
      list.push({
        fieldId: "main-gift-photo-btn",
        message:
          lang === "my"
            ? "လက်ဆောင်ပုံ (အနည်းဆုံး ၁ ပုံ)"
            : "Gift photo (at least 1 required)",
      });
    }
    if (c?.type === "pin") {
      if (c.pin.trim().length < 4) {
        list.push({
          fieldId: "pin-code",
          message:
            lang === "my"
              ? "PIN ကုဒ် (အနည်းဆုံး ၄ လုံး)"
              : "PIN passcode (at least 4 characters)",
        });
      }
      if (!c.hint.trim()) {
        list.push({
          fieldId: "pin-hint",
          message:
            lang === "my" ? "PIN Hint (အရိပ်အမြွက်)" : "PIN hint",
        });
      }
    } else if (c?.type === "multiple-choice") {
      if (!c.question.trim()) {
        list.push({
          fieldId: "mc-question",
          message: lang === "my" ? "Quiz မေးခွန်း" : "Quiz question",
        });
      }
      const filled = c.options.filter((o) => o.trim().length > 0);
      if (filled.length < 2) {
        list.push({
          fieldId: "mc-option-0",
          message:
            lang === "my"
              ? "ရွေးစရာအဖြေ အနည်းဆုံး ၂ ခု"
              : "At least 2 answer options",
        });
      }
      if (
        c.correctIndex >= c.options.length ||
        !c.options[c.correctIndex]?.trim()
      ) {
        list.push({
          fieldId: `mc-option-${c.correctIndex}`,
          message:
            lang === "my"
              ? "မှန်သောအဖြေကို ရွေးပါ"
              : "Selected correct answer option",
        });
      }
    } else if (c?.type === "heart-catch") {
      if (c.heartsToCatch < 1) {
        list.push({
          fieldId: "hc-hearts",
          message:
            lang === "my" ? "ဖမ်းရမယ့် အသည်းအရေအတွက် (အနည်းဆုံး ၁)" : "Hearts to catch (>= 1)",
        });
      }
      if (c.timeLimitSeconds < 3) {
        list.push({
          fieldId: "hc-time",
          message:
            lang === "my"
              ? "အချိန်ကန့်သတ်ချက် (အနည်းဆုံး ၃ စက္ကန့်)"
              : "Time limit (>= 3s)",
        });
      }
    }

    if (mg) {
      if (mg.attempts < 1) {
        list.push({
          fieldId: "spin-attempts",
          message:
            lang === "my"
              ? "Spin Wheel လှည့်ခွင့် (အနည်းဆုံး ၁)"
              : "Spins per recipient (>= 1)",
        });
      }
      if (!mgBalanced) {
        list.push({
          message:
            lang === "my"
              ? "Spin Wheel % စုစုပေါင်း 100% ဖြစ်ရပါမယ်"
              : "Spin wheel probabilities must total 100%",
        });
      }
      mg.items.forEach((item, idx) => {
        if (!item.label.trim()) {
          list.push({
            fieldId: `spin-item-label-${idx}`,
            message:
              lang === "my"
                ? `Spin Wheel ဆု #${idx + 1} အမည်`
                : `Spin prize #${idx + 1} label`,
          });
        }
      });
    }

    if (gbp) {
      gbp.boxes.forEach((box, idx) => {
        if (box.tier !== "empty" && !box.label.trim()) {
          list.push({
            fieldId: `gb-label-${box.id}`,
            message:
              lang === "my"
                ? `လက်ဆောင်ဘူး #${idx + 1}: ဆုအမည်`
                : `Gift Box #${idx + 1}: Prize title`,
          });
        }
      });
    }

    return list;
  }, [giftChapterConfig, lang]);

  const valid =
    issues.length === 0 &&
    (!miniGame ||
      (miniGame.items.length >= 1 &&
        miniGame.items.every((i) => i.probability >= 1))) &&
    (!giftBoxPicking ||
      (giftBoxPicking.boxes.length >= 2 &&
        giftBoxPicking.boxes.length <= 12 &&
        giftBoxPicking.attempts >= 1 &&
        giftBoxPicking.attempts <= giftBoxPicking.boxes.length));

  useEffect(() => {
    onValidityChange(valid, issues);
  }, [valid, issues, onValidityChange]);

  // ── Gift photo upload ───────────────────────────────
  const handleGiftPhotos = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setGiftError(null);
    setUploadingGift(true);
    try {
      const current = gift.mainGiftPhotoIds ?? [];
      const urls: string[] = [];
      for (const file of Array.from(files)) {
        if (file.size > MAX_FILE_BYTES) {
          setGiftError(
            t(
              `${file.name} exceeds ${formatBytes(MAX_FILE_BYTES)}.`,
              `${file.name} က ${formatBytes(MAX_FILE_BYTES)} ထက်ကျော်နေပါတယ်။`,
            ),
          );
          continue;
        }
        const { url } = await uploadFile(`gift-${Date.now()}`, file);
        urls.push(url);
      }
      if (urls.length > 0) {
        setGift({ mainGiftPhotoIds: [...current, ...urls].slice(0, 3) });
      }
    } catch (err) {
      console.error(err);
      setGiftError(t("Upload failed — try again.", "တင်တာမအောင်မြင်ပါ — ထပ်ကြိုးစားပါ။"));
    } finally {
      setUploadingGift(false);
      if (giftPhotoInputRef.current) giftPhotoInputRef.current.value = "";
    }
  };

  // ── Render ──────────────────────────────────────────
  return (
    <div className="space-y-6">
      <StepHeader
        title={t("Gift", "လက်ဆောင်")}
        description={
          <>
            <span>
              {t(
                "Present your main gift alongside optional bonus rewards (skip if you don't plan to include a gift).",
                "သင်သူ့ကိုပေးမယ့်လက်ဆောင်ရယ် တခြား ဘောနပ်စ်လက်ဆောင်လေးတွေရယ်။( လက်ဆောင်ပေးဖို့အစီအစဉ်မရှိရင် ကျော်ခဲ့ပါ)",
              )}
            </span>
            <span className="mt-1.5 block text-xs text-rose-600/90 dark:text-rose-400">
              {t(
                "Note: The gift photo should be of the real physical gift you plan to give them in person — showing it here creates a surprise preview reveal!",
                "မှတ်ချက်: လက်ဆောင်က သင် သူ့ကိုအပြင်မှာ တကယ်ပေးမယ့်လက်ဆောင်ရဲ့ ဓာတ်ပုံဖြစ်ရပါမယ်။ ဒီမှာ အဲ့ပုံကိုပြပြီး သူ့ကိုဒီလက်ဆောင်ပေးမယ်ဆိုတာ ရုတ်တရက်အသိပေးတဲ့သဘောပါ။",
              )}
            </span>
          </>
        }
        help={
          <FieldHelp
            title={t("Gift", "လက်ဆောင်")}
            screenshots={[
              {
                src: "/ExampleScreenShots/Gift-Pic.jpg",
                label: "Gift reveal",
                labelMy: "လက်ဆောင်ပုံ",
              },
              {
                src: "/ExampleScreenShots/Gift-Message.jpg",
                label: "Gift message",
                labelMy: "လက်ဆောင်စာသား",
              },
              {
                src: "/ExampleScreenShots/Gift-Challenge-PIN.jpg",
                label: "Challenge gate",
                labelMy: "Challenge ဂိတ်",
              },
            ]}
          >
            {t(
              "Add photos of your gift and choose a challenge gate, such as a secret passcode. Once unlocked, the recipient can also spin the reward wheel or pick mystery boxes for bonus surprises. Note: The gift photo should be a photo of the real gift you are giving in person.",
              "သင်သူ့ကို ပေးမယ့်လက်ဆောင်ရဲ့ ပုံလေးတွေကို ဒီမှာထည့်ပါ။ ပြီးရင် challenge လေးတစ်ခုရွေးပါ။ သူက အဲ့ဒီ challenge ကိုအောင်မှ လက်ဆောင်ကိုကြည့်ခွင့်ရပါမယ်။ ဥပမာ password ခံထားတာမျိုး။ ပုံမှာကြည့်ပါ။ ပြီးရင် Spin wheel လှည့်ပြီး ကံစမ်းရမယ့် ဘောနပ်စ်လက်ဆောင် လေးတွေလည်းထည့်လို့ရပါတယ်။ မှတ်ချက်: လက်ဆောင်က သင် သူ့ကိုအပြင်မှာ တကယ်ပေးမယ့်လက်ဆောင်ရဲ့ ဓာတ်ပုံဖြစ်ရပါမယ်။ ဒီမှာ အဲ့ပုံကိုပြပြီး သူ့ကိုဒီလက်ဆောင်ပေးမယ်ဆိုတာ ရုတ်တရက်အသိပေးတဲ့သဘောပါ။",
            )}
          </FieldHelp>
        }
      />

      {/* ── Challenge ──────────────────────────────── */}
      <section className="space-y-3">
        <div className="flex items-center gap-1">
          <h3 className="text-sm font-semibold">{t("Challenge gate", "လက်ဆောင်ဖွင့်ရန် Challenge")}</h3>
          <FieldHelp
            title={t("Challenge gate", "လက်ဆောင်ဖွင့်ရန် Challenge")}
            screenshots={[
              {
                src: "/ExampleScreenShots/GiftChallenge-no-challenge.jpg",
                label: "Tap to reveal",
                labelMy: "Tap နှိပ်ရုံ",
              },
              {
                src: "/ExampleScreenShots/Gift-Challenge-PIN.jpg",
                label: "PIN passcode",
                labelMy: "PIN ကုဒ်",
              },
              {
                src: "/ExampleScreenShots/Gift-Challenge-MultipleChoices.jpg",
                label: "Quiz",
                labelMy: "Quiz မေးခွန်း",
              },
              {
                src: "/ExampleScreenShots/Gift-Challenge-Game-1.jpg",
                label: "Catch hearts 1",
                labelMy: "ဂိမ်း (၁)",
              },
              {
                src: "/ExampleScreenShots/Gift-Challenge-Game-2.jpg",
                label: "Catch hearts 2",
                labelMy: "ဂိမ်း (၂)",
              },
            ]}
          >
            {t(
              "Choose the challenge your recipient must solve before they can reveal their gift.",
              "လက်ဆောင်ကို ကြည့်ခွင့်မရင်ခင် ဖြတ်ကျော်ရမယ့် challenge ကိုရွေးပါ",
            )}
          </FieldHelp>
        </div>
        <div className="space-y-2">
          {CHALLENGE_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className={`flex cursor-pointer items-center gap-2.5 rounded-lg border p-3 text-sm ${
                challengeType === opt.value
                  ? "border-pink-500 bg-pink-50 dark:bg-pink-950/30"
                  : "border-border"
              }`}
            >
              <input
                type="radio"
                name="challenge-type"
                value={opt.value}
                checked={challengeType === opt.value}
                onChange={() => setChallenge(opt.value)}
                className="accent-pink-500"
              />
              {t(opt.label, opt.my)}
            </label>
          ))}
        </div>

        {challenge?.type === "pin" && (
          <div className="grid gap-3 rounded-lg border p-4 sm:grid-cols-2">
            <div className="space-y-2">
              <div className="flex items-center gap-1">
                <Label htmlFor="pin-code">{t("PIN (4+ digits)", "PIN ကုဒ် (အနည်းဆုံး ၄ လုံး)")}</Label>
                <FieldHelp
                  title={t("PIN (4+ digits)", "PIN ကုဒ် (အနည်းဆုံး ၄ လုံး)")}
                  screenshots={["/ExampleScreenShots/Gift-Challenge-PIN.jpg"]}
                >
                  {t(
                    "The exact passcode the recipient must enter to open the gift.",
                    " လက်ခံမယ့်သူဟာ ဒီကုဒ်ကို မှန်အောင်ဖြည့်နိုင်မှ လက်ဆောင်ကို ကြည့်ခွင့်ရမှာပါ။",
                  )}
                </FieldHelp>
              </div>
              <Input
                id="pin-code"
                value={challenge.pin}
                onChange={(e) => updateChallenge({ pin: e.target.value })}
                placeholder={t(
                  "Set the passcode the recipient must enter",
                  "လက်ခံမယ့်သူထည့်ရမယ့်ကုဒ်ကိုသတ်မှတ်ပါ",
                )}
                maxLength={12}
                inputMode="numeric"
              />
              <p className="text-xs text-muted-foreground">
                {t(
                  "The gift stays locked until they enter this exact passcode.",
                  "ဒီကုဒ်အတိအကျထည့်မှသာ လက်ဆောင်ကိုမြင်ရပါမယ်။",
                )}
              </p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-1">
                <Label htmlFor="pin-hint">{t("Hint for the recipient", "လက်ခံမယ့်သူထံ ပြသမည့် Hint (အရိပ်အမြွက်)")}</Label>
                <FieldHelp
                  title={t("Hint for the recipient", "လက်ခံမယ့်သူထံ ပြသမည့် Hint (အရိပ်အမြွက်)")}
                  screenshots={["/ExampleScreenShots/Gift-Challenge-PIN.jpg"]}
                >
                  {t(
                    "A clue shown beneath the PIN keypad to help them guess — guide them gently without giving the code away.",
                    "လက်ခံမယ့်သူအတွက် Hint(အရိပ်အမြွက်) ပေးပါ။- ကုဒ်ကို အတိအကျမပေးပါနဲ့။ ",
                  )}
                </FieldHelp>
              </div>
              <Input
                id="pin-hint"
                value={challenge.hint}
                onChange={(e) => updateChallenge({ hint: e.target.value })}
                placeholder={t(
                  "Add a clue to help them guess",
                  "ခန့်မှန်းရလွယ်အောင် အရိပ်အမြွက်လေးထည့်ပါ",
                )}
                maxLength={100}
              />
            </div>
          </div>
        )}

        {challenge?.type === "multiple-choice" && (
          <div className="space-y-3 rounded-lg border p-4">
            <div className="space-y-2">
              <div className="flex items-center gap-1">
                <Label htmlFor="mc-question">{t("Question", "မေးခွန်း")}</Label>
                <FieldHelp
                  title={t("Question", "မေးခွန်း")}
                  screenshots={["/ExampleScreenShots/Gift-Challenge-MultipleChoices.jpg"]}
                >
                  {t(
                    "The trivia question the recipient must answer correctly to unlock the gift.",
                    "လက်ဆောင်ကို ကြည့်ခွင့်ရဖို့အတွက် လက်ခံမယ့်သူဖြေရမယ့် မေးခွန်း။",
                  )}
                </FieldHelp>
              </div>
              <Input
                id="mc-question"
                value={challenge.question}
                onChange={(e) => updateChallenge({ question: e.target.value })}
                placeholder={t(
                  "Where did we first go together?",
                  "ကိုယ်တို့စတွေ့ခဲ့ကြတာ ဘယ်နေ့၊ ဘယ်လ၊ ဘယ်နှခုနှစ်မှာလဲ?",
                )}
                maxLength={300}
              />
            </div>
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">
                <span className="flex items-center gap-1">
                  {t("Options — select the correct answer", "ရွေးစရာအဖြေတွေ — မှန်တာကိုရွေးပါ")}
                  <FieldHelp title={t("Options — select the correct answer", "ရွေးစရာအဖြေတွေ — မှန်တာကိုရွေးပါ")}>
                    {t(
                      "Provide answer choices for the recipient. Mark the correct answer using the green button — only that choice will unlock the gift.",
                      "လက်ခံသူ ရွေးချယ်ရမယ့် အဖြေတွေ။ မှန်တဲ့အဖြေကိုနှိပ်ပြီးရွေးရပါမယ်။ —  အဖြေမှန်မှ လက်ဆောင်ကိုမြင်ရပါမယ်။",
                    )}
                  </FieldHelp>
                </span>
              </legend>
              {challenge.options.map((option, index) => (
                <div key={index} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="mc-correct"
                    checked={challenge.correctIndex === index}
                    onChange={() => updateChallenge({ correctIndex: index })}
                    aria-label={`Mark option ${index + 1} correct`}
                    className="accent-green-600"
                  />
                  <Input
                    id={`mc-option-${index}`}
                    value={option}
                    onChange={(e) => {
                      const next = [...challenge.options];
                      next[index] = e.target.value;
                      updateChallenge({ options: next });
                    }}
                    placeholder={t(`Option ${index + 1}`, `အဖြေ ${index + 1}`)}
                    maxLength={200}
                    aria-label={`Option ${index + 1}`}
                  />
                  {challenge.options.length > 2 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove option ${index + 1}`}
                      onClick={() => {
                        updateChallenge(
                          removeOptionAt(challenge.options, challenge.correctIndex, index),
                        );
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              ))}
              {challenge.options.length < 4 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    updateChallenge({ options: [...challenge.options, ""] })
                  }
                >
                  <Plus className="mr-1.5 h-3.5 w-3.5" />
                  {t("Add option", "အဖြေထည့်မယ်")}
                </Button>
              )}
              <p className="text-xs text-muted-foreground">
                {t(
                  "The correct answer is verified securely on the server — the recipient cannot see it.",
                  "မှန်တဲ့အဖြေကို server ဘက်မှာပဲ သိမ်းထားပါတယ် — လက်ခံမယ့်သူက မမြင်ရပါဘူး။",
                )}
              </p>
            </fieldset>
          </div>
        )}

        {challenge?.type === "heart-catch" && (
          <div className="grid gap-3 rounded-lg border p-4 sm:grid-cols-3">
            <div className="space-y-2">
              <div className="flex items-center gap-1">
                <Label htmlFor="hc-hearts">
                  {t("Hearts to catch", "ဖမ်းရမယ့် အသည်းအရေအတွက်")}
                </Label>
                <FieldHelp
                  title={t("Hearts to catch", "ဖမ်းရမယ့် အသည်းအရေအတွက်")}
                  screenshots={[
                    {
                      src: "/ExampleScreenShots/Gift-Challenge-Game-1.jpg",
                      label: "Start screen",
                      labelMy: "အစမျက်နှာပြင်",
                    },
                    {
                      src: "/ExampleScreenShots/Gift-Challenge-Game-2.jpg",
                      label: "Gameplay",
                      labelMy: "ကစားနေစဉ်",
                    },
                  ]}
                >
                  {t(
                    "How many falling hearts the recipient must catch by sliding the bottom bar before the gift opens.",
                    "လက်ဆောင်မဖွင့်ခင် ဂိမ်းထဲမှာ ဘားလေးကိုရွှေ့ပြီး ဖမ်းရမယ့်အသည်းအရေအတွက်။ များလေခက်လေ။",
                  )}
                </FieldHelp>
              </div>
              <Input
                id="hc-hearts"
                type="number"
                min={1}
                max={50}
                value={challenge.heartsToCatch}
                onChange={(e) =>
                  updateChallenge({ heartsToCatch: Number(e.target.value) || 1 })
                }
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-1">
                <Label htmlFor="hc-time">
                  {t("Time limit (seconds)", "အချိန်ကန့်သတ်ချက် (စက္ကန့်)")}
                </Label>
                <FieldHelp title={t("Time limit (seconds)", "အချိန်ကန့်သတ်ချက် (စက္ကန့်)")}>
                  {t(
                    "How many seconds they have to catch the hearts before time expires.",
                    "အသည်းလေးတွေ ဖမ်းဖို့ ဘယ်လောက်ကြာအချိန်‌ပေးမလဲ — အချိန်မီမဖမ်းနိုင်ရင် လက်ဆောင်ကိုကြည့်ခွင့်မရှိပါ။",
                  )}
                </FieldHelp>
              </div>
              <Input
                id="hc-time"
                type="number"
                min={3}
                max={120}
                value={challenge.timeLimitSeconds}
                onChange={(e) =>
                  updateChallenge({ timeLimitSeconds: Number(e.target.value) || 3 })
                }
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-1">
                <Label htmlFor="hc-spawn">
                  {t("Spawn interval (ms)", "အသည်းအသစ်ထွက်ချိန် (ms)")}
                </Label>
                <FieldHelp title={t("Spawn interval (ms)", "အသည်းအသစ်ထွက်ချိန် (ms)")}>
                  {t(
                    "How often a new heart appears (in milliseconds). Lower numbers mean faster, more challenging gameplay.",
                    "အသည်းအသစ် ဘယ်လောက်ကြာတိုင်း ထွက်မလဲ (မီလီစက္ကန့်)။ နည်းလေ ဂိမ်းက မြန်လေ၊ ခက်လေ။",
                  )}
                </FieldHelp>
              </div>
              <Input
                id="hc-spawn"
                type="number"
                min={200}
                max={5000}
                step={100}
                value={challenge.spawnIntervalMs ?? 500}
                onChange={(e) =>
                  updateChallenge({ spawnIntervalMs: Number(e.target.value) || 900 })
                }
              />
            </div>
          </div>
        )}

        {/* Challenge instruction text shown to the recipient */}
        <div className="space-y-1.5 rounded-lg border bg-muted/20 p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1">
              <Label htmlFor="gate-intro-sub" className="text-xs font-medium">
                {t("Instructions shown to recipient", "လက်ခံမယ့်သူထံ ပြသမည့် လမ်းညွှန်စာသား")}
              </Label>
              <FieldHelp
                title={t("Instruction text", "လမ်းညွှန်စာသား")}
                screenshots={
                  challengeType === "pin"
                    ? ["/ExampleScreenShots/Gift-Challenge-PIN.jpg"]
                    : challengeType === "multiple-choice"
                      ? ["/ExampleScreenShots/Gift-Challenge-MultipleChoices.jpg"]
                      : challengeType === "heart-catch"
                        ? [
                            {
                              src: "/ExampleScreenShots/Gift-Challenge-Game-1.jpg",
                              label: "Start screen",
                              labelMy: "အစမျက်နှာပြင်",
                            },
                            {
                              src: "/ExampleScreenShots/Gift-Challenge-Game-2.jpg",
                              label: "Gameplay",
                              labelMy: "ကစားနေစဉ်",
                            },
                          ]
                        : ["/ExampleScreenShots/GiftChallenge-no-challenge.jpg"]
                }
              >
                {t(
                  "Explains to the recipient what they need to do to reveal their gift. Pre-filled with default wording so you can edit it directly.",
                  "လက်ဆောင်ကို ဖွင့်ကြည့်ဖို့ ဘာလုပ်ရမလဲဆိုတာ ရှင်းပြပေးတဲ့ စာသားဖြစ်ပါတယ်။ မူလ default စာသားကို ကြိုတင်ထည့်သွင်းပေးထားပြီး စိတ်ကြိုက် ပြင်ဆင်နိုင်ပါသည်။",
                )}
              </FieldHelp>
            </div>
            {customCopy.giftChapterIntroSub !== undefined &&
              injectNicknamesIntoText(customCopy.giftChapterIntroSub, rn, sn) !== defaultGateIntroSub && (
              <button
                type="button"
                onClick={() => {
                  const next = { ...customCopy };
                  delete next.giftChapterIntroSub;
                  updateConfig({ customCopy: next });
                }}
                className="inline-flex items-center gap-1 text-[11px] text-rose-600 hover:text-rose-700 dark:text-rose-400 hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                {t("Reset to default", "မူလအတိုင်းထားမယ်")}
              </button>
            )}
          </div>
          <Input
            id="gate-intro-sub"
            value={
              customCopy.giftChapterIntroSub !== undefined
                ? injectNicknamesIntoText(customCopy.giftChapterIntroSub, rn, sn)
                : defaultGateIntroSub
            }
            onChange={(e) =>
              updateCustomCopy({
                giftChapterIntroSub: e.target.value,
              })
            }
            className="text-xs"
            maxLength={200}
          />
        </div>
      </section>

      {/* ── Main gift ───────────────────────────────── */}
      <section className="space-y-3">
        <div className="space-y-1">
          <h3 className="text-sm font-semibold">
            {t("Main gift", "အဓိကလက်ဆောင်")}
          </h3>
          <p className="text-xs text-muted-foreground">
            {t(
              "Choose whether you have a physical or main gift to reveal, or skip straight to bonus gifts.",
              "အဓိကလက်ဆောင် ထည့်မလား (သို့မဟုတ်) အဓိကလက်ဆောင်မပါဘဲ Bonus ဂိမ်းများသာထားမလား ရွေးချယ်ပါ။",
            )}
          </p>
        </div>

        <div
          className="grid grid-cols-1 gap-2 sm:grid-cols-2"
          role="group"
          aria-label={t("Main gift option", "အဓိကလက်ဆောင် ရွေးချယ်မှု")}
        >
          <button
            type="button"
            aria-pressed={!gift.noMainGift}
            onClick={() => setGift({ noMainGift: false })}
            className={cn(
              "flex items-start gap-2.5 rounded-lg border p-3 text-left transition-colors",
              !gift.noMainGift
                ? "border-rose-500 bg-rose-50/70 dark:border-rose-600 dark:bg-rose-950/30"
                : "border-border hover:border-foreground/30",
            )}
          >
            <Gift className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" aria-hidden />
            <div className="space-y-0.5">
              <p className="text-xs font-semibold">
                {t("Include a main gift", "အဓိကလက်ဆောင် ပါမယ်")}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {t("Photo required (up to 3)", "လက်ဆောင်ပုံ မဖြစ်မနေထည့်ရမည်")}
              </p>
            </div>
          </button>

          <button
            type="button"
            aria-pressed={Boolean(gift.noMainGift)}
            onClick={() => setGift({ noMainGift: true })}
            className={cn(
              "flex items-start gap-2.5 rounded-lg border p-3 text-left transition-colors",
              gift.noMainGift
                ? "border-rose-500 bg-rose-50/70 dark:border-rose-600 dark:bg-rose-950/30"
                : "border-border hover:border-foreground/30",
            )}
          >
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" aria-hidden />
            <div className="space-y-0.5">
              <p className="text-xs font-semibold">
                {t("No main gift", "အဓိကလက်ဆောင် မပါပါ")}
              </p>
              <p className="text-[11px] text-muted-foreground">
                {t("Skip main gift — bonus gifts only", "အဓိကလက်ဆောင်ကျော်ပြီး Bonus များသာပြမည်")}
              </p>
            </div>
          </button>
        </div>

        {gift.noMainGift ? (
          <div className="rounded-lg border border-dashed bg-muted/30 p-3 text-xs text-muted-foreground">
            {miniGame || giftBoxPicking
              ? t(
                  "Main gift reveal will be skipped. After unlocking the gate, your recipient will go straight to your bonus gifts below.",
                  "အဓိကလက်ဆောင်ပြသမည့်အဆင့်ကို ကျော်သွားပါမည်။ Gate ဖွင့်ပြီးနောက် အောက်တွင်ထည့်ထားသော Bonus ဂိမ်းများသို့ တိုက်ရိုက်ရောက်သွားပါမည်။",
                )
              : t(
                  "Main gift reveal will be skipped. Add a Spin Wheel or Mystery Gift Boxes below for bonus gifts — otherwise the Gift chapter will be skipped completely.",
                  "အဓိကလက်ဆောင်ကို ကျော်သွားပါမည်။ Bonus လက်ဆောင်ထည့်ချင်ပါက အောက်တွင် Spin Wheel သို့မဟုတ် Mystery Gift Boxes ထည့်နိုင်ပါသည် (မထည့်ပါက Gift အခန်းတစ်ခုလုံးကို ကျော်သွားပါမည်)။",
                )}
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  <Label htmlFor="gift-message">
                    {t(
                      "Gift message",
                      "Message ( လက်ဆောင်နဲ့ပတ်သက်ပြီးသင်ပြောချင်တာ)",
                    )}
                  </Label>
                  <FieldHelp
                    title={t("Gift message", "Message")}
                    screenshots={["/ExampleScreenShots/Gift-Message.jpg"]}
                  >
                    {t(
                      "Share the thought or story behind your gift. It will appear right next to your gift photo.",
                      "လက်ဆောင်နဲ့ပတ်သက်ပြီး သင်ပြောချင်တာလေးကို ရေးပါ။ ပုံထဲကအတိုင်း မြင်ရပါလိမ့်မယ်။",
                    )}
                  </FieldHelp>
                </div>
                {mainGiftMessageCustomized && (
                  <button
                    type="button"
                    onClick={() => setGift({ mainGiftMessage: undefined })}
                    className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                  >
                    <RotateCcw className="h-3 w-3" />
                    {t("Reset", "မူလအတိုင်း")}
                  </button>
                )}
              </div>
              <Textarea
                id="gift-message"
                value={mainGiftMessageValue}
                onChange={(e) => setGift({ mainGiftMessage: e.target.value })}
                rows={3}
                maxLength={1000}
                placeholder={defaultMainGiftMessage}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-1">
                <Label>
                  {t("Gift photos (up to 3)", "လက်ဆောင်ရဲ့ ပုံ ( ၃ ပုံထိထည့်လို့ရ)")}{" "}
                  <span className="text-destructive" aria-hidden="true">*</span>
                </Label>
                <FieldHelp
                  title={t("Gift photos (up to 3)", "လက်ဆောင်ရဲ့ ပုံ ( ၃ ပုံထိထည့်လို့ရ)")}
                  screenshots={["/ExampleScreenShots/Gift-Pic.jpg"]}
                >
                  {t(
                    "At least 1 photo is required when including a main gift (up to 3 photos displayed alongside your message once unlocked).",
                    "အဓိကလက်ဆောင်ထည့်ပါက ပုံအနည်းဆုံး ၁ ပုံ မဖြစ်မနေထည့်ရပါမည်။(၃ ပုံအထိထည့်လို့ရပါတယ်။)",
                  )}
                </FieldHelp>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {(gift.mainGiftPhotoIds ?? []).map((url, index) => (
                  <div key={url} className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt={`Gift photo ${index + 1}`}
                      className="h-20 w-20 rounded-md border object-cover"
                    />
                    <button
                      type="button"
                      aria-label={`Remove gift photo ${index + 1}`}
                      onClick={() =>
                        setGift({
                          mainGiftPhotoIds: (gift.mainGiftPhotoIds ?? []).filter(
                            (_, i) => i !== index,
                          ),
                        })
                      }
                      className="absolute -right-1.5 -top-1.5 rounded-full bg-destructive p-1 text-destructive-foreground"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                <Button
                  id="main-gift-photo-btn"
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => giftPhotoInputRef.current?.click()}
                  disabled={uploadingGift || (gift.mainGiftPhotoIds ?? []).length >= 3}
                >
                  {uploadingGift ? (
                    <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="mr-1.5 h-4 w-4" />
                  )}
                  {t("Add photo", "ပုံထည့်မယ်")}
                </Button>
                <input
                  ref={giftPhotoInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  aria-label="Upload gift photos"
                  onChange={(e) => void handleGiftPhotos(e.target.files)}
                />
              </div>
              {(gift.mainGiftPhotoIds ?? []).length === 0 && (
                <p className="text-[11px] text-amber-700 dark:text-amber-400">
                  {t(
                    "Required — add at least 1 photo of your gift, or select \"No main gift\" above.",
                    "မဖြစ်မနေထည့်ရန် — လက်ဆောင်ပုံ အနည်းဆုံး ၁ ပုံထည့်ပါ၊ သို့မဟုတ် အပေါ်တွင် \"အဓိကလက်ဆောင် မပါပါ\" ကို ရွေးပါ။",
                  )}
                </p>
              )}
              {giftError && (
                <p className="text-sm text-destructive" role="alert">
                  {giftError}
                </p>
              )}

              {/* Message shown before advancing to bonus games */}
              <div className="space-y-2 rounded-lg border p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <Label htmlFor="like-question-text" className="text-xs font-medium">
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
                        "Shown right below your main gift to let the recipient know bonus games are waiting next. (Default: Not done yet! Bonus rewards are waiting next — go try your luck!)",
                        "အဓိကလက်ဆောင်အောက်မှာ နောက်တစ်ဆင့် ဘောနပ်စ်ဂိမ်းတွေ ကျန်သေးကြောင်း အသိပေးမယ့် စာသားပါ။",
                      )}
                    </FieldHelp>
                  </div>
                  {bonusTeaserCustomized && (
                    <button
                      type="button"
                      onClick={() => setGift({ doYouLikeItQuestion: undefined })}
                      className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                    >
                      <RotateCcw className="h-3 w-3" />
                      {t("Reset", "မူလအတိုင်း")}
                    </button>
                  )}
                </div>
                <Textarea
                  id="like-question-text"
                  rows={2}
                  value={bonusTeaserValue}
                  onChange={(e) =>
                    setGift({
                      askDoYouLikeIt: true,
                      doYouLikeItQuestion: e.target.value,
                    })
                  }
                  placeholder={t(
                    "Not done yet! Bonus rewards are waiting next — go try your luck!",
                    defaultBonusTeaser,
                  )}
                  className="text-xs"
                  maxLength={200}
                />
                <p className="text-[11px] text-muted-foreground">
                  {t(
                    "Editable message shown right above the Continue button.",
                    "ဆက်သွားမယ် ခလုတ်အပေါ်မှာ ပြသမယ့် စာသား (စိတ်ကြိုက်ပြင်ဆင်နိုင်ပါတယ်)။",
                  )}
                </p>
              </div>
            </div>
          </>
        )}
      </section>

      {/* ── Spin wheel (bonus rewards) ──────────────── */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold">
              {t("Spin-the-wheel bonus rewards", "Spin Wheel ဘောနပ်စ်လက်ဆောင်များ")}
            </h3>
            <p className="text-xs text-muted-foreground">
              {t(
                "Surprise bonus gifts following the main gift — recipients spin the wheel to test their luck.",
                "အဓိကလက်ဆောင်ပြီးရင်လာမယ့် ဘောနပ်စ်လက်ဆောင်လေးတွေ။ Spin Wheel လှည့်ပြီး ကံစမ်းရမယ်။",
              )}
            </p>
          </div>
          {miniGame ? (
            !confirmRemoveSpin && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setConfirmRemoveSpin(true)}
              >
                {t("Remove", "ဖယ်မယ်")}
              </Button>
            )
          ) : (
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setConfirmRemoveSpin(false);
                setMiniGame({});
              }}
            >
              {t("Add spin wheel", "Spin Wheel ထည့်မယ်")}
            </Button>
          )}
        </div>

        {miniGame && confirmRemoveSpin && (
          <div
            role="alertdialog"
            aria-label={t("Confirm remove Spin Wheel", "Spin Wheel ဖယ်ရှားရန် အတည်ပြုပါ")}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-xs"
          >
            <div className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden />
              <span className="font-medium">
                {t(
                  "Remove Spin Wheel? All configured prizes will be removed.",
                  "Spin Wheel ကို ဖယ်ရှားမှာသေချာပါသလား? ထည့်ထားတဲ့ ဆုတွေ ပျက်သွားပါမယ်။",
                )}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setConfirmRemoveSpin(false)}
              >
                {t("Cancel", "မဖယ်တော့ဘူး")}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="destructive"
                onClick={() => {
                  setConfirmRemoveSpin(false);
                  setGift({ miniGame: undefined });
                }}
              >
                {t("Yes, Remove", "ဖယ်ရှားမယ်")}
              </Button>
            </div>
          </div>
        )}

        {miniGame && (
          <div className="space-y-4 rounded-lg border p-4">
            <div className="sm:max-w-[240px]">
              <div className="space-y-2">
                <div className="flex items-center gap-1">
                  <Label htmlFor="spin-attempts">
                    {t("Spins per recipient", "Spin Wheel လှည့်ခွင့်အရေအတွက်")}
                  </Label>
                  <FieldHelp title={t("Spins per recipient", "Spin Wheel လှည့်ခွင့်အရေအတွက်")}>
                    {t(
                      "How many times the recipient can spin the wheel to win prizes.",
                      "ဆုရမခင် သူတို့ ဘယ်နှစ်ကြိမ် လှည့်ခွင့်ရမလဲ။",
                    )}
                  </FieldHelp>
                </div>
                <Input
                  id="spin-attempts"
                  type="number"
                  min={1}
                  max={100}
                  value={miniGame.attempts}
                  onChange={(e) =>
                    setMiniGame({ attempts: Math.max(1, Number(e.target.value) || 1) })
                  }
                />
              </div>
            </div>

            {(wish.published || spinUsed > 0) && (() => {
              const spinLeft = miniGame.attempts - spinUsed;
              return (
                <div className="space-y-2.5 rounded-lg border border-border/80 bg-muted/30 p-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-muted-foreground">
                        {t("Configured:", "သတ်မှတ်ထားမှု:")}{" "}
                        <strong className="text-foreground">{miniGame.attempts}</strong>
                      </span>
                      <span className="text-muted-foreground">
                        {t("Used:", "သုံးပြီး:")}{" "}
                        <strong className="text-foreground">{spinUsed}</strong>
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-semibold ${
                          spinLeft > 0
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                            : "bg-destructive/15 text-destructive"
                        }`}
                      >
                        {spinLeft > 0
                          ? t(`${spinLeft} left`, `ကျန်ရှိ: ${spinLeft} ကြိမ်`)
                          : spinLeft === 0
                            ? t("0 left (all used)", "0 ကြိမ် (ကုန်သွားပါပြီ)")
                            : t(
                                `${spinLeft} left (0 playable)`,
                                `${spinLeft} ကြိမ် (ကစားခွင့် ကုန်နေပါပြီ)`,
                              )}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-7 px-2.5 text-xs"
                        onClick={() =>
                          setMiniGame({
                            attempts: Math.max(spinUsed + 1, miniGame.attempts + 1),
                          })
                        }
                      >
                        {t("+1 chance", "+၁ ကြိမ်ထပ်ထည့်မယ်")}
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-7 px-2.5 text-xs"
                        onClick={() =>
                          setMiniGame({
                            attempts: Math.max(spinUsed + 2, miniGame.attempts + 2),
                          })
                        }
                      >
                        {t("+2 chances", "+၂ ကြိမ်")}
                      </Button>
                      {spinUsed > 0 && !confirmResetSpinUsage && (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          className="h-7 px-2.5 text-xs text-muted-foreground hover:text-destructive"
                          onClick={() => setConfirmResetSpinUsage(true)}
                        >
                          <RotateCcw className="mr-1 h-3 w-3" aria-hidden />
                          {t("Reset used", "ပြန်စမယ်")}
                        </Button>
                      )}
                    </div>
                  </div>

                  {confirmResetSpinUsage && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-destructive/30 bg-destructive/5 px-2.5 py-2">
                      <span className="text-destructive">
                        {t(
                          "Clear used spin history so the recipient starts from 0 used?",
                          "လှည့်ပြီးသားမှတ်တမ်းကို ဖျက်ပြီး 0 မှ ပြန်စမှာသေချာပါသလား?",
                        )}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="h-7 px-2 text-xs"
                          disabled={resettingUsage === "spin"}
                          onClick={() => setConfirmResetSpinUsage(false)}
                        >
                          {t("Cancel", "မလုပ်တော့ပါ")}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          className="h-7 px-2 text-xs"
                          disabled={resettingUsage === "spin"}
                          onClick={() => void handleResetBonusUsage("spin")}
                        >
                          {resettingUsage === "spin" && (
                            <Loader2 className="mr-1 h-3 w-3 animate-spin" aria-hidden />
                          )}
                          {t("Confirm reset", "ပြန်စမယ်")}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            <fieldset className="space-y-3">
              <legend className="text-sm font-medium">
                <span className="flex items-center gap-1">
                  {t("Prizes & win chances", "ဆုပစ္စည်းများ")}
                  <FieldHelp title={t("Prizes & win chances", "ဆုပစ္စည်းများ")}>
                    {t(
                      "Prizes the recipient may win. Probabilities represent percentage chances and must sum to 100% — higher % means higher chance to win.",
                      "လက်ခံမယ့်သူ ရနိုင်ခြေရှိတဲ့ဆုတွေ။ weight တွေက ရာခိုင်နှုန်းဖြစ်ပြီး စုစုပေါင်း 100% ဖြစ်ရပါမယ် — %များလေ ရနိုင်ခြေများလေ။",
                    )}
                  </FieldHelp>
                </span>
              </legend>
              {miniGame.items.map((item, index) => (
                <div
                  key={item.id}
                  className="space-y-2.5 rounded-lg border bg-muted/20 p-3.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {t(`Prize #${index + 1}`, `ဆု #${index + 1}`)}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove prize ${index + 1}`}
                      disabled={miniGame.items.length <= 1}
                      onClick={() => removePrize(index)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-[110px_1fr_170px]">
                    <div className="space-y-1">
                      <Label htmlFor={`spin-item-emoji-${index}`} className="text-xs">
                        {t("Emoji", "အီမိုဂျီ")}
                      </Label>
                      <Input
                        id={`spin-item-emoji-${index}`}
                        value={item.emoji}
                        onChange={(e) => {
                          const items = [...miniGame.items];
                          items[index] = { ...item, emoji: e.target.value };
                          setMiniGame({ items });
                        }}
                        maxLength={4}
                        aria-label={`Prize ${index + 1} emoji`}
                        className="text-center"
                      />
                      <p className="text-[11px] text-muted-foreground">
                        {t("Shown on the wheel.", "Wheel ပေါ်မှာပြမယ့်ပုံ။")}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor={`spin-item-label-${index}`} className="text-xs">
                        {t("Prize name", "ဆုအမည်")}
                        <span className="ml-0.5 text-rose-500" aria-hidden="true">*</span>
                      </Label>
                      <Input
                        id={`spin-item-label-${index}`}
                        value={item.label}
                        onChange={(e) => {
                          const items = [...miniGame.items];
                          items[index] = { ...item, label: e.target.value };
                          setMiniGame({ items });
                        }}
                        placeholder={t("Prize label", "ဆုအမည်")}
                        maxLength={50}
                        aria-label={`Prize ${index + 1} label`}
                      />
                      <p className="text-[11px] text-muted-foreground">
                        {t(
                          "Reward name won when landing on this slice.",
                          "ဒီအကွက်ကျရင် ရမယ့် ဆုနာမည်။",
                        )}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor={`spin-item-weight-${index}`} className="text-xs">
                        {t("Win chance (%)", "ရနိုင်ခြေရာခိုင်နှုန်း(Weight)")}
                      </Label>
                      <div className="relative">
                        <WeightInput
                          value={item.probability}
                          max={100 - (miniGame.items.length - 1)}
                          ariaLabel={`Prize ${index + 1} weight`}
                          className="pr-7 text-center"
                          onCommit={(next) => commitWeight(index, next)}
                        />
                        <span
                          aria-hidden
                          className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-xs text-muted-foreground"
                        >
                          %
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        {t("% chance (sum = 100%).", "%များလေ ရနိုင်ခြေများလေ။")}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addPrize}
                  disabled={miniGame.items.length >= 8}
                >
                  <Plus className="mr-1.5 h-3.5 w-3.5" />
                  {t("Add prize", "ဆုထည့်မယ်")}
                </Button>
                <div className="flex items-center gap-2">
                  <span
                    role="status"
                    className={`text-xs font-medium ${
                      weightsBalanced
                        ? "text-green-600 dark:text-green-400"
                        : "text-amber-600 dark:text-amber-400"
                    }`}
                  >
                    {t(
                      `Total probability: ${weightTotal}% / 100%`,
                      `Weight စုစုပေါင်း ${weightTotal}% / 100%`,
                    )}
                  </span>
                  {!weightsBalanced && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => balanceItems(miniGame.items)}
                    >
                      {t("Balance to 100%", "100% ဖြစ်အောင်ညှိမယ်")}
                    </Button>
                  )}
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                {t(
                  "Percentage chances must add up to exactly 100% — higher % means higher chance to win.",
                  "Weight တွေက ရာခိုင်နှုန်းဖြစ်ပြီး စုစုပေါင်း 100% ဖြစ်ရပါမယ် — %များလေ ရနိုင်ခြေများလေ။",
                )}
              </p>
            </fieldset>
          </div>
        )}
      </section>

      {/* ── Mystery gift box picking ────────────────── */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold">
              {t("Mystery gift box picking", "လျှို့ဝှက် လက်ဆောင်ဘူး ရွေးချယ်ခြင်း")}
            </h3>
            <p className="text-xs text-muted-foreground">
              {t(
                "Add mystery gift boxes containing nice prizes, normal prizes, or empty boxes.",
                "အထူးဆု၊ ပုံမှန်ဆုနဲ့ ဗလာဘူးတွေပါဝင်တဲ့ လက်ဆောင်ဘူးလေးတွေထည့်မယ်။",
              )}
            </p>
          </div>
          {giftBoxPicking ? (
            !confirmRemoveBoxes && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setConfirmRemoveBoxes(true)}
              >
                {t("Remove", "ဖယ်မယ်")}
              </Button>
            )
          ) : (
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setConfirmRemoveBoxes(false);
                setGiftBoxPicking({});
              }}
            >
              {t("Add gift boxes", "လက်ဆောင်ဘူး ထည့်မယ်")}
            </Button>
          )}
        </div>

        {giftBoxPicking && confirmRemoveBoxes && (
          <div
            role="alertdialog"
            aria-label={t("Confirm remove gift boxes", "လက်ဆောင်ဘူး ဖယ်ရှားရန် အတည်ပြုပါ")}
            className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/40 bg-destructive/5 p-3 text-xs"
          >
            <div className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden />
              <span className="font-medium">
                {t(
                  "Remove Mystery Gift Boxes? All configured boxes will be removed.",
                  "လက်ဆောင်ဘူး ရွေးချယ်ခြင်းကို ဖယ်ရှားမှာသေချာပါသလား? ထည့်ထားတဲ့ ဘူးတွေ ပျက်သွားပါမယ်။",
                )}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setConfirmRemoveBoxes(false)}
              >
                {t("Cancel", "မဖယ်တော့ဘူး")}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="destructive"
                onClick={() => {
                  setConfirmRemoveBoxes(false);
                  setGift({ giftBoxPicking: undefined });
                }}
              >
                {t("Yes, Remove", "ဖယ်ရှားမယ်")}
              </Button>
            </div>
          </div>
        )}

        {giftBoxPicking && (
          <div className="space-y-4 rounded-lg border p-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <div className="flex items-center gap-1">
                  <Label htmlFor="gift-box-count">
                    {t("Number of gift boxes", "လက်ဆောင်ဘူး အရေအတွက်")}
                  </Label>
                  <FieldHelp title={t("Number of gift boxes", "လက်ဆောင်ဘူး အရေအတွက်")}>
                    {t(
                      "Total closed boxes shown to the recipient (between 2 and 12).",
                      "လက်ခံသူမြင်ရမယ့် စုစုပေါင်း ဘူးအရေအတွက် (၂ ဘူးမှ ၁၂ ဘူးအထိ)။",
                    )}
                  </FieldHelp>
                </div>
                <Select
                  id="gift-box-count"
                  value={String(giftBoxPicking.boxes.length)}
                  onChange={(e) => setGiftBoxCount(Number(e.target.value) || 6)}
                >
                  {Array.from({ length: 11 }, (_, idx) => idx + 2).map((count) => (
                    <option key={count} value={count}>
                      {t(`${count} boxes`, `${count} ဘူး`)}
                    </option>
                  ))}
                </Select>
                <p className="text-[11px] text-muted-foreground">
                  {t(
                    "Total mystery boxes displayed on screen (2–12).",
                    "ဖန်သားပြင်ပေါ်မှာ ပြမယ့် ဘူးစုစုပေါင်းအရေအတွက် (၂ မှ ၁၂ ဘူး)။",
                  )}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-1">
                  <Label htmlFor="gift-box-attempts">
                    {t("Chances to pick", "ရွေးချယ်ခွင့် အကြိမ်ရေ")}
                  </Label>
                  <FieldHelp title={t("Chances to pick", "ရွေးချယ်ခွင့် အကြိမ်ရေ")}>
                    {t(
                      "How many boxes the recipient can open. When chances run out, all remaining boxes reveal what was inside.",
                      "လက်ခံသူ ဘူးဘယ်နှစ်ဘူး ရွေးဖွင့်ခွင့်ရှိမလဲ။ အခွင့်အရေးကုန်တာနဲ့ ကျန်တဲ့ဘူးအားလုံးကို ဖွင့်ပြပေးသွားမယ်။",
                    )}
                  </FieldHelp>
                </div>
                <Select
                  id="gift-box-attempts"
                  value={String(giftBoxPicking.attempts)}
                  onChange={(e) =>
                    setGiftBoxPicking({ attempts: Number(e.target.value) || 1 })
                  }
                >
                  {Array.from({ length: giftBoxPicking.boxes.length }, (_, idx) => idx + 1).map(
                    (n) => (
                      <option key={n} value={n}>
                        {t(
                          `${n} ${n === 1 ? "chance" : "chances"}`,
                          `${n} ကြိမ်`,
                        )}
                      </option>
                    ),
                  )}
                </Select>
                <p className="text-[11px] text-muted-foreground">
                  {t(
                    "Picks allowed before all remaining boxes unlock and reveal.",
                    "ကျန်ဘူးအားလုံး မပွင့်ခင် လက်ခံသူ ရွေးဖွင့်ခွင့်ရှိတဲ့ အကြိမ်ရေ။",
                  )}
                </p>
              </div>
            </div>

            {(wish.published || giftBoxUsed > 0) && (() => {
              const boxLeft = giftBoxPicking.attempts - giftBoxUsed;
              const nextNeededForOneMore = Math.max(
                giftBoxUsed + 1,
                giftBoxPicking.attempts + 1,
              );
              const canIncrementAttemptsOnly =
                nextNeededForOneMore <= giftBoxPicking.boxes.length;
              const canAddBoxAndPick =
                !canIncrementAttemptsOnly && giftBoxPicking.boxes.length < 12;

              return (
                <div className="space-y-2.5 rounded-lg border border-border/80 bg-muted/30 p-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-muted-foreground">
                        {t("Allowed picks:", "ခွင့်ပြုအကြိမ်:")}{" "}
                        <strong className="text-foreground">{giftBoxPicking.attempts}</strong>
                      </span>
                      <span className="text-muted-foreground">
                        {t("Opened:", "ဖွင့်ပြီး:")}{" "}
                        <strong className="text-foreground">{giftBoxUsed}</strong>
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-semibold ${
                          boxLeft > 0
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                            : "bg-destructive/15 text-destructive"
                        }`}
                      >
                        {boxLeft > 0
                          ? t(`${boxLeft} left`, `ကျန်ရှိ: ${boxLeft} ကြိမ်`)
                          : boxLeft === 0
                            ? t("0 left (all used)", "0 ကြိမ် (ကုန်သွားပါပြီ)")
                            : t(
                                `${boxLeft} left (0 playable)`,
                                `${boxLeft} ကြိမ် (ကစားခွင့် ကုန်နေပါပြီ)`,
                              )}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {canIncrementAttemptsOnly && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="h-7 px-2.5 text-xs"
                          onClick={() =>
                            setGiftBoxPicking({ attempts: nextNeededForOneMore })
                          }
                        >
                          {t("+1 pick", "+၁ ကြိမ်ထပ်ထည့်မယ်")}
                        </Button>
                      )}
                      {canAddBoxAndPick && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="h-7 px-2.5 text-xs"
                          onClick={() => {
                            const nextBoxes = [
                              ...giftBoxPicking.boxes,
                              makeGiftBox(giftBoxPicking.boxes.length, "normal"),
                            ];
                            setGiftBoxPicking({
                              boxes: nextBoxes,
                              attempts: Math.min(nextBoxes.length, nextNeededForOneMore),
                            });
                          }}
                        >
                          {t("+1 box & pick", "ဘူး +၁ ဘူးနဲ့ ရွေးခွင့်ထပ်ထည့်မယ်")}
                        </Button>
                      )}
                      {giftBoxUsed > 0 && !confirmResetBoxUsage && (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          className="h-7 px-2.5 text-xs text-muted-foreground hover:text-destructive"
                          onClick={() => setConfirmResetBoxUsage(true)}
                        >
                          <RotateCcw className="mr-1 h-3 w-3" aria-hidden />
                          {t("Reset picks", "ပြန်စမယ်")}
                        </Button>
                      )}
                    </div>
                  </div>

                  {confirmResetBoxUsage && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-destructive/30 bg-destructive/5 px-2.5 py-2">
                      <span className="text-destructive">
                        {t(
                          "Clear opened box history so the recipient can pick again from 0?",
                          "ဖွင့်ပြီးသားဘူးမှတ်တမ်းကို ဖျက်ပြီး 0 မှ ပြန်စမှာသေချာပါသလား?",
                        )}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="h-7 px-2 text-xs"
                          disabled={resettingUsage === "gift-box"}
                          onClick={() => setConfirmResetBoxUsage(false)}
                        >
                          {t("Cancel", "မလုပ်တော့ပါ")}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          className="h-7 px-2 text-xs"
                          disabled={resettingUsage === "gift-box"}
                          onClick={() => void handleResetBonusUsage("gift-box")}
                        >
                          {resettingUsage === "gift-box" && (
                            <Loader2 className="mr-1 h-3 w-3 animate-spin" aria-hidden />
                          )}
                          {t("Confirm reset", "ပြန်စမယ်")}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

            {/* Mix summary */}
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-amber-500/15 px-2.5 py-1 font-medium text-amber-700 dark:text-amber-300">
                ✨ {t("Nice", "အထူးဆု")}:{" "}
                {giftBoxPicking.boxes.filter((b) => b.tier === "nice").length}
              </span>
              <span className="rounded-full bg-primary/10 px-2.5 py-1 font-medium text-primary">
                🎁 {t("Normal", "ပုံမှန်ဆု")}:{" "}
                {giftBoxPicking.boxes.filter((b) => b.tier === "normal").length}
              </span>
              <span className="rounded-full bg-muted px-2.5 py-1 font-medium text-muted-foreground">
                💨 {t("Empty", "ဗလာ")}:{" "}
                {giftBoxPicking.boxes.filter((b) => b.tier === "empty").length}
              </span>
            </div>

            {/* Individual box slots (shuffled automatically for each recipient) */}
            <fieldset className="space-y-3">
              <legend className="text-sm font-medium">
                <span className="flex items-center gap-1">
                  {t("What's inside each box", "ဘူးတစ်ခုချင်းစီထဲ ပါဝင်မည့်အရာများ")}
                  <FieldHelp title={t("What's inside each box", "ဘူးတစ်ခုချင်းစီထဲ ပါဝင်မည့်အရာများ")}>
                    {t(
                      "Positions are shuffled randomly for your recipient — they only see the prize list, not which box has what!",
                      "ဘူးနေရာတွေကို လက်ခံသူအတွက် အလိုအလျောက် မွှေနှောက်ပြသပေးမှာပါ — ဘယ်ဘူးမှာ ဘာပါလဲ သူတို့ကြိုမသိနိုင်ပါဘူး။",
                    )}
                  </FieldHelp>
                </span>
              </legend>

              {giftBoxPicking.boxes.map((box, index) => (
                <div
                  key={box.id}
                  className="space-y-3 rounded-lg border bg-muted/20 p-3.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {t(`Box #${index + 1}`, `ဘူး #${index + 1}`)}
                    </span>
                    <span className="text-[11px] font-medium text-muted-foreground">
                      {box.tier === "nice"
                        ? t("✨ Special / Nice Prize", "✨ အထူးဆု")
                        : box.tier === "empty"
                          ? t("💨 Empty Box", "💨 ဗလာဘူး")
                          : t("🎁 Normal Prize", "🎁 ပုံမှန်ဆု")}
                    </span>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div className="space-y-1">
                      <Label htmlFor={`gb-tier-${box.id}`} className="text-xs">
                        {t("Box Type", "ဘူးအမျိုးအစား")}
                      </Label>
                      <Select
                        id={`gb-tier-${box.id}`}
                        value={box.tier}
                        aria-label={`Box ${index + 1} type`}
                        onChange={(e) => {
                          const nextTier = e.target.value as GiftBoxTier;
                          const boxes = [...giftBoxPicking.boxes];
                          boxes[index] = {
                            ...box,
                            tier: nextTier,
                            emoji:
                              nextTier === "empty"
                                ? "💨"
                                : nextTier === "nice" && (!box.emoji || box.emoji === "💨")
                                  ? "🌟"
                                  : !box.emoji || box.emoji === "💨"
                                    ? "🎁"
                                    : box.emoji,
                            label:
                              nextTier === "empty"
                                ? box.label || "Empty"
                                : box.label === "Empty"
                                  ? ""
                                  : box.label,
                          };
                          setGiftBoxPicking({ boxes });
                        }}
                      >
                        <option value="nice">{t("Nice prize ✨", "အထူးဆု ✨")}</option>
                        <option value="normal">{t("Normal prize 🎁", "ပုံမှန်ဆု 🎁")}</option>
                        <option value="empty">{t("Empty box 💨", "ဗလာဘူး 💨")}</option>
                      </Select>
                      <p className="text-[11px] text-muted-foreground">
                        {t(
                          "Pick whether this slot holds a grand prize, normal gift, or empty.",
                          "အထူးဆု၊ ပုံမှန်ဆု ဒါမှမဟုတ် ဗလာဘူး ရွေးပါ။",
                        )}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor={`gb-emoji-${box.id}`} className="text-xs">
                        {t("Emoji Icon", "အီမိုဂျီ ပုံလေး")}
                      </Label>
                      <Input
                        id={`gb-emoji-${box.id}`}
                        value={box.emoji}
                        onChange={(e) => {
                          const boxes = [...giftBoxPicking.boxes];
                          boxes[index] = { ...box, emoji: e.target.value };
                          setGiftBoxPicking({ boxes });
                        }}
                        maxLength={4}
                        aria-label={`Box ${index + 1} emoji`}
                        className="w-24 text-center"
                      />
                      <p className="text-[11px] text-muted-foreground">
                        {t(
                          "Visual icon shown in the prize list & when opened.",
                          "ဆုစာရင်းနဲ့ ဘူးဖွင့်တဲ့အခါ ပြမယ့် ပုံလေးပါ။",
                        )}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor={`gb-label-${box.id}`} className="text-xs">
                        {t("Prize Title", "ဆုအမည်")}
                      </Label>
                      <Input
                        id={`gb-label-${box.id}`}
                        value={box.label}
                        onChange={(e) => {
                          const boxes = [...giftBoxPicking.boxes];
                          boxes[index] = { ...box, label: e.target.value };
                          setGiftBoxPicking({ boxes });
                        }}
                        placeholder={
                          box.tier === "empty"
                            ? t("Empty (optional label)", "ဗလာ (မထည့်လည်းရ)")
                            : t("e.g. Dinner Date, Boba Tea", "ဥပမာ - မုန့်လိုက်ကျွေးမယ်")
                        }
                        maxLength={50}
                        aria-label={`Box ${index + 1} title`}
                      />
                      <p className="text-[11px] text-muted-foreground">
                        {box.tier === "empty"
                          ? t(
                              "Optional label shown if this empty box opens.",
                              "ဗလာဘူးဖွင့်တဲ့အခါ ပြချင်တဲ့ စာသား (မထည့်လည်းရပါတယ်)။",
                            )
                          : t(
                              "Name of the reward shown in the prize pool & reward ticket.",
                              "ဆုစာရင်းနဲ့ ဆုလက်မှတ်ပေါ်မှာ ပေါ်မယ့် ဆုနာမည်။",
                            )}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </fieldset>
          </div>
        )}
      </section>
    </div>
  );
};
