import { useEffect, useState } from "react";
import { CalendarX } from "lucide-react";
import { Link } from "react-router";
import { formatDate, formatTime, getHotelById, getOffer, todayISO, type Booking } from "@roomi/shared";
import { HotelArt } from "~/components/HotelArt";
import { loadBookings } from "~/lib/bookingsStore";
import { usePrefs } from "~/lib/usePrefs";

export function meta() {
  return [{ title: "My bookings · Roomi" }];
}

export default function Bookings() {
  const { lang, t } = usePrefs();
  const [list, setList] = useState<Booking[] | null>(null);
  useEffect(() => setList(loadBookings()), []);

  const today = todayISO();
  const upcoming = (list ?? []).filter((b) => b.date >= today && b.status !== "cancelled").sort((a, b) => (a.date + a.slot).localeCompare(b.date + b.slot));
  const past = (list ?? []).filter((b) => !upcoming.includes(b));

  const Row = ({ b }: { b: Booking }) => {
    const hotel = getHotelById(b.hotelId);
    const offer = hotel && getOffer(hotel, b.offerId);
    if (!hotel || !offer) return null;
    return (
      <Link to={`/bookings/${b.reference}`} className="flex gap-4 rounded-2xl bg-white p-3 ring-1 ring-black/5 transition hover:ring-brand-600">
        <HotelArt palette={hotel.palette} kind={offer.kind} className="h-20 w-24 shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold">{hotel.name}</p>
          <p className="text-sm text-muted">{offer.name[lang]}</p>
          <p className="text-sm first-letter:uppercase">
            {formatDate(b.date, lang)} · {formatTime(b.slot, lang)}–{formatTime(b.endTime, lang)}
          </p>
        </div>
        <div className="text-right">
          <p className="font-mono text-sm font-bold">{b.reference}</p>
          {b.status === "cancelled" && <p className="text-xs font-semibold text-red-600">{t("bookings.cancelled")}</p>}
        </div>
      </Link>
    );
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-extrabold">{t("bookings.title")}</h1>
      <p className="mt-1 text-sm text-muted">{t("bookings.deviceNote")}</p>
      {list === null ? null : list.length === 0 ? (
        <div className="mt-16 text-center">
          <CalendarX className="mx-auto h-12 w-12 text-muted" aria-hidden />
          <p className="mt-3 text-muted">{t("bookings.empty")}</p>
          <Link to="/" className="mt-6 inline-block rounded-xl bg-brand-600 px-5 py-3 font-bold text-white">
            {t("common.search")}
          </Link>
        </div>
      ) : (
        <>
          {upcoming.length > 0 && (
            <section className="mt-8">
              <h2 className="text-sm font-bold uppercase tracking-wide text-muted">{t("bookings.upcoming")}</h2>
              <div className="mt-3 space-y-3">
                {upcoming.map((b) => <Row key={b.reference} b={b} />)}
              </div>
            </section>
          )}
          {past.length > 0 && (
            <section className="mt-8">
              <h2 className="text-sm font-bold uppercase tracking-wide text-muted">{t("bookings.past")}</h2>
              <div className="mt-3 space-y-3 opacity-80">
                {past.map((b) => <Row key={b.reference} b={b} />)}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
