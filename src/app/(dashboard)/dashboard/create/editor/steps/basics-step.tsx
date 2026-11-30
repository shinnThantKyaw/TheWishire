"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { getAvailableOccasions } from "@/config/occasions";
import { getAllTemplates, getTemplatesByOccasion } from "@/templates/registry";
import { StepHeader } from "../step-header";
import { FieldHelp } from "../field-help";
import { useBuilderText } from "@/lib/builder-text";
import { injectNicknamesIntoText } from "@/lib/nickname-sync";
import type { StepProps } from "../types";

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

  const valid =
    title.trim().length > 0 &&
    recipientName.trim().length > 0 &&
    senderName.trim().length > 0;

  useEffect(() => {
    onValidityChange(valid);
  }, [valid, onValidityChange]);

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
          "Who is this wish for, and what occasion does it celebrate (birthday, anniversary, etc.)?",
          "ဒီ wish က ဘယ်သူ့အတွက်လဲ။ ဘာအထိမ်းအမှတ်အတွက်လဲ(မွေးနေ့လား၊ anniversary လား စသဖြင့်)။",
        )}
      />

      <div className="space-y-2">
        <div className="flex items-center gap-1">
          <Label htmlFor="wish-title">{t("Wish title", "Wish ခေါင်းစဉ်")}</Label>
          <FieldHelp title={t("Wish title", "Wish ခေါင်းစဉ်")}>
            {t(
              "You can easily find and manage the wishes you created on your dashboard by their titles. See the preview in the image.",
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
                "Select the occasion for this wish (birthday, anniversary, etc.).",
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
            <Label htmlFor="wish-template">{t("Template", "Template (ဒီဇိုင်းပုံစံ)")}</Label>
            <FieldHelp title={t("Template", "Template (ဒီဇိုင်းပုံစံ)")}>
              {t(
                "The visual layout and animation theme for this occasion. Pick the one that best matches the recipient's taste.",
                "ဒီအခြေအနေအတွက် မြင်ကွင်းဖွဲ့စည်းပုံနဲ့ animation လှည့်ကွက်ဖြစ်ပါတယ်။ လက်ခံမယ့်သူရဲ့အကြိုက်နဲ့အကိုက်ညီဆုံးတစ်ခုကိုရွေးပါ။",
              )}
            </FieldHelp>
          </div>
          <Select
            id="wish-template"
            value={wish.templateId}
            onChange={(e) => updateBasics({ templateId: e.target.value })}
          >
            {templates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center gap-1">
            <Label htmlFor="recipient-name">
              {t("Recipient's name", "လက်ခံမယ့်သူရဲ့ နာမည်")}
            </Label>
            <FieldHelp title={t("Recipient's name", "လက်ခံမယ့်သူရဲ့ နာမည်")}>
              {t(
                "Enter the name of the person who will receive this wish. They will see it when opening the wish, just like in the preview image.",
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
            </Label>
            <FieldHelp title={t("Your name", "သင့်ရဲ့နာမည်")}>
              {t(
                "Enter your name. It will be shown to the recipient when opening the wish, just like in the preview image.",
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
            >
              {t(
                "Enter the affectionate nickname you call them. They will see it when opening the wish, just like in the preview image.",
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
            >
              {t(
                "Enter the nickname they call you. They will see it when opening the wish, just like in the preview image.",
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
          >
            {t(
              "Optional. If filled in, it will show fun facts and milestones based on their birthdate. See the preview in the image.",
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
