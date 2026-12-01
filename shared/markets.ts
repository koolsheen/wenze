import type {
  City,
  Country,
  CountryCode,
  PaymentMethod,
  PaymentMethodId,
} from "./types";

export const COUNTRIES: Record<CountryCode, Country> = {
  CD: {
    code: "CD",
    name: { en: "DR Congo", fr: "RD Congo" },
    // Hotels in the DRC mostly quote in US dollars; guests can view in francs.
    defaultCurrency: "USD",
    displayCurrencies: ["USD", "CDF"],
    defaultLang: "fr",
    phonePrefix: "+243",
    paymentMethods: ["mpesa", "orange_money", "airtel_money", "afrimoney", "card", "pay_at_hotel"],
  },
  ZA: {
    code: "ZA",
    name: { en: "South Africa", fr: "Afrique du Sud" },
    defaultCurrency: "ZAR",
    displayCurrencies: ["ZAR", "USD"],
    defaultLang: "en",
    phonePrefix: "+27",
    paymentMethods: ["card", "instant_eft", "snapscan", "pay_at_hotel"],
  },
};

export const PAYMENT_METHODS: Record<PaymentMethodId, PaymentMethod> = {
  card: { id: "card", label: "Visa / Mastercard", kind: "card" },
  mpesa: { id: "mpesa", label: "M-Pesa", kind: "mobile_money" },
  orange_money: { id: "orange_money", label: "Orange Money", kind: "mobile_money" },
  airtel_money: { id: "airtel_money", label: "Airtel Money", kind: "mobile_money" },
  afrimoney: { id: "afrimoney", label: "Afrimoney", kind: "mobile_money" },
  instant_eft: { id: "instant_eft", label: "Instant EFT", kind: "bank" },
  snapscan: { id: "snapscan", label: "SnapScan", kind: "qr" },
  pay_at_hotel: { id: "pay_at_hotel", label: "Pay at the hotel", kind: "at_hotel" },
};

export const CITIES: City[] = [
  {
    id: "kinshasa",
    country: "CD",
    name: { en: "Kinshasa", fr: "Kinshasa" },
    tagline: { en: "Pools and quiet rooms by the river", fr: "Piscines et chambres calmes au bord du fleuve" },
    lat: -4.3217,
    lng: 15.3125,
    zoom: 12,
    palette: ["#0E7C66", "#F4A340"],
  },
  {
    id: "lubumbashi",
    country: "CD",
    name: { en: "Lubumbashi", fr: "Lubumbashi" },
    tagline: { en: "A calm room between meetings", fr: "Une chambre au calme entre deux réunions" },
    lat: -11.6609,
    lng: 27.4794,
    zoom: 13,
    palette: ["#B5532B", "#F2C14E"],
  },
  {
    id: "johannesburg",
    country: "ZA",
    name: { en: "Johannesburg", fr: "Johannesburg" },
    tagline: { en: "Sandton and Rosebank, by the hour", fr: "Sandton et Rosebank, à l'heure" },
    lat: -26.1076,
    lng: 28.0567,
    zoom: 12,
    palette: ["#1F3A5F", "#E07A5F"],
  },
  {
    id: "cape-town",
    country: "ZA",
    name: { en: "Cape Town", fr: "Le Cap" },
    tagline: { en: "Rooftop pools under the mountain", fr: "Piscines sur les toits, face à la montagne" },
    lat: -33.9249,
    lng: 18.4241,
    zoom: 12,
    palette: ["#2A7F9E", "#F6D186"],
  },
  {
    id: "durban",
    country: "ZA",
    name: { en: "Durban", fr: "Durban" },
    tagline: { en: "Beachfront day passes in Umhlanga", fr: "Accès à la journée face à la mer à Umhlanga" },
    lat: -29.7275,
    lng: 31.0849,
    zoom: 12,
    palette: ["#127A8A", "#FFB26B"],
  },
];

export function getCity(id: string | undefined | null): City | undefined {
  return CITIES.find((c) => c.id === id);
}

export function citiesIn(country: CountryCode): City[] {
  return CITIES.filter((c) => c.country === country);
}

export function paymentMethodsFor(country: CountryCode): PaymentMethod[] {
  return COUNTRIES[country].paymentMethods.map((id) => PAYMENT_METHODS[id]);
}
