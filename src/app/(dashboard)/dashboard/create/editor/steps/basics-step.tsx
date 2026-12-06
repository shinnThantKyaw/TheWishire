"use client";

import { useEffect, useMemo, useState } from "react";
import { Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { getAvailableOccasions } from "@/config/occasions";
import { THEME_COLOR_PALETTES, themeColorsMatch } from "@/config/theme-palettes";
import { getAllTemplates, getTemplate, getTemplatesByOccasion } from "@/templates/registry";
import { StepHeader } from "../step-header";
import { FieldHelp } from "../field-help";
import { useBuilderText } from "@/lib/builder-text";
import { useLandingLanguage } from "@/components/landing/language-provider";
import { injectNicknamesIntoText } from "@/lib/nickname-sync";
import type { StepProps, StepValidationIssue } from "../types";

/**
 * Step 1 — Basics (4.4): title, occasion, template, recipient/sender
 * names + casual nicknames, recipient birthdate (feeds the facts
 * chapter). DB fields save immediately; nicknames/birthdate ride the
 * config autosave.
 */
export const BasicsStep = ({
  wish,
  config,
  updateBasics,
  updateConfig,
  onValidityChange,
}: StepProps) => {
  const t = useBuilderText();
  const [title, setTitle] = useState(wish.title);
  const [recipientName, setRecipientName] = useState(wish.recipientName);
  const [senderName, setSenderName] = useState(wish.senderName);

  const availableOccasions = getAvailableOccasions();
  const templates =
    getTemplatesByOccasion(wish.occasion).length > 0
      ? getTemplatesByOccasion(wish.occasion)
      : getAllTemplates();
  const currentTemplate = getTemplate(wish.templateId) ?? templates[0];
  const activeColors = config.settings.themeColors ?? currentTemplate?.theme.colors;

  const { lang } = useLandingLanguage();
  const valid =
    title.trim().length > 0 &&
    recipientName.trim().length > 0 &&
    senderName.trim().length > 0;

  const issues = useMemo<StepValidationIssue[]>(() => {
    const list: StepValidationIssue[] = [];
    if (!title.trim()) {
      list.push({
        fieldId: "wish-title",
        message: lang === "my" ? "Wish ခေါင်းစဉ်" : "Wish title",
      });
    }
    if (!recipientName.trim()) {
      list.push({
        fieldId: "recipient-name",
        message: lang === "my" ? "လက်ခံမယ့်သူရဲ့ နာမည်" : "Recipient's name",
      });
    }
    if (!senderName.trim()) {
      list.push({
        fieldId: "sender-name",
        message: lang === "my" ? "သင့်ရဲ့နာမည်" : "Your name",
      });
    }
    return list;
  }, [lang, recipientName, senderName, title]);

  useEffect(() => {
    onValidityChange(valid, issues);
  }, [valid, issues, onValidityChange]);

  // Local state only mirrors DB values loaded on mount; edits flow out
  // through updateBasics on change (immediate PATCH per field group).
  const handleTitle = (value: string) => {
    setTitle(value);
    if (value.trim()) updateBasics({ title: value });
  };
  const handleRecipient = (value: string) => {
    setRecipientName(value);
    if (value.trim()) {
      updateBasics({ recipientName: value });
      if (!config.recipientNickname?.trim() && config.customCopy) {
        const oldName = wish.recipientName?.trim();
        const nextCopy: Record<string, string> = { ...config.customCopy };
        for (const key of Object.keys(nextCopy)) {
          if (typeof nextCopy[key] === "string") {
            if (oldName && oldName !== value.trim()) {
              nextCopy[key] = nextCopy[key].split(oldName).join(value.trim());
            }
            nextCopy[key] = injectNicknamesIntoText(
              nextCopy[key],
              value.trim(),
              config.senderNickname?.trim() || wish.senderName?.trim() || "ကိုကို",
            );
          }
        }
        updateConfig({ customCopy: nextCopy as typeof config.customCopy });
      }
    }
  };
  const handleSender = (value: string) => {
    setSenderName(value);
    if (value.trim()) {
      updateBasics({ senderName: value });
      if (!config.senderNickname?.trim() && config.customCopy) {
        const oldName = wish.senderName?.trim();
        const nextCopy: Record<string, string> = { ...config.customCopy };
        for (const key of Object.keys(nextCopy)) {
          if (typeof nextCopy[key] === "string") {
            if (oldName && oldName !== value.trim()) {
              nextCopy[key] = nextCopy[key].split(oldName).join(value.trim());
            }
            nextCopy[key] = injectNicknamesIntoText(
              nextCopy[key],
              config.recipientNickname?.trim() || wish.recipientName?.trim() || "ချစ်ရသူ",
              value.trim(),
            );
          }
        }
        updateConfig({ customCopy: nextCopy as typeof config.customCopy });
      }
    }
  };

  const handleOccasionChange = (newOccasion: string) => {
    const occTemplates = getTemplatesByOccasion(newOccasion);
    const nextTemplateId =
      occTemplates.length > 0 ? occTemplates[0].id : wish.templateId;
    updateBasics({ occasion: newOccasion, templateId: nextTemplateId });
  };

  return (
    <div className="space-y-5">
      <StepHeader
        title={t("Basics", "အခြေခံအချက်များ")}
        description={t(
          "Who is this wish for, and what are you celebrating — a birthday, anniversary, or something else?",
          "ဒီ wish က ဘယ်သူ့အတွက်လဲ။ ဘာအထိမ်းအမှတ်အတွက်လဲ(မွေးနေ့လား၊ anniversary လား စသဖြင့်)။",
        )}
      />

      <div className="space-y-2">
        <div className="flex items-center gap-1">
          <Label htmlFor="wish-title">
            {t("Wish title", "Wish ခေါင်းစဉ်")}
            <span className="ml-0.5 text-rose-500" aria-hidden="true">*</span>
          </Label>
          <FieldHelp
            title={t("Wish title", "Wish ခေါင်းစဉ်")}
            screenshots={["/ExampleScreenShots/WishTitle.jpg"]}
          >
            {t(
              "Your wishes are listed on the dashboard under their titles, so they're easy to find and manage.",
              "သင်ဖန်တီးထားတဲ့ wish တွေကို dashboard မှာ သူတို့ရဲ့ခေါင်းစဉ်တွေနဲ့ပြန်ရှာကြည့်လို့ရမှာဖြစ်ပါတယ်။ ပုံထဲမှာကြည့်ပါ။",
            )}
          </FieldHelp>
        </div>
        <Input
          id="wish-title"
          value={title}
          onChange={(e) => handleTitle(e.target.value)}
          placeholder={t(
            "e.g. Birthday gift for my love",
            "ဥပမာ- ကလေးအတွက် မွေးနေ့လက်ဆောင်",
          )}
          maxLength={100}
          required
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center gap-1">
            <Label htmlFor="wish-occasion">
              {t("Occasion", "ဘာအတွက်လဲ")}
            </Label>
            <FieldHelp title={t("Occasion", "ဘာအတွက်လဲ")}>
              {t(
                "Choose what this wish celebrates — a birthday, anniversary, and so on.",
                "ဒီ Wishက ဘာအတွက်လဲဆိုတာရွေးပေးပါ။မွေးနေ့လား၊ anniversary လား စသဖြင့်",
              )}
            </FieldHelp>
          </div>
          <Select
            id="wish-occasion"
            value={wish.occasion}
            onChange={(e) => handleOccasionChange(e.target.value)}
          >
            {availableOccasions.map((o) => (
              <option key={o.id} value={o.id}>
                {o.icon} {o.name}
                {o.myanmar ? ` (${o.myanmar})` : ""}
              </option>
            ))}
          </Select>
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-1">
            <Label>{t("Theme colors", "အရောင်ပုံစံ")}</Label>
            <FieldHelp title={t("Theme colors", "အရောင်ပုံစံ")}>
              {t(
                "Pick the color palette for your wish — the recipient sees this background and accent theme throughout the surprise.",
                "ဒီ wish အတွက် နောက်ခံနဲ့ အဓိကအရောင်ပုံစံကို ရွေးပါ။ လက်ခံမယ့်သူရဲ့အကြိုက်နဲ့အကိုက်ညီဆုံး အရောင်တွဲကို ရွေးပေးပါ။",
              )}
            </FieldHelp>
          </div>
          <div
            role="radiogroup"
            aria-label={t("Theme colors", "အရောင်ပုံစံ")}
            className="flex flex-wrap gap-2.5 pt-0.5"
          >
            {THEME_COLOR_PALETTES.map((palette, idx) => {
              const selected = themeColorsMatch(activeColors, palette.colors);
              const { primary, secondary, accent, background, foreground } =
                palette.colors;
              return (
                <button
                  key={palette.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={t(
                    `Color theme ${idx + 1}`,
                    `အရောင်ပုံစံ ${idx + 1}`,
                  )}
                  onClick={() =>
                    updateConfig({
                      settings: {
                        ...config.settings,
                        themeColors: palette.colors,
                      },
                    })
                  }
                  className={cn(
                    "group relative flex min-h-[42px] items-center gap-2 rounded-xl border px-3 py-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    selected
                      ? "border-rose-500 ring-2 ring-rose-500/30 shadow-sm"
                      : "border-border hover:border-foreground/30",
                  )}
                  style={{ backgroundColor: background }}
                >
                  <div className="flex items-center -space-x-1.5">
                    {Array.from(
                      new Set([primary, secondary, accent, foreground].map((c) => c.toLowerCase())),
                    ).map((hex, cIdx) => (
                      <span
                        key={`${palette.id}-c-${cIdx}`}
                        className="h-5 w-5 rounded-full border border-white/85 shadow-xs"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  {selected && (
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-white shadow-xs">
                      <Check className="h-2.5 w-2.5" aria-hidden />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center gap-1">
            <Label htmlFor="recipient-name">
              {t("Recipient's name", "လက်ခံမယ့်သူရဲ့ နာမည်")}
              <span className="ml-0.5 text-rose-500" aria-hidden="true">*</span>
            </Label>
            <FieldHelp
              title={t("Recipient's name", "လက်ခံမယ့်သူရဲ့ နာမည်")}
              screenshots={["/ExampleScreenShots/Recepient's Name.jpg"]}
            >
              {t(
                "The name of the person receiving this wish — they'll see it when they open it.",
                "ဒီ Wish ကို လက်ခံရရှိမယ့်သူရဲ့ နာမည်ကိုထည့်ပါ။ Wish ကိုဖွင့်ကြည့်တဲ့အခါကျရင် ပုံထဲကအတိုင်း မြင်ရပါလိမ့်မယ်။",
              )}
            </FieldHelp>
          </div>
          <Input
            id="recipient-name"
            value={recipientName}
            onChange={(e) => handleRecipient(e.target.value)}
            placeholder={t("e.g. Su Su", "ဥပမာ- စုစု")}
            maxLength={100}
            required
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-1">
            <Label htmlFor="sender-name">
              {t("Your name", "သင့်ရဲ့နာမည်")}
              <span className="ml-0.5 text-rose-500" aria-hidden="true">*</span>
            </Label>
            <FieldHelp
              title={t("Your name", "သင့်ရဲ့နာမည်")}
              screenshots={["/ExampleScreenShots/Creator's Name.jpg"]}
            >
              {t(
                "Your name — the recipient will see it when they open the wish.",
                "သင့်ရဲ့နာမည်ကိုထည့်ပါ။ Wish ကိုဖွင့်ကြည့်တဲ့အခါကျရင် ပုံထဲကအတိုင်း မြင်ရပါလိမ့်မယ်။",
              )}
            </FieldHelp>
          </div>
          <Input
            id="sender-name"
            value={senderName}
            onChange={(e) => handleSender(e.target.value)}
            placeholder={t("e.g. Mg Mg", "ဥပမာ- မောင်မောင်")}
            maxLength={100}
            required
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center gap-1">
            <Label htmlFor="recipient-nickname">
              {t(
                "Recipient's nickname",
                "လက်ခံမယ့်သူရဲ့ nickname ကိုထည့်ပါ။",
              )}
            </Label>
            <FieldHelp
              title={t(
                "Recipient's nickname",
                "လက်ခံမယ့်သူရဲ့ nickname ကိုထည့်ပါ။",
              )}
              screenshots={["/ExampleScreenShots/Recepient's Nickname.jpg"]}
            >
              {t(
                "The affectionate nickname you call them — they'll see it when they open the wish.",
                "သင်ကသူ့ကို ခေါ်တဲ့ nickname ကိုထည့်ပါ။ Wish ကိုဖွင့်ကြည့်တဲ့အခါကျရင် ပုံထဲကအတိုင်း မြင်ရပါလိမ့်မယ်။",
              )}
            </FieldHelp>
          </div>
          <Input
            id="recipient-nickname"
            value={config.recipientNickname ?? ""}
            onChange={(e) => {
              const newNick = e.target.value;
              const oldNick = config.recipientNickname?.trim();
              const effectiveNick = newNick.trim() || wish.recipientName?.trim() || "ချစ်ရသူ";
              let updatedCustomCopy = config.customCopy;
              if (updatedCustomCopy) {
                const nextCopy: Record<string, string> = { ...updatedCustomCopy };
                for (const key of Object.keys(nextCopy)) {
                  if (typeof nextCopy[key] === "string") {
                    if (oldNick && oldNick !== effectiveNick) {
                      nextCopy[key] = nextCopy[key].split(oldNick).join(effectiveNick);
                    }
                    nextCopy[key] = injectNicknamesIntoText(
                      nextCopy[key],
                      effectiveNick,
                      config.senderNickname?.trim() || wish.senderName?.trim() || "ကိုကို",
                    );
                  }
                }
                updatedCustomCopy = nextCopy as typeof config.customCopy;
              }
              updateConfig({
                recipientNickname: newNick || undefined,
                ...(updatedCustomCopy ? { customCopy: updatedCustomCopy } : {}),
              });
            }}
            placeholder={t("e.g. My love", "ဥပမာ- ကလေး")}
            maxLength={50}
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-1">
            <Label htmlFor="sender-nickname">
              {t("Your nickname", "သင့်ရဲ့ nickname ကိုထည့်ပါ")}
            </Label>
            <FieldHelp
              title={t("Your nickname", "သင့်ရဲ့ nickname ကိုထည့်ပါ")}
              screenshots={["/ExampleScreenShots/Creator's Nickname.jpg"]}
            >
              {t(
                "The nickname they call you — it appears inside the wish when they open it.",
                "သူကသင့်ကို ခေါ်တဲ့ nickname ကိုထည့်ပါ။Wish ကိုဖွင့်ကြည့်တဲ့အခါကျရင် ပုံထဲကအတိုင်း မြင်ရပါလိမ့်မယ်။",
              )}
            </FieldHelp>
          </div>
          <Input
            id="sender-nickname"
            value={config.senderNickname ?? ""}
            onChange={(e) => {
              const newNick = e.target.value;
              const oldNick = config.senderNickname?.trim();
              const effectiveNick = newNick.trim() || wish.senderName?.trim() || "ကိုကို";
              let updatedCustomCopy = config.customCopy;
              if (updatedCustomCopy) {
                const nextCopy: Record<string, string> = { ...updatedCustomCopy };
                for (const key of Object.keys(nextCopy)) {
                  if (typeof nextCopy[key] === "string") {
                    if (oldNick && oldNick !== effectiveNick) {
                      nextCopy[key] = nextCopy[key].split(oldNick).join(effectiveNick);
                    }
                    nextCopy[key] = injectNicknamesIntoText(
                      nextCopy[key],
                      config.recipientNickname?.trim() || wish.recipientName?.trim() || "ချစ်ရသူ",
                      effectiveNick,
                    );
                  }
                }
                updatedCustomCopy = nextCopy as typeof config.customCopy;
              }
              updateConfig({
                senderNickname: newNick || undefined,
                ...(updatedCustomCopy ? { customCopy: updatedCustomCopy } : {}),
              });
            }}
            placeholder={t("e.g. Ko Ko", "ဥပမာ- ကိုကို")}
            maxLength={50}
          />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center gap-1">
          <Label htmlFor="recipient-birthdate">
            {t("Recipient's birth date", "လက်ခံမယ့်သူရဲ့ မွေးနေ့")}
          </Label>
          <FieldHelp
            title={t("Recipient's birth date", "လက်ခံမယ့်သူရဲ့ မွေးနေ့")}
            screenshots={["/ExampleScreenShots/Fun Facts.jpg"]}
          >
            {t(
              "Optional — used to show fun facts and milestones based on their birth date.",
              "ဒါကမထည့်လည်းရပါတယ်။ ထည့်ပေးလိုက်မယ်ဆိုရင် မွေးနေ့အပေါ်မူတည်ပြီး သူနဲ့ပတ်သက်တဲ့ fun facts လေးတွေကို ပြပေးပါလိမ့်မယ်။ ပုံထဲမှာကြည့်ပါ။",
            )}
          </FieldHelp>
        </div>
        <Input
          id="recipient-birthdate"
          type="date"
          value={config.content.birthdate ?? ""}
          onChange={(e) =>
            updateConfig({
              content: { ...config.content, birthdate: e.target.value || undefined },
            })
          }
          className="sm:max-w-[240px]"
        />
      </div>
    </div>
  );
};
