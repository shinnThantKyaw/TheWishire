"use client";

import { useLandingLanguage } from "@/components/landing/language-provider";

/**
 * Builder-form text helper. Returns t("English", "မြန်မာ") which picks
 * by the same global language switch as the landing page — the root
 * LanguageProvider makes it available on every dashboard/editor screen.
 *
 * Usage inside any client step:
 *   const t = useBuilderText();
 *   <h2>{t("Basics", "အခြေခံအချက်အလက်များ")}</h2>
 */
export const useBuilderText = (): ((
  en: string,
  my: string,
) => string) => {
  const { lang } = useLandingLanguage();
  return (en: string, my: string) => (lang === "my" ? my : en);
};
