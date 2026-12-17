# Roomi

Book hotel rooms, pools, spas and quiet workspaces **by the hour, during the day**.
Launching in **DR Congo** (Kinshasa, Lubumbashi) and **South Africa** (Johannesburg, Cape Town, Durban).

This repo holds the Roomi website (React Router 7 on Cloudflare Workers), the
iOS and Android app (Expo, in `mobile/`), and the shared booking logic both use.

## What's here

| Path | What it is |
| --- | --- |
| `shared/` | Plain TypeScript used by web and mobile: types, markets and cities, currencies, French/English copy, search, sample availability, pricing and booking. No dependencies. |
| `shared/data/hotels.ts` | **Sample hotels.** All fictional, for building and demoing before the partner API exists. |
| `app/` | The website: home, search with list and map, hotel page with time slots, checkout, confirmation, my bookings, partner page. |
| `workers/app.ts` | Cloudflare Worker entry. |
| `mobile/` | iOS and Android app (Expo + Expo Router) using the same `shared/` core. See `mobile/README.md`. |

## Booking flow

1. **Search** a city, date and experience (day room, pool, spa, workspace).
2. **Results** as cards plus a map with price pins. Sort by recommended, price or rating.
3. **Hotel page**: pick a date from the strip, then a time slot on an offer. Sold-out and "2 left" states are shown.
4. **Checkout**: guest details and a payment method for the hotel's country
   (DRC: M-Pesa, Orange Money, Airtel Money, Afrimoney, card, pay at hotel; South Africa: card, Instant EFT, SnapScan, pay at hotel).
5. **Confirmation** with a booking code (`RM-XXXXXX`), directions and cancel.

## Markets, language and currency

- French and English throughout (`shared/i18n.ts`). French is the default for visitors from the DRC or with a French browser.
- Prices are stored and charged in the hotel's currency (USD in the DRC, ZAR in South Africa).
  Guests can view prices in their local currency (default), USD, CDF or ZAR.
  The exchange rates in `shared/currency.ts` are **sample values**.
- Money and dates are formatted by hand in `shared/` so the server, browsers and phones always render the same text.

## Not real yet (demo mode)

- Hotels, availability and exchange rates are sample data.
- Payment is simulated; no money moves. `app/routes/checkout.tsx` marks where a payment provider plugs in.
- Bookings are stored in the browser (`localStorage`) until accounts and a bookings API exist.
- Hotel images are illustrated placeholders until partners upload photos.
- Map tiles come from the public OpenStreetMap server, which is fine for development but should move to a paid tile provider before launch.

## Develop

```bash
npm install
npm run dev        # http://localhost:5173
npm run typecheck
npm run build
npm run deploy     # Cloudflare Workers via wrangler
```

## Back office (`/admin`)

English and French, with three roles defined in `shared/backoffice/access.ts`:

- **Admin**: everything, including user accounts and deleting hotels.
- **Staff**: Roomi operations. Every hotel and booking, reviews and publishes hotels owners submit. No user accounts, no deleting hotels.
- **Hotel owner**: only their own hotels. Sees those bookings, adds hotels (published after review), edits rooms and prices, opens and closes time slots and days.

It is a demo until the Roomi API exists: data lives in the browser's localStorage and sign-in picks a demo account without a password. The permission rules are plain TypeScript so the server can enforce the same ones. Run `npm test` for the unit tests.
