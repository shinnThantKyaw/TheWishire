import { describe, it, expect } from "vitest";
import { mergeWishWithTemplate } from "./wish-merge";
import { createDefaultConfig } from "./wish-config";
import { birthdayClassic } from "@/templates/birthday/classic";

describe("mergeWishWithTemplate media mapping", () => {
  it("maps uploaded video WishMedia rows onto the photos stage videoUrl", () => {
    const config = createDefaultConfig(birthdayClassic);
    const stages = mergeWishWithTemplate(config, birthdayClassic, [
      {
        id: "p1",
        type: "photo",
        url: "https://example.supabase.co/storage/v1/object/public/wish-media/w1/p1.jpg",
        sortOrder: 0,
      },
      {
        id: "v1",
        type: "video",
        url: "https://example.supabase.co/storage/v1/object/public/wish-media/w1/v1.mp4",
        sortOrder: 1,
      },
    ]);

    const photosStage = stages.find((s) => s.type === "photos");
    expect(photosStage).toBeDefined();
    expect(photosStage?.content.photos).toHaveLength(1);
    expect(photosStage?.content.videoUrl).toBe(
      "https://example.supabase.co/storage/v1/object/public/wish-media/w1/v1.mp4",
    );
  });
});
