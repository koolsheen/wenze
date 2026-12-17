import { Plus } from "lucide-react";
import { Link } from "react-router";
import { addDays, can, formatDate, formatMoney, formatTime, todayISO, visibleBookings, visibleHotels, type CurrencyCode } from "@roomi/shared";
import { useBoT, useSignedIn } from "~/admin/context";
import { BookingStatusBadge, btnPrimary, Card, PageTitle } from "~/admin/ui";

export default function AdminDashboard() {
  const { state, user } = useSignedIn();
  const { bt, lang } = useBoT();
  const today = todayISO();
  const hotels = visibleHotels(user, state.hotels);
  const bookings = visibleBookings(user, state.bookings);
  const live = bookings.filter((b) => b.status !== "cancelled");

  const revenue: Partial<Record<CurrencyCode, number>> = {};
  const since = addDays(today, -30);
  for (const b of live) {
    if (b.date >= since && b.date <= today && b.status === "confirmed") revenue[b.currency] = (revenue[b.currency] ?? 0) + b.total;
  }
  const revenueText =
    Object.entries(revenue)
      .map(([c, v]) => formatMoney(v!, c as CurrencyCode, lang))
      .join(" · ") || "0";

  const stats = [
    { label: bt("dash.today"), value: live.filter((b) => b.date === today).length },
    { label: bt("dash.upcoming"), value: live.filter((b) => b.date >= today).length },
    { label: bt("dash.revenue"), value: revenueText },
    { label: bt("dash.hotels"), value: hotels.length },
  ];
  const pending = can(user, "hotels.review") ? state.hotels.filter((h) => h.status === "pending") : [];
  const recent = [...bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 8);
  const hotelName = (id: string) => state.hotels.find((h) => h.id === id)?.name ?? id;

  const scope = can(user, "platform.viewAll")
    ? bt("dash.scopeAll")
    : hotels.length
      ? bt("dash.scopeOwner", { hotels: hotels.map((h) => h.name).join(", ") })
      : bt("dash.scopeNone");

  return (
    <>
      <PageTitle
        actions={
          can(user, "hotels.create") && (
            <Link to="/admin/hotels/new" className={btnPrimary}>
              <Plus className="h-4 w-4" aria-hidden /> {bt("dash.addHotel")}
            </Link>
          )
        }
      >
        {bt("dash.welcome", { name: user.name.split(" ")[0] })}
      </PageTitle>
      <p className="-mt-4 mb-6 text-sm text-muted">{scope}</p>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label}>
            <p className="text-sm text-muted">{s.label}</p>
            <p className="mt-1 text-2xl font-extrabold">{s.value}</p>
          </Card>
        ))}
      </div>

      {pending.length > 0 && (
        <Card className="mt-6">
          <h2 className="font-bold">{bt("dash.pending")}</h2>
          <ul className="mt-3 divide-y divide-line">
            {pending.map((h) => (
              <li key={h.id} className="py-2">
                <Link to={`/admin/hotels/${h.id}`} className="font-semibold text-brand-700 hover:underline">
                  {h.name}
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card className="mt-6">
        <div className="flex items-center">
          <h2 className="font-bold">{bt("dash.recent")}</h2>
          <Link to="/admin/bookings" className="ml-auto text-sm font-semibold text-brand-700 hover:underline">
            {bt("nav.bookings")} →
          </Link>
        </div>
        <ul className="mt-3 divide-y divide-line">
          {recent.map((b) => (
            <li key={b.reference} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2 text-sm">
              <span className="font-mono font-bold">{b.reference}</span>
              <span className="min-w-0 flex-1 truncate">
                {b.guest.firstName} {b.guest.lastName} · {hotelName(b.hotelId)}
              </span>
              <span className="text-muted first-letter:uppercase">
                {formatDate(b.date, lang)} · {formatTime(b.slot, lang)}
              </span>
              <BookingStatusBadge booking={b} />
            </li>
          ))}
          {recent.length === 0 && <li className="py-2 text-muted">{bt("bookings.empty")}</li>}
        </ul>
      </Card>
    </>
  );
}
