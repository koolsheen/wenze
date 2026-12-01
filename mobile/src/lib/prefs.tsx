import AsyncStorage from "@react-native-async-storage/async-storage";
import { getLocales } from "expo-localization";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { displayPrice, t as translate, type CurrencyCode, type Lang, type MessageKey } from "@roomi/shared";

/** "local" shows each hotel's own currency (USD in the DRC, ZAR in South Africa). */
export type DisplayCurrency = CurrencyCode | "local";

interface PrefsValue {
  lang: Lang;
  currency: DisplayCurrency;
  setLang: (l: Lang) => void;
  setCurrency: (c: DisplayCurrency) => void;
  t: (key: MessageKey, vars?: Record<string, string | number>) => string;
  money: (amount: number, from: CurrencyCode) => string;
  displayCurrency: (from: CurrencyCode) => CurrencyCode;
}

const KEY = "roomi.prefs.v1";
const Ctx = createContext<PrefsValue | null>(null);

function deviceLang(): Lang {
  try {
    const l = getLocales()[0];
    return l?.languageCode === "fr" || l?.regionCode === "CD" ? "fr" : "en";
  } catch {
    return "en";
  }
}

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(deviceLang);
  const [currency, setCurrencyState] = useState<DisplayCurrency>("local");

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return;
        const p = JSON.parse(raw) as { lang?: Lang; currency?: DisplayCurrency };
        if (p.lang) setLangState(p.lang);
        if (p.currency) setCurrencyState(p.currency);
      })
      .catch(() => {});
  }, []);

  const persist = (next: { lang: Lang; currency: DisplayCurrency }) => AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    persist({ lang: l, currency });
  }, [currency]);
  const setCurrency = useCallback((c: DisplayCurrency) => {
    setCurrencyState(c);
    persist({ lang, currency: c });
  }, [lang]);

  const value = useMemo<PrefsValue>(() => {
    const displayCurrency = (from: CurrencyCode) => (currency === "local" ? from : currency);
    return {
      lang,
      currency,
      setLang,
      setCurrency,
      t: (key, vars) => translate(lang, key, vars),
      displayCurrency,
      money: (amount, from) => displayPrice(amount, from, displayCurrency(from), lang),
    };
  }, [lang, currency, setLang, setCurrency]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePrefs(): PrefsValue {
  const v = useContext(Ctx);
  if (!v) throw new Error("usePrefs must be used inside PrefsProvider");
  return v;
}
