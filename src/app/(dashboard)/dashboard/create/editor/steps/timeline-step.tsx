"use client";

import { useEffect } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useBuilderText } from "@/lib/builder-text";
import type { MemoryTimelineEntry } from "@/types/wish";
import { StepHeader } from "../step-header";
import { FieldHelp } from "../field-help";
import type { StepProps } from "../types";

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
  const entries = config.content.memoryTimeline ?? [];

  const valid = entries.every(
    (e) => e.date.trim().length > 0 && e.title.trim().length > 0,
  );

  useEffect(() => {
    onValidityChange(valid);
  }, [valid, onValidityChange]);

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
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-1">
          <StepHeader
            title={t("Timeline", "အမှတ်တရနေ့စွဲများ")}
            description={
              <>
                {t(
                  "Memorable milestones between the two of you —",
                  "သင်တို့နှစ်ယောက်ရဲ့ အမှတ်တရနေ့ရက်တွေ",
                )}{" "}
                {entries.length}/{MAX_ENTRIES}
              </>
            }
          />
          <FieldHelp title={t("Timeline", "အမှတ်တရနေ့စွဲများ")}>
            {t(
              "Add dates that hold special memories for you two — the day you first met, trips you took together, and more. The recipient sees them in the Timeline chapter.",
              "သင်တို့နှစ်ယောက်ကြားမှာ အမှတ်တရဖြစ်နေမယ့် နေ့စွဲတွေကို ထည့်ပါ။ သင်တို့ပထမဆုံး စတွေ့တဲ့ရက်၊ ခရီးတူတူထွက်ခဲ့တဲ့ရက် စသဖြင့်။ လက်ခံရရှိသူဟာ ပုံထဲကလို မြင်ရပါလိမ့်မယ်။",
            )}
          </FieldHelp>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={addEntry}
          disabled={entries.length >= MAX_ENTRIES}
        >
          <Plus className="mr-1.5 h-4 w-4" />
          {t("Add memory", "အမှတ်တရတွေ ထည့်မယ်")}
        </Button>
      </div>

      {entries.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
          {t(
            "No memories yet — add some, or the Timeline chapter will stay empty.",
            "အမှတ်တရနေ့စွဲတွေ မထည့်ရသေးပါ။ ဘာမှထည့်မထားရင် Timeline Chapter ဟာ ဗလာဖြစ်နေပါလိမ့်မယ်။",
          )}
        </div>
      ) : (
        <ol className="space-y-4">
          {entries.map((entry, index) => (
            <li key={index} className="space-y-3 rounded-lg border p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {index + 1}
                </span>
                <div className="flex gap-1">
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
                    aria-label={`Remove entry ${index + 1}`}
                    onClick={() => removeEntry(index)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor={`entry-date-${index}`}>
                    {t("Date", "ရက်စွဲ")}
                  </Label>
                  <Input
                    id={`entry-date-${index}`}
                    value={entry.date}
                    onChange={(e) => updateEntry(index, { date: e.target.value })}
                    placeholder="September 2016"
                    maxLength={50}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor={`entry-title-${index}`}>
                    {t("Title", "ခေါင်းစဉ်")}
                  </Label>
                  <Input
                    id={`entry-title-${index}`}
                    value={entry.title}
                    onChange={(e) => updateEntry(index, { title: e.target.value })}
                    placeholder="The Day We Met"
                    maxLength={100}
                  />
                </div>
              </div>

              <div className="space-y-2">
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
                />
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
};
