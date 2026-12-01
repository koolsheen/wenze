import { SAMPLE_HOTELS } from "./data/hotels";
import { addHours, todayISO } from "./dates";
import { convert } from "./currency";
import type { Hotel, Offer, OfferKind, SearchQuery, SlotAvailability } from "./types";

/**
 * Data access for hotels. Today this reads the SAMPLE_HOTELS list; when the
 * Roomi API exists, keep these signatures and swap the bodies for fetch calls.
 */

export function allHotels(): Hotel[] {
  return SAMPLE_HOTELS;
}

export function getHotelBySlug(slug: string | undefined): Hotel | undefined {
  return SAMPLE_HOTELS.find((h) => h.slug === slug);
}

export function getHotelById(id: string | undefined): Hotel | undefined {
  return SAMPLE_HOTELS.find((h) => h.id === id);
}

export function getOffer(hotel: Hotel, offerId: string | undefined): Offer | undefined {
  return hotel.offers.find((o) => o.id === offerId);
}

/** The cheapest offer of a given kind (or of any kind). */
export function fromPrice(hotel: Hotel, kind: OfferKind | "all" = "all"): Offer | undefined {
  const offers = hotel.offers.filter((o) => kind === "all" || o.kind === kind);
  return offers.sort((a, b) => a.price - b.price)[0];
}

export function searchHotels(q: SearchQuery): Hotel[] {
  const kind = q.kind ?? "all";
  let list = SAMPLE_HOTELS.filter((h) => !q.cityId || h.cityId === q.cityId);
  list = list.filter((h) => h.offers.some((o) => kind === "all" || o.kind === kind));
  if (q.guests) {
    list = list.filter((h) => h.offers.some((o) => o.maxGuests >= (q.guests ?? 1)));
  }
  if (q.maxPrice) {
    // maxPrice is expressed in USD so it works across currencies.
    list = list.filter((h) => {
      const offer = fromPrice(h, kind);
      return offer ? convert(offer.price, h.currency, "USD") <= (q.maxPrice ?? Infinity) : false;
    });
  }
  const sort = q.sort ?? "recommended";
  const priceUSD = (h: Hotel) => {
    const o = fromPrice(h, kind);
    return o ? convert(o.price, h.currency, "USD") : Infinity;
  };
  return [...list].sort((a, b) => {
    if (sort === "price") return priceUSD(a) - priceUSD(b);
    if (sort === "rating") return b.rating - a.rating;
    // "Recommended": rating weighted by review volume.
    return b.rating * Math.log10(b.reviewCount + 10) - a.rating * Math.log10(a.reviewCount + 10);
  });
}

/** Small deterministic hash so sample availability is stable per slot and day. */
function hash(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * SAMPLE availability. Roughly one slot in five is sold out, and past dates
 * have nothing. Replace with the partner API's inventory.
 */
export function slotAvailability(hotel: Hotel, offer: Offer, date: string): SlotAvailability[] {
  const past = date < todayISO();
  return offer.slots.map((start) => {
    const h = hash(`${hotel.id}:${offer.id}:${date}:${start}`);
    const soldOut = past || h % 5 === 0;
    return {
      start,
      end: addHours(start, offer.durationHours),
      available: !soldOut,
      left: soldOut ? 0 : 1 + (h % 6),
    };
  });
}

export function hasAvailability(hotel: Hotel, date: string, kind: OfferKind | "all" = "all"): boolean {
  return hotel.offers
    .filter((o) => kind === "all" || o.kind === kind)
    .some((o) => slotAvailability(hotel, o, date).some((s) => s.available));
}

export function discountPercent(offer: Offer): number | undefined {
  if (!offer.nightPrice || offer.nightPrice <= offer.price) return undefined;
  return Math.round((1 - offer.price / offer.nightPrice) * 100);
}
