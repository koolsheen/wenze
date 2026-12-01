import { CalendarCheck, Globe } from "lucide-react";
import { Link, NavLink } from "react-router";
import { LANGS, type Lang } from "@roomi/shared";
import type { DisplayCurrency } from "~/lib/prefs";
import { usePrefs } from "~/lib/usePrefs";
import { Logo } from "./Logo";

const CURRENCIES: { id: DisplayCurrency; label: string }[] = [
  { id: "local", label: "Local" },
  { id: "USD", label: "USD $" },
  { id: "CDF", label: "CDF FC" },
  { id: "ZAR", label: "ZAR R" },
];

export function Header() {
  const { lang, currency, setLang, setCurrency, t } = usePrefs();
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4">
        <Link to="/" className="text-ink" aria-label="Roomi">
          <Logo />
        </Link>
        <nav className="ml-6 hidden items-center gap-5 text-sm font-semibold text-muted md:flex">
          <NavLink to="/partners" className={({ isActive }) => (isActive ? "text-ink" : "hover:text-ink")}>
            {t("nav.partners")}
          </NavLink>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <label className="flex items-center gap-1 rounded-full border border-line px-2.5 py-1.5 text-sm">
            <Globe className="h-4 w-4 text-muted" aria-hidden />
            <span className="sr-only">{t("nav.language")}</span>
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as Lang)}
              className="cursor-pointer bg-transparent font-semibold outline-none"
            >
              {LANGS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.id.toUpperCase()}
                </option>
              ))}
            </select>
          </label>
          <label className="rounded-full border border-line px-2.5 py-1.5 text-sm">
            <span className="sr-only">{t("nav.currency")}</span>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value as DisplayCurrency)}
              className="cursor-pointer bg-transparent font-semibold outline-none"
            >
              {CURRENCIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id === "local" ? t("nav.localCurrency") : c.label}
                </option>
              ))}
            </select>
          </label>
          <Link
            to="/bookings"
            className="flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-2 text-sm font-semibold text-white hover:bg-brand-800"
          >
            <CalendarCheck className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">{t("nav.bookings")}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
