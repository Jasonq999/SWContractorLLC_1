import { useCallback, useEffect, useState, type ReactNode } from "react";
import { LanguageContext, type Language, type Translate } from "./language";
import spanish from "./es";

const storageKey = "sw-contractor-language";

function initialLanguage(): Language {
  try {
    return localStorage.getItem(storageKey) === "es" ? "es" : "en";
  } catch {
    return "en";
  }
}

export default function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(initialLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem(storageKey, language);
    } catch {
      // The switcher still works for this visit when storage is blocked.
    }
  }, [language]);

  const t = useCallback<Translate>((text, values) => {
    const translated = language === "es" && Object.hasOwn(spanish, text)
      ? spanish[text]
      : text;
    return translated.replace(/\{(\w+)\}/g, (token, key: string) =>
      values && Object.hasOwn(values, key) ? String(values[key]) : token,
    );
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}
