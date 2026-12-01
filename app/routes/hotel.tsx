import { useMemo, useState } from "react";
import { ArrowLeft, Check, Clock, MapPin, ShieldCheck, Users } from "lucide-react";
import { Link, data, useNavigate, useSearchParams } from "react-router";
import {
  AMENITY_LABELS,
  addDays,
  dateChip,
  discountPercent,
  formatDate,
  formatTime,
  getCity,
  getHotelBySlug,
  isValidISODate,
  priceBreakdown,
  slotAvailability,
  todayISO,
  type Offer,
} from "@roomi/shared";
import type { Route } from "./+types/hotel";
import { HotelArt } from "~/components/HotelArt";
import { KindIcon } from "~/components/KindIcon";
import { MapView } from "~/components/MapView";
import { RatingBadge, Stars } from "~/components/Rating";
import { usePrefs } from "~/lib/usePrefs";

export function meta({ data }: Route.MetaArgs) {
  return [{ title: data?.name ? `${data.name} · Roomi` : "Roomi" }];
}

export function loader({ params, request }: Route.LoaderArgs) {
  const hotel = getHotelBySlug(params.slug);
  if (!hotel) throw data("Not found", { status: 404 });
  const url = new URL(request.url);
  const today = todayISO();
  const raw = url.searchParams.get("date");
  const date = isValidISODate(raw) && raw >= today ? raw : today;
  return { slug: hotel.slug, name: hotel.name, date, today };
}

