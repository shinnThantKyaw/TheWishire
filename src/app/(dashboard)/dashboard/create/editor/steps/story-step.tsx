"use client";

import { useEffect, useMemo, useState } from "react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { StepHeader } from "../step-header";
import { FieldHelp } from "../field-help";
import { useBuilderText } from "@/lib/builder-text";
import { useLandingLanguage } from "@/components/landing/language-provider";
import type { StepProps, StepValidationIssue } from "../types";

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
  const { lang } = useLandingLanguage();
  const letter = config.content.letter ?? "";
  const poem = config.content.poem;
  const [poemOpen, setPoemOpen] = useState(Boolean(poem));

  const valid = letter.length <= LETTER_MAX;

  const issues = useMemo<StepValidationIssue[]>(() => {
    if (valid) return [];
    return [
      {
        fieldId: "letter-body",
        message:
          lang === "my"
            ? `စာသား ${LETTER_MAX} လုံးထက် ကျော်နေပါသည်`
            : `Letter must be under ${LETTER_MAX} characters`,
      },
    ];
  }, [lang, valid]);

  useEffect(() => {
    onValidityChange(valid, issues);
  }, [valid, issues, onValidityChange]);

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
          "Your heartfelt message to the recipient — plus an optional poem.",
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
                "Write the heartfelt words and wishes you want to share — they'll open and read it like a personal letter.",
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
          placeholder={t("Dear …, ", "မင်္ဂလာပါ …")}
          rows={10}
          maxLength={LETTER_MAX + 500}
          aria-invalid={letter.length > LETTER_MAX}
        />
        <p className="text-xs text-muted-foreground">
          {t(
            "The first thing they read in the Letter chapter.",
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
                  "Pick a lovely poem for them to read — it gets its own presentation in the wish.",
                  "သင်သူ့ကို ဖတ်စေချင်တဲ့ကဗျာလေးတစ်ပုဒ်ရွေးပေးလိုက်ပါ။ ပုံထဲမှာလို ပြပေးပါလိမ့်မယ်။",
                )}
              </FieldHelp>
            </div>
            <p className="text-xs text-muted-foreground">
              {t(
                "Choose a poem for them, or write your own.",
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
                      "Title shown above the poem. Optional — you can leave it blank.",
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
                      "Poem author — enter your own name, a famous poet, or leave as Anonymous.",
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
                    "Type or paste the poem text here exactly as you want it displayed.",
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
                  "Write your poem here…",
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
