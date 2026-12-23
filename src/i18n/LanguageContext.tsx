import React, { createContext, useContext, useEffect, useState } from "react";
import {
  CITY_TRANSLATIONS,
  CONDITION_TRANSLATIONS,
  FORMAT_TRANSLATIONS,
  GENRE_TRANSLATIONS,
  Lang,
  LANGUAGE_TRANSLATIONS,
  STATUS_TRANSLATIONS,
  translations,
  TranslationsType,
} from "./translations";

interface LanguageContextValue {
  lang: Lang;
  setLang: React.Dispatch<React.SetStateAction<Lang>>;
  toggleLang: () => void;
  t: TranslationsType;
  translateGenre: (val?: string) => string;
  translateCondition: (val?: string) => string;
  translateLanguage: (val?: string) => string;
  translateFormat: (val?: string) => string;
  translateCity: (val?: string) => string;
  translateStatus: (val?: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [lang, setLang] = useState<Lang>(() => {
    const saved = localStorage.getItem("bookEmpire_lang");
    return saved === "EN" || saved === "UA" ? saved : "UA";
  });

  useEffect(() => {
    localStorage.setItem("bookEmpire_lang", lang);
    document.documentElement.lang = lang === "UA" ? "uk" : "en";
  }, [lang]);

  const toggleLang = () => setLang((prev) => (prev === "UA" ? "EN" : "UA"));

  const lookup = (
    dict: Record<string, { UA: string; EN: string }>,
    val?: string
  ): string => {
    if (!val) return "";
    return dict[val]?.[lang] || val;
  };

  return (
    <LanguageContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        t: translations[lang],
        translateGenre: (v) => lookup(GENRE_TRANSLATIONS, v),
        translateCondition: (v) => lookup(CONDITION_TRANSLATIONS, v),
        translateLanguage: (v) => lookup(LANGUAGE_TRANSLATIONS, v),
        translateFormat: (v) => lookup(FORMAT_TRANSLATIONS, v),
        translateCity: (v) => lookup(CITY_TRANSLATIONS, v),
        translateStatus: (v) => lookup(STATUS_TRANSLATIONS, v),
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useTranslation = (): LanguageContextValue => {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useTranslation must be used within LanguageProvider");
  }
  return ctx;
};
