import { addHours } from "./dates";
import type { Booking, GuestDetails, Hotel, Offer, PaymentMethodId } from "./types";

/** Roomi's service fee, added on top of the hotel price. */
export const SERVICE_FEE_RATE = 0.05;

export function priceBreakdown(offer: Offer) {
  const subtotal = offer.price;
  // Whole units keep totals simple to pay by mobile money and at reception.
  const serviceFee = Math.round(subtotal * SERVICE_FEE_RATE);
  return { subtotal, serviceFee, total: subtotal + serviceFee };
}

const REF_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function makeReference(random: () => number = Math.random): string {
  let ref = "RM-";
  for (let i = 0; i < 6; i++) ref += REF_ALPHABET[Math.floor(random() * REF_ALPHABET.length)];
  return ref;
}

export type GuestErrors = Partial<Record<keyof GuestDetails, "required" | "invalid">>;

export function validateGuest(g: GuestDetails): GuestErrors {
  const errors: GuestErrors = {};
  if (!g.firstName.trim()) errors.firstName = "required";
  if (!g.lastName.trim()) errors.lastName = "required";
  if (!g.email.trim()) errors.email = "required";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(g.email.trim())) errors.email = "invalid";
  const digits = g.phone.replace(/[^\d]/g, "");
  if (!digits) errors.phone = "required";
  else if (digits.length < 9 || digits.length > 15) errors.phone = "invalid";
  return errors;
}

export function createBooking(input: {
  hotel: Hotel;
  offer: Offer;
  date: string;
  slot: string;
  guests: number;
  guest: GuestDetails;
  paymentMethod: PaymentMethodId;
}): Booking {
  const { subtotal, serviceFee, total } = priceBreakdown(input.offer);
  return {
    reference: makeReference(),
    hotelId: input.hotel.id,
    offerId: input.offer.id,
    date: input.date,
    slot: input.slot,
    endTime: addHours(input.slot, input.offer.durationHours),
    guests: input.guests,
    guest: input.guest,
    paymentMethod: input.paymentMethod,
    currency: input.hotel.currency,
    subtotal,
    serviceFee,
    total,
    // Pay-at-hotel bookings are confirmed straight away; online payments are
    // simulated as successful until a payment provider is connected.
    status: "confirmed",
    createdAt: new Date().toISOString(),
  };
}
