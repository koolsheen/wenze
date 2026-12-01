import { useEffect, useState } from "react";
import { CheckCircle2, Navigation, XCircle } from "lucide-react";
import { Link, useParams, useSearchParams } from "react-router";
import {
  PAYMENT_METHODS,
  formatDate,
  formatMoney,
  formatTime,
  getHotelById,
  getOffer,
  type Booking,
} from "@roomi/shared";
import { HotelArt } from "~/components/HotelArt";
import { cancelBooking, loadBookings } from "~/lib/bookingsStore";
import { usePrefs } from "~/lib/usePrefs";

export function meta() {
  return [{ title: "Booking · Roomi" }, { name: "robots", content: "noindex" }];
}

export default function BookingPage() {
  const { ref } = useParams();
  const [params] = useSearchParams();
  const isNew = params.get("new") === "1";
  const { lang, t } = usePrefs();
  const [booking, setBooking] = useState<Booking | null | undefined>(undefined);

  useEffect(() => {
    setBooking(loadBookings().find((b) => b.reference === ref) ?? null);
  }, [ref]);

  if (booking === undefined) return <div className="min-h-[50vh]" />;
  if (booking === null)
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <p className="text-lg">{t("confirm.notFound")}</p>
        <Link to="/bookings" className="mt-6 inline-block font-bold text-brand-700 underline">
          {t("nav.bookings")}
        </Link>
      </div>
    );

  const hotel = getHotelById(booking.hotelId)!;
  const offer = getOffer(hotel, booking.offerId)!;
  const cancelled = booking.status === "cancelled";

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      {isNew && !cancelled && (
        <div className="text-center">
          <CheckCircle2 className="mx-auto h-14 w-14 text-brand-600" aria-hidden />
          <h1 className="mt-3 text-3xl font-extrabold">{t("confirm.title")}</h1>
          <p className="mt-2 text-muted">{t("confirm.body", { email: booking.guest.email })}</p>
        </div>
      )}

      <div className="mt-8 overflow-hidden rounded-3xl bg-white shadow-xl shadow-black/5 ring-1 ring-black/5">
        <HotelArt palette={hotel.palette} kind={offer.kind} className="h-36" />
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-lg font-extrabold">{hotel.name}</p>
              <p className="text-sm text-muted">{offer.name[lang]}</p>
            </div>
            <span
              className={
                "rounded-full px-2.5 py-1 text-xs font-bold " +
                (cancelled ? "bg-red-50 text-red-700" : "bg-brand-50 text-brand-800")
              }
            >
              {cancelled ? t("bookings.cancelled") : t("bookings.confirmed")}
            </span>
          </div>

          <div className="mt-6 rounded-2xl border-2 border-dashed border-brand-200 bg-brand-50 p-5 text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-800">{t("confirm.code")}</p>
            <p className="mt-1 font-mono text-4xl font-extrabold tracking-widest">{booking.reference}</p>
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-muted">{t("search.date")}</dt>
              <dd className="font-semibold first-letter:uppercase">{formatDate(booking.date, lang, { long: true })}</dd>
            </div>
            <div>
              <dt className="text-muted">{t("common.time")}</dt>
              <dd className="font-semibold">
                {formatTime(booking.slot, lang)} – {formatTime(booking.endTime, lang)}
              </dd>
            </div>
            <div>
              <dt className="text-muted">{t("search.guests")}</dt>
              <dd className="font-semibold">{booking.guests}</dd>
            </div>
            <div>
              <dt className="text-muted">{t("checkout.total")}</dt>
              <dd className="font-semibold">
                {formatMoney(booking.total, booking.currency, lang)} · {PAYMENT_METHODS[booking.paymentMethod].label}
              </dd>
            </div>
          </dl>
          <p className="mt-4 text-sm text-muted">{hotel.address}</p>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={`https://www.openstreetmap.org/?mlat=${hotel.lat}&mlon=${hotel.lng}#map=16/${hotel.lat}/${hotel.lng}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-ink px-4 py-2.5 text-sm font-bold text-white"
            >
              <Navigation className="h-4 w-4" aria-hidden /> {t("confirm.directions")}
            </a>
            {!cancelled && (
              <button
                onClick={() => {
                  cancelBooking(booking.reference);
                  setBooking({ ...booking, status: "cancelled" });
                }}
                className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold text-red-700 ring-1 ring-red-200 hover:bg-red-50"
              >
                <XCircle className="h-4 w-4" aria-hidden /> {t("bookings.cancel")}
              </button>
            )}
          </div>
        </div>
      </div>

      <p className="mt-6 text-center">
        <Link to="/bookings" className="font-bold text-brand-700 underline">
          {t("confirm.viewAll")}
        </Link>
      </p>
    </div>
  );
}
