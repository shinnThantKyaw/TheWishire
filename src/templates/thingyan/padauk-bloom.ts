import type { TemplateConfig } from "@/types/template";
import { createStandardStages } from "../common";

export const thingyanPadaukBloom: TemplateConfig = {
  id: "thingyan-padauk-bloom",
  name: "Padauk Blossom (ရွှေပိတောက် ပွဲတော်)",
  description: "Vibrant golden Padauk bloom, monsoon emerald, and joyous New Year cheer",
  occasion: "thingyan",
  thumbnail: "/templates/thingyan-padauk-bloom.svg",
  stages: createStandardStages({
    startActionType: "tap",
    openMethod: "ribbon-cut",
    openingAnimation: "confetti",
    closingStyle: "warm-wishes",
  }),
  theme: {
    colors: {
      primary: "#EAB308",
      secondary: "#10B981",
      accent: "#06B6D4",
      background: "#FEFCE8",
      foreground: "#365314",
    },
    fonts: {
      heading: "Poppins",
      body: "Inter",
    },
    decorations: {
      style: "flowers",
      density: "medium",
    },
  },
};
