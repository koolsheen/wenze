import { useState } from "react";
import { List, Map as MapIcon } from "lucide-react";
import { useSearchParams } from "react-router";
import {
  OFFER_KINDS,
  fromPrice,
  getCity,
  getHotelById,
  isValidISODate,
  searchHotels,
  todayISO,
  type OfferKind,
  type SearchQuery,
} from "@roomi/shared";
import type { Route } from "./+types/search";
import { HotelCard } from "~/components/HotelCard";
import { KindIcon } from "~/components/KindIcon";
import { MapView } from "~/components/MapView";
import { SearchBar } from "~/components/SearchBar";
import { usePrefs } from "~/lib/usePrefs";

const KINDS = ["all", ...OFFER_KINDS] as const;
const SORTS = ["recommended", "price", "rating"] as const;

export function meta({ data }: Route.MetaArgs) {
  return [{ title: data?.cityName ? `${data.cityName} · Roomi` : "Roomi" }];
}

export function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const today = todayISO();
  const rawDate = url.searchParams.get("date");
  const date = isValidISODate(rawDate) && rawDate >= today ? rawDate : today;
  const cityId = getCity(url.searchParams.get("city"))?.id;
  const kindParam = url.searchParams.get("kind");
  const kind = (KINDS as readonly string[]).includes(kindParam ?? "") ? (kindParam as OfferKind | "all") : "all";
  const sortParam = url.searchParams.get("sort");
  const sort = (SORTS as readonly string[]).includes(sortParam ?? "") ? (sortParam as SearchQuery["sort"]) : "recommended";
  const ids = cityId ? searchHotels({ cityId, kind, sort }).map((h) => h.id) : [];
  return { today, date, cityId, kind, sort, ids, cityName: getCity(cityId)?.name.en };
}

export default function Search({ loaderData }: Route.ComponentProps) {
  const { today, date, cityId, kind, sort, ids } = loaderData;
  const { lang, money, t } = usePrefs();
  const [params, setParams] = useSearchParams();
  const [hovered, setHovered] = useState<string | null>(null);
  const [mobileMap, setMobileMap] = useState(false);
  const city = getCity(cityId);
  const hotels = ids.map((id) => getHotelById(id)!);

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    next.set(key, value);
    next.set("date", date);
    setParams(next, { preventScrollReset: true });
  };

  const points = hotels.map((h) => {
    const o = fromPrice(h, kind);
    return {
      id: h.id,
      lat: h.lat,
      lng: h.lng,
      label: o ? money(o.price, h.currency) : h.name,
      href: `/hotels/${h.slug}?date=${date}`,
    };
  });

  return (
    <div>
      <div className="border-b border-line bg-white">
        <div className="mx-auto max-w-7xl px-4 py-3">
          <SearchBar key={`${cityId}-${date}-${kind}`} city={cityId} date={date} kind={kind} minDate={today} variant="compact" />
        </div>
      </div>

      {!city ? (
        <p className="mx-auto max-w-7xl px-4 py-20 text-center text-lg text-muted">{t("search.chooseCity")}</p>
      ) : (
        <div className="mx-auto grid max-w-[1600px] lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)]">
          <section className={"px-4 py-6 " + (mobileMap ? "hidden lg:block" : "")}>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h1 className="text-2xl font-extrabold">
                {hotels.length === 1
                  ? t("search.resultsOne", { city: city.name[lang] })
                  : t("search.results", { count: hotels.length, city: city.name[lang] })}
              </h1>
              <label className="flex items-center gap-2 text-sm">
                <span className="text-muted">{t("search.sort")}</span>
                <select
                  value={sort}
                  onChange={(e) => setParam("sort", e.target.value)}
                  className="rounded-full border border-line bg-white px-3 py-1.5 font-semibold"
                >
                  {SORTS.map((s) => (
                    <option key={s} value={s}>
                      {t(`search.sort.${s}`)}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto">
              {KINDS.map((k) => (
                <button
                  key={k}
                  onClick={() => setParam("kind", k)}
                  className={
                    "flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold ring-1 transition " +
                    (kind === k ? "bg-ink text-white ring-ink" : "bg-white text-ink ring-line hover:ring-ink")
                  }
                >
                  <KindIcon kind={k} className="h-4 w-4" aria-hidden />
                  {t(`kind.${k}`)}
                </button>
              ))}
            </div>

            {hotels.length === 0 ? (
              <p className="mt-16 text-center text-muted">{t("search.noResults")}</p>
            ) : (
              <div className="mt-5 grid gap-4">
                {hotels.map((h) => (
                  <HotelCard
                    key={h.id}
                    hotel={h}
                    date={date}
                    kind={kind}
                    layout="horizontal"
                    active={hovered === h.id}
                    onHover={setHovered}
                  />
                ))}
              </div>
            )}
            <p className="mt-6 text-xs text-muted">{t("common.sampleData")}</p>
          </section>

          <aside className={(mobileMap ? "block" : "hidden") + " lg:block"}>
            <div className="sticky top-16 h-[calc(100vh-4rem)]">
              <MapView
                key={city.id}
                center={[city.lat, city.lng]}
                zoom={city.zoom}
                points={points}
                activeId={hovered}
                onHover={setHovered}
                className="h-full w-full"
              />
            </div>
          </aside>

          <button
            onClick={() => setMobileMap((v) => !v)}
            className="fixed bottom-5 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white shadow-xl lg:hidden"
          >
            {mobileMap ? <List className="h-4 w-4" aria-hidden /> : <MapIcon className="h-4 w-4" aria-hidden />}
            {mobileMap ? t("search.showList") : t("search.showMap")}
          </button>
        </div>
      )}
    </div>
  );
}
