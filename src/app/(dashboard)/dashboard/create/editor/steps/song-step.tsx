"use client";

import { useEffect, useState } from "react";
import { Music, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { extractYouTubeId, youTubeThumbnail } from "@/lib/youtube";
import { StepHeader } from "../step-header";
import { FieldHelp } from "../field-help";
import { useBuilderText } from "@/lib/builder-text";
import type { StepProps } from "../types";

/**
 * Step 4 — Song (4.7): YouTube URL with live validation + thumbnail
 * preview. Invalid non-empty input blocks Next; clearing removes the
 * song chapter.
 */
export const SongStep = ({
  config,
  updateConfig,
  onValidityChange,
}: StepProps) => {
  const t = useBuilderText();
  const song = config.content.song;
  const [url, setUrl] = useState(song?.youtubeUrl ?? "");
  const [touched, setTouched] = useState(false);

  const videoId = extractYouTubeId(url);
  const valid = url.trim() === "" || videoId !== null;

  useEffect(() => {
    onValidityChange(valid);
  }, [valid, onValidityChange]);

  const commit = (value: string) => {
    setUrl(value);
    const id = extractYouTubeId(value);
    updateConfig({
      content: {
        ...config.content,
        song: id ? { ...(song ?? { youtubeUrl: "" }), youtubeUrl: value.trim() } : undefined,
      },
    });
  };

  return (
    <div className="space-y-5">
      <StepHeader
        title={t("Song", "သီချင်း")}
        description={t(
          "Add a YouTube link for your chosen song. Optional.",
          "သီချင်းရဲ့ YouTube link ကိုထည့်ပါ။ မထည့်လည်းရပါတယ်။",
        )}
      />

      <div className="space-y-2">
        <div className="flex items-center gap-1">
          <Label htmlFor="song-url">YouTube URL</Label>
          <FieldHelp title="YouTube URL">
            {t(
              "Choose a memorable song that is special between you two, and paste its YouTube link. They can listen to it in the Song Chapter, just as shown in the preview image.",
              "သင်တို့ကြားမှာ အမှတ်တရဖြစ်စေမယ့် သီချင်းလေးတစ်ပုဒ်ရွေးလိုက်ပါ။ သူရဲ့ YouTube link ကိုထည့်လိုက်ပါ။ Song Chapter မှာနားထောင်လို့ရပါလိမ့်မယ်။ ပုံထဲကလို မြင်ရပါလိမ့်မယ်။",
            )}
          </FieldHelp>
        </div>
        <div className="flex gap-2">
          <Input
            id="song-url"
            value={url}
            onChange={(e) => commit(e.target.value)}
            onBlur={() => setTouched(true)}
            placeholder="https://www.youtube.com/watch?v=…"
            aria-invalid={touched && !valid}
            className="flex-1"
          />
          {url && (
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={t("Remove song", "သီချင်းဖယ်ထုတ်မည်")}
              onClick={() => {
                commit("");
                setTouched(false);
              }}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
        {touched && !valid && (
          <p className="text-sm text-destructive" role="alert">
            {t(
              "Not a valid YouTube link — please paste a watch, youtu.be, or shorts URL.",
              "YouTube link မဟုတ်သေးပါ — watch, youtu.be, သို့မဟုတ် shorts URL ထည့်ပါ။",
            )}
          </p>
        )}
      </div>

      {videoId && (
        <div className="flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={youTubeThumbnail(videoId)}
            alt="Song video thumbnail"
            className="h-24 w-full rounded-md object-cover sm:w-40"
          />
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-sm font-medium">
              <Music className="h-4 w-4 text-pink-500" aria-hidden />
              {t("Song chapter ready", "သီချင်းအသင့်ဖြစ်ပါပြီ")}
            </p>
            <p className="mt-1 truncate text-xs text-muted-foreground">
              {url}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
