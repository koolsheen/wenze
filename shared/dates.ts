import type { Lang } from "./types";

/** Dates are plain "YYYY-MM-DD" strings in the hotel's local calendar. */

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Today's date in Central Africa / South Africa time (UTC+2), so the server
 * (which runs in UTC) and the guest's phone agree on what "today" is.
 */
export function todayISO(timeZone = "Africa/Johannesburg"): string {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  } catch {
    return toISODate(new Date());
  }
}

export function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + days);
  return toISODate(date);
}

export function isValidISODate(iso: string | null | undefined): iso is string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
}

const WEEKDAYS: Record<Lang, string[]> = {
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  fr: ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"],
};
const MONTHS: Record<Lang, string[]> = {
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  fr: ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"],
};

/**
 * "Tue 2 Dec" / "mar. 2 déc." by default; pass long: true for
 * "Tuesday 2 December" / "mardi 2 décembre". Hand-rolled for the same reason
 * as formatMoney: Intl output differs between runtimes.
 */
export function formatDate(iso: string, lang: Lang, opts: { long?: boolean } = {}): string {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const wd = WEEKDAYS[lang][date.getDay()];
  const mo = MONTHS[lang][m - 1];
  if (opts.long) return `${wd} ${d} ${mo}`;
  const short = (s: string, n: number) => (lang === "fr" && s.length > n ? s.slice(0, n) + "." : s.slice(0, n));
  return `${short(wd, 3)} ${d} ${short(mo, lang === "fr" ? 4 : 3)}`.replace("juin.", "juin").replace("mai.", "mai");
}

/** Parts for a compact date chip: weekday and day number. */
export function dateChip(iso: string, lang: Lang): { weekday: string; day: string } {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return { weekday: WEEKDAYS[lang][date.getDay()].slice(0, 3), day: `${d} ${MONTHS[lang][m - 1].slice(0, 3)}` };
}

/** Add hours to an "HH:MM" time. */
export function addHours(time: string, hours: number): string {
  const [h, m] = time.split(":").map(Number);
  const total = h * 60 + m + Math.round(hours * 60);
  const hh = Math.floor(total / 60) % 24;
  const mm = total % 60;
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

export function formatTime(time: string, lang: Lang): string {
  return lang === "fr" ? time.replace(":", "h") : time;
}