export default function HotelPage({ loaderData }: Route.ComponentProps) {
  const { slug, date, today } = loaderData;
  const hotel = getHotelBySlug(slug)!;
  const city = getCity(hotel.cityId)!;
  const { lang, money, t } = usePrefs();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const kindParam = params.get("kind");

  const initialOffer = hotel.offers.find((o) => o.kind === kindParam) ?? hotel.offers[0];
  const [offerId, setOfferId] = useState(initialOffer.id);
  const [slot, setSlot] = useState<string | null>(null);
  const [guests, setGuests] = useState(1);
  const offer = hotel.offers.find((o) => o.id === offerId)!;
  const price = (n: number) => money(n, hotel.currency);
  const dates = useMemo(() => Array.from({ length: 14 }, (_, i) => addDays(today, i)), [today]);

  const pickDate = (d: string) => {
    const next = new URLSearchParams(params);
    next.set("date", d);
    setParams(next, { preventScrollReset: true });
    setSlot(null);
  };

  const pick = (o: Offer, s: string) => {
    setOfferId(o.id);
    setSlot(s);
    setGuests((g) => Math.min(g, o.maxGuests));
  };

  const book = () => {
    if (!slot) return;
    navigate(`/checkout?hotel=${hotel.slug}&offer=${offer.id}&date=${date}&slot=${slot}&guests=${guests}`);
  };

  const { total } = priceBreakdown(offer);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-28 pt-6 lg:pb-6">
      <Link to={`/search?city=${hotel.cityId}&date=${date}`} className="inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" aria-hidden /> {t("hotel.back")}
      </Link>

      {/* Gallery */}
      <div className="mt-4 grid h-64 grid-cols-4 grid-rows-2 gap-2 overflow-hidden rounded-3xl md:h-[26rem]">
        <HotelArt palette={hotel.palette} kind={hotel.offers[0].kind} seed={1} className="col-span-4 row-span-2 md:col-span-2" label={hotel.name} />
        {hotel.offers.slice(0, 3).map((o, i) => (
          <HotelArt
            key={o.id}
            palette={[hotel.palette[1], hotel.palette[0]]}
            kind={o.kind}
            seed={i + 2}
            className={"hidden md:block " + (i === 2 ? "col-span-2" : "")}
          />
        ))}
        {hotel.offers.length < 3 && <HotelArt palette={hotel.palette} kind="spa" seed={9} className="hidden md:block" />}
      </div>

      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Stars count={hotel.stars} />
            <span className="rounded-full bg-sun-100 px-2 py-0.5 text-xs font-bold text-sun-500">{t("common.sample")}</span>
          </div>
          <h1 className="mt-1 text-3xl font-extrabold md:text-4xl">{hotel.name}</h1>
          <p className="mt-1 flex items-center gap-1 text-muted">
            <MapPin className="h-4 w-4" aria-hidden />
            {hotel.neighbourhood}, {city.name[lang]}
          </p>
          <div className="mt-3">
            <RatingBadge rating={hotel.rating} reviews={hotel.reviewCount} lang={lang} />
          </div>
          <ul className="mt-4 flex flex-wrap gap-2">
            {hotel.highlights.map((h, i) => (
              <li key={i} className="rounded-full bg-white px-3 py-1 text-sm font-semibold ring-1 ring-line">
                {h[lang]}
              </li>
            ))}
          </ul>

          {/* Date strip */}
          <h2 className="mt-10 text-xl font-extrabold">{t("hotel.offersTitle")}</h2>
          <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
            {dates.map((d) => {
              const chip = dateChip(d, lang);
              return (
                <button
                  key={d}
                  onClick={() => pickDate(d)}
                  className={
                    "flex w-16 shrink-0 flex-col items-center rounded-xl py-2 text-sm ring-1 transition " +
                    (d === date ? "bg-ink text-white ring-ink" : "bg-white ring-line hover:ring-ink")
                  }
                >
                  <span className="text-xs capitalize opacity-75">{chip.weekday}</span>
                  <span className="font-bold">{chip.day}</span>
                </button>
              );
            })}
          </div>

          {/* Offers */}
          <div className="mt-5 space-y-4">
            {hotel.offers.map((o) => {
              const slots = slotAvailability(hotel, o, date);
              const discount = discountPercent(o);
              const selected = o.id === offerId;
              return (
                <article
                  key={o.id}
                  className={"rounded-2xl bg-white p-5 ring-1 transition " + (selected ? "ring-2 ring-brand-600" : "ring-black/5")}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex gap-3">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                        <KindIcon kind={o.kind} className="h-5 w-5" aria-hidden />
                      </span>
                      <div>
                        <h3 className="text-lg font-bold">{o.name[lang]}</h3>
                        <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-sm text-muted">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" aria-hidden />
                            {t("hotel.hours", { hours: o.durationHours })}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Users className="h-3.5 w-3.5" aria-hidden />
                            {t("hotel.upTo", { count: o.maxGuests })}
                          </span>
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-extrabold">{price(o.price)}</p>
                      {discount && o.nightPrice && (
                        <p className="text-xs text-muted">
                          <span className="mr-1 rounded bg-sun-400 px-1 font-bold text-ink">-{discount}%</span>
                          {t("hotel.instead", { price: price(o.nightPrice) })}
                        </p>
                      )}
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-muted">{o.description[lang]}</p>
                  <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs font-semibold text-brand-800">
                    {o.includes.map((a) => (
                      <span key={a} className="inline-flex items-center gap-1">
                        <Check className="h-3.5 w-3.5" aria-hidden /> {AMENITY_LABELS[a][lang]}
                      </span>
                    ))}
                  </p>
                  <p className="mt-4 text-xs font-bold uppercase tracking-wide text-muted">{t("hotel.pickSlot")}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {slots.map((s) => {
                      const isSel = selected && slot === s.start;
                      return (
                        <button
                          key={s.start}
                          disabled={!s.available}
                          onClick={() => pick(o, s.start)}
                          className={
                            "min-w-[6.5rem] rounded-xl px-3 py-2 text-left text-sm ring-1 transition disabled:cursor-not-allowed disabled:opacity-40 " +
                            (isSel ? "bg-brand-600 text-white ring-brand-600" : "bg-white ring-line hover:ring-brand-600")
                          }
                        >
                          <span className="block font-bold">
                            {formatTime(s.start, lang)} – {formatTime(s.end, lang)}
                          </span>
                          <span className={"text-xs " + (isSel ? "text-white/85" : s.left <= 2 ? "font-semibold text-red-600" : "text-muted")}>
                            {s.available ? (s.left <= 2 ? t("hotel.left", { count: s.left }) : " ") : t("hotel.full")}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>

          <section className="mt-10">
            <h2 className="text-xl font-extrabold">{t("hotel.about")}</h2>
            <p className="mt-2 leading-relaxed text-muted">{hotel.description[lang]}</p>
          </section>

          <section className="mt-8">
            <h2 className="text-xl font-extrabold">{t("hotel.amenities")}</h2>
            <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {hotel.amenities.map((a) => (
                <li key={a} className="flex items-center gap-2 text-sm">
                  <Check className="h-4 w-4 text-brand-600" aria-hidden /> {AMENITY_LABELS[a][lang]}
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-8">
            <h2 className="text-xl font-extrabold">{t("hotel.location")}</h2>
            <p className="mt-1 text-sm text-muted">{hotel.address}</p>
            <MapView
              center={[hotel.lat, hotel.lng]}
              zoom={14}
              points={[{ id: hotel.id, lat: hotel.lat, lng: hotel.lng, label: hotel.name, href: "#" }]}
              activeId={hotel.id}
              className="mt-3 h-72 w-full overflow-hidden rounded-2xl"
            />
          </section>
        </div>

        {/* Booking card */}
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <div className="rounded-3xl bg-white p-6 shadow-xl shadow-black/5 ring-1 ring-black/5">
            <p className="text-sm text-muted">{offer.name[lang]}</p>
            <p className="text-3xl font-extrabold">{price(offer.price)}</p>
            <dl className="mt-4 space-y-2 rounded-2xl bg-sand p-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">{t("search.date")}</dt>
                <dd className="font-semibold first-letter:uppercase">{formatDate(date, lang, { long: true })}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">{t("common.time")}</dt>
                <dd className="font-semibold">
                  {slot ? `${formatTime(slot, lang)} – ${formatTime(slotAvailability(hotel, offer, date).find((s) => s.start === slot)!.end, lang)}` : "—"}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted">{t("search.guests")}</dt>
                <dd>
                  <select
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="rounded-lg bg-white px-2 py-1 font-semibold ring-1 ring-line"
                  >
                    {Array.from({ length: offer.maxGuests }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </dd>
              </div>
            </dl>
            <button
              onClick={book}
              disabled={!slot}
              className="mt-5 w-full rounded-2xl bg-brand-600 py-4 text-base font-extrabold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-brand-200"
            >
              {slot ? `${t("hotel.book")} · ${price(total)}` : t("hotel.selectSlotFirst")}
            </button>
            <p className="mt-4 flex gap-2 text-xs text-muted">
              <ShieldCheck className="h-4 w-4 shrink-0 text-brand-600" aria-hidden />
              {t("hotel.policy")}
            </p>
          </div>
        </aside>
      </div>

      {/* Mobile sticky bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t border-line bg-white px-4 py-3 lg:hidden">
        <div>
          <p className="text-xs text-muted">{offer.name[lang]}</p>
          <p className="font-extrabold">{price(offer.price)}</p>
        </div>
        <button
          onClick={book}
          disabled={!slot}
          className="rounded-xl bg-brand-600 px-5 py-3 text-sm font-extrabold text-white disabled:bg-brand-200"
        >
          {slot ? t("hotel.book") : t("hotel.selectSlotFirst")}
        </button>
      </div>
    </div>
  );
}
