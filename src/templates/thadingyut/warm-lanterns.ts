import type { TemplateConfig } from "@/types/template";
import { createStandardStages } from "../common";

export const thadingyutWarmLanterns: TemplateConfig = {
  id: "thadingyut-warm-lanterns",
  name: "Festival Lanterns (မီးထွန်းပွဲတော်)",
  description: "Traditional lantern glow, radiant amber flame, and festive light blessings",
  occasion: "thadingyut",
  thumbnail: "/templates/thadingyut-warm-lanterns.svg",
  stages: createStandardStages({
    startActionType: "candles",
    candleCount: 3,
    openMethod: "tap",
    openingAnimation: "fade",
    closingStyle: "warm-wishes",
  }),
  theme: {
    colors: {
      primary: "#D97706",
      secondary: "#F59E0B",
      accent: "#EA580C",
      background: "#FFFBEB",
      foreground: "#451A03",
    },
    fonts: {
      heading: "Playfair Display",
      body: "Inter",
    },
    decorations: {
      style: "lanterns",
      density: "heavy",
    },
  },
};
