import {
  SAMPLE_HOTELS,
  addDays,
  allowedHotelTransitions,
  can,
  canAccessHotel,
  canEditHotel,
  createBooking,
  todayISO,
  type AvailabilityRule,
  type BackOfficeUser,
  type Booking,
  type Hotel,
  type HotelStatus,
  type Offer,
  type PaymentMethodId,
} from "@roomi/shared";
import { loadBookings as loadGuestBookings, cancelBooking as cancelGuestBooking } from "~/lib/bookingsStore";

/**
 * Back office data, kept in localStorage until the Roomi API exists. Every
 * mutation checks the signed-in user's permissions with the shared rules, so
 * the same checks can move to the server unchanged. Browser-side checks only
 * shape the UI: they are not security on their own.
 */

export interface ManagedOffer extends Offer {
  /** Rooms or passes sold per time slot. */
  unitsPerSlot: number;
  /** False takes the offer off sale without deleting it. */
  active: boolean;
}

export interface ManagedHotel extends Omit<Hotel, "sample" | "offers"> {
  sample: boolean;
  status: HotelStatus;
  offers: ManagedOffer[];
  updatedAt: string;
}

export interface ManagedBooking extends Booking {
  arrivedAt?: string;
  /** "website" bookings were made on the guest site in this browser. */
  source: "demo" | "website";
}

export interface BackOfficeState {
  version: 1;
  users: BackOfficeUser[];
  hotels: ManagedHotel[];
  rules: AvailabilityRule[];
  bookings: ManagedBooking[];
}

const KEY = "roomi.backoffice.v1";
const SESSION_KEY = "roomi.backoffice.session";

export const DEMO_USERS: BackOfficeUser[] = [
  { id: "u-admin", name: "Amina Kabongo", email: "admin@roomi.example", role: "admin", hotelIds: [], active: true },
  { id: "u-staff", name: "Joseph Mbuyi", email: "staff@roomi.example", role: "staff", hotelIds: [], active: true },
  {
    id: "u-owner-kin",
    name: "Grace Ilunga",
    email: "grace@owner.example",
    role: "owner",
    hotelIds: ["h-kin-1", "h-kin-2"],
    active: true,
  },
  { id: "u-owner-cpt", name: "Pieter Botha", email: "pieter@owner.example", role: "owner", hotelIds: ["h-cpt-1"], active: true },
];

const GUEST_NAMES = [
  ["Patrick", "Mukendi"],
  ["Sarah", "Nkosi"],
  ["Didier", "Kasongo"],
  ["Thandi", "Dlamini"],
  ["Chantal", "Mwamba"],
  ["Lerato", "Mokoena"],
  ["Jean", "Tshibanda"],
  ["Naledi", "Khumalo"],
  ["Esther", "Kabila"],
  ["Sipho", "Ndlovu"],
];

/** Small seeded random so the demo bookings are the same on every load. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

function toManagedHotel(h: Hotel): ManagedHotel {
  return {
    ...h,
    sample: true,
    status: "live",
    offers: h.offers.map((o) => ({ ...o, unitsPerSlot: 6, active: true })),
    updatedAt: new Date(0).toISOString(),
  };
}

function demoBookings(): ManagedBooking[] {
  const rand = seeded(42);
  const today = todayISO();
  const methods: PaymentMethodId[] = ["mpesa", "card", "orange_money", "pay_at_hotel"];
  const out: ManagedBooking[] = [];
  for (let i = 0; i < 70; i++) {
    const hotel = SAMPLE_HOTELS[Math.floor(rand() * SAMPLE_HOTELS.length)];
    const offer = hotel.offers[Math.floor(rand() * hotel.offers.length)];
    const date = addDays(today, Math.floor(rand() * 35) - 20);
    const slot = offer.slots[Math.floor(rand() * offer.slots.length)];
    const [firstName, lastName] = GUEST_NAMES[Math.floor(rand() * GUEST_NAMES.length)];
    const b = createBooking({
      hotel,
      offer,
      date,
      slot,
      guests: 1 + Math.floor(rand() * Math.min(2, offer.maxGuests)),
      guest: {
        firstName,
        lastName,
        email: `${firstName.toLowerCase()}@guest.example`,
        phone: hotel.currency === "ZAR" ? "+27 82 000 0000" : "+243 81 000 0000",
      },
      paymentMethod: methods[Math.floor(rand() * methods.length)],
    });
    // createBooking uses Math.random for the reference; keep demo ones stable.
    b.reference = `RM-D${String(i).padStart(4, "0")}`;
    const roll = rand();
    if (roll < 0.1) b.status = "cancelled";
    else if (roll < 0.15 && date >= today) b.status = "pending_payment";
    b.createdAt = new Date(`${addDays(date, -Math.floor(rand() * 5) - 1)}T10:00:00Z`).toISOString();
    out.push({ ...b, source: "demo", arrivedAt: date < today && b.status === "confirmed" && roll > 0.3 ? b.createdAt : undefined });
  }
  return out;
}

export function seedState(): BackOfficeState {
  return {
    version: 1,
    users: DEMO_USERS,
    hotels: SAMPLE_HOTELS.map(toManagedHotel),
    rules: [],
    bookings: demoBookings(),
  };
}

/** Pull in bookings made on the guest website in this browser. */
function mergeWebsiteBookings(state: BackOfficeState): BackOfficeState {
  const known = new Set(state.bookings.map((b) => b.reference));
  const fresh = loadGuestBookings()
    .filter((b) => !known.has(b.reference))
    .map((b): ManagedBooking => ({ ...b, source: "website" }));
  return fresh.length ? { ...state, bookings: [...fresh, ...state.bookings] } : state;
}

