import { BadgeCheck, CalendarClock, Languages, Smartphone, Wallet, Clock3, Smile } from "lucide-react";
import { Link } from "react-router";
import { CITIES, COUNTRIES, OFFER_KINDS, SAMPLE_HOTELS, searchHotels, t, todayISO } from "@roomi/shared";
import type { Route } from "./+types/home";
import { HotelArt } from "~/components/HotelArt";
import { HotelCard } from "~/components/HotelCard";
import { KindIcon } from "~/components/KindIcon";
import { SearchBar } from "~/components/SearchBar";
import { usePrefs } from "~/lib/usePrefs";

export function meta({ matches }: Route.MetaArgs) {
  const lang = (matches[0]?.data as { prefs?: { lang: "en" | "fr" } } | undefined)?.prefs?.lang ?? "en";
  return [
    { title: `Roomi · ${t(lang, "brand.tagline")}` },
    { name: "description", content: t(lang, "home.subtitle") },
  ];
}

export function loader() {
  const today = todayISO();
  const top = searchHotels({ sort: "rating" }).slice(0, 4);
  return { today, topIds: top.map((h) => h.id) };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { lang, t } = usePrefs();
  const { today, topIds } = loaderData;
  const top = topIds.map((id) => SAMPLE_HOTELS.find((h) => h.id === id)!);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-brand-800">
        <div
          aria-hidden
          className="absolute inset-0 opacity-90"
          style={{
            background:
              "radial-gradient(1200px 500px at 85% -10%, rgba(244,163,64,.55), transparent 60%), radial-gradient(900px 500px at 0% 110%, rgba(19,161,131,.7), transparent 60%)",
          }}
        />
        <svg aria-hidden viewBox="0 0 1440 200" className="absolute bottom-0 left-0 w-full text-sand" preserveAspectRatio="none">
          <path fill="currentColor" d="M0 160 C 360 80 720 220 1080 140 S 1440 120 1440 120 V200 H0Z" />
        </svg>
        <div className="relative mx-auto max-w-7xl px-4 pb-32 pt-16 md:pb-40 md:pt-24">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-sm font-semibold text-white">
            <span className="h-2 w-2 rounded-full bg-sun-400" />
            {t("home.citiesSubtitle")}
          </p>
          <h1 className="mt-5 max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-tight text-white md:text-6xl">
            {t("home.title")}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-white/85">{t("home.subtitle")}</p>
          <div className="mt-8 max-w-5xl">
            <SearchBar date={today} minDate={today} />
          </div>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-white/90">
            {(["home.trust1", "home.trust2", "home.trust3"] as const).map((k) => (
              <li key={k} className="flex items-center gap-1.5">
                <BadgeCheck className="h-4 w-4 text-sun-400" aria-hidden />
                {t(k)}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Experiences */}
      <section className="mx-auto max-w-7xl px-4 pt-4">
        <h2 className="text-2xl font-extrabold">{t("home.kindsTitle")}</h2>
        <div className="no-scrollbar mt-4 flex gap-3 overflow-x-auto pb-2">
          {OFFER_KINDS.map((k) => (
            <Link
              key={k}
              to={`/search?city=kinshasa&date=${today}&kind=${k}`}
              className="flex min-w-[10rem] flex-1 items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-black/5 transition hover:ring-brand-600"
            >
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <KindIcon kind={k} className="h-5 w-5" aria-hidden />
              </span>
              <span className="font-bold">{t(`kind.${k}`)}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Cities */}
      <section className="mx-auto max-w-7xl px-4 pt-14">
        <h2 className="text-2xl font-extrabold">{t("home.citiesTitle")}</h2>
        <p className="mt-1 text-muted">{t("home.citiesSubtitle")}</p>
        <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-5">
          {CITIES.map((c, i) => {
            const count = SAMPLE_HOTELS.filter((h) => h.cityId === c.id).length;
            return (
              <Link
                key={c.id}
                to={`/search?city=${c.id}&date=${today}`}
                className="group relative aspect-[4/5] overflow-hidden rounded-2xl"
              >
                <HotelArt palette={c.palette} kind={i % 2 ? "pool" : "dayroom"} seed={i} className="absolute inset-0 transition duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                  <p className="text-xs font-semibold uppercase tracking-wide text-white/80">{COUNTRIES[c.country].name[lang]}</p>
                  <p className="text-xl font-extrabold">{c.name[lang]}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-white/85">{c.tagline[lang]}</p>
                  <p className="mt-2 text-xs font-bold text-sun-400">{t("home.hotelCount", { count })}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-7xl px-4 pt-16">
        <h2 className="text-2xl font-extrabold">{t("home.howTitle")}</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {[
            { icon: CalendarClock, title: t("home.how1Title"), body: t("home.how1Body") },
            { icon: Wallet, title: t("home.how2Title"), body: t("home.how2Body") },
            { icon: Smile, title: t("home.how3Title"), body: t("home.how3Body") },
          ].map((s, i) => (
            <div key={i} className="rounded-2xl bg-white p-6 ring-1 ring-black/5">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-sun-100 font-extrabold text-sun-500">{i + 1}</span>
                <s.icon className="h-5 w-5 text-brand-600" aria-hidden />
              </div>
              <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Top hotels */}
      <section className="mx-auto max-w-7xl px-4 pt-16">
        <h2 className="text-2xl font-extrabold">{t("home.topTitle")}</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {top.map((h) => (
            <HotelCard key={h.id} hotel={h} date={today} />
          ))}
        </div>
      </section>

      {/* App teaser */}
      <section className="mx-auto max-w-7xl px-4 pt-16">
        <div className="grid items-center gap-8 overflow-hidden rounded-3xl bg-ink p-8 text-white md:grid-cols-2 md:p-12">
          <div>
            <Smartphone className="h-8 w-8 text-sun-400" aria-hidden />
            <h2 className="mt-3 text-3xl font-extrabold">{t("home.appTitle")}</h2>
            <p className="mt-2 max-w-md text-white/80">{t("home.appBody")}</p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold">
              <Clock3 className="h-4 w-4" aria-hidden /> {t("home.appSoon")}
            </p>
            <p className="mt-4 flex items-center gap-2 text-sm text-white/70">
              <Languages className="h-4 w-4" aria-hidden /> Français · English
            </p>
          </div>
          <div className="relative mx-auto h-72 w-44 rotate-3 rounded-[2rem] border-[6px] border-white/20 bg-sand p-2 shadow-2xl">
            <div className="h-full overflow-hidden rounded-[1.4rem] bg-white">
              <HotelArt palette={["#0E7C66", "#F4A340"]} kind="pool" className="h-28" />
              <div className="space-y-2 p-3 text-ink">
                <div className="h-3 w-24 rounded bg-ink/80" />
                <div className="h-2 w-16 rounded bg-ink/20" />
                <div className="flex gap-1.5 pt-1">
                  {["10:00", "12:00", "14:00"].map((s) => (
                    <span key={s} className="rounded-md bg-brand-50 px-1.5 py-1 text-[9px] font-bold text-brand-700">{s}</span>
                  ))}
                </div>
                <div className="mt-3 rounded-lg bg-brand-600 py-2 text-center text-[10px] font-bold text-white">{t("hotel.book")}</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
