"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { copy } from "@/config/copy";
import { CHARACTER_GIFS } from "@/config/character-gifs";
import { cn } from "@/lib/utils";
import type { StartAction } from "@/types/experience";
import type { CharacterGifConfig } from "@/types/wish";
import { FieldHelp } from "../field-help";
import { GifPickerDialog } from "../gif-picker-dialog";
import { StepHeader } from "../step-header";
import { useBuilderText } from "@/lib/builder-text";
import type { StepProps } from "../types";
import { MusicPicker } from "./music-picker";

const FLOW_MODES = [
  {
    value: "click-through",
    label: "Click-through",
    hintEn: "Chapter-by-chapter flow with Next & Back buttons",
    hintMy: "Chapter တစ်ခုစီခွဲထားမယ်။ ခလုပ်လေးတွေနှိပ်ပြီးပြောင်းလို့ရမယ်။",
  },
  {
    value: "scroll",
    label: "Scroll",
    hintEn: "Single continuous page scrolled smoothly top to bottom",
    hintMy: "Page တစ်ခုတည်းရှိမယ်။အပေါ်ကနေအောက်ကို scroll ဆွဲပြီးကြည့်ရမယ်။",
  },
  {
    value: "interactive",
    label: "Interactive",
    hintEn: "Interactive icons — tap to open any chapter you want",
    hintMy: "သက်ဆိုင်ရာသင်္ကေတလေးတွေ ရှိနေမယ်။ ကိုယ်ကြည့်ချင်တဲ့ သင်္ကေတကို နှိပ်ပြီးကြည့်လို့ရ။",
  },
] as const;

const DECORATION_ELEMENTS = [
  { id: "flowers", label: "Flowers 🌺" },
  { id: "sparkles", label: "Sparkles ✨" },
  { id: "confetti", label: "Confetti 🎉" },
  { id: "balloons", label: "Balloons 🎈" },
  { id: "stars", label: "Stars ⭐" },
  { id: "hearts", label: "Hearts ❤️" },
] as const;

/**
 * Step 7 — Experience (4.10): flow mode, gate, start action,
 * decorations, and background music. Flow/gate/start land in
 * settings; decorations/music in content.
 */
