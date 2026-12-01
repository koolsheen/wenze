import type { Booking } from "@roomi/shared";

/**
 * Bookings live in localStorage until Roomi has accounts and a bookings API.
 * Every function is safe to call on the server (it just returns nothing).
 */
const KEY = "roomi.bookings.v1";

export function loadBookings(): Booking[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Booking[]) : [];
  } catch {
    return [];
  }
}

function save(list: Booking[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* storage full or blocked: the confirmation page still shows the booking */
  }
}

export function saveBooking(b: Booking) {
  save([b, ...loadBookings().filter((x) => x.reference !== b.reference)]);
}

export function cancelBooking(reference: string) {
  save(loadBookings().map((b) => (b.reference === reference ? { ...b, status: "cancelled" } : b)));
}
