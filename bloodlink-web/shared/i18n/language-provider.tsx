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
  dictionaries,
  type Language,
  type TranslationKey,
} from "@/shared/i18n/translations";

const STORAGE_KEY = "bloodlink.language";

type LanguageValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  toggle: () => void;
  /** Look up a key in the active language. */
  t: (key: TranslationKey) => string;
};

const LanguageContext = createContext<LanguageValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  // Always starts at English so the server and the first client render agree;
  // a stored preference is applied immediately afterwards.
  const [language, setLanguageState] = useState<Language>("en");

  useEffect(() => {
    let cancelled = false;

    void Promise.resolve().then(() => {
      if (cancelled) return;
      try {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        if (stored === "ne" || stored === "en") setLanguageState(stored);
      } catch {
        /* no stored preference */
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Keep <html lang> honest: screen readers choose a voice from it, and
  // Devanagari read with an English voice is unintelligible.
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* the choice just won't survive a refresh */
    }
  }, []);

  const toggle = useCallback(
    () => setLanguage(language === "en" ? "ne" : "en"),
    [language, setLanguage],
  );

  const t = useCallback(
    (key: TranslationKey) => dictionaries[language][key] ?? dictionaries.en[key],
    [language],
  );

  return (
    <LanguageContext.Provider value={{ language, setLanguage, toggle, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside <LanguageProvider>");
  return ctx;
}

/** Shorthand for components that only need the lookup. */
export function useT() {
  return useLanguage().t;
}
