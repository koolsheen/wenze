import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("search", "routes/search.tsx"),
  route("hotels/:slug", "routes/hotel.tsx"),
  route("checkout", "routes/checkout.tsx"),
  route("bookings", "routes/bookings.tsx"),
  route("bookings/:ref", "routes/booking.tsx"),
  route("partners", "routes/partners.tsx"),
] satisfies RouteConfig;
