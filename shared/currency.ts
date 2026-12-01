import type { CurrencyCode, Lang } from "./types";

/**
 * SAMPLE exchange rates, units of each currency per 1 USD.
 * Replace with a live rates feed before launch; prices are always charged
 * in the hotel's own currency, so these only affect what is displayed.
 */
export const SAMPLE_USD_RATES: Record<CurrencyCode, number> = {
  USD: 1,
  CDF: 2850,
  ZAR: 18.2,
};

export function convert(amount: number, from: CurrencyCode, to: CurrencyCode): number {
  if (from === to) return amount;
  const usd = amount / SAMPLE_USD_RATES[from];
  return usd * SAMPLE_USD_RATES[to];
}

const SYMBOL: Record<CurrencyCode, string> = { USD: "$", ZAR: "R", CDF: "FC" };

/** Group digits by thousands. Hand-rolled so server, browser and phone all agree. */
function group(int: string, sep: string): string {
  return int.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
}

/**
 * Format money the same way everywhere (Intl output differs between the
 * Cloudflare runtime, browsers and Hermes on Android, which breaks hydration).
 * en: "$85", "R1,450", "FC 242,300"   fr: "85 $", "1 450 R", "242 300 FC"
 */
export function formatMoney(amount: number, currency: CurrencyCode, lang: Lang = "en"): string {
  // Francs are never shown with decimals; round them to the nearest 100.
  const value = currency === "CDF" ? Math.round(amount / 100) * 100 : amount;
  const decimals = currency === "CDF" || Number.isInteger(value) ? 0 : 2;
  const [int, frac] = Math.abs(value).toFixed(decimals).split(".");
  const sign = value < 0 ? "-" : "";
  const sym = SYMBOL[currency];
  if (lang === "fr") {
    const n = group(int, "\u00a0") + (frac ? "," + frac : "");
    return `${sign}${n}\u00a0${sym}`;
  }
  const n = group(int, ",") + (frac ? "." + frac : "");
  return currency === "CDF" ? `${sign}${sym}\u00a0${n}` : `${sign}${sym}${n}`;
}

/** Show a price in the guest's display currency. */
export function displayPrice(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode,
  lang: Lang,
): string {
  const converted = convert(amount, from, to);
  const rounded = to === "CDF" ? converted : Math.round(converted);
  return formatMoney(rounded, to, lang);
}
