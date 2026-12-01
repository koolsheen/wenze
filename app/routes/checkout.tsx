import { useState } from "react";
import { ArrowLeft, CreditCard, Info, Landmark, Loader2, QrCode, Smartphone, Store } from "lucide-react";
import { Link, data, useNavigate } from "react-router";
import {
  addHours,
  createBooking,
  formatDate,
  formatMoney,
  formatTime,
  getCity,
  getHotelBySlug,
  getOffer,
  isValidISODate,
  paymentMethodsFor,
  priceBreakdown,
  slotAvailability,
  todayISO,
  validateGuest,
  COUNTRIES,
  type GuestDetails,
  type GuestErrors,
  type PaymentMethod,
  type PaymentMethodId,
} from "@roomi/shared";
import type { Route } from "./+types/checkout";
import { HotelArt } from "~/components/HotelArt";
import { KindIcon } from "~/components/KindIcon";
import { saveBooking } from "~/lib/bookingsStore";
import { usePrefs } from "~/lib/usePrefs";

export function meta() {
  return [{ title: "Checkout · Roomi" }, { name: "robots", content: "noindex" }];
}

export function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const hotel = getHotelBySlug(url.searchParams.get("hotel") ?? undefined);
  const offer = hotel && getOffer(hotel, url.searchParams.get("offer") ?? undefined);
  const date = url.searchParams.get("date");
  const slot = url.searchParams.get("slot");
  const guests = Number(url.searchParams.get("guests") ?? "1");
  const valid =
    hotel &&
    offer &&
    isValidISODate(date) &&
    date >= todayISO() &&
    slot &&
    slotAvailability(hotel, offer, date).some((s) => s.start === slot && s.available) &&
    Number.isInteger(guests) &&
    guests >= 1 &&
    guests <= offer.maxGuests;
  if (!valid) throw data("Invalid booking link", { status: 400 });
  return { slug: hotel.slug, offerId: offer.id, date, slot, guests };
}

function MethodIcon({ m }: { m: PaymentMethod }) {
  const cls = "h-5 w-5";
  if (m.kind === "card") return <CreditCard className={cls} aria-hidden />;
  if (m.kind === "mobile_money") return <Smartphone className={cls} aria-hidden />;
  if (m.kind === "bank") return <Landmark className={cls} aria-hidden />;
  if (m.kind === "qr") return <QrCode className={cls} aria-hidden />;
  return <Store className={cls} aria-hidden />;
}

