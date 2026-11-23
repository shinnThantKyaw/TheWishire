import type { TemplateConfig } from "@/types/template";
import { createStandardStages } from "../common";

export const valentineLoveLetter: TemplateConfig = {
  id: "valentine-love-letter",
  name: "Sweetheart Whisper (အချစ်သံစဉ်)",
  description: "Soft velvet magenta and delicate creamy stationery for deeply heartfelt words",
  occasion: "valentine",
  thumbnail: "/templates/valentine-love-letter.svg",
  stages: createStandardStages({
    startActionType: "tap",
    openMethod: "ribbon-cut",
    openingAnimation: "fade",
    closingStyle: "heartfelt",
  }),
  theme: {
    colors: {
      primary: "#BE185D",
      secondary: "#F472B6",
      accent: "#EC4899",
      background: "#FAF5F7",
      foreground: "#37202C",
    },
    fonts: {
      heading: "Playfair Display",
      body: "Lora",
    },
    decorations: {
      style: "sparkles",
      density: "light",
    },
  },
};
