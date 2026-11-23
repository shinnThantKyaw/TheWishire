import type { TemplateConfig } from "@/types/template";
import { createStandardStages } from "../common";

export const thingyanSplashFestival: TemplateConfig = {
  id: "thingyan-splash-festival",
  name: "Thingyan Splash (သင်္ကြန် ရေပက်ပွဲ)",
  description: "Refreshing splash turquoise, cool azure water, and cheerful yellow Padauk accents",
  occasion: "thingyan",
  thumbnail: "/templates/thingyan-splash-festival.svg",
  stages: createStandardStages({
    startActionType: "tap",
    openMethod: "tap",
    openingAnimation: "confetti",
    closingStyle: "grand-finale",
  }),
  theme: {
    colors: {
      primary: "#0284C7",
      secondary: "#38BDF8",
      accent: "#FACC15",
      background: "#F0F9FF",
      foreground: "#0C4A6E",
    },
    fonts: {
      heading: "Montserrat",
      body: "Inter",
    },
    decorations: {
      style: "water-drops",
      density: "heavy",
    },
  },
};
