/**
 * Availability set in the back office: a hotel can close a whole day, close
 * single time slots, or change how many rooms it sells per slot.
 */
import type { SlotAvailability } from "../types";

export interface AvailabilityRule {
  hotelId: string;
  offerId: string;
  date: string; // YYYY-MM-DD
  /** The whole day is closed for this offer. */
  closed?: boolean;
  /** Start times ("HH:MM") that are closed on this date. */
  closedSlots?: string[];
}

export interface OfferInventory {
  hotelId: string;
  offerId: string;
  /** Rooms or passes sold per time slot. */
  unitsPerSlot: number;
  /** Offers can be switched off without deleting them. */
  active: boolean;
}

export function findRule(rules: AvailabilityRule[], hotelId: string, offerId: string, date: string) {
  return rules.find((r) => r.hotelId === hotelId && r.offerId === offerId && r.date === date);
}

export function isSlotOpen(rules: AvailabilityRule[], hotelId: string, offerId: string, date: string, start: string): boolean {
  const rule = findRule(rules, hotelId, offerId, date);
  if (!rule) return true;
  if (rule.closed) return false;
  return !(rule.closedSlots ?? []).includes(start);
}

/** Apply back office rules and inventory on top of the base availability. */
export function applyAvailability(
  base: SlotAvailability[],
  opts: {
    rules: AvailabilityRule[];
    hotelId: string;
    offerId: string;
    date: string;
    inventory?: OfferInventory;
    /** Bookings already taken per start time. */
    booked?: Record<string, number>;
  },
): SlotAvailability[] {
  const { rules, hotelId, offerId, date, inventory, booked = {} } = opts;
  return base.map((slot) => {
    if (inventory && !inventory.active) return { ...slot, available: false, left: 0 };
    if (!isSlotOpen(rules, hotelId, offerId, date, slot.start)) return { ...slot, available: false, left: 0 };
    if (!inventory) return slot;
    const left = Math.max(0, inventory.unitsPerSlot - (booked[slot.start] ?? 0));
    return { ...slot, available: left > 0, left };
  });
}

/** Toggle one slot, returning the new list of rules. */
export function toggleSlot(rules: AvailabilityRule[], hotelId: string, offerId: string, date: string, start: string): AvailabilityRule[] {
  const existing = findRule(rules, hotelId, offerId, date);
  const others = rules.filter((r) => r !== existing);
  const closedSlots = new Set(existing?.closedSlots ?? []);
  if (closedSlots.has(start)) closedSlots.delete(start);
  else closedSlots.add(start);
  const next: AvailabilityRule = { hotelId, offerId, date, closed: existing?.closed, closedSlots: [...closedSlots].sort() };
  return isEmpty(next) ? others : [...others, next];
}

/** Close or reopen a whole day. */
export function setDayClosed(
  rules: AvailabilityRule[],
  hotelId: string,
  offerId: string,
  date: string,
  closed: boolean,
): AvailabilityRule[] {
  const existing = findRule(rules, hotelId, offerId, date);
  const others = rules.filter((r) => r !== existing);
  const next: AvailabilityRule = { hotelId, offerId, date, closed, closedSlots: closed ? [] : existing?.closedSlots ?? [] };
  return isEmpty(next) ? others : [...others, next];
}

function isEmpty(r: AvailabilityRule) {
  return !r.closed && (r.closedSlots ?? []).length === 0;
}
