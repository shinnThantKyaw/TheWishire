"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  landingCopy,
  type LandingCopy,
  type LandingLang,
} from "@/config/landing-copy";

const STORAGE_KEY = "wishire_lang";

interface LanguageContextValue {
  lang: LandingLang;
  setLang: (lang: LandingLang) => void;
  t: LandingCopy;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

const readStoredLang = (): LandingLang | null => {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === "en" || stored === "my" ? stored : null;
  } catch {
    return null;
  }
};

/**
 * Landing-page language (EN/မြန်မာ). Starts at "en" so the first
 * client render matches the server HTML (no hydration mismatch), then
 * adopts the stored/browser preference in an effect. Persists to
 * localStorage and mirrors the choice onto <html lang>.
 */
export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLangState] = useState<LandingLang>("en");

  useEffect(() => {
    const stored = readStoredLang();
    const preferred =
      stored ?? (navigator.language.toLowerCase().startsWith("my") ? "my" : "en");
    if (preferred !== "en") setLangState(preferred);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: LandingLang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // private mode — choice still applies for this visit
    }
  }, []);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: landingCopy[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLandingLanguage = (): LanguageContextValue => {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLandingLanguage must be used inside LanguageProvider");
  }
  return ctx;
};

/** Safe variant for shared components that may render outside LanguageProvider (e.g. unit tests). */
export const useOptionalLandingLanguage = (): LanguageContextValue | null =>
  useContext(LanguageContext);
