import type { TemplateConfig } from "@/types/template";
import { createStandardStages } from "../common";

export const boyfriendMidnightBlue: TemplateConfig = {
  id: "boyfriend-midnight-blue",
  name: "Midnight Horizon (ကြယ်စုံည)",
  description: "Deep ocean navy, royal blue, and electric cyan starfield aesthetic",
  occasion: "boyfriend-day",
  thumbnail: "/templates/boyfriend-midnight-blue.svg",
  stages: createStandardStages({
    startActionType: "tap",
    openMethod: "tap",
    openingAnimation: "scale",
    closingStyle: "grand-finale",
  }),
  theme: {
    colors: {
      primary: "#2563EB",
      secondary: "#60A5FA",
      accent: "#06B6D4",
      background: "#0F172A",
      foreground: "#F8FAFC",
    },
    fonts: {
      heading: "Montserrat",
      body: "Inter",
    },
    decorations: {
      style: "stars",
      density: "medium",
    },
  },
};
