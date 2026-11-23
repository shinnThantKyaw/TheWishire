import type { TemplateConfig } from "@/types/template";
import { birthdayClassic } from "./birthday/classic";
import { birthdayMidnight } from "./birthday/midnight";
import { anniversaryGolden } from "./anniversary/golden";
import { anniversaryEternalRose } from "./anniversary/eternal-rose";
import { valentineCupid } from "./valentine/cupid";
import { valentineLoveLetter } from "./valentine/love-letter";
import { girlfriendPastelBloom } from "./girlfriend-day/pastel-bloom";
import { girlfriendStarGirl } from "./girlfriend-day/star-girl";
import { boyfriendMidnightBlue } from "./boyfriend-day/midnight-blue";
import { boyfriendVintageCool } from "./boyfriend-day/vintage-cool";
import { thadingyutWarmLanterns } from "./thadingyut/warm-lanterns";
import { thadingyutStarlightPagoda } from "./thadingyut/starlight-pagoda";
import { thingyanSplashFestival } from "./thingyan/splash-festival";
import { thingyanPadaukBloom } from "./thingyan/padauk-bloom";

const templateRegistry: Record<string, TemplateConfig> = {};

const BUILT_IN_TEMPLATES: TemplateConfig[] = [
  // 🎂 Birthday
  birthdayClassic,
  birthdayMidnight,
  // 🥂 Anniversary
  anniversaryGolden,
  anniversaryEternalRose,
  // 💖 Valentine's Day
  valentineCupid,
  valentineLoveLetter,
  // 🌸 National Girlfriend Day
  girlfriendPastelBloom,
  girlfriendStarGirl,
  // 🌌 National Boyfriend Day
  boyfriendMidnightBlue,
  boyfriendVintageCool,
  // 🏮 Thadingyut (Festival of Lights)
  thadingyutWarmLanterns,
  thadingyutStarlightPagoda,
  // 🌊 Thingyan (Water Festival)
  thingyanSplashFestival,
  thingyanPadaukBloom,
];

// Register built-in templates
for (const template of BUILT_IN_TEMPLATES) {
  registerTemplate(template);
}

export function registerTemplate(config: TemplateConfig) {
  templateRegistry[config.id] = config;
}

export function getTemplate(id: string): TemplateConfig | undefined {
  return templateRegistry[id];
}

export function getAllTemplates(): TemplateConfig[] {
  return Object.values(templateRegistry);
}

export function getTemplatesByOccasion(occasion: string): TemplateConfig[] {
  return Object.values(templateRegistry).filter((t) => t.occasion === occasion);
}
