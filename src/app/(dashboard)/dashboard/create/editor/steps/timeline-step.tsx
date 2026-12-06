"use client";

import { useEffect, useMemo } from "react";
import { ArrowDown, ArrowUp, CalendarHeart, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useBuilderText } from "@/lib/builder-text";
import { useLandingLanguage } from "@/components/landing/language-provider";
import type { MemoryTimelineEntry } from "@/types/wish";
import { StepHeader } from "../step-header";
import { FieldHelp } from "../field-help";
import type { StepProps, StepValidationIssue } from "../types";

const MAX_ENTRIES = 20;

/**
 * Step 5 — Timeline (4.8): add/remove/reorder memory entries. Entries
 * live in config.content.memoryTimeline; every mutation autosaves.
 * Next is gated while any entry is missing a date or title.
 */
export const TimelineStep = ({
  config,
  updateConfig,
  onValidityChange,
}: StepProps) => {
  const t = useBuilderText();
  const { lang } = useLandingLanguage();
  const entries = useMemo(
    () => config.content.memoryTimeline ?? [],
    [config.content.memoryTimeline],
  );

  const issues = useMemo<StepValidationIssue[]>(() => {
    const list: StepValidationIssue[] = [];
    entries.forEach((e, idx) => {
      if (!e.date.trim()) {
        list.push({
          fieldId: `entry-date-${idx}`,
          message:
            lang === "my"
              ? `အမှတ်တရ #${idx + 1}: ရက်စွဲ`
              : `Memory #${idx + 1}: Date`,
        });
      }
      if (!e.title.trim()) {
        list.push({
          fieldId: `entry-title-${idx}`,
          message:
            lang === "my"
              ? `အမှတ်တရ #${idx + 1}: ခေါင်းစဉ်`
              : `Memory #${idx + 1}: Title`,
        });
      }
    });
    return list;
  }, [entries, lang]);

  const valid = issues.length === 0;

  useEffect(() => {
    onValidityChange(valid, issues);
  }, [valid, issues, onValidityChange]);

  const setEntries = (next: MemoryTimelineEntry[]) => {
    updateConfig({
      content: {
        ...config.content,
        memoryTimeline: next.length > 0 ? next : undefined,
      },
    });
  };

  const addEntry = () => {
    if (entries.length >= MAX_ENTRIES) return;
    setEntries([
      ...entries,
      { date: "", title: "", description: "" },
    ]);
  };

  const updateEntry = (index: number, patch: Partial<MemoryTimelineEntry>) => {
    setEntries(entries.map((e, i) => (i === index ? { ...e, ...patch } : e)));
  };

  const removeEntry = (index: number) => {
    setEntries(entries.filter((_, i) => i !== index));
  };

  const moveEntry = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= entries.length) return;
    const next = [...entries];
    [next[index], next[target]] = [next[target], next[index]];
    setEntries(next);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-1">
          <StepHeader
            title={t("Timeline", "အမှတ်တရနေ့စွဲများ")}
            description={
              <span className="inline-flex flex-wrap items-center gap-2">
                <span>
                  {t(
                    "Memorable milestones between the two of you",
                    "သင်တို့နှစ်ယောက်ရဲ့ အမှတ်တရနေ့ရက်တွေ",
                  )}
                </span>
                <span className="inline-flex items-center rounded-full bg-rose-500/10 px-2.5 py-0.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                  {entries.length}/{MAX_ENTRIES}
                </span>
              </span>
            }
          />
          <FieldHelp
            title={t("Timeline", "အမှတ်တရနေ့စွဲများ")}
            screenshots={["/ExampleScreenShots/Memory-Timeline.jpg"]}
          >
            {t(
              "Add dates that hold special memories for you two — the day you first met, trips you took together, and more. The recipient sees them in the Timeline chapter.",
              "သင်တို့နှစ်ယောက်ကြားမှာ အမှတ်တရဖြစ်နေမယ့် နေ့စွဲတွေကို ထည့်ပါ။ သင်တို့ပထမဆုံး စတွေ့တဲ့ရက်၊ ခရီးတူတူထွက်ခဲ့တဲ့ရက် စသဖြင့်။ လက်ခံရရှိသူဟာ ပုံထဲကလို မြင်ရပါလိမ့်မယ်။",
            )}
          </FieldHelp>
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-rose-200/80 bg-gradient-to-br from-rose-50/60 via-background to-pink-50/50 px-6 py-10 text-center dark:border-rose-900/40 dark:from-rose-950/20 dark:to-pink-950/15">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-pink-500 text-white shadow-md shadow-rose-500/25">
            <CalendarHeart className="h-6 w-6" aria-hidden />
          </div>
          <p className="max-w-sm text-sm text-muted-foreground">
            {t(
              "No memories yet — add your first milestone below, or leave empty if you don't need a Timeline chapter.",
              "အမှတ်တရနေ့စွဲတွေ မထည့်ရသေးပါ။ ဘာမှထည့်မထားရင် Timeline Chapter ဟာ ဗလာဖြစ်နေပါလိမ့်မယ်။",
            )}
          </p>
          <Button
            type="button"
            onClick={addEntry}
            className="mt-5 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 px-6 text-white shadow-md shadow-rose-500/25 hover:from-rose-600 hover:to-pink-600"
          >
            <Plus className="mr-1.5 h-4 w-4" aria-hidden />
            {t("Add memory", "အမှတ်တရထပ်ထည့်မယ်")}
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <ol className="relative space-y-4 sm:pl-6">
            {/* Vertical rose timeline connector rail on wider screens */}
            <div
              aria-hidden
              className="pointer-events-none absolute bottom-4 left-2.5 top-4 hidden w-0.5 rounded-full bg-gradient-to-b from-rose-400 via-pink-300 to-rose-200 dark:from-rose-600 dark:via-pink-700 dark:to-rose-900 sm:block"
            />

            {entries.map((entry, index) => (
              <li
                key={index}
                className="relative space-y-3.5 rounded-2xl border border-rose-200/70 bg-gradient-to-br from-rose-50/40 via-background to-pink-50/25 p-4 shadow-xs transition-colors hover:border-rose-300/90 sm:p-5 dark:border-rose-900/45 dark:from-rose-950/20 dark:via-background dark:to-pink-950/15"
              >
                {/* Timeline node dot */}
                <span
                  aria-hidden
                  className="hidden sm:flex absolute -left-[22px] top-5 h-4 w-4 items-center justify-center rounded-full border-2 border-background bg-gradient-to-br from-rose-500 to-pink-500 shadow-xs"
                />

                <div className="flex items-center justify-between gap-2 border-b border-rose-100/80 pb-2.5 dark:border-rose-900/35">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-pink-500 text-xs font-bold text-white shadow-xs">
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {entry.title.trim() || t("New memory", "အမှတ်တရအသစ်")}
                      </p>
                      {entry.date.trim() && (
                        <p className="truncate text-[11px] font-medium text-rose-600/85 dark:text-rose-400">
                          {entry.date}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Move entry ${index + 1} up`}
                      disabled={index === 0}
                      onClick={() => moveEntry(index, -1)}
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Move entry ${index + 1} down`}
                      disabled={index === entries.length - 1}
                      onClick={() => moveEntry(index, 1)}
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      aria-label={`Remove entry ${index + 1}`}
                      onClick={() => removeEntry(index)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>

                <div className="grid gap-3.5 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor={`entry-date-${index}`}>
                      {t("Date", "ရက်စွဲ")}
                      <span className="ml-0.5 text-rose-500" aria-hidden="true">*</span>
                    </Label>
                    <Input
                      id={`entry-date-${index}`}
                      value={entry.date}
                      onChange={(e) => updateEntry(index, { date: e.target.value })}
                      placeholder={t("e.g. September 2016", "ဥပမာ - ၂၀၂၂ စက်တင်ဘာ")}
                      maxLength={50}
                      className="bg-background/80"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor={`entry-title-${index}`}>
                      {t("Title", "ခေါင်းစဉ်")}
                      <span className="ml-0.5 text-rose-500" aria-hidden="true">*</span>
                    </Label>
                    <Input
                      id={`entry-title-${index}`}
                      value={entry.title}
                      onChange={(e) => updateEntry(index, { title: e.target.value })}
                      placeholder={t("e.g. The Day We Met", "ဥပမာ - ပထမဆုံး စတွေ့တဲ့နေ့")}
                      maxLength={100}
                      className="bg-background/80"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor={`entry-desc-${index}`}>
                    {t("Description", "ဖော်ပြချက်")}{" "}
                    <span className="text-muted-foreground">
                      {t("(write about that day)", "( အဲ့နေ့အကြောင်းရေးပါ။ )")}
                    </span>
                  </Label>
                  <Textarea
                    id={`entry-desc-${index}`}
                    value={entry.description ?? ""}
                    onChange={(e) =>
                      updateEntry(index, { description: e.target.value || undefined })
                    }
                    placeholder={t(
                      "Write about what happened on that day…",
                      "အဲ့နေ့က အမှတ်တရအကြောင်းလေး ရေးပါ…",
                    )}
                    rows={2}
                    maxLength={500}
                    className="bg-background/80"
                  />
                </div>
              </li>
            ))}
          </ol>

          {/* Bottom Add CTA — placed right where the creator finishes typing */}
          <div className="pt-1 sm:pl-6">
            <button
              type="button"
              onClick={addEntry}
              disabled={entries.length >= MAX_ENTRIES}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-rose-300/80 bg-gradient-to-r from-rose-50/70 via-pink-50/50 to-rose-50/70 px-5 py-3.5 text-sm font-semibold text-rose-600 shadow-xs transition-all hover:border-rose-400 hover:from-rose-100/80 hover:to-pink-100/70 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 dark:border-rose-800/70 dark:from-rose-950/30 dark:to-pink-950/20 dark:text-rose-300 dark:hover:border-rose-700"
            >
              <Plus className="h-4 w-4" aria-hidden />
              <span>
                {entries.length >= MAX_ENTRIES
                  ? t(`Maximum ${MAX_ENTRIES} memories reached`, `အများဆုံး အမှတ်တရ ${MAX_ENTRIES} ခု ပြည့်ပါပြီ`)
                  : t("Add another memory", "အမှတ်တရထပ်ထည့်မယ်")}
              </span>
              <span className="ml-1 rounded-full bg-rose-500/15 px-2 py-0.5 text-xs font-bold">
                {entries.length}/{MAX_ENTRIES}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
