import type React from "react";
import { createContext, useContext, useEffect, useState } from "react";
import { LANGUAGES } from "../types/editor";
import { type TKey, t as translate, translations } from "./translations";

interface LanguageContextType {
  lang: string;
  setLang: (lang: string) => void;
  t: (key: TKey) => string;
  isRTL: boolean;
}

const LanguageContext = createContext<LanguageContextType>({
  lang: "en",
  setLang: () => {},
  t: (key) => key,
  isRTL: false,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState(
    () => localStorage.getItem("vf_lang") || "en",
  );

  const setLang = (l: string) => {
    setLangState(l);
    localStorage.setItem("vf_lang", l);
  };

  const isRTL = LANGUAGES.find((l) => l.code === lang)?.rtl ?? false;

  useEffect(() => {
    document.documentElement.dir = isRTL ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  }, [lang, isRTL]);

  const tFn = (key: TKey) => translate(lang, key);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: tFn, isRTL }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  return useContext(LanguageContext);
}

export { translations };
