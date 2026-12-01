import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Booking } from "@roomi/shared";

/** Bookings are stored on the phone until Roomi accounts and a bookings API exist. */
const KEY = "roomi.bookings.v1";

export async function loadBookings(): Promise<Booking[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Booking[]) : [];
  } catch {
    return [];
  }
}

export async function saveBooking(b: Booking) {
  const list = await loadBookings();
  await AsyncStorage.setItem(KEY, JSON.stringify([b, ...list.filter((x) => x.reference !== b.reference)]));
}

export async function cancelBooking(reference: string) {
  const list = await loadBookings();
  await AsyncStorage.setItem(KEY, JSON.stringify(list.map((b) => (b.reference === reference ? { ...b, status: "cancelled" } : b))));
}
