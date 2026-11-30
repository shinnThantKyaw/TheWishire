"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Music, Pause, Play, Upload, Loader2, X } from "lucide-react";
import { MUSIC_TRACKS, type MusicTrack } from "@/config/music";
import { cn } from "@/lib/utils";
import { FieldHelp } from "../field-help";
import { useBuilderText } from "@/lib/builder-text";
import { uploadFile } from "@/lib/supabase/storage";
import { Button } from "@/components/ui/button";

interface MusicPickerProps {
  /** Current musicUrl from the wish config (catalog path or custom URL). */
  value?: string;
  /** Called with the new musicUrl, or undefined when cleared. */
  onChange: (src: string | undefined) => void;
  /** Optional wish ID for storage uploads */
  wishId?: string;
}

/**
 * Background-music picker: click a catalog track to select it, hit the
 * play button to preview before choosing. A collapsed "own link" field
 * covers non-catalog URLs and opens automatically when the stored value
 * isn't in the catalog. One shared Audio instance — only one preview
 * plays at a time and it stops when the step unmounts.
 */
export const MusicPicker = ({ value, onChange, wishId }: MusicPickerProps) => {
  const t = useBuilderText();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [showCustom, setShowCustom] = useState(false);
  const [uploading, setUploading] = useState(false);

  const isCustomValue = Boolean(value) && !MUSIC_TRACKS.some((t) => t.src === value);
  const customVisible = showCustom || isCustomValue;

  // Stop any preview when the step unmounts or the component re-renders away.
  useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  const togglePreview = (trackSrc: string, trackId: string, trackTitle?: string) => {
    audioRef.current?.pause();

    if (playingId === trackId) {
      setPlayingId(null);
      return;
    }

    setPreviewError(null);
    const audio = new Audio(trackSrc);
    audioRef.current = audio;
    audio.onended = () => setPlayingId(null);
    audio
      .play()
      .then(() => setPlayingId(trackId))
      .catch(() => {
        setPreviewError(
          t(
            `Couldn't play "${trackTitle ?? "track"}" — file missing or unsupported format.`,
            `"${trackTitle ?? "တီးလုံး"}" ဖွင့်မရပါ — ဖိုင်မရှိ သို့မဟုတ် format မမှန်ပါ။`,
          ),
        );
        setPlayingId(null);
      });
  };

  const handleAudioUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    setUploading(true);
    setPreviewError(null);
    try {
      const { url } = await uploadFile(wishId ?? "music", file);
      onChange(url);
    } catch (err) {
      console.error(err);
      setPreviewError(
        t("Upload failed — please try again.", "ဖိုင်တင်တာ မအောင်မြင်ပါ — ထပ်ကြိုးစားပါ။"),
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <div
        role="group"
        aria-label="Background music tracks"
        className="overflow-hidden rounded-lg border border-border"
      >
        {MUSIC_TRACKS.map((track) => {
          const selected = value === track.src;
          const playing = playingId === track.id;
          return (
            <div
              key={track.id}
              className="flex items-center gap-1 border-b border-border last:border-b-0"
            >
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => onChange(track.src)}
                className={cn(
                  "flex min-h-11 flex-1 items-center gap-3 px-3 py-2.5 text-left text-sm transition-colors",
                  selected
                    ? "bg-pink-50 text-pink-700 dark:bg-pink-950/30 dark:text-pink-300"
                    : "hover:bg-muted",
                )}
              >
                <Music className="h-4 w-4 shrink-0 text-pink-500" aria-hidden />
                <span className="min-w-0 flex-1 truncate font-medium">
                  {track.title}
                </span>
                {selected && (
                  <Check className="h-4 w-4 shrink-0 text-pink-600 dark:text-pink-400" aria-hidden />
                )}
              </button>
              <button
                type="button"
                onClick={() => togglePreview(track.src, track.id, track.title)}
                aria-label={playing ? `Pause ${track.title} preview` : `Preview ${track.title}`}
                className="mr-1.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {playing ? (
                  <Pause className="h-4 w-4" aria-hidden />
                ) : (
                  <Play className="h-4 w-4" aria-hidden />
                )}
              </button>
            </div>
          );
        })}
      </div>

      {previewError && (
        <p className="text-sm text-destructive" role="alert">
          {previewError}
        </p>
      )}

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => setShowCustom((v) => !v)}
          aria-expanded={customVisible}
          className="flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <ChevronDown
            className={cn("h-3.5 w-3.5 transition-transform", customVisible && "rotate-180")}
            aria-hidden
          />
          {t("Upload your own music", "ကိုယ်ပိုင်တီးလုံးထည့်မယ်")}
        </button>
        <FieldHelp title={t("Upload your own music", "ကိုယ်ပိုင်တီးလုံးထည့်မယ်")}>
          {t(
            "Upload your preferred background music track (must be an .mp3 file).",
            "သင်ဖွင့်ချင်တဲ့တီးလုံးရှိရင် ထည့်လိုက်ပါ (mp3 file ဖြစ်ရပါမယ်)",
          )}
        </FieldHelp>
      </div>

      {customVisible && (
        <div className="flex flex-col gap-2 rounded-lg border border-dashed p-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*,.mp3"
            className="hidden"
            aria-label="Upload MP3 file"
            onChange={(e) => void handleAudioUpload(e.target.files)}
          />

          {isCustomValue && value ? (
            <div className="flex items-center justify-between gap-2 rounded-md bg-muted px-3 py-2 text-xs">
              <div className="flex min-w-0 items-center gap-2">
                <Music className="h-4 w-4 shrink-0 text-pink-500" />
                <span className="truncate font-medium">
                  {value.split("/").pop() ?? t("Custom MP3 Track", "ကိုယ်ပိုင်တီးလုံး")}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => togglePreview(value, "custom-playing", "Custom track")}
                  aria-label={playingId === "custom-playing" ? "Pause custom track" : "Play custom track"}
                >
                  {playingId === "custom-playing" ? (
                    <Pause className="h-3.5 w-3.5" />
                  ) : (
                    <Play className="h-3.5 w-3.5" />
                  )}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-destructive"
                  onClick={() => onChange(undefined)}
                  aria-label="Remove custom music"
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? (
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="mr-1.5 h-3.5 w-3.5" />
                )}
                {uploading
                  ? t("Uploading…", "တင်နေပါသည်…")
                  : t("Choose MP3 file", "MP3 ဖိုင်ရွေးပါ")}
              </Button>
              <span className="text-xs text-muted-foreground">
                {t("Only .mp3 audio files are supported", ".mp3 ဖိုင်သာ ထည့်သွင်းနိုင်ပါသည်")}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
