import { Plus } from "lucide-react";
import { Link } from "react-router";
import { can, getCity, visibleHotels } from "@roomi/shared";
import { useBoT, useSignedIn } from "~/admin/context";
import { btnPrimary, Card, HotelStatusBadge, PageTitle } from "~/admin/ui";

export default function AdminHotels() {
  const { state, user } = useSignedIn();
  const { bt, lang } = useBoT();
  const hotels = visibleHotels(user, state.hotels);
  const showOwners = can(user, "platform.viewAll");

  return (
    <>
      <PageTitle
        actions={
          can(user, "hotels.create") && (
            <Link to="/admin/hotels/new" className={btnPrimary}>
              <Plus className="h-4 w-4" aria-hidden /> {bt("hotels.add")}
            </Link>
          )
        }
      >
        {bt("hotels.title")}
      </PageTitle>
      {user.role === "owner" && <p className="-mt-4 mb-6 text-sm text-muted">{bt("hotels.reviewNote")}</p>}
      <Card className="overflow-x-auto p-0">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3">{bt("hotels.col.name")}</th>
              <th className="px-4 py-3">{bt("hotels.col.city")}</th>
              <th className="px-4 py-3">{bt("hotels.col.offers")}</th>
              {showOwners && <th className="px-4 py-3">{bt("hotels.col.owner")}</th>}
              <th className="px-4 py-3">{bt("hotels.col.status")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {hotels.map((h) => (
              <tr key={h.id}>
                <td className="px-4 py-3">
                  <Link to={`/admin/hotels/${h.id}`} className="font-bold text-brand-700 hover:underline">
                    {h.name}
                  </Link>
                  <p className="text-xs text-muted">{h.neighbourhood}</p>
                </td>
                <td className="px-4 py-3">{getCity(h.cityId)?.name[lang] ?? h.cityId}</td>
                <td className="px-4 py-3">{h.offers.length}</td>
                {showOwners && (
                  <td className="px-4 py-3 text-muted">
                    {state.users
                      .filter((u) => u.role === "owner" && u.hotelIds.includes(h.id))
                      .map((u) => u.name)
                      .join(", ") || "—"}
                  </td>
                )}
                <td className="px-4 py-3">
                  <HotelStatusBadge status={h.status} />
                </td>
              </tr>
            ))}
            {hotels.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-muted">
                  {bt("hotels.empty")}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </>
  );
}
