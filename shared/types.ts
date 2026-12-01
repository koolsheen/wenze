/**
 * Roomi domain model, shared by the website (app/) and the mobile app (mobile/).
 * Keep this file free of runtime dependencies so both bundlers can import it.
 */

export type Lang = "en" | "fr";
export type CurrencyCode = "USD" | "CDF" | "ZAR";
export type CountryCode = "CD" | "ZA";

/** A string translated into every supported language. */
export type Localized = Record<Lang, string>;

export type OfferKind = "dayroom" | "pool" | "spa" | "workspace";

export type AmenityKey =
  | "wifi"
  | "pool"
  | "spa"
  | "gym"
  | "parking"
  | "restaurant"
  | "bar"
  | "aircon"
  | "generator"
  | "shuttle"
  | "garden"
  | "beach"
  | "towels"
  | "breakfast"
  | "lunch"
  | "massage"
  | "sauna"
  | "desk";

export type PaymentMethodId =
  | "card"
  | "mpesa"
  | "orange_money"
  | "airtel_money"
  | "afrimoney"
  | "instant_eft"
  | "snapscan"
  | "pay_at_hotel";

export interface PaymentMethod {
  id: PaymentMethodId;
  label: string;
  /** Mobile money methods ask for a phone number instead of card details. */
  kind: "card" | "mobile_money" | "bank" | "qr" | "at_hotel";
}

export interface Country {
  code: CountryCode;
  name: Localized;
  /** Currency hotels in this market price in by default. */
  defaultCurrency: CurrencyCode;
  /** Currencies a guest may choose to display prices in. */
  displayCurrencies: CurrencyCode[];
  defaultLang: Lang;
  phonePrefix: string;
  paymentMethods: PaymentMethodId[];
}

export interface City {
  id: string;
  country: CountryCode;
  name: Localized;
  tagline: Localized;
  lat: number;
  lng: number;
  zoom: number;
  /** Two colours used to paint placeholder artwork for the city. */
  palette: [string, string];
}

export interface Offer {
  id: string;
  kind: OfferKind;
  name: Localized;
  description: Localized;
  /** Length of the stay in hours. */
  durationHours: number;
  /** Start times in the hotel's local time, "HH:MM". */
  slots: string[];
  /** Price per booking in the hotel's currency. */
  price: number;
  /** Optional "usual" overnight price, used to show the saving. */
  nightPrice?: number;
  maxGuests: number;
  includes: AmenityKey[];
}

export interface Hotel {
  id: string;
  slug: string;
  name: string;
  cityId: string;
  neighbourhood: string;
  address: string;
  stars: 2 | 3 | 4 | 5;
  rating: number;
  reviewCount: number;
  lat: number;
  lng: number;
  currency: CurrencyCode;
  amenities: AmenityKey[];
  description: Localized;
  highlights: Localized[];
  /** Two colours used to paint placeholder artwork until real photos exist. */
  palette: [string, string];
  offers: Offer[];
  /** True for every hotel in shared/data: these are made-up sample listings. */
  sample: true;
}

export interface SlotAvailability {
  start: string;
  end: string;
  available: boolean;
  /** Rooms left, shown as urgency when low. */
  left: number;
}

export interface SearchQuery {
  cityId?: string;
  date?: string; // YYYY-MM-DD
  kind?: OfferKind | "all";
  guests?: number;
  sort?: "recommended" | "price" | "rating";
  maxPrice?: number;
}

export interface GuestDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  arrivalNote?: string;
}

export type BookingStatus = "confirmed" | "pending_payment" | "cancelled";

export interface Booking {
  reference: string;
  hotelId: string;
  offerId: string;
  date: string;
  slot: string;
  endTime: string;
  guests: number;
  guest: GuestDetails;
  paymentMethod: PaymentMethodId;
  /** Amounts are in the hotel's currency, which is the charge currency. */
  currency: CurrencyCode;
  subtotal: number;
  serviceFee: number;
  total: number;
  status: BookingStatus;
  createdAt: string;
}
