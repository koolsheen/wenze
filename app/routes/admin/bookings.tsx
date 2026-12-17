import { useMemo, useState } from "react";
import { can, canAccessHotel, formatDate, formatMoney, formatTime, todayISO, visibleBookings, visibleHotels } from "@roomi/shared";
import { useBoT, useSignedIn } from "~/admin/context";
import { setBookingStatus, displayStatus } from "~/admin/store";
import { BookingStatusBadge, btnDanger, btnSecondary, Card, inputCls, PageTitle } from "~/admin/ui";

type When = "upcoming" | "past" | "all";
type StatusFilter = "all" | "confirmed" | "pending_payment" | "cancelled" | "arrived";

export default function AdminBookings() {
  const { state, user, apply } = useSignedIn();
  const { bt, lang } = useBoT();
  const [q, setQ] = useState("");
  const [hotelId, setHotelId] = useState("all");
  const [when, setWhen] = useState<When>("upcoming");
  const [status, setStatus] = useState<StatusFilter>("all");
  const today = todayISO();

  const hotels = visibleHotels(user, state.hotels);
  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return visibleBookings(user, state.bookings)
      .filter((b) => hotelId === "all" || b.hotelId === hotelId)
      .filter((b) => (when === "all" ? true : when === "upcoming" ? b.date >= today : b.date < today))
      .filter((b) => status === "all" || displayStatus(b) === status)
      .filter(
        (b) =>
          !needle ||
          b.reference.toLowerCase().includes(needle) ||
          `${b.guest.firstName} ${b.guest.lastName}`.toLowerCase().includes(needle),
      )
      .sort((a, b) => (when === "past" ? -1 : 1) * (a.date + a.slot).localeCompare(b.date + b.slot));
  }, [state.bookings, user, q, hotelId, when, status, today]);

  const manage = can(user, "bookings.manage");

  return (
    <>
      <PageTitle>{bt("bookings.title")}</PageTitle>
      <div className="mb-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={bt("bookings.search")} className={inputCls} />
        <select value={hotelId} onChange={(e) => setHotelId(e.target.value)} className={inputCls}>
          <option value="all">{bt("bookings.allHotels")}</option>
          {hotels.map((h) => (
            <option key={h.id} value={h.id}>
              {h.name}
            </option>
          ))}
        </select>
        <select value={when} onChange={(e) => setWhen(e.target.value as When)} className={inputCls}>
          {(["upcoming", "past", "all"] as const).map((w) => (
            <option key={w} value={w}>
              {bt(`bookings.when.${w}`)}
            </option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value as StatusFilter)} className={inputCls}>
          <option value="all">{bt("bo.all")}</option>
          {(["confirmed", "pending_payment", "arrived", "cancelled"] as const).map((s) => (
            <option key={s} value={s}>
              {bt(`bookings.status.${s}`)}
            </option>
          ))}
        </select>
      </div>
      <p className="mb-2 text-sm text-muted">{bt("bookings.count", { count: list.length })}</p>
      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3">{bt("bookings.col.ref")}</th>
              <th className="px-4 py-3">{bt("bookings.col.guest")}</th>
              <th className="px-4 py-3">{bt("bookings.col.hotel")}</th>
              <th className="px-4 py-3">{bt("bookings.col.when")}</th>
              <th className="px-4 py-3">{bt("bookings.col.guests")}</th>
              <th className="px-4 py-3">{bt("bookings.col.total")}</th>
              <th className="px-4 py-3">{bt("bookings.col.status")}</th>
              {manage && <th className="px-4 py-3">{bt("bookings.col.actions")}</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {list.map((b) => {
              const hotel = state.hotels.find((h) => h.id === b.hotelId);
              const offer = hotel?.offers.find((o) => o.id === b.offerId);
              const s = displayStatus(b);
              const act = (a: "cancel" | "confirm" | "arrived") => apply((st, u) => setBookingStatus(st, u, b.reference, a));
              return (
                <tr key={b.reference} className="align-top">
                  <td className="px-4 py-3 font-mono font-bold">{b.reference}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold">
                      {b.guest.firstName} {b.guest.lastName}
                    </p>
                    <p className="text-xs text-muted">{b.guest.phone}</p>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{hotel?.name ?? b.hotelId}</p>
                    <p className="text-xs text-muted">{offer?.name[lang]}</p>
                  </td>
                  <td className="px-4 py-3 first-letter:uppercase">
                    {formatDate(b.date, lang)}
                    <br />
                    <span className="text-muted">
                      {formatTime(b.slot, lang)}–{formatTime(b.endTime, lang)}
                    </span>
                  </td>
                  <td className="px-4 py-3">{b.guests}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{formatMoney(b.total, b.currency, lang)}</td>
                  <td className="px-4 py-3">
                    <BookingStatusBadge booking={b} />
                  </td>
                  {manage && canAccessHotel(user, b.hotelId) && (
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1.5">
                        {s === "pending_payment" && (
                          <button className={btnSecondary} onClick={() => act("confirm")}>
                            {bt("bookings.confirm")}
                          </button>
                        )}
                        {s === "confirmed" && b.date <= today && (
                          <button className={btnSecondary} onClick={() => act("arrived")}>
                            {bt("bookings.markArrived")}
                          </button>
                        )}
                        {s !== "cancelled" && s !== "arrived" && b.date >= today && (
                          <button
                            className={btnDanger}
                            onClick={() => window.confirm(bt("bookings.cancelConfirm", { ref: b.reference })) && act("cancel")}
                          >
                            {bt("bookings.cancel")}
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
            {list.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-muted">
                  {bt("bookings.empty")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </>
  );
}
