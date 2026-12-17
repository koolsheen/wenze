import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("search", "routes/search.tsx"),
  route("hotels/:slug", "routes/hotel.tsx"),
  route("checkout", "routes/checkout.tsx"),
  route("bookings", "routes/bookings.tsx"),
  route("bookings/:ref", "routes/booking.tsx"),
  route("partners", "routes/partners.tsx"),

  // Back office for Roomi admins, staff and hotel owners.
  layout("routes/admin/layout.tsx", [
    route("admin", "routes/admin/dashboard.tsx"),
    route("admin/login", "routes/admin/login.tsx"),
    route("admin/bookings", "routes/admin/bookings.tsx"),
    route("admin/hotels", "routes/admin/hotels.tsx"),
    route("admin/hotels/new", "routes/admin/hotel-edit.tsx", { id: "admin-hotel-new" }),
    route("admin/hotels/:id", "routes/admin/hotel-edit.tsx", { id: "admin-hotel-edit" }),
    route("admin/availability", "routes/admin/availability.tsx"),
    route("admin/users", "routes/admin/users.tsx"),
  ]),
] satisfies RouteConfig;
