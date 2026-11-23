import type { TemplateConfig } from "@/types/template";
import { createStandardStages } from "../common";

export const birthdayMidnight: TemplateConfig = {
  id: "birthday-midnight",
  name: "Midnight Celebration (ညလယ်ပါတီ)",
  description: "Luxury indigo and sparkling champagne gold with dazzling celebratory fireworks",
  occasion: "birthday",
  thumbnail: "/templates/birthday-midnight.svg",
  stages: createStandardStages({
    startActionType: "candles",
    candleCount: 3,
    openMethod: "ribbon-cut",
    openingAnimation: "confetti",
    closingStyle: "grand-finale",
  }),
  theme: {
    colors: {
      primary: "#F59E0B",
      secondary: "#6366F1",
      accent: "#FBBF24",
      background: "#0F172A",
      foreground: "#F8FAFC",
    },
    fonts: {
      heading: "Montserrat",
      body: "Inter",
    },
    decorations: {
      style: "confetti",
      density: "heavy",
    },
  },
};
