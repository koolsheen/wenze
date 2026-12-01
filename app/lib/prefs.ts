import type { CurrencyCode, Lang } from "@roomi/shared";

/** "local" shows each hotel's own currency (USD in the DRC, ZAR in South Africa). */
export type DisplayCurrency = CurrencyCode | "local";

export interface Prefs {
  lang: Lang;
  currency: DisplayCurrency;
}

export const LANG_COOKIE = "roomi_lang";
export const CURRENCY_COOKIE = "roomi_currency";

const CURRENCIES: CurrencyCode[] = ["USD", "CDF", "ZAR"];

function readCookie(header: string | null, name: string): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return undefined;
}

/** Work out language and currency from cookies, then from the browser and the visitor's country. */
export function prefsFromRequest(request: Request): Prefs {
  const cookie = request.headers.get("Cookie");
  const langCookie = readCookie(cookie, LANG_COOKIE);
  const curCookie = readCookie(cookie, CURRENCY_COOKIE);

  const accept = (request.headers.get("Accept-Language") ?? "").toLowerCase();
  // Cloudflare sets CF-IPCountry on every request in production.
  const country = (request.headers.get("CF-IPCountry") ?? "").toUpperCase();

  let lang: Lang;
  if (langCookie === "fr" || langCookie === "en") lang = langCookie;
  else if (country === "CD" || accept.startsWith("fr")) lang = "fr";
  else lang = "en";

  const currency: DisplayCurrency =
    curCookie && (CURRENCIES as string[]).includes(curCookie) ? (curCookie as CurrencyCode) : "local";

  return { lang, currency };
}

export function writePrefCookie(name: string, value: string) {
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=31536000; SameSite=Lax`;
}
