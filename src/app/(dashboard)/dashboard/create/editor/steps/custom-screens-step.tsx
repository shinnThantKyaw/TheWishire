"use client";

import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useBuilderText } from "@/lib/builder-text";
import { cn } from "@/lib/utils";
import type {
  CustomGifScreen,
  CustomScreenLayout,
  CustomScreenPlacement,
} from "@/types/wish";
import { FieldHelp } from "../field-help";
import { GifPickerDialog } from "../gif-picker-dialog";
import { StepHeader } from "../step-header";
import type { StepProps } from "../types";

const MAX_CUSTOM_SCREENS = 6;

const makeScreen = (): CustomGifScreen => ({
  id: `cs-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
  title: "",
  message: "",
  gifUrl: "",
  layout: "centered",
  placement: "before-gift-box",
});

const LAYOUT_OPTIONS: {
  value: CustomScreenLayout;
  labelEn: string;
  labelMy: string;
}[] = [
  { value: "centered", labelEn: "Centered", labelMy: "အလယ်တည့်တည့်" },
  { value: "polaroid", labelEn: "Polaroid card", labelMy: "Polaroid ကတ်" },
  { value: "split", labelEn: "Side by side", labelMy: "ဘေးချင်းယှဉ်" },
];

const PLACEMENT_OPTIONS: {
  value: CustomScreenPlacement;
  labelEn: string;
  labelMy: string;
}[] = [
  {
    value: "before-gift-box",
    labelEn: "Before gift box",
    labelMy: "လက်ဆောင်ပုံးမဖွင့်ခင်",
  },
  {
    value: "after-chapters",
    labelEn: "Before finale",
    labelMy: "နိဂုံးမတိုင်ခင်",
  },
];

/**
 * Custom Screens step: lets creators build extra full-screen moments
 * pairing Tenor/library GIFs with custom titles & heartfelt messages.
 */
export const CustomScreensStep = ({
  config,
  updateConfig,
  onValidityChange,
}: StepProps) => {
  const t = useBuilderText();
  const screens = config.content.customScreens ?? [];
  const [pickerIndex, setPickerIndex] = useState<number | null>(null);

  const valid = screens.every(
    (s) =>
      s.gifUrl.trim().length > 0 &&
      (s.message.trim().length > 0 || (s.title?.trim().length ?? 0) > 0),
  );

  useEffect(() => {
    onValidityChange(valid);
  }, [valid, onValidityChange]);

  const setScreens = (next: CustomGifScreen[]) => {
    updateConfig({
      content: {
        ...config.content,
        customScreens: next.length > 0 ? next : undefined,
      },
    });
  };

  const addScreen = () => {
    if (screens.length >= MAX_CUSTOM_SCREENS) return;
    setScreens([...screens, makeScreen()]);
  };

  const updateScreen = (index: number, patch: Partial<CustomGifScreen>) => {
    setScreens(screens.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  };

  const removeScreen = (index: number) => {
    setScreens(screens.filter((_, i) => i !== index));
  };

  const moveScreen = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= screens.length) return;
    const next = [...screens];
    [next[index], next[target]] = [next[target], next[index]];
    setScreens(next);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-1">
          <StepHeader
            title={t("Custom Screens", "အပိုစာမျက်နှာများ")}
            description={
              <>
                {t(
                  "Add extra full-screen moments with cute Tenor GIFs and your own messages —",
                  "Tenor GIF ချစ်စရာလေးတွေနဲ့ သင့်ရဲ့ စာသားလေးတွေပေါင်းပြီး Wish ထဲမှာ ကိုယ်ပိုင်စာမျက်နှာ အသစ်တွေ ထည့်နိုင်ပါတယ် —",
                )}{" "}
                {screens.length}/{MAX_CUSTOM_SCREENS}
              </>
            }
          />
          <FieldHelp title={t("Custom Screens", "အပိုစာမျက်နှာများ")}>
            {t(
              "Create bonus full-screen moments using GIFs from Tenor or our cute library, paired with any heading and message. Choose whether each screen appears before the gift box or right before the closing finale.",
              "Tenor မှ GIF ချစ်စရာလေးတွေ (သို့မဟုတ် အဆင်သင့် GIF များ) နဲ့ စာသားတွေကို တွဲဖက်ပြီး စာမျက်နှာအသစ်တွေ ဖန်တီးနိုင်ပါတယ်။ လက်ဆောင်ပုံးမဖွင့်ခင် သို့မဟုတ် နိဂုံးမတိုင်ခင် ကြိုက်တဲ့နေရာမှာ ထည့်ထားလို့ရပါတယ်။",
            )}
          </FieldHelp>
        </div>

        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={addScreen}
          disabled={screens.length >= MAX_CUSTOM_SCREENS}
        >
          <Plus className="mr-1.5 h-4 w-4" />
          {t("Add screen", "စာမျက်နှာထည့်မယ်")}
        </Button>
      </div>

      {screens.length === 0 ? (
        <div className="space-y-3 rounded-xl border border-dashed p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-pink-50 text-pink-500 dark:bg-pink-950/40">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium">
              {t("No custom screens added yet", "ကိုယ်ပိုင်စာမျက်နှာ မထည့်ရသေးပါ")}
            </p>
            <p className="mx-auto max-w-md text-xs text-muted-foreground">
              {t(
                "Optional — add cute Tenor GIFs with sweet notes, inside jokes, or warm hugs as extra full-screen pages inside your wish.",
                "မထည့်လည်းရပါတယ်။ ချစ်စရာ Tenor GIF လေးတွေနဲ့ အမှတ်တရစာသားလေးတွေ တွဲပြီး Wish ထဲမှာ စာမျက်နှာအပိုလေးတွေ ထည့်လို့ရပါတယ်။",
              )}
            </p>
          </div>
          <Button type="button" size="sm" onClick={addScreen}>
            <Plus className="mr-1.5 h-4 w-4" />
            {t("Create your first screen", "ပထမဆုံးစာမျက်နှာ ဖန်တီးမယ်")}
          </Button>
        </div>
      ) : (
        <ol className="space-y-4">
          {screens.map((screen, index) => {
            const missingGif = screen.gifUrl.trim().length === 0;
            const missingText =
              screen.message.trim().length === 0 &&
              (screen.title?.trim().length ?? 0) === 0;

            return (
              <li
                key={screen.id}
                className="space-y-4 rounded-xl border bg-card p-4 shadow-xs"
              >
                {/* Card Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-pink-50 px-2.5 py-0.5 text-xs font-semibold text-pink-700 dark:bg-pink-950/40 dark:text-pink-300">
                      {t(`Screen ${index + 1}`, `စာမျက်နှာ ${index + 1}`)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {screen.placement === "before-gift-box"
                        ? t("Shown before gift box", "လက်ဆောင်ပုံးမဖွင့်ခင် ပြမည်")
                        : t("Shown before finale", "နိဂုံးမတိုင်ခင် ပြမည်")}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Move screen ${index + 1} up`}
                      disabled={index === 0}
                      onClick={() => moveScreen(index, -1)}
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Move screen ${index + 1} down`}
                      disabled={index === screens.length - 1}
                      onClick={() => moveScreen(index, 1)}
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Remove screen ${index + 1}`}
                      onClick={() => removeScreen(index)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                {/* GIF + Text Editor Grid */}
                <div className="grid gap-4 md:grid-cols-[180px_1fr]">
                  {/* GIF Box */}
                  <div className="space-y-2">
                    <Label className="text-xs font-medium">
                      {t("GIF", "GIF ပုံ")}
                    </Label>
                    <button
                      type="button"
                      onClick={() => setPickerIndex(index)}
                      className={cn(
                        "group flex aspect-square w-full flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed bg-muted/20 p-2 transition-colors hover:border-pink-400",
                        missingGif && "border-amber-400/80",
                      )}
                    >
                      {screen.gifUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={screen.gifUrl}
                          alt={screen.gifAlt || "Selected GIF"}
                          className="h-full w-full rounded-lg object-contain"
                        />
                      ) : (
                        <div className="flex flex-col items-center gap-1.5 text-center text-xs text-muted-foreground">
                          <ImagePlus className="h-6 w-6 text-pink-500" />
                          <span>
                            {t("Pick or paste Tenor GIF", "Tenor GIF ရွေး / ထည့်မယ်")}
                          </span>
                        </div>
                      )}
                    </button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="w-full"
                      onClick={() => setPickerIndex(index)}
                    >
                      {screen.gifUrl
                        ? t("Change GIF", "GIF ပြောင်းမယ်")
                        : t("Choose GIF", "GIF ရွေးမယ်")}
                    </Button>
                  </div>

                  {/* Title, Message, Placement & Layout */}
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <Label htmlFor={`cs-title-${screen.id}`} className="text-xs font-medium">
                        {t("Heading", "ခေါင်းစဉ်")}{" "}
                        <span className="text-muted-foreground">
                          {t("(optional)", "(မဖြည့်လည်းရသည်)")}
                        </span>
                      </Label>
                      <Input
                        id={`cs-title-${screen.id}`}
                        value={screen.title ?? ""}
                        onChange={(e) =>
                          updateScreen(index, {
                            title: e.target.value || undefined,
                          })
                        }
                        placeholder={t(
                          "e.g. Wait — one more hug first! 🥺",
                          "ဥပမာ- ခဏလေး… အရင်ဆုံး ဖက်ထားပေးချင်လို့ 🥺",
                        )}
                        maxLength={120}
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor={`cs-msg-${screen.id}`} className="text-xs font-medium">
                        {t("Message", "စာသား")}
                      </Label>
                      <Textarea
                        id={`cs-msg-${screen.id}`}
                        rows={3}
                        value={screen.message}
                        onChange={(e) =>
                          updateScreen(index, { message: e.target.value })
                        }
                        placeholder={t(
                          "Write a cute note, inside joke, or warm wish to go with this GIF…",
                          "ဒီ GIF လေးနဲ့တွဲပြမယ့် ချစ်စရာစာသားလေး ရေးပါ…",
                        )}
                        maxLength={1000}
                      />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      {/* Placement */}
                      <div className="space-y-1.5">
                        <Label className="text-xs font-medium">
                          {t("Where in the wish?", "ဘယ်နေရာမှာ ပြမလဲ")}
                        </Label>
                        <div className="grid grid-cols-2 gap-1.5">
                          {PLACEMENT_OPTIONS.map((opt) => (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() =>
                                updateScreen(index, { placement: opt.value })
                              }
                              className={cn(
                                "rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors",
                                screen.placement === opt.value
                                  ? "border-pink-500 bg-pink-50 text-pink-700 dark:bg-pink-950/40 dark:text-pink-300"
                                  : "border-border text-muted-foreground hover:text-foreground",
                              )}
                            >
                              {t(opt.labelEn, opt.labelMy)}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Card Layout */}
                      <div className="space-y-1.5">
                        <Label className="text-xs font-medium">
                          {t("Screen style", "ဒီဇိုင်းပုံစံ")}
                        </Label>
                        <div className="grid grid-cols-3 gap-1.5">
                          {LAYOUT_OPTIONS.map((opt) => (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() =>
                                updateScreen(index, { layout: opt.value })
                              }
                              className={cn(
                                "rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors",
                                screen.layout === opt.value
                                  ? "border-pink-500 bg-pink-50 text-pink-700 dark:bg-pink-950/40 dark:text-pink-300"
                                  : "border-border text-muted-foreground hover:text-foreground",
                              )}
                            >
                              {t(opt.labelEn, opt.labelMy)}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {(missingGif || missingText) && (
                      <p className="text-xs text-amber-600 dark:text-amber-400">
                        {missingGif
                          ? t(
                              "Please choose or paste a GIF for this screen.",
                              "ဒီစာမျက်နှာအတွက် GIF တစ်ခု ရွေးပေးပါ။",
                            )
                          : t(
                              "Please enter a heading or message for this screen.",
                              "ဒီစာမျက်နှာအတွက် ခေါင်းစဉ် သို့မဟုတ် စာသားတစ်ခုခု ထည့်ပေးပါ။",
                            )}
                      </p>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}

      <GifPickerDialog
        open={pickerIndex !== null}
        onOpenChange={(open) => {
          if (!open) setPickerIndex(null);
        }}
        currentUrl={
          pickerIndex !== null ? screens[pickerIndex]?.gifUrl : undefined
        }
        onSelect={({ url, alt }) => {
          if (pickerIndex === null) return;
          updateScreen(pickerIndex, { gifUrl: url, gifAlt: alt });
        }}
      />
    </div>
  );
};
