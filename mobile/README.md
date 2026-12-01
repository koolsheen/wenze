# Roomi mobile app (iOS and Android)

Expo (SDK 58) + Expo Router app for booking hotel day rooms, pools, spas and workspaces.
It imports the same booking core as the website from `../shared` (types, French/English copy,
currencies, sample hotels, search, availability, pricing), so both stay in step.

## Screens

- **Search tab**: city, date and experience pickers, cities, guests' favourites, how it works.
- **Results**: list with experience filters and sorting, or a map with price pins.
- **Hotel**: date strip, offers with time slots, guest count, sticky Book bar, map.
- **Checkout**: guest details, payment methods for the hotel's country (M-Pesa, Orange Money, Airtel Money, Afrimoney, card or pay at hotel in the DRC; card, Instant EFT, SnapScan or pay at hotel in South Africa).
- **Confirmation**: booking code, directions in Apple/Google Maps, cancel.
- **My bookings tab** and **Account tab** (language and display currency).

Language follows the phone (French for French phones or DRC region), and can be changed in Account.

## Run it

```bash
cd mobile
npm install
npx expo start        # scan the QR code with Expo Go, or press i / a for a simulator
npm run typecheck
```

Build store binaries with EAS: `npx eas-cli@latest build --platform all`.
Bundle IDs are `com.roomi.app` on both platforms; change them in `app.json` before the first store build if you own a different domain.

## Demo mode

Hotels, availability and exchange rates are sample data, payments are simulated, and bookings
are stored on the phone with AsyncStorage until Roomi has accounts and an API.
Android maps need a Google Maps API key in `app.json` (`android.config.googleMaps.apiKey`) for store builds.
