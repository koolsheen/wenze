import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  addDays,
  addHours,
  can,
  canEditHotel,
  dateChip,
  findRule,
  formatTime,
  isSlotOpen,
  setDayClosed,
  todayISO,
  toggleSlot,
  visibleHotels,
} from "@roomi/shared";
import { useBoT, useSignedIn } from "~/admin/context";
import { bookedBySlot, setRules, updateOffer } from "~/admin/store";
import { btnSecondary, Card, Field, inputCls, NotAllowed, PageTitle } from "~/admin/ui";

export default function AdminAvailability() {
  const { state, user, apply } = useSignedIn();
  const { bt, lang } = useBoT();
  const hotels = visibleHotels(user, state.hotels);
  const today = todayISO();
  const [hotelId, setHotelId] = useState(hotels[0]?.id ?? "");
  const hotel = hotels.find((h) => h.id === hotelId);
  const [offerId, setOfferId] = useState(hotel?.offers[0]?.id ?? "");
  const [start, setStart] = useState(today);

  useEffect(() => {
    if (hotel && !hotel.offers.some((o) => o.id === offerId)) setOfferId(hotel.offers[0]?.id ?? "");
  }, [hotel, offerId]);

  if (!can(user, "availability.manage")) return <NotAllowed />;
  if (!hotels.length) return <NotAllowed notFound />;
  const offer = hotel?.offers.find((o) => o.id === offerId);
  const editable = !!hotel && canEditHotel(user, hotel.id);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));

  const updateRules = (fn: (rules: typeof state.rules) => typeof state.rules) =>
    hotel && apply((s, u) => setRules(s, u, hotel.id, fn(s.rules)));

  return (
    <>
      <PageTitle>{bt("avail.title")}</PageTitle>
      <p className="-mt-4 mb-6 text-sm text-muted">{bt("avail.help")}</p>
      <Card className="mb-6">
        <div className="grid gap-4 md:grid-cols-4">
          <Field label={bt("avail.hotel")}>
            <select className={inputCls} value={hotelId} onChange={(e) => setHotelId(e.target.value)}>
              {hotels.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label={bt("avail.offer")}>
            <select className={inputCls} value={offerId} onChange={(e) => setOfferId(e.target.value)}>
              {hotel?.offers.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name[lang]}
                </option>
              ))}
            </select>
          </Field>
          {offer && hotel && (
            <>
              <Field label={bt("avail.units")}>
                <input
                  type="number"
                  min={1}
                  disabled={!editable}
                  className={inputCls}
                  value={offer.unitsPerSlot}
                  onChange={(e) => {
                    const n = Math.max(1, Number(e.target.value) || 1);
                    apply((s, u) => updateOffer(s, u, hotel.id, offer.id, { unitsPerSlot: n }));
                  }}
                />
              </Field>
              <Field label={bt("hotel.offer.active")}>
                <select
                  className={inputCls}
                  disabled={!editable}
                  value={offer.active ? "1" : "0"}
                  onChange={(e) => apply((s, u) => updateOffer(s, u, hotel.id, offer.id, { active: e.target.value === "1" }))}
                >
                  <option value="1">{bt("avail.onSale")}</option>
                  <option value="0">{bt("avail.offSale")}</option>
                </select>
              </Field>
            </>
          )}
        </div>
      </Card>

      {hotel && offer && (
        <Card className={`overflow-x-auto ${offer.active ? "" : "opacity-60"}`}>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <button type="button" className={btnSecondary} onClick={() => setStart(addDays(start, -7))} aria-label={bt("avail.prevWeek")}>
              <ChevronLeft className="h-4 w-4" aria-hidden />
            </button>
            <button type="button" className={btnSecondary} onClick={() => setStart(today)}>
              {bt("avail.today")}
            </button>
            <button type="button" className={btnSecondary} onClick={() => setStart(addDays(start, 7))} aria-label={bt("avail.nextWeek")}>
              <ChevronRight className="h-4 w-4" aria-hidden />
            </button>
          </div>
          <table className="w-full min-w-[760px] border-separate border-spacing-1 text-sm">
            <thead>
              <tr>
                <th />
                {days.map((d) => {
                  const chip = dateChip(d, lang);
                  const closed = !!findRule(state.rules, hotel.id, offer.id, d)?.closed;
                  return (
                    <th key={d} className="align-bottom font-normal">
                      <p className="text-xs uppercase text-muted">{chip.weekday}</p>
                      <p className={`text-lg font-extrabold ${d === today ? "text-brand-700" : ""}`}>{chip.day}</p>
                      {editable && d >= today && (
                        <button
                          type="button"
                          className="mt-1 text-xs font-semibold text-brand-700 hover:underline"
                          onClick={() => updateRules((r) => setDayClosed(r, hotel.id, offer.id, d, !closed))}
                        >
                          {closed ? bt("avail.openDay") : bt("avail.closeDay")}
                        </button>
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {offer.slots.map((slot) => (
                <tr key={slot}>
                  <th className="whitespace-nowrap pr-2 text-right text-xs font-semibold text-muted">
                    {formatTime(slot, lang)}–{formatTime(addHours(slot, offer.durationHours), lang)}
                  </th>
                  {days.map((d) => {
                    const past = d < today;
                    const open = isSlotOpen(state.rules, hotel.id, offer.id, d, slot);
                    const booked = bookedBySlot(state, hotel.id, offer.id, d)[slot] ?? 0;
                    const full = booked >= offer.unitsPerSlot;
                    const tone = past
                      ? "bg-sand text-muted"
                      : !open
                        ? "bg-red-50 text-red-700 ring-1 ring-red-200"
                        : full
                          ? "bg-sun-100 text-ink"
                          : "bg-brand-50 text-brand-800 ring-1 ring-brand-200";
                    return (
                      <td key={d} className="p-0">
                        <button
                          type="button"
                          disabled={!editable || past}
                          onClick={() => updateRules((r) => toggleSlot(r, hotel.id, offer.id, d, slot))}
                          className={`w-full rounded-lg px-2 py-2 text-left text-xs transition enabled:hover:brightness-95 ${tone}`}
                        >
                          <span className="block font-bold">
                            {past ? bt("avail.past") : !open ? bt("avail.closed") : full ? bt("avail.full") : bt("avail.open")}
                          </span>
                          <span className="block">{bt("avail.booked", { booked, units: offer.unitsPerSlot })}</span>
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </>
  );
}
