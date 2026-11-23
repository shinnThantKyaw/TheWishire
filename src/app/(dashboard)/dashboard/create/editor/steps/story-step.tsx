"use client";

import { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { StepHeader } from "../step-header";
import { FieldHelp } from "../field-help";
import { useBuilderText } from "@/lib/builder-text";
import type { StepProps } from "../types";

const LETTER_MAX = 5000;

/**
 * Step 2 — Story / Wish (4.5): the letter + poem (the dynamic text fields from
 * the string inventory). Poem is optional — removing it clears the
 * chapter; birthdate lives in Basics.
 */
export const StoryStep = ({
  config,
  updateConfig,
  onValidityChange,
}: StepProps) => {
  const t = useBuilderText();
  const letter = config.content.letter ?? "";
  const poem = config.content.poem;
  const [poemOpen, setPoemOpen] = useState(Boolean(poem));

  const valid = letter.length <= LETTER_MAX;

  useEffect(() => {
    onValidityChange(valid);
  }, [valid, onValidityChange]);

  const updateLetter = (value: string) => {
    updateConfig({ content: { ...config.content, letter: value || undefined } });
  };

  const updatePoem = (patch: Partial<NonNullable<typeof poem>>) => {
    const next = { id: "poem-1", title: "", author: "", text: "", ...poem, ...patch };
    const empty = !next.title.trim() && !next.author.trim() && !next.text.trim();
    updateConfig({
      content: {
        ...config.content,
        poem: empty ? undefined : next,
      },
    });
  };

  return (
    <div className="space-y-5">
      <StepHeader
        title={t("Wish", "ဆုတောင်းစကား")}
        description={t(
          "The letter the recipient opens first, and an optional poem.",
          "လက်ခံရရှိမယ့်သူ ဖတ်ရမယ့် သင့်ရဲ့ ဆုတောင်းစကား၊ သင်သူ့ကိုပြောချင်တဲ့စကားလုံးများ။ ပြီးတော့ ကဗျာလေးလည်း ထည့်လို့ရပါတယ်။",
        )}
      />

      {/* ── Letter ─────────────────────────────────── */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <Label htmlFor="letter-body">{t("Letter", "စာရေးပါ")}</Label>
            <FieldHelp title={t("Letter", "စာရေးပါ")}>
              {t(
                "The main message the recipient reads first — write it like you would say it. Shows on the letter chapter of the wish.",
                "သင်သူ့ကို ပြောချင်တဲ့စကားလုံးတွေ၊ ဆုတောင်းစကားလေးတွေကို ရေးပါ။ စာတစ်စောင်လိုမျိုး သူက ဖွင့်ဖတ်ပါလိမ့်မယ်။ ပုံထဲမှာကြည့်လို့ပါတယ်။",
              )}
            </FieldHelp>
          </div>
          <span
            className={`text-xs ${letter.length > LETTER_MAX ? "text-destructive" : "text-muted-foreground"}`}
            aria-live="polite"
          >
            {letter.length}/{LETTER_MAX}
          </span>
        </div>
        <Textarea
          id="letter-body"
          value={letter}
          onChange={(e) => updateLetter(e.target.value)}
          placeholder={t("Dear Julia, …", "မင်္ဂလာပါ …")}
          rows={10}
          maxLength={LETTER_MAX + 500}
          aria-invalid={letter.length > LETTER_MAX}
        />
        <p className="text-xs text-muted-foreground">
          {t(
            "Shows on the letter chapter — first thing they read.",
            "Letter chapter မှာ ပြသမယ့် ပထမဆုံး ဖတ်ရမယ့်စာသား။",
          )}
        </p>
      </div>

      {/* ── Poem (optional) ────────────────────────── */}
      <div className="space-y-3 rounded-lg border p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1">
              <h3 className="text-sm font-semibold">{t("Poem", "ကဗျာ")}</h3>
              <FieldHelp title={t("Poem", "ကဗျာ")}>
                {t(
                  "Pick a poem or write your own for them to read.",
                  "သင်သူ့ကို ဖတ်စေချင်တဲ့ကဗျာလေးတစ်ပုဒ်ရွေးပေးလိုက်ပါ။ ပုံထဲမှာလို ပြပေးပါလိမ့်မယ်။",
                )}
              </FieldHelp>
            </div>
            <p className="text-xs text-muted-foreground">
              {t(
                "Optional — leave closed to skip the poem chapter.",
                "ကဗျာလေးတစ်ပုဒ်ရွေးပေးလိုက်ပါ။ ဒါမှမဟုတ်ကိုယ်တိုင်းရေးပေးပါ။",
              )}
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant={poemOpen ? "outline" : "default"}
            onClick={() => {
              if (poemOpen) {
                setPoemOpen(false);
                updateConfig({
                  content: { ...config.content, poem: undefined },
                });
              } else {
                setPoemOpen(true);
                updatePoem({});
              }
            }}
          >
            {poemOpen
              ? t("Remove", "ဖယ်မယ်")
              : t("Add poem", "ကဗျာထည့်မယ်")}
          </Button>
        </div>

        {poemOpen && (
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2">
                <div className="flex items-center gap-1">
                  <Label htmlFor="poem-title">
                    {t("Poem title", "ကဗျာခေါင်းစဉ်")}
                  </Label>
                  <FieldHelp title={t("Poem title", "ကဗျာခေါင်းစဉ်")}>
                    {t(
                      "The title shown above the poem. Optional — leave empty if the poem speaks for itself.",
                      "ကဗျာအပေါ်မှာ ပြသမယ့်ခေါင်းစဉ်။ မဖြည့်လည်းရပါသည်။",
                    )}
                  </FieldHelp>
                </div>
                <Input
                  id="poem-title"
                  value={poem?.title ?? ""}
                  onChange={(e) => updatePoem({ title: e.target.value })}
                  maxLength={100}
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-1">
                  <Label htmlFor="poem-author">
                    {t("Author", "စာရေးသူ")}
                  </Label>
                  <FieldHelp title={t("Author", "စာရေးသူ")}>
                    {t(
                      "Who wrote the poem — put your own name, a famous poet, or leave it as Anonymous.",
                      "ကဗျာရေးသူ — ကိုယ်တိုင်နာမည်၊ နာမည်ကြီးကဗျာဆရာ၊ သို့မဟုတ် အမည်မသိ ထားခဲ့နိုင်ပါသည်။",
                    )}
                  </FieldHelp>
                </div>
                <Input
                  id="poem-author"
                  value={poem?.author ?? ""}
                  onChange={(e) => updatePoem({ author: e.target.value })}
                  maxLength={100}
                  placeholder={t("Anonymous", "အမည်မသိ")}
                />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-1">
                <Label htmlFor="poem-text">
                  {t("Poem text", "ကဗျာစာသား")}
                </Label>
                <FieldHelp title={t("Poem text", "ကဗျာစာသား")}>
                  {t(
                    "Paste or type the poem exactly as it should appear — keep line breaks as they are.",
                    "ကဗျာစာသားကို အတိအကျရိုက်ထည့်ပါ သို့မဟုတ် ကူးထည့်ပါ။",
                  )}
                </FieldHelp>
              </div>
              <Textarea
                id="poem-text"
                value={poem?.text ?? ""}
                onChange={(e) => updatePoem({ text: e.target.value })}
                rows={6}
                maxLength={2000}
                placeholder={t(
                  "write down the poem here",
                  "ကဗျာစာသားကို ဒီမှာရေးပါ",
                )}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
