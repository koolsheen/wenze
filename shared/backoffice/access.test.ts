import { describe, expect, it } from "vitest";
import {
  allowedHotelTransitions,
  can,
  canAccessHotel,
  canEditHotel,
  visibleBookings,
  visibleHotels,
  type BackOfficeUser,
} from "./access";
import { applyAvailability, isSlotOpen, setDayClosed, toggleSlot } from "./availability";
import { BO_MESSAGES } from "./i18n";

const admin: BackOfficeUser = { id: "a", name: "A", email: "a@x", role: "admin", hotelIds: [], active: true };
const staff: BackOfficeUser = { id: "s", name: "S", email: "s@x", role: "staff", hotelIds: [], active: true };
const owner: BackOfficeUser = { id: "o", name: "O", email: "o@x", role: "owner", hotelIds: ["h1"], active: true };
const hotels = [{ id: "h1" }, { id: "h2" }];
const bookings = [{ hotelId: "h1" }, { hotelId: "h2" }, { hotelId: "h1" }];

describe("roles", () => {
  it("admin can do everything", () => {
    expect(can(admin, "users.manage")).toBe(true);
    expect(can(admin, "hotels.delete")).toBe(true);
    expect(visibleHotels(admin, hotels)).toHaveLength(2);
  });

  it("staff sees everything but cannot manage users or delete hotels", () => {
    expect(visibleBookings(staff, bookings)).toHaveLength(3);
    expect(can(staff, "hotels.review")).toBe(true);
    expect(can(staff, "users.manage")).toBe(false);
    expect(can(staff, "hotels.delete")).toBe(false);
  });

  it("owner sees only their own hotels and bookings", () => {
    expect(visibleHotels(owner, hotels).map((h) => h.id)).toEqual(["h1"]);
    expect(visibleBookings(owner, bookings)).toHaveLength(2);
    expect(canAccessHotel(owner, "h2")).toBe(false);
    expect(canEditHotel(owner, "h1")).toBe(true);
    expect(canEditHotel(owner, "h2")).toBe(false);
    expect(can(owner, "hotels.create")).toBe(true);
    expect(can(owner, "hotels.review")).toBe(false);
    expect(can(owner, "users.manage")).toBe(false);
  });

  it("disabled accounts can do nothing", () => {
    const off = { ...admin, active: false };
    expect(can(off, "platform.viewAll")).toBe(false);
    expect(visibleHotels(off, hotels)).toHaveLength(0);
  });

  it("owners submit for review and only pause or resume once live", () => {
    expect(allowedHotelTransitions(owner, "h1", "draft")).toEqual(["pending"]);
    expect(allowedHotelTransitions(owner, "h1", "pending")).toEqual(["draft"]);
    expect(allowedHotelTransitions(owner, "h1", "live")).toEqual(["paused"]);
    expect(allowedHotelTransitions(owner, "h2", "live")).toEqual([]);
    expect(allowedHotelTransitions(staff, "h2", "pending")).toContain("live");
    expect(allowedHotelTransitions(staff, "h2", "pending")).toContain("rejected");
  });
});

describe("availability", () => {
  const base = [
    { start: "09:00", end: "13:00", available: true, left: 3 },
    { start: "12:00", end: "16:00", available: true, left: 3 },
  ];
  const at = { hotelId: "h1", offerId: "o1", date: "2027-01-10" };

  it("closes and reopens single slots", () => {
    let rules = toggleSlot([], at.hotelId, at.offerId, at.date, "09:00");
    expect(isSlotOpen(rules, at.hotelId, at.offerId, at.date, "09:00")).toBe(false);
    expect(isSlotOpen(rules, at.hotelId, at.offerId, at.date, "12:00")).toBe(true);
    rules = toggleSlot(rules, at.hotelId, at.offerId, at.date, "09:00");
    expect(rules).toEqual([]);
  });

  it("closes whole days", () => {
    const rules = setDayClosed([], at.hotelId, at.offerId, at.date, true);
    expect(applyAvailability(base, { rules, ...at }).every((s) => !s.available)).toBe(true);
    expect(setDayClosed(rules, at.hotelId, at.offerId, at.date, false)).toEqual([]);
  });

  it("counts rooms left from inventory and bookings", () => {
    const out = applyAvailability(base, {
      rules: [],
      ...at,
      inventory: { hotelId: "h1", offerId: "o1", unitsPerSlot: 2, active: true },
      booked: { "09:00": 2, "12:00": 1 },
    });
    expect(out.map((s) => [s.available, s.left])).toEqual([
      [false, 0],
      [true, 1],
    ]);
  });
});

describe("back office copy", () => {
  it("has every English key in French, none empty", () => {
    for (const [k, v] of Object.entries(BO_MESSAGES.en)) {
      expect(BO_MESSAGES.fr[k as keyof typeof BO_MESSAGES.fr], k).toBeTruthy();
      expect(v).toBeTruthy();
    }
  });
});