export const ExperienceStep = ({
  wish,
  config,
  updateConfig,
  onValidityChange,
}: StepProps) => {
  const t = useBuilderText();
  const [gifPickerOpen, setGifPickerOpen] = useState(false);
  const settings = config.settings;
  const content = config.content;
  const startAction = settings.startAction;
  const decorations = content.decorations;

  useEffect(() => {
    onValidityChange(true);
  }, [onValidityChange]);

  const updateSettings = (patch: Partial<typeof settings>) => {
    updateConfig({ settings: { ...settings, ...patch } });
  };

  const isCakeEnabled =
    settings.enableCake !== false && settings.startAction?.type !== "none";
  const candleCount =
    settings.startAction?.type === "candles" ? settings.startAction.count : 3;
  const defaultCakePlaceholder =
    wish.occasion === "anniversary"
      ? t("Happy Anniversary", "နှစ်ပတ်လည်နေ့မှာ ပျော်ရွှင်ပါစေ")
      : wish.occasion === "valentine"
        ? t("Happy Valentine's Day", "ချစ်သူများနေ့မှာ ပျော်ရွှင်ပါစေ")
        : wish.recipientName
          ? t(`Happy Birthday, ${wish.recipientName}`, `မွေးနေ့မှာ ပျော်ရွှင်ပါစေ ${wish.recipientName}`)
          : t("Happy Birthday", "မွေးနေ့မှာ ပျော်ရွှင်ပါစေ");

  const cakeText =
    settings.startAction?.type === "candles"
      ? (settings.startAction.text ?? defaultCakePlaceholder)
      : defaultCakePlaceholder;

  const toggleCake = (enabled: boolean) => {
    if (enabled) {
      updateSettings({
        enableCake: true,
        startAction: {
          type: "candles",
          count: candleCount || 3,
          text: cakeText || defaultCakePlaceholder,
        },
      });
    } else {
      updateSettings({
        enableCake: false,
        startAction: { type: "none" },
      });
    }
  };

  const updateCakeText = (text: string) => {
    updateSettings({
      enableCake: true,
      startAction: {
        type: "candles",
        count: candleCount || 3,
        text,
      },
    });
  };

  const updateCandleCount = (count: number) => {
    updateSettings({
      enableCake: true,
      startAction: {
        type: "candles",
        count: Math.max(1, Math.min(10, count)),
        text: cakeText || defaultCakePlaceholder,
      },
    });
  };

  const toggleDecoration = (elementId: string) => {
    const current = decorations?.elements ?? [];
    const next = current.includes(elementId as (typeof DECORATION_ELEMENTS)[number]["id"])
      ? current.filter((e) => e !== elementId)
      : [...current, elementId as (typeof DECORATION_ELEMENTS)[number]["id"]];
    updateConfig({
      content: {
        ...content,
        decorations:
          next.length > 0
            ? { elements: next, density: decorations?.density ?? "medium" }
            : undefined,
      },
    });
  };

  return (
    <div className="space-y-6">
      <StepHeader
        title={t("Experience", "ဒီဇိုင်းနဲ့အငွေ့အသက်")}
        description={t(
          "Customize the website layout, interactive moments, and visual atmosphere.",
          "Website ရဲ့ ဒီဇိုင်းနဲ့ ခံစားရမယ့် အငွေ့အသက်တွေ",
        )}
      />

      {/* ── Flow mode ──────────────────────────────── */}
      <section className="space-y-2">
        <div className="flex items-center gap-1">
          <h3 className="text-sm font-semibold">{t("Layout", "မြင်ကွင်းပုံစံ (Layout)")}</h3>
          <FieldHelp title={t("Layout", "မြင်ကွင်းပုံစံ (Layout)")}>
            {t(
              "Choose how your recipient moves through their wish: Click-through presents the story chapter by chapter; Scroll flows as one continuous page; Interactive lets them tap icons to explore chapters in any order.",
              "လက်ခံရရှိမယ့်သူက Wish ကို ဘယ်လိုပုံစံနဲ့မြင်ရမလဲဆိုတာရွေးပါ။ Click-through ဆိုရင် Chapter လေးတွေခွဲထားပြီး တစ်ခုနဲ့တစ်ခုကို back/next ခလုပ်လေးတွေနဲ့ သွားလို့ရမယ်။ Scroll ဆိုရင် page တစ်ခုတည်းရှိပြီး အထက်ကနေ အောက်ကို scroll လုပ်ပြီးကြည့်သွားရမယ်။ Interactive ဆိုရင် သက်ဆိုင်ရာ သင်္ကေတလေးတွေပြထားပေးမယ်။ အဲ့ဒီသင်္ကေတလေးတွေကို နှိပ်ပြီး ကိုယ်ကြည့်ချင်တာကို ဝင်ကြည့်လို့ရမယ်။",
            )}
          </FieldHelp>
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          {FLOW_MODES.map((mode) => (
            <label
              key={mode.value}
              className={`cursor-pointer rounded-lg border p-3 text-sm ${
                settings.flowMode === mode.value
                  ? "border-pink-500 bg-pink-50 dark:bg-pink-950/30"
                  : "border-border"
              }`}
            >
              <input
                type="radio"
                name="flow-mode"
                value={mode.value}
                checked={settings.flowMode === mode.value}
                onChange={() => updateSettings({ flowMode: mode.value })}
                className="mr-1.5 accent-pink-500"
              />
              <span className="font-medium">{mode.label}</span>
              <span className="mt-1 block text-xs text-muted-foreground">
                {t(mode.hintEn, mode.hintMy)}
              </span>
            </label>
          ))}
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        {/* ── Celebration Cake ──────────────────────── */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-1">
              <h3 className="text-sm font-semibold">
                {t("Celebration Cake", "ကိတ်မုန့်")}
              </h3>
              <FieldHelp title={t("Celebration Cake", "ကိတ်မုန့်")}>
                {t(
                  "Choose whether to include a celebration cake where you can write custom text and let them blow out glowing candles.",
                  "ကိတ်မုန့်ပေါ်မှာ သင်ရေးချင်တဲ့ စာသားလေးရေးပြီး ဖယောင်းတိုင်မီးမှုတ်ရမယ့် ကိတ်မုန့်လေး ထည့်မလား ရွေးချယ်ပါ။",
                )}
              </FieldHelp>
            </div>
            <label className="flex items-center gap-2 cursor-pointer text-xs font-medium">
              <input
                type="checkbox"
                checked={isCakeEnabled}
                onChange={(e) => toggleCake(e.target.checked)}
                className="h-4 w-4 accent-rose-500 rounded"
              />
              {isCakeEnabled
                ? t("Include cake", "ကိတ်မုန့် ထည့်မယ်")
                : t("No cake", "ကိတ်မုန့် မထည့်ဘူး")}
            </label>
          </div>

          {isCakeEnabled && (
            <div className="space-y-3 rounded-lg border bg-muted/20 p-3">
              <div className="space-y-1.5">
                <div className="flex items-center gap-1">
                  <Label htmlFor="cake-text" className="text-xs font-medium">
                    {t("Text on the cake", "ကိတ်မုန့်ပေါ်တွင် ရေးမည့်စာသား")}
                  </Label>
                  <FieldHelp title={t("Text on the cake", "ကိတ်မုန့်ပေါ်တွင် ရေးမည့်စာသား")}>
                    {t(
                      "Personalized message piped across the top of the celebration cake.",
                      "ကိတ်မုန့်ပေါ်တွင် စာသားအဖြစ် လှပစွာ ရေးထိုးပြသပေးမည့် စာသားဖြစ်ပါသည်။",
                    )}
                  </FieldHelp>
                </div>
                <Input
                  id="cake-text"
                  value={cakeText}
                  onChange={(e) => updateCakeText(e.target.value)}
                  placeholder={defaultCakePlaceholder}
                  maxLength={50}
                  className="text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="candle-count" className="text-xs font-medium">
                  {t("Candles to blow out", "ဖယောင်းတိုင်အရေအတွက်")}
                </Label>
                <Input
                  id="candle-count"
                  type="number"
                  min={1}
                  max={10}
                  value={candleCount}
                  onChange={(e) => updateCandleCount(Number(e.target.value) || 1)}
                  className="w-24 text-xs"
                />
              </div>
            </div>
          )}
        </section>
      </div>

      {/* ── Decorations ─────────────────────────────── */}
      <section className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="text-sm font-semibold">
            {t("Floating decorations", "အလှဆင်ခြင်း")}
          </h3>
          <FieldHelp title={t("Floating decorations", "အလှဆင်ခြင်း")}>
            {t(
              "Choose floating decorative emojis to create a magical atmosphere (Hearts and Flowers are recommended). Set the density to Light, Medium, or Heavy.",
              "Website ကိုအလှဆင်မယ့် စတိုင်ကိုရွေးပါ။ ကိုယ်ထည့်ချင်တဲ့ emoji လေးတွေရွေးပါ။ (ဘာရွေးရမလဲ မသေချာရင် Hearts နဲ့ Flowers ကိုရွေးဖို့အကြံပြုပါတယ်။ အနည်းအများရွေးပါ။( ဘာရွေးရမလဲမသေချာရင် Medium (အလယ်အလတ်)ကိုရွေးဖို့ အကြံပြုပါတယ်။)",
            )}
          </FieldHelp>
          <Select
            value={decorations?.density ?? "medium"}
            onChange={(e) =>
              updateConfig({
                content: {
                  ...content,
                  decorations: {
                    elements: decorations?.elements ?? [],
                    density: e.target.value as "light" | "medium" | "heavy",
                  },
                },
              })
            }
            aria-label="Decoration density"
            className="h-7 w-28 text-xs"
          >
            <option value="light">{t("Light", "နည်းနည်း")}</option>
            <option value="medium">{t("Medium", "အလယ်အလတ်")}</option>
            <option value="heavy">{t("Heavy", "များများ")}</option>
          </Select>
        </div>
        <div className="flex flex-wrap gap-2">
          {DECORATION_ELEMENTS.map((element) => {
            const active = decorations?.elements.includes(element.id) ?? false;
            return (
              <button
                key={element.id}
                type="button"
                aria-pressed={active}
                onClick={() => toggleDecoration(element.id)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-pink-500 bg-pink-50 text-pink-700 dark:bg-pink-950/40 dark:text-pink-300"
                    : "border-border text-muted-foreground hover:bg-muted"
                }`}
              >
                {element.label}
              </button>
            );
          })}
        </div>
        {decorations && decorations.elements.length === 0 && (
          <p className="text-xs text-muted-foreground">
            {t(
              "No floating decorations selected — choose one or more above.",
              "အလှဆင်ပစ္စည်း မရွေးရသေးပါ — အပေါ်မှ ရွေးချယ်ပေးပါ။",
            )}
          </p>
        )}
      </section>

      {/* ── Music ───────────────────────────────────── */}
      <section className="space-y-2">
        <div className="flex items-center gap-1">
          <h3 className="text-sm font-semibold">
            {t("Background music", "နောက်ခံတီးလုံး")}
          </h3>
          <FieldHelp title={t("Background music", "နောက်ခံတီးလုံး")}>
            {t(
              "Select a gentle background melody to set the mood while they experience their wish, or upload your own audio track (MP3).",
              "Wish ကိုကြည့်နေတဲ့အချိန်မှာ ကြားနေရမယ့်နောက်ခံတီးလုံးရွေးပါ။ ဒါမှမဟုတ် သင်ဖွင့်ချင်တဲ့တီးလုံး ရှိရင် ထည့်လိုက်ပါ(mp3 file ဖြစ်ရပါမယ်)",
            )}
          </FieldHelp>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={settings.enableMusic}
            onChange={(e) => updateSettings({ enableMusic: e.target.checked })}
            className="accent-pink-500"
          />
          {t(
            "Add background music to the experience",
            "နောက်ခံတီးလုံးထည့်မယ်",
          )}
        </label>
        {settings.enableMusic && (
          <div className="space-y-2">
            <MusicPicker
              value={content.musicUrl}
              wishId={wish.id}
              onChange={(src) =>
                updateConfig({ content: { ...content, musicUrl: src } })
              }
            />
            {!content.musicUrl && (
              <p className="text-xs text-muted-foreground">
                {t(
                  "No music track selected yet.",
                  "တီးလုံးမရွေးရသေးပါ။",
                )}
              </p>
            )}
          </div>
        )}
      </section>

      {/* ── Character GIF ──────────────────────────── */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <h3 className="text-sm font-semibold">
              {t("Character GIF", "Character GIF")}
            </h3>
            <FieldHelp title={t("Character GIF", "Character GIF")}>
              {t(
                "A cute animated character that floats in the corner while they experience the wish. Pick one below, search/paste from Tenor, or choose None to leave it off.",
                "Wish ကိုကြည့်နေစဉ် စာသားတွေနဲ့အတူ လွှင့်ပေါ်နေမယ့် ချစ်စရာ character GIFလေးပါ။ အောက်ကနေရွေးပါ၊ Tenor မှ ရှာထည့်ပါ၊ မထည့်ချင်လည်း None ကိုရွေးလို့ရတယ်။",
              )}
            </FieldHelp>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => setGifPickerOpen(true)}
          >
            <Sparkles className="mr-1.5 h-3.5 w-3.5 text-pink-500" />
            {t("Tenor / Paste GIF", "Tenor မှ GIF ထည့်မယ်")}
          </Button>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          <button
            type="button"
            onClick={() =>
              updateConfig({ content: { ...content, characterGif: undefined } })
            }
            className={cn(
              "flex aspect-square flex-col items-center justify-center rounded-lg border-2 p-2 text-xs text-muted-foreground hover:border-pink-300",
              !content.characterGif &&
                "border-pink-500 bg-pink-50 text-pink-600 dark:bg-pink-950/30 dark:text-pink-400",
            )}
          >
            {t("None", "မပါ")}
          </button>
          {content.characterGif &&
            !CHARACTER_GIFS.some((g) => g.src === content.characterGif?.src) && (
              <button
                type="button"
                onClick={() => setGifPickerOpen(true)}
                className="overflow-hidden rounded-lg border-2 border-pink-500 p-1 ring-1 ring-pink-500"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={content.characterGif.src}
                  alt={content.characterGif.alt ?? "Custom Tenor GIF"}
                  className="aspect-square w-full object-contain"
                />
                <span className="mt-1 block truncate text-[10px] font-medium text-pink-600 dark:text-pink-400">
                  {content.characterGif.alt || t("Custom GIF", "Tenor GIF")}
                </span>
              </button>
            )}
          {CHARACTER_GIFS.map((gif) => {
            const active = content.characterGif?.src === gif.src;
            return (
              <button
                key={gif.id}
                type="button"
                title={gif.title}
                onClick={() =>
                  updateConfig({
                    content: {
                      ...content,
                      characterGif: {
                        src: gif.src,
                        position: content.characterGif?.position ?? "bottom-left",
                        alt: gif.title,
                      },
                    },
                  })
                }
                className={cn(
                  "overflow-hidden rounded-lg border-2 p-1 hover:border-pink-300",
                  active && "border-pink-500 ring-1 ring-pink-500",
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={gif.src}
                  alt={gif.title}
                  loading="lazy"
                  className="aspect-square w-full object-contain"
                />
                <span className="mt-1 block truncate text-[10px] text-muted-foreground">
                  {gif.title}
                </span>
              </button>
            );
          })}
        </div>

        <GifPickerDialog
          open={gifPickerOpen}
          onOpenChange={setGifPickerOpen}
          currentUrl={content.characterGif?.src}
          onSelect={({ url, alt }) =>
            updateConfig({
              content: {
                ...content,
                characterGif: {
                  src: url,
                  position: content.characterGif?.position ?? "bottom-left",
                  alt: alt || "Character GIF",
                },
              },
            })
          }
        />

        {content.characterGif && (
          <div className="flex items-center gap-2">
            <Label htmlFor="character-gif-position" className="text-xs font-medium">
              {t("Position", "နေရာ")}
            </Label>
            <Select
              value={content.characterGif.position}
              onChange={(e) => {
                const current = content.characterGif;
                if (!current) return;
                updateConfig({
                  content: {
                    ...content,
                    characterGif: {
                      ...current,
                      position: e.target.value as CharacterGifConfig["position"],
                    },
                  },
                });
              }}
              aria-label="Character GIF position"
              className="w-48"
            >
              <option value="bottom-left">
                {t("Bottom left", "အောက်ဘယ်ဘက်")}
              </option>
              <option value="bottom-right">
                {t("Bottom right", "အောက်ညာဘက်")}
              </option>
              <option value="center-bottom">
                {t("Bottom center", "အောက်လယ်")}
              </option>
            </Select>
          </div>
        )}
      </section>
    </div>
  );
};
