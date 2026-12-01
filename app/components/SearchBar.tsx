import { CalendarDays, MapPin, Search, Sparkles } from "lucide-react";
import { Form } from "react-router";
import { COUNTRIES, OFFER_KINDS, citiesIn, type OfferKind } from "@roomi/shared";
import { usePrefs } from "~/lib/usePrefs";

export function SearchBar({
  city,
  date,
  kind = "all",
  minDate,
  variant = "hero",
}: {
  city?: string;
  date: string;
  kind?: OfferKind | "all";
  minDate: string;
  variant?: "hero" | "compact";
}) {
  const { lang, t } = usePrefs();
  const hero = variant === "hero";
  const field = "flex min-w-0 flex-1 items-center gap-3 px-4 " + (hero ? "py-3" : "py-2");
  const labelCls = "block text-[11px] font-bold uppercase tracking-wide text-muted";
  const inputCls = "w-full min-w-0 bg-transparent font-semibold text-ink outline-none";

  return (
    <Form
      method="get"
      action="/search"
      className={
        "flex w-full flex-col divide-y divide-line rounded-2xl bg-white ring-1 ring-black/5 md:flex-row md:items-center md:divide-x md:divide-y-0 " +
        (hero ? "p-2 shadow-xl shadow-black/10" : "p-1 shadow-sm")
      }
    >
      <label className={field}>
        <MapPin className="h-5 w-5 shrink-0 text-brand-600" aria-hidden />
        <span className="min-w-0 flex-1">
          <span className={labelCls}>{t("search.city")}</span>
          <select name="city" defaultValue={city ?? ""} required className={inputCls}>
            <option value="" disabled>
              {t("search.cityPlaceholder")}
            </option>
            {(["CD", "ZA"] as const).map((cc) => (
              <optgroup key={cc} label={COUNTRIES[cc].name[lang]}>
                {citiesIn(cc).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name[lang]}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </span>
      </label>
      <label className={field}>
        <CalendarDays className="h-5 w-5 shrink-0 text-brand-600" aria-hidden />
        <span className="min-w-0 flex-1">
          <span className={labelCls}>{t("search.date")}</span>
          <input type="date" name="date" defaultValue={date} min={minDate} className={inputCls} />
        </span>
      </label>
      <label className={field}>
        <Sparkles className="h-5 w-5 shrink-0 text-brand-600" aria-hidden />
        <span className="min-w-0 flex-1">
          <span className={labelCls}>{t("search.what")}</span>
          <select name="kind" defaultValue={kind} className={inputCls}>
            <option value="all">{t("kind.all")}</option>
            {OFFER_KINDS.map((k) => (
              <option key={k} value={k}>
                {t(`kind.${k}`)}
              </option>
            ))}
          </select>
        </span>
      </label>
      <div className="p-1.5">
        <button
          type="submit"
          className={
            "flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 font-bold text-white transition hover:bg-brand-700 " +
            (hero ? "px-7 py-4" : "px-5 py-2.5")
          }
        >
          <Search className="h-5 w-5" aria-hidden />
          {t("search.submit")}
        </button>
      </div>
    </Form>
  );
}