export default function Checkout({ loaderData }: Route.ComponentProps) {
  const { slug, offerId, date, slot, guests } = loaderData;
  const hotel = getHotelBySlug(slug)!;
  const offer = getOffer(hotel, offerId)!;
  const city = getCity(hotel.cityId)!;
  const country = COUNTRIES[city.country];
  const methods = paymentMethodsFor(city.country);
  const { lang, money, displayCurrency, t } = usePrefs();
  const navigate = useNavigate();

  const [guest, setGuest] = useState<GuestDetails>({
    firstName: "",
    lastName: "",
    email: "",
    phone: country.phonePrefix + " ",
    arrivalNote: "",
  });
  const [errors, setErrors] = useState<GuestErrors>({});
  const [method, setMethod] = useState<PaymentMethodId>(methods[0].id);
  const [submitting, setSubmitting] = useState(false);

  const { subtotal, serviceFee, total } = priceBreakdown(offer);
  const shown = (n: number) => money(n, hotel.currency);
  const charged = formatMoney(total, hotel.currency, lang);
  const selectedMethod = methods.find((m) => m.id === method)!;

  const update = (k: keyof GuestDetails) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setGuest((g) => ({ ...g, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: undefined }));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateGuest(guest);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSubmitting(true);
    // DEMO: stand-in for the payment provider round trip (mobile money push,
    // card 3-D Secure, bank redirect). Replace with the real integration.
    await new Promise((r) => setTimeout(r, 1200));
    const booking = createBooking({ hotel, offer, date, slot, guests, guest, paymentMethod: method });
    saveBooking(booking);
    navigate(`/bookings/${booking.reference}?new=1`, { replace: true });
  };

  const hint = {
    card: t("checkout.cardHint"),
    mobile_money: t("checkout.mobileMoneyHint", { phone: guest.phone.trim() || country.phonePrefix }),
    bank: t("checkout.bankHint"),
    qr: t("checkout.qrHint"),
    at_hotel: t("checkout.atHotelHint"),
  }[selectedMethod.kind];

  const input = "mt-1 w-full rounded-xl bg-white px-3.5 py-3 ring-1 outline-none focus:ring-2 focus:ring-brand-600";
  const field = (k: keyof GuestDetails, label: string, type = "text", auto?: string) => (
    <label className="block text-sm font-semibold">
      {label}
      <input
        type={type}
        autoComplete={auto}
        value={guest[k] ?? ""}
        onChange={update(k)}
        aria-invalid={!!errors[k]}
        className={input + (errors[k] ? " ring-red-500" : " ring-line")}
      />
      {errors[k] && (
        <span className="mt-1 block text-xs font-semibold text-red-600">
          {errors[k] === "required" ? t("checkout.required") : t("checkout.invalid")}
        </span>
      )}
    </label>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <Link to={`/hotels/${hotel.slug}?date=${date}`} className="inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" aria-hidden /> {hotel.name}
      </Link>
      <h1 className="mt-3 text-3xl font-extrabold">{t("checkout.title")}</h1>

      <p className="mt-4 flex items-start gap-2 rounded-xl bg-sun-100 p-3 text-sm font-medium text-ink">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sun-500" aria-hidden />
        {t("checkout.sampleNotice")}
      </p>

      <form onSubmit={submit} noValidate className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-8">
          <section className="rounded-3xl bg-white p-6 ring-1 ring-black/5">
            <h2 className="text-lg font-extrabold">{t("checkout.guestDetails")}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {field("firstName", t("checkout.firstName"), "text", "given-name")}
              {field("lastName", t("checkout.lastName"), "text", "family-name")}
              {field("email", t("checkout.email"), "email", "email")}
              {field("phone", t("checkout.phone"), "tel", "tel")}
            </div>
            <label className="mt-4 block text-sm font-semibold">
              {t("checkout.note")}
              <textarea value={guest.arrivalNote} onChange={update("arrivalNote")} rows={2} className={input + " ring-line"} />
            </label>
          </section>

          <section className="rounded-3xl bg-white p-6 ring-1 ring-black/5">
            <h2 className="text-lg font-extrabold">{t("checkout.payment")}</h2>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {methods.map((m) => (
                <label
                  key={m.id}
                  className={
                    "flex cursor-pointer items-center gap-3 rounded-2xl p-4 ring-1 transition " +
                    (method === m.id ? "bg-brand-50 ring-2 ring-brand-600" : "ring-line hover:ring-ink")
                  }
                >
                  <input type="radio" name="method" value={m.id} checked={method === m.id} onChange={() => setMethod(m.id)} className="accent-brand-600" />
                  <MethodIcon m={m} />
                  <span className="font-semibold">{m.id === "pay_at_hotel" ? t("checkout.payAtHotel") : m.label}</span>
                </label>
              ))}
            </div>
            <p className="mt-4 text-sm text-muted">{hint}</p>
          </section>
        </div>

        <aside className="lg:sticky lg:top-20 lg:self-start">
          <div className="overflow-hidden rounded-3xl bg-white ring-1 ring-black/5">
            <HotelArt palette={hotel.palette} kind={offer.kind} className="h-32" />
            <div className="p-6">
              <h2 className="text-sm font-bold uppercase tracking-wide text-muted">{t("checkout.yourStay")}</h2>
              <p className="mt-1 text-lg font-extrabold">{hotel.name}</p>
              <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-brand-800">
                <KindIcon kind={offer.kind} className="h-4 w-4" aria-hidden /> {offer.name[lang]}
              </p>
              <p className="mt-3 text-sm first-letter:uppercase">{formatDate(date, lang, { long: true })}</p>
              <p className="text-sm">
                {formatTime(slot, lang)} – {formatTime(addHours(slot, offer.durationHours), lang)} ·{" "}
                {guests === 1 ? t("checkout.guestsOne") : t("checkout.guestsLabel", { count: guests })}
              </p>
              <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted">{t("checkout.subtotal")}</dt>
                  <dd>{shown(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">{t("checkout.fee")}</dt>
                  <dd>{shown(serviceFee)}</dd>
                </div>
                <div className="flex justify-between border-t border-line pt-2 text-base font-extrabold">
                  <dt>{t("checkout.total")}</dt>
                  <dd>{shown(total)}</dd>
                </div>
              </dl>
              {displayCurrency(hotel.currency) !== hotel.currency && <p className="mt-2 text-xs text-muted">{t("checkout.chargedIn", { amount: charged })}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-brand-600 py-4 font-extrabold text-white transition hover:bg-brand-700 disabled:opacity-70"
              >
                {submitting && <Loader2 className="h-5 w-5 animate-spin" aria-hidden />}
                {method === "pay_at_hotel" ? t("checkout.reserve") : t("checkout.pay", { amount: charged })}
              </button>
              <p className="mt-3 text-xs text-muted">{t("checkout.terms")}</p>
            </div>
          </div>
        </aside>
      </form>
    </div>
  );
}

export function ErrorBoundary() {
  const { t } = usePrefs();
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-lg">{t("checkout.missing")}</p>
      <Link to="/" className="mt-6 inline-block rounded-xl bg-brand-600 px-5 py-3 font-bold text-white">
        {t("common.search")}
      </Link>
    </div>
  );
}
