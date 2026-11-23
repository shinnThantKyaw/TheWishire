import type { TemplateConfig } from "@/types/template";
import { createStandardStages } from "../common";

export const anniversaryGolden: TemplateConfig = {
  id: "anniversary-golden",
  name: "Golden Milestone (ရွှေရောင် နှစ်ပတ်လည်)",
  description: "Regal warm gold, champagne, and ivory cream for unforgettable milestones",
  occasion: "anniversary",
  thumbnail: "/templates/anniversary-golden.svg",
  stages: createStandardStages({
    startActionType: "candles",
    candleCount: 2,
    openMethod: "ribbon-cut",
    openingAnimation: "scale",
    closingStyle: "heartfelt",
  }),
  theme: {
    colors: {
      primary: "#D97706",
      secondary: "#FBBF24",
      accent: "#B45309",
      background: "#FFFDF7",
      foreground: "#292524",
    },
    fonts: {
      heading: "Cinzel",
      body: "Lora",
    },
    decorations: {
      style: "sparkles",
      density: "medium",
    },
  },
};
