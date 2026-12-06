"use client";

import { useRef, useState } from "react";
import { ImagePlus, Trash2, Video, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { uploadFile } from "@/lib/supabase/storage";
import {
  ACCEPTED_IMAGE_TYPES,
  ACCEPTED_VIDEO_TYPES,
  MAX_FILE_BYTES,
  MAX_PHOTOS,
  MAX_VIDEOS,
  formatBytes,
} from "@/lib/media-limits";
import { StepHeader } from "../step-header";
import { FieldHelp } from "../field-help";
import { useBuilderText } from "@/lib/builder-text";
import type { StepProps } from "../types";

/**
 * Step 3 — Photos & Video (4.6). Uploads go client-side straight to
 * Supabase Storage (bucket wish-media), then register a WishMedia row
 * via the API so /w/[slug] can render them. Limits (5 MB, 10 photos,
 * 1 video) are checked here AND re-checked server-side.
 */
export const MediaStep = ({ wish, refreshWish }: StepProps) => {
  const t = useBuilderText();
  const [uploading, setUploading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const media = wish.media ?? [];
  const photos = media.filter((m) => m.type === "photo");
  const videos = media.filter((m) => m.type === "video");
  const photosFull = photos.length >= MAX_PHOTOS;
  const videosFull = videos.length >= MAX_VIDEOS;

  const handleFiles = async (files: FileList | null, type: "photo" | "video") => {
    if (!files || files.length === 0) return;
    setError(null);

    const list = Array.from(files);
    for (let i = 0; i < list.length; i++) {
      const file = list[i];
      const isAccepted =
        type === "photo"
          ? ACCEPTED_IMAGE_TYPES.includes(file.type)
          : ACCEPTED_VIDEO_TYPES.includes(file.type);

      if (!isAccepted) {
        setError(`Unsupported file type: ${file.name}`);
        continue;
      }
      if (file.size > MAX_FILE_BYTES) {
        setError(`${file.name} is ${formatBytes(file.size)} — max ${formatBytes(MAX_FILE_BYTES)}.`);
        continue;
      }

      setUploading(`${file.name} (${i + 1}/${list.length})`);
      try {
        const { url, path } = await uploadFile(wish.id, file);
        const filename = path.split("/").slice(1).join("/");
        const res = await fetch(`/api/wishes/${wish.id}/media`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type,
            url,
            filename,
            sizeBytes: file.size,
          }),
        });
        if (!res.ok) {
          const data = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(data.error ?? `Upload failed (${res.status})`);
        }
      } catch (err) {
        console.error(err);
        setError(err instanceof Error ? err.message : "Upload failed");
      }
    }

    setUploading(null);
    refreshWish();
    // Clear inputs so re-selecting the same file re-fires change
    if (photoInputRef.current) photoInputRef.current.value = "";
    if (videoInputRef.current) videoInputRef.current.value = "";
  };

  const handleDelete = async (mediaId: string) => {
    setDeletingId(mediaId);
    setError(null);
    try {
      const res = await fetch(`/api/wishes/${wish.id}/media/${mediaId}`, {
        method: "DELETE",
      });
      if (!res.ok && res.status !== 204) throw new Error(`Delete failed (${res.status})`);
      refreshWish();
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <StepHeader
        title={t("Photos & Video", "အမှတ်တရ ဓာတ်ပုံနှင့် ဗီဒီယိုများ")}
        description={
          <>
            {photos.length}/{MAX_PHOTOS} photos · {videos.length}/{MAX_VIDEOS}{" "}
            videos ·{" "}
            {t(
              `Max ${formatBytes(MAX_FILE_BYTES)} each`,
              "တစ်ခုကိုအများဆုံး 5mb ထိပဲရှိရပါမယ်",
            )}
          </>
        }
      />

      <div className="flex flex-wrap gap-3">
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => photoInputRef.current?.click()}
            disabled={Boolean(uploading) || photosFull}
          >
            <ImagePlus className="mr-1.5 h-4 w-4" />
            {photosFull
              ? t("Photo limit reached", "ဓာတ်ပုံအရေအတွက်ပြည့်သွားပါပြီ")
              : t("Add photos", "ပုံထည့်မယ်")}
          </Button>
          <FieldHelp
            title={t("Add photos", "ပုံထည့်မယ်")}
            screenshots={[
              {
                src: "/ExampleScreenShots/photo-gallery-1.jpg",
                label: "Gallery view 1",
                labelMy: "ပုံစံ ၁",
              },
              {
                src: "/ExampleScreenShots/Photo-Gallery-1.2.jpg",
                label: "Gallery view 2",
                labelMy: "ပုံစံ ၂",
              },
            ]}
          >
            {t(
              "Add your cherished photos — they'll appear like flipping through a real photo album.",
              "သင်တို့ရဲ့ အမှတ်တရဓာတ်ပုံလေးတွေကိုထည့်ပါ။ ဓာတ်ပုံအယ်လ်ဘမ်လေူတစ်ခုကို ဖွင့်ကြည့်နေရသလို မြင်ရပါလိမ့်မယ်။ ပုံထဲမှာကြည့်ပါ။",
            )}
          </FieldHelp>
        </div>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => videoInputRef.current?.click()}
            disabled={Boolean(uploading) || videosFull}
          >
            <Video className="mr-1.5 h-4 w-4" />
            {videosFull
              ? t("Video added", "ဗီဒီယိုထည့်ပြီးပါပြီ")
              : t("Add video", "ဗီဒီယိုထည့်မယ်")}
          </Button>
          <FieldHelp title={t("Add video", "ဗီဒီယိုထည့်မယ်")}>
            {t(
              "Add a special memory video of you two.",
              "သင်တို့ရဲ့ အမှတ်တရဗီဒီယိုလေးတစ်ခုထည့်ပါ။",
            )}
          </FieldHelp>
        </div>
        <input
          ref={photoInputRef}
          type="file"
          accept={ACCEPTED_IMAGE_TYPES.join(",")}
          multiple
          className="hidden"
          aria-label="Upload photos"
          onChange={(e) => void handleFiles(e.target.files, "photo")}
        />
        <input
          ref={videoInputRef}
          type="file"
          accept={ACCEPTED_VIDEO_TYPES.join(",")}
          className="hidden"
          aria-label="Upload video"
          onChange={(e) => void handleFiles(e.target.files, "video")}
        />
      </div>

      {uploading && (
        <p className="text-sm text-muted-foreground" role="status">
          <Loader2 className="mr-1 inline h-3.5 w-3.5 animate-spin" aria-hidden />
          {t("Uploading", "တင်နေပါသည်")} {uploading}…
        </p>
      )}
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}

      {media.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
          {t(
            "No photos or video yet. The Gallery chapter displays these photos like a photo album — you can add a video too.",
            "ပုံ၊ ဗီဒီယိုမရှိသေးပါ။ Gallery chapter မှာ ဒီပုံတွေကို ဓာတ်ပုံအယ်လ်ဘမ်လေးတစ်ခုလိုပြပေးပါလိမ့်မယ်။ ဗီဒီယိုလည်းထည့်လို့ရပါတယ်။",
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {media.map((item) => (
            <div
              key={item.id}
              className="group relative overflow-hidden rounded-lg border bg-muted"
            >
              {item.type === "photo" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.url}
                  alt={item.filename ?? "Uploaded photo"}
                  className="aspect-square w-full object-cover"
                />
              ) : (
                <div className="relative aspect-square w-full bg-black">
                  <video
                    src={item.url}
                    controls
                    playsInline
                    preload="metadata"
                    aria-label={item.filename ?? "Uploaded video"}
                    className="h-full w-full object-contain"
                  />
                  <span className="pointer-events-none absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded-md bg-black/70 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
                    <Video className="h-3 w-3" aria-hidden />
                    {t("Video", "ဗီဒီယို")}
                  </span>
                </div>
              )}
              <button
                type="button"
                onClick={() => void handleDelete(item.id)}
                disabled={deletingId === item.id}
                aria-label={`Remove ${item.filename ?? item.type}`}
                title={`Remove ${item.filename ?? item.type}`}
                className="absolute right-1.5 top-1.5 z-10 rounded-md bg-black/70 p-2 text-white shadow-sm transition-colors hover:bg-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 disabled:opacity-60"
              >
                {deletingId === item.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                ) : (
                  <Trash2 className="h-4 w-4" aria-hidden />
                )}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
