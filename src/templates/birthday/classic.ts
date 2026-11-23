import type { TemplateConfig } from "@/types/template";
import { createStandardStages } from "../common";

export const birthdayClassic: TemplateConfig = {
  id: "birthday-classic",
  name: "Classic Birthday (မွေးနေ့ ဂန္ထဝင်)",
  description: "Timeless birthday celebration with warm festive colors and elegant animations",
  occasion: "birthday",
  thumbnail: "/templates/birthday-classic.svg",
  stages: createStandardStages({
    startActionType: "candles",
    candleCount: 5,
    openMethod: "tap",
    openingAnimation: "confetti",
    closingStyle: "warm-wishes",
  }),
  theme: {
    colors: {
      primary: "#E91E63",
      secondary: "#F48FB1",
      accent: "#FF80AB",
      background: "#FFF0F5",
      foreground: "#1A1A2E",
    },
    fonts: {
      heading: "Playfair Display",
      body: "Inter",
    },
    decorations: {
      style: "balloons",
      density: "medium",
    },
  },
};
