/**
 * Back office roles and permissions. Plain TypeScript with no runtime
 * dependencies, so the same rules can run in the browser today and on the
 * Roomi API once it exists (the server must enforce them; the UI only hides
 * what a role cannot do).
 */
import type { Booking, Hotel } from "../types";

export type Role = "admin" | "staff" | "owner";

export const ROLES: Role[] = ["admin", "staff", "owner"];

export type Permission =
  /** See every hotel and every booking on the platform. */
  | "platform.viewAll"
  | "bookings.manage"
  | "hotels.create"
  | "hotels.edit"
  | "hotels.delete"
  /** Approve or reject a hotel an owner submitted, and publish or pause any hotel. */
  | "hotels.review"
  | "availability.manage"
  | "users.manage";

/**
 * Admin: everything.
 * Staff: Roomi operations team. Sees and runs every hotel and booking, reviews
 *   owner submissions, but cannot manage accounts or delete hotels.
 * Owner: a hotel partner. Only their own hotels and the bookings for them.
 */
export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  admin: [
    "platform.viewAll",
    "bookings.manage",
    "hotels.create",
    "hotels.edit",
    "hotels.delete",
    "hotels.review",
    "availability.manage",
    "users.manage",
  ],
  staff: ["platform.viewAll", "bookings.manage", "hotels.create", "hotels.edit", "hotels.review", "availability.manage"],
  owner: ["bookings.manage", "hotels.create", "hotels.edit", "availability.manage"],
};

export interface BackOfficeUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  /** Hotels an owner runs. Ignored for admin and staff, who see every hotel. */
  hotelIds: string[];
  active: boolean;
}

export function can(user: BackOfficeUser | null | undefined, permission: Permission): boolean {
  if (!user || !user.active) return false;
  return ROLE_PERMISSIONS[user.role].includes(permission);
}

/** Whether the user may see and work on this hotel. */
export function canAccessHotel(user: BackOfficeUser | null | undefined, hotelId: string): boolean {
  if (!user || !user.active) return false;
  if (can(user, "platform.viewAll")) return true;
  return user.hotelIds.includes(hotelId);
}

/** The user may change this hotel's details, rooms and availability. */
export function canEditHotel(user: BackOfficeUser | null | undefined, hotelId: string): boolean {
  return can(user, "hotels.edit") && canAccessHotel(user, hotelId);
}

export function visibleHotels<H extends Pick<Hotel, "id">>(user: BackOfficeUser | null | undefined, hotels: H[]): H[] {
  return hotels.filter((h) => canAccessHotel(user, h.id));
}

export function visibleBookings<B extends Pick<Booking, "hotelId">>(user: BackOfficeUser | null | undefined, bookings: B[]): B[] {
  return bookings.filter((b) => canAccessHotel(user, b.hotelId));
}

/**
 * Where a hotel stands in the back office. Owners create hotels as drafts and
 * submit them; staff or admin publish them. Only "live" hotels take bookings.
 */
export type HotelStatus = "draft" | "pending" | "live" | "paused" | "rejected";

export const HOTEL_STATUSES: HotelStatus[] = ["draft", "pending", "live", "paused", "rejected"];

/** Status changes a user may make to a hotel from its current status. */
export function allowedHotelTransitions(
  user: BackOfficeUser | null | undefined,
  hotelId: string,
  from: HotelStatus,
): HotelStatus[] {
  if (!canAccessHotel(user, hotelId)) return [];
  if (can(user, "hotels.review")) {
    return HOTEL_STATUSES.filter((s) => s !== from && s !== "draft");
  }
  if (!canEditHotel(user, hotelId)) return [];
  // Owners submit for review, and once published may pause and resume sales.
  switch (from) {
    case "draft":
    case "rejected":
      return ["pending"];
    case "pending":
      return ["draft"];
    case "live":
      return ["paused"];
    case "paused":
      return ["live"];
  }
}
