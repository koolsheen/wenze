import { useCallback } from "react";
import { useRevalidator, useRouteLoaderData } from "react-router";
import { displayPrice, t as translate, type CurrencyCode, type Lang, type MessageKey } from "@roomi/shared";
import { CURRENCY_COOKIE, LANG_COOKIE, writePrefCookie, type DisplayCurrency, type Prefs } from "./prefs";

export function usePrefs() {
  const data = useRouteLoaderData("root") as { prefs: Prefs } | undefined;
  const prefs: Prefs = data?.prefs ?? { lang: "en", currency: "local" };
  const revalidator = useRevalidator();

  const setLang = useCallback(
    (lang: Lang) => {
      writePrefCookie(LANG_COOKIE, lang);
      revalidator.revalidate();
    },
    [revalidator],
  );
  const setCurrency = useCallback(
    (currency: DisplayCurrency) => {
      writePrefCookie(CURRENCY_COOKIE, currency);
      revalidator.revalidate();
    },
    [revalidator],
  );
  const t = useCallback(
    (key: MessageKey, vars?: Record<string, string | number>) => translate(prefs.lang, key, vars),
    [prefs.lang],
  );

  /** Currency a price from `from` is shown in. */
  const displayCurrency = useCallback(
    (from: CurrencyCode): CurrencyCode => (prefs.currency === "local" ? from : prefs.currency),
    [prefs.currency],
  );
  /** Format a hotel price in the guest's chosen display currency. */
  const money = useCallback(
    (amount: number, from: CurrencyCode) => displayPrice(amount, from, displayCurrency(from), prefs.lang),
    [displayCurrency, prefs.lang],
  );

  return { ...prefs, setLang, setCurrency, t, money, displayCurrency };
}
