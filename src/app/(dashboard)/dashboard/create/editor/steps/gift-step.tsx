"use client";

import { useEffect, useRef, useState } from "react";
import { Plus, Trash2, Upload, Loader2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { copy, interpolate } from "@/config/copy";
import { resolveNicknames, injectNicknamesIntoText } from "@/lib/nickname-sync";
import { useBuilderText } from "@/lib/builder-text";
import { uploadFile } from "@/lib/supabase/storage";
import { MAX_FILE_BYTES, formatBytes } from "@/lib/media-limits";
import { removeOptionAt } from "@/lib/challenge-options";
import { normalizeWeights, rebalanceWeights } from "@/lib/weight-distribution";
import type { GiftChapterConfig, GiftChallengeConfig } from "@/types/wish";
import type { MiniGameConfig, RewardItem } from "@/types/experience";
import { StepHeader } from "../step-header";
import { FieldHelp } from "../field-help";
import type { StepProps } from "../types";

type ChallengeType = "none" | GiftChallengeConfig["type"];

const CHALLENGE_OPTIONS: { value: ChallengeType; label: string; my: string }[] = [
  {
    value: "none",
    label: "No challenge (tap to open)",
    my: "Challenge မထားတော့ဘူး။ screen ကိုထိလိုက်ရုံနဲ့ လက်ဆောင်ကိုမြင်ရမယ်။",
  },
  {
    value: "pin",
    label: "Number PIN with hint",
    my: "နံပါတ် PIN လေး ခံထားမယ်။ hint(အရိပ်အမြွက်) ပေးထားမယ်။",
  },
  {
    value: "multiple-choice",
    label: "Multiple choice question",
    my: "မေးခွန်းတစ်ခုမေးပြီး ရွေးစရာအဖြေတွေပေးထားမယ်။",
  },
  {
    value: "heart-catch",
    label: "Heart catch game",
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

  // External changes (e.g. the others rebalanced) should update the field.
  useEffect(() => {
    setText(String(value));
  }, [value]);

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
}: StepProps) => {
  const t = useBuilderText();
  const gift: GiftChapterConfig = config.settings.giftChapter ?? {};
  const challenge = gift.challenge;
  const miniGame = gift.miniGame;
  const giftPhotoInputRef = useRef<HTMLInputElement>(null);
  const [uploadingGift, setUploadingGift] = useState(false);
  const [giftError, setGiftError] = useState<string | null>(null);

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

  const defaultLikeQuestion = interpolate(
    copy.chapters.gift.doYouLikeItQuestion ?? "{recipientNickname} လက်ဆောင်လေးကို သဘောကျရဲ့လားဟင်? ❤️",
    { recipientNickname: rn, senderNickname: sn },
  );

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
  let valid = true;
  if (challenge?.type === "pin") {
    valid = challenge.pin.trim().length >= 4 && challenge.hint.trim().length > 0;
  } else if (challenge?.type === "multiple-choice") {
    const filled = challenge.options.filter((o) => o.trim().length > 0);
    valid =
      challenge.question.trim().length > 0 &&
      filled.length >= 2 &&
      challenge.correctIndex < challenge.options.length &&
      challenge.options[challenge.correctIndex]?.trim().length > 0;
  } else if (challenge?.type === "heart-catch") {
    valid = challenge.heartsToCatch >= 1 && challenge.timeLimitSeconds >= 3;
  }
  if (miniGame) {
    valid =
      valid &&
      miniGame.attempts >= 1 &&
      miniGame.items.length >= 1 &&
      weightsBalanced &&
      miniGame.items.every((i) => i.label.trim().length > 0 && i.probability >= 1);
  }

  useEffect(() => {
    onValidityChange(valid);
  }, [valid, onValidityChange]);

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
        description={t(
          "The gate before the main gift, the gift itself, and bonus rewards.",
          "သင်သူ့ကိုပေးမယ့်လက်ဆောင်ရယ် တခြား ဘောနပ်စ်လက်ဆောင်လေးတွေရယ်။( လက်ဆောင်ပေးဖို့အစီအစဉ်မရှိရင် ကျော်ခဲ့ပါ)",
        )}
        help={
          <FieldHelp title={t("Gift", "လက်ဆောင်")}>
            {t(
              "Add photos of the gift here, then pick a challenge — they must beat it before they can see the gift, like a password lock. You can also add spin wheel bonus rewards.",
              "သင်သူ့ကို ပေးမယ့်လက်ဆောင်ရဲ့ ပုံလေးတွေကို ဒီမှာထည့်ပါ။ ပြီးရင် challenge လေးတစ်ခုရွေးပါ။ သူက အဲ့ဒီ challenge ကိုအောင်မှ လက်ဆောင်ကိုကြည့်ခွင့်ရပါမယ်။ ဥပမာ password ခံထားတာမျိုး။ ပုံမှာကြည့်ပါ။ ပြီးရင် Spin wheel လှည့်ပြီး ကံစမ်းရမယ့် ဘောနပ်စ်လက်ဆောင် လေးတွေလည်းထည့်လို့ရပါတယ်။",
            )}
          </FieldHelp>
        }
      />

      {/* ── Challenge ──────────────────────────────── */}
      <section className="space-y-3">
        <div className="flex items-center gap-1">
          <h3 className="text-sm font-semibold">Challenge gate</h3>
          <FieldHelp title="Challenge gate">
            {t(
              "The recipient must pass this before the gift opens. Pick no challenge for a simple tap, or add a PIN, a question, or a heart-catching game.",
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
                <Label htmlFor="pin-code">PIN (4+ digits/characters)</Label>
                <FieldHelp title="PIN (4+ digits/characters)">
                  {t(
                    "The exact code the recipient must type to unlock the gift. They see this PIN field with your hint below it.",
                    "လက်ဆောင်ဖွင့်ဖို့ လက်ခံမယ့်သူ ရိုက်ရမယ့်ကုဒ်အတိအကျ။ PIN ဇယားကို အောက်က hint နဲ့အတူ မြင်ရပါမယ်။",
                  )}
                </FieldHelp>
              </div>
              <Input
                id="pin-code"
                value={challenge.pin}
                onChange={(e) => updateChallenge({ pin: e.target.value })}
                placeholder={t(
                  "Set the code the recipient must enter",
                  "လက်ခံမယ့်သူထည့်ရမယ့်ကုဒ်ကိုသတ်မှတ်ပါ",
                )}
                maxLength={12}
                inputMode="numeric"
              />
              <p className="text-xs text-muted-foreground">
                {t(
                  "The gate stays locked until they type this exact code.",
                  "ဒီကုဒ်အတိအကျထည့်မှသာတံခါးဖွင့်ပါမယ်။",
                )}
              </p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-1">
                <Label htmlFor="pin-hint">Hint shown to the recipient</Label>
                <FieldHelp title="Hint shown to the recipient">
                  {t(
                    "A clue shown under the PIN prompt so they can guess the code — guide them without giving it away.",
                    "သူတို့ ကုဒ်ခန့်မှန်းနိုင်အောင် PIN prompt အောက်မှာပြသမယ့်အရိပ် — လမ်းပြပေးရင်း ကုဒ်မပေးပါနဲ့။",
                  )}
                </FieldHelp>
              </div>
              <Input
                id="pin-hint"
                value={challenge.hint}
                onChange={(e) => updateChallenge({ hint: e.target.value })}
                placeholder={t(
                  "Add a clue to help them guess (optional)",
                  "ခန့်မှန်းရအောင်အရိပ်အမြွက်လေးထည့်ပါ(မဖြည့်လည်းရတယ်)",
                )}
                maxLength={100}
              />
              <p className="text-xs text-muted-foreground">
                {t(
                  "Shown under the PIN prompt — guide them without giving the code away.",
                  "PIN အောက်မှာပြပါမယ် — ကုဒ်မပေးဘဲလမ်းပြပေးပါ။",
                )}
              </p>
            </div>
          </div>
        )}

        {challenge?.type === "multiple-choice" && (
          <div className="space-y-3 rounded-lg border p-4">
            <div className="space-y-2">
              <div className="flex items-center gap-1">
                <Label htmlFor="mc-question">Question</Label>
                <FieldHelp title={t("Question", "မေးခွန်း")}>
                  {t(
                    "The multiple-choice question the recipient must answer correctly before the gift opens.",
                    "လက်ဆောင်မဖွင့်ခင် လက်ခံသူ မှန်မှန်ကန်ကန် ဖြေရမယ့် ရွေးစရာမေးခွန်း။",
                  )}
                </FieldHelp>
              </div>
              <Input
                id="mc-question"
                value={challenge.question}
                onChange={(e) => updateChallenge({ question: e.target.value })}
                placeholder={t(
                  "Which month was the day we first met?",
                  "ကျွန်တော်တို့ တွေ့ခဲ့တဲ့နေ့က ဘယ်နှစ်လလဲ?",
                )}
                maxLength={300}
              />
            </div>
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">
                <span className="flex items-center gap-1">
                  {t("Options — pick the correct one", "ရွေးစရာအဖြေတွေ — မှန်တာကိုရွေးပါ")}
                  <FieldHelp title={t("Options — pick the correct one", "ရွေးစရာအဖြေတွေ — မှန်တာကိုရွေးပါ")}>
                    {t(
                      "The answer choices the recipient picks from. Mark the correct one with the green radio — only that answer unlocks the gift.",
                      "လက်ခံသူ ရွေးချယ်ရမယ့် အဖြေတွေ။ မှန်တဲ့အဖြေကို အစိမ်းရောင် radio နဲ့ ရွေးပါ — အဲ့ဒီအဖြေတစ်ခုတည်းကပဲ လက်ဆောင်ကိုဖွင့်ပေးမယ်။",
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
                  "The correct answer is only stored server-side — recipients never see it in the page source.",
                  "မှန်တဲ့အဖြေကို server ဘက်မှာပဲ သိမ်းထားပါတယ် — လက်ခံသူတွေ page source ထဲမှာ မမြင်ရပါဘူး။",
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
                  {t("Hearts to catch", "ဖမ်းရမယ့်အသည်းလေးတွေ")}
                </Label>
                <FieldHelp title={t("Hearts to catch", "ဖမ်းရမယ့်အသည်းလေးတွေ")}>
                  {t(
                    "How many hearts the recipient must catch in the game before the gift unlocks.",
                    "လက်ဆောင်မဖွင့်ခင် ဂိမ်းထဲမှာ အသည်းလေး ဘယ်နှစ်လုံး ဖမ်းရမလဲ။",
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
                    "How long the recipient has to catch the hearts — the gift stays locked if time runs out.",
                    "အသည်းလေးတွေ ဖမ်းဖို့ ဘယ်လောက်ကြာအချိန်ရမလဲ — အချိန်ကုန်ရင် လက်ဆောင်က ပိတ်ထားနေမယ်။",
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
                    "How often a new heart appears, in milliseconds. Lower numbers make the game faster and harder.",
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
                value={challenge.spawnIntervalMs ?? 900}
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
                {t("Instruction text shown to recipient", "လက်ခံမယ့်သူထံ ပြသမည့် လမ်းညွှန်စာသား")}
              </Label>
              <FieldHelp title={t("Instruction text", "လမ်းညွှန်စာသား")}>
                {t(
                  "Explains what the recipient must do to reveal their gift. Pre-filled with the default text so you can edit words directly.",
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
        <h3 className="text-sm font-semibold">
          {t("Main gift", "အဓိကလက်ဆောင်")}
        </h3>
        <div className="space-y-2">
          <div className="flex items-center gap-1">
            <Label htmlFor="gift-message">
              {t(
                "Message (optional personal note)",
                "Message ( လက်ဆောင်နဲ့ပတ်သက်ပြီးသင်ပြောချင်တာ)",
              )}
            </Label>
            <FieldHelp title={t("Message", "Message")}>
              {t(
                "A personal note shown with the gift once the recipient opens it. Leave it blank to skip the note.",
                "လက်ဆောင်နဲ့ပတ်သက်ပြီး သင်ပြောချင်တာလေးကို ရေးပါ။ ပုံထဲကအတိုင်း မြင်ရပါလိမ့်မယ်။",
              )}
            </FieldHelp>
          </div>
          <Textarea
            id="gift-message"
            value={gift.mainGiftMessage ?? ""}
            onChange={(e) => setGift({ mainGiftMessage: e.target.value || undefined })}
            rows={3}
            maxLength={1000}
            placeholder={t(
              "I hope this makes you smile…",
              "ဒါလေးက မင်းကိုပြုံးစေပါစေ…",
            )}
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-1">
            <Label>{t("Gift photos (up to 3)", "လက်ဆောင်ရဲ့ ပုံ ( ၃ ပုံထိထည့်လို့ရ)")}</Label>
            <FieldHelp title={t("Gift photos (up to 3)", "လက်ဆောင်ရဲ့ ပုံ ( ၃ ပုံထိထည့်လို့ရ)")}>
              {t(
                "Up to three photos shown with the gift message after the recipient opens the gift.",
                "လက်ဆောင်ဖွင့်ပြီးတဲ့အခါ မက်ဆောင့်နဲ့အတူ ပြသမယ့် ဓာတ်ပုံ ၃ပုံအထိ။",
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
          {giftError && (
            <p className="text-sm text-destructive" role="alert">
              {giftError}
            </p>
          )}

          {/* Playful "Do you like it?" question option */}
          <div className="space-y-3 rounded-lg border p-3">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-0.5">
                <div className="flex items-center gap-1">
                  <Label htmlFor="ask-like-question" className="text-xs font-medium cursor-pointer">
                    {t(
                      "Ask \"Do you like it?\" playful question",
                      "\"သဘောကျရဲ့လား\" စနောက်မည့် မေးခွန်းထည့်မည်",
                    )}
                  </Label>
                  <FieldHelp title={t("\"Do you like it?\" question", "\"သဘောကျရဲ့လား\" မေးခွန်း")}>
                    {t(
                      "When enabled, the recipient is playfully asked if they like their gift with interactive response buttons. If they tap 'Dislike', it shrinks and teases them until they tap 'I love it!'",
                      "ဖွင့်ထားပါက လက်ခံမယ့်သူထံ လက်ဆောင်ကို သဘောကျရဲ့လားဟု စနောက်ကျီစယ်သည့် အမေးအဖြေ (သဘောမကျဘူး နှိပ်လေ ခလုတ်သေးသွားလေ စနောက်မည့် interaction) ပြသပေးပါမည်။",
                    )}
                  </FieldHelp>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  {t(
                    "Interactive tease exchange after revealing the gift.",
                    "လက်ဆောင်ဖွင့်ကြည့်ပြီးချိန်တွင် ပြသမည့် အပြန်အလှန် စနောက် interaction ဖြစ်ပါသည်။",
                  )}
                </p>
              </div>
              <input
                id="ask-like-question"
                type="checkbox"
                checked={gift.askDoYouLikeIt ?? true}
                onChange={(e) =>
                  setGift({
                    askDoYouLikeIt: e.target.checked,
                  })
                }
                className="mt-1 h-4 w-4 rounded border-gray-300 text-pink-600 focus:ring-pink-500"
              />
            </div>

            {(gift.askDoYouLikeIt ?? true) && (
              <div className="space-y-1.5 pt-1 border-t">
                <Label htmlFor="like-question-text" className="text-xs font-medium">
                  {t("Question text shown to recipient", "လက်ခံမယ့်သူထံ မေးမည့် စာသား")}
                </Label>
                <Input
                  id="like-question-text"
                  value={
                    gift.doYouLikeItQuestion !== undefined
                      ? injectNicknamesIntoText(gift.doYouLikeItQuestion, rn, sn)
                      : defaultLikeQuestion
                  }
                  onChange={(e) =>
                    setGift({
                      doYouLikeItQuestion: e.target.value,
                    })
                  }
                  placeholder={defaultLikeQuestion}
                  className="text-xs"
                  maxLength={150}
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── Spin wheel (bonus rewards) ──────────────── */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold">
              Spin wheel bonus
            </h3>
            <p className="text-xs text-muted-foreground">
              {t(
                "Optional bonus round after the main gift — server-decides the winner.",
                "အဓိကလက်ဆောင်ပြီးရင်လာမယ့် ဘောနပ်စ်လက်ဆောင်လေးတွေ။ Spin Wheel လှည့်ပြီး ကံစမ်းရမယ်။",
              )}
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant={miniGame ? "outline" : "default"}
            onClick={() =>
              miniGame
                ? setGift({ miniGame: undefined })
                : setMiniGame({})
            }
          >
            {miniGame
              ? t("Remove", "ဖယ်မယ်")
              : t("Add spin wheel", "Spin Wheel ထည့်မယ်")}
          </Button>
        </div>

        {miniGame && (
          <div className="space-y-4 rounded-lg border p-4">
            <div className="sm:max-w-[180px]">
              <div className="space-y-2">
                <div className="flex items-center gap-1">
                  <Label htmlFor="spin-attempts">
                    {t("Attempts per recipient", "လက်ခံသူတစ်ဦးချင်းစီ ကြိုးစားခွင့်")}
                  </Label>
                  <FieldHelp title={t("Attempts per recipient", "လက်ခံသူတစ်ဦးချင်းစီ ကြိုးစားခွင့်")}>
                    {t(
                      "How many times each recipient can spin the wheel before it settles on their prize.",
                      "ဆုရမခင် သူတို့ ဘယ်နှစ်ကြိမ် လှည့်ခွင့်ရမလဲ။",
                    )}
                  </FieldHelp>
                </div>
                <Input
                  id="spin-attempts"
                  type="number"
                  min={1}
                  max={10}
                  value={miniGame.attempts}
                  onChange={(e) =>
                    setMiniGame({ attempts: Number(e.target.value) || 1 })
                  }
                />
              </div>
            </div>

            <fieldset className="space-y-2">
              <legend className="text-sm font-medium">
                <span className="flex items-center gap-1">
                  {t("Prize items", "ဆုပစ္စည်းများ")}
                  <FieldHelp title={t("Prize items", "ဆုပစ္စည်းများ")}>
                    {t(
                      "The prizes the recipient can land on. Weights are percentages that always add up to 100% — higher means more likely.",
                      "လက်ခံသူ ကျရောက်နိုင်တဲ့ ဆုတွေ။ weight တွေက ရာခိုင်နှုန်းဖြစ်ပြီး စုစုပေါင်း 100% ဖြစ်ရပါမယ် — များလေ ဖြစ်နိုင်လေ။",
                    )}
                  </FieldHelp>
                </span>
              </legend>
              {miniGame.items.map((item, index) => (
                <div
                  key={item.id}
                  className="grid gap-2 rounded-md border p-3 sm:grid-cols-[64px_1fr_90px_auto]"
                >
                  <Input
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
                  <Input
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
                      `Weights total ${weightTotal}% of 100%`,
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
                      {t("Balance to 100", "100% ဖြစ်အောင်ညှိမယ်")}
                    </Button>
                  )}
                </div>
              </div>
              <p className="text-xs text-muted-foreground">
                {t(
                  "Weights are percentages and always add up to 100% — higher means more likely.",
                  "Weight တွေက ရာခိုင်နှုန်းဖြစ်ပြီး စုစုပေါင်း 100% ဖြစ်ရပါမယ် — များလေ ပိုဖြစ်နိုင်လေ။",
                )}
              </p>
            </fieldset>
          </div>
        )}
      </section>
    </div>
  );
};