export function loadState(): BackOfficeState {
  let state: BackOfficeState | null = null;
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as BackOfficeState) : null;
    if (parsed?.version === 1) state = parsed;
  } catch {
    /* fall through to a fresh seed */
  }
  return mergeWebsiteBookings(state ?? seedState());
}

export function saveState(state: BackOfficeState) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage full or blocked */
  }
}

export function resetState(): BackOfficeState {
  const s = seedState();
  saveState(s);
  return mergeWebsiteBookings(s);
}

export function loadSessionUserId(): string | null {
  try {
    return window.localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

export function saveSessionUserId(id: string | null) {
  try {
    if (id) window.localStorage.setItem(SESSION_KEY, id);
    else window.localStorage.removeItem(SESSION_KEY);
  } catch {
    /* ignore */
  }
}

// ------------------------------------------------------------------ mutations
// Each returns the new state, or throws AccessError when the user may not act.

export class AccessError extends Error {}

function assert(ok: boolean) {
  if (!ok) throw new AccessError("not allowed");
}

export function displayStatus(b: ManagedBooking): "confirmed" | "pending_payment" | "cancelled" | "arrived" {
  if (b.status === "cancelled") return "cancelled";
  if (b.arrivedAt) return "arrived";
  return b.status;
}

export function setBookingStatus(
  state: BackOfficeState,
  user: BackOfficeUser,
  reference: string,
  action: "cancel" | "confirm" | "arrived",
): BackOfficeState {
  const booking = state.bookings.find((b) => b.reference === reference);
  assert(!!booking && can(user, "bookings.manage") && canAccessHotel(user, booking.hotelId));
  if (action === "cancel" && booking!.source === "website") cancelGuestBooking(reference);
  return {
    ...state,
    bookings: state.bookings.map((b) => {
      if (b.reference !== reference) return b;
      if (action === "cancel") return { ...b, status: "cancelled", arrivedAt: undefined };
      if (action === "confirm") return { ...b, status: "confirmed" };
      return { ...b, status: "confirmed", arrivedAt: new Date().toISOString() };
    }),
  };
}

function slugify(name: string, taken: Set<string>): string {
  const base =
    name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "hotel";
  let slug = base;
  for (let i = 2; taken.has(slug); i++) slug = `${base}-${i}`;
  return slug;
}

export function newHotelId(): string {
  return `h-${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`;
}

/** Create or update a hotel. New hotels start as drafts and an owner who creates one runs it. */
export function saveHotel(state: BackOfficeState, user: BackOfficeUser, hotel: ManagedHotel): BackOfficeState {
  const existing = state.hotels.find((h) => h.id === hotel.id);
  const now = new Date().toISOString();
  if (existing) {
    assert(canEditHotel(user, hotel.id));
    // Status changes go through setHotelStatus.
    const next = { ...hotel, status: existing.status, sample: existing.sample, slug: existing.slug, updatedAt: now };
    return { ...state, hotels: state.hotels.map((h) => (h.id === hotel.id ? next : h)) };
  }
  assert(can(user, "hotels.create"));
  const slug = slugify(hotel.name, new Set(state.hotels.map((h) => h.slug)));
  const created: ManagedHotel = { ...hotel, slug, sample: false, status: "draft", updatedAt: now };
  const users =
    user.role === "owner"
      ? state.users.map((u) => (u.id === user.id ? { ...u, hotelIds: [...u.hotelIds, hotel.id] } : u))
      : state.users;
  return { ...state, users, hotels: [created, ...state.hotels] };
}

export function setHotelStatus(state: BackOfficeState, user: BackOfficeUser, hotelId: string, to: HotelStatus): BackOfficeState {
  const hotel = state.hotels.find((h) => h.id === hotelId);
  assert(!!hotel && allowedHotelTransitions(user, hotelId, hotel.status).includes(to));
  return { ...state, hotels: state.hotels.map((h) => (h.id === hotelId ? { ...h, status: to, updatedAt: new Date().toISOString() } : h)) };
}

export function deleteHotel(state: BackOfficeState, user: BackOfficeUser, hotelId: string): BackOfficeState {
  assert(can(user, "hotels.delete"));
  return {
    ...state,
    hotels: state.hotels.filter((h) => h.id !== hotelId),
    rules: state.rules.filter((r) => r.hotelId !== hotelId),
    users: state.users.map((u) => ({ ...u, hotelIds: u.hotelIds.filter((id) => id !== hotelId) })),
  };
}

export function setRules(state: BackOfficeState, user: BackOfficeUser, hotelId: string, rules: AvailabilityRule[]): BackOfficeState {
  assert(can(user, "availability.manage") && canEditHotel(user, hotelId));
  // Only rules for this hotel may change.
  const mine = rules.filter((r) => r.hotelId === hotelId);
  return { ...state, rules: [...state.rules.filter((r) => r.hotelId !== hotelId), ...mine] };
}

export function updateOffer(
  state: BackOfficeState,
  user: BackOfficeUser,
  hotelId: string,
  offerId: string,
  patch: Partial<Pick<ManagedOffer, "unitsPerSlot" | "active">>,
): BackOfficeState {
  assert(can(user, "availability.manage") && canEditHotel(user, hotelId));
  return {
    ...state,
    hotels: state.hotels.map((h) =>
      h.id === hotelId ? { ...h, offers: h.offers.map((o) => (o.id === offerId ? { ...o, ...patch } : o)) } : h,
    ),
  };
}

export type UserError = "emailTaken" | "self" | "ownerNeedsHotel" | "lastAdmin" | "required";

export function validateUser(state: BackOfficeState, actor: BackOfficeUser, u: BackOfficeUser): UserError | null {
  if (!u.name.trim() || !u.email.trim()) return "required";
  const email = u.email.trim().toLowerCase();
  if (state.users.some((x) => x.id !== u.id && x.email.toLowerCase() === email)) return "emailTaken";
  if (u.id === actor.id && (u.role !== actor.role || !u.active)) return "self";
  if (u.role === "owner" && u.hotelIds.length === 0) return "ownerNeedsHotel";
  const admins = state.users.filter((x) => x.id !== u.id && x.role === "admin" && x.active).length;
  if (admins === 0 && (u.role !== "admin" || !u.active)) return "lastAdmin";
  return null;
}

export function saveUser(state: BackOfficeState, actor: BackOfficeUser, u: BackOfficeUser): BackOfficeState {
  assert(can(actor, "users.manage"));
  const clean = { ...u, email: u.email.trim(), name: u.name.trim(), hotelIds: u.role === "owner" ? u.hotelIds : [] };
  const exists = state.users.some((x) => x.id === u.id);
  return { ...state, users: exists ? state.users.map((x) => (x.id === u.id ? clean : x)) : [...state.users, clean] };
}

/** Bookings taken per start time for one offer on one date. */
export function bookedBySlot(state: BackOfficeState, hotelId: string, offerId: string, date: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const b of state.bookings) {
    if (b.hotelId === hotelId && b.offerId === offerId && b.date === date && b.status !== "cancelled") {
      out[b.slot] = (out[b.slot] ?? 0) + 1;
    }
  }
  return out;
}
