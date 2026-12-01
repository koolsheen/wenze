import { router, useLocalSearchParams } from "expo-router";
import { CreditCard, Info, Landmark, QrCode, Smartphone, Store } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  COUNTRIES,
  addHours,
  createBooking,
  formatDate,
  formatMoney,
  formatTime,
  getCity,
  getHotelBySlug,
  getOffer,
  isValidISODate,
  paymentMethodsFor,
  priceBreakdown,
  slotAvailability,
  validateGuest,
  type GuestDetails,
  type GuestErrors,
  type PaymentMethod,
  type PaymentMethodId,
} from "@roomi/shared";
import { Button, KindIcon, s } from "@/components/ui";
import { saveBooking } from "@/lib/bookings";
import { usePrefs } from "@/lib/prefs";
import { colors, radius } from "@/theme";

function MethodIcon({ m, color }: { m: PaymentMethod; color: string }) {
  if (m.kind === "card") return <CreditCard size={20} color={color} />;
  if (m.kind === "mobile_money") return <Smartphone size={20} color={color} />;
  if (m.kind === "bank") return <Landmark size={20} color={color} />;
  if (m.kind === "qr") return <QrCode size={20} color={color} />;
  return <Store size={20} color={color} />;
}

export default function Checkout() {
  const p = useLocalSearchParams<{ hotel: string; offer: string; date: string; slot: string; guests: string }>();
  const { lang, money, displayCurrency, t } = usePrefs();
  const insets = useSafeAreaInsets();
  const hotel = getHotelBySlug(p.hotel);
  const offer = hotel && getOffer(hotel, p.offer);
  const guests = Number(p.guests ?? "1");
  const city = hotel && getCity(hotel.cityId);
  const country = city ? COUNTRIES[city.country] : COUNTRIES.CD;
  const methods = city ? paymentMethodsFor(city.country) : [];

  const [guest, setGuest] = useState<GuestDetails>({ firstName: "", lastName: "", email: "", phone: country.phonePrefix + " ", arrivalNote: "" });
  const [errors, setErrors] = useState<GuestErrors>({});
  const [method, setMethod] = useState<PaymentMethodId | undefined>(methods[0]?.id);
  const [submitting, setSubmitting] = useState(false);

  const valid =
    hotel && offer && isValidISODate(p.date) && p.slot && slotAvailability(hotel, offer, p.date).some((x) => x.start === p.slot && x.available) && guests >= 1 && guests <= offer.maxGuests;
  if (!valid || !method) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24 }}>
        <Text style={[s.muted, { textAlign: "center" }]}>{t("checkout.missing")}</Text>
      </View>
    );
  }

  const { subtotal, serviceFee, total } = priceBreakdown(offer);
  const charged = formatMoney(total, hotel.currency, lang);
  const selected = methods.find((m) => m.id === method)!;
  const hint = {
    card: t("checkout.cardHint"),
    mobile_money: t("checkout.mobileMoneyHint", { phone: guest.phone.trim() || country.phonePrefix }),
    bank: t("checkout.bankHint"),
    qr: t("checkout.qrHint"),
    at_hotel: t("checkout.atHotelHint"),
  }[selected.kind];

  const submit = async () => {
    const errs = validateGuest(guest);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSubmitting(true);
    // DEMO: stand-in for the payment provider (mobile money push, card, bank). Replace with the real integration.
    await new Promise((r) => setTimeout(r, 1200));
    const booking = createBooking({ hotel, offer, date: p.date, slot: p.slot, guests, guest, paymentMethod: method });
    await saveBooking(booking);
    router.dismissAll();
    router.push({ pathname: "/booking/[ref]", params: { ref: booking.reference, new: "1" } });
  };

  const field = (k: keyof GuestDetails, label: string, opts: Partial<React.ComponentProps<typeof TextInput>> = {}) => (
    <View style={{ marginTop: 12 }}>
      <Text style={st.label}>{label}</Text>
      <TextInput
        value={guest[k] ?? ""}
        onChangeText={(v) => {
          setGuest((g) => ({ ...g, [k]: v }));
          setErrors((e) => ({ ...e, [k]: undefined }));
        }}
        style={[st.input, errors[k] && { borderColor: colors.red }]}
        placeholderTextColor={colors.muted}
        {...opts}
      />
      {errors[k] && <Text style={st.error}>{errors[k] === "required" ? t("checkout.required") : t("checkout.invalid")}</Text>}
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={90}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 32 }} keyboardShouldPersistTaps="handled">
        <Text style={s.h1}>{t("checkout.title")}</Text>
        <View style={st.notice}>
          <Info size={16} color={colors.sun500} />
          <Text style={{ flex: 1, color: colors.ink, fontSize: 13 }}>{t("checkout.sampleNotice")}</Text>
        </View>

        <View style={[s.card, st.box]}>
          <Text style={st.overline}>{t("checkout.yourStay")}</Text>
          <Text style={{ fontSize: 17, fontWeight: "800", color: colors.ink, marginTop: 4 }}>{hotel.name}</Text>
          <View style={[s.row, { marginTop: 4 }]}>
            <KindIcon kind={offer.kind} size={15} />
            <Text style={{ color: colors.brand800, fontWeight: "700" }}>{offer.name[lang]}</Text>
          </View>
          <Text style={{ marginTop: 8, color: colors.ink }}>
            {formatDate(p.date, lang, { long: true })} · {formatTime(p.slot, lang)} – {formatTime(addHours(p.slot, offer.durationHours), lang)}
          </Text>
          <Text style={s.muted}>{guests === 1 ? t("checkout.guestsOne") : t("checkout.guestsLabel", { count: guests })}</Text>
          <View style={st.divider} />
          <View style={st.line}>
            <Text style={s.muted}>{t("checkout.subtotal")}</Text>
            <Text style={{ color: colors.ink }}>{money(subtotal, hotel.currency)}</Text>
          </View>
          <View style={st.line}>
            <Text style={s.muted}>{t("checkout.fee")}</Text>
            <Text style={{ color: colors.ink }}>{money(serviceFee, hotel.currency)}</Text>
          </View>
          <View style={[st.line, { marginTop: 6 }]}>
            <Text style={{ fontWeight: "800", fontSize: 16, color: colors.ink }}>{t("checkout.total")}</Text>
            <Text style={{ fontWeight: "800", fontSize: 16, color: colors.ink }}>{money(total, hotel.currency)}</Text>
          </View>
          {displayCurrency(hotel.currency) !== hotel.currency && <Text style={[s.muted, { fontSize: 12, marginTop: 4 }]}>{t("checkout.chargedIn", { amount: charged })}</Text>}
        </View>

        <View style={[s.card, st.box]}>
          <Text style={s.h2}>{t("checkout.guestDetails")}</Text>
          {field("firstName", t("checkout.firstName"), { autoComplete: "given-name", textContentType: "givenName" })}
          {field("lastName", t("checkout.lastName"), { autoComplete: "family-name", textContentType: "familyName" })}
          {field("email", t("checkout.email"), { autoComplete: "email", keyboardType: "email-address", autoCapitalize: "none", textContentType: "emailAddress" })}
          {field("phone", t("checkout.phone"), { autoComplete: "tel", keyboardType: "phone-pad", textContentType: "telephoneNumber" })}
        </View>

        <View style={[s.card, st.box]}>
          <Text style={s.h2}>{t("checkout.payment")}</Text>
          <View style={{ gap: 8, marginTop: 12 }}>
            {methods.map((m) => {
              const on = m.id === method;
              return (
                <Pressable key={m.id} onPress={() => setMethod(m.id)} style={[st.method, on && st.methodOn]} accessibilityRole="radio" accessibilityState={{ checked: on }}>
                  <View style={[st.radio, on && { borderColor: colors.brand600 }]}>{on && <View style={st.radioDot} />}</View>
                  <MethodIcon m={m} color={colors.ink} />
                  <Text style={{ fontWeight: "700", color: colors.ink, fontSize: 15 }}>{m.id === "pay_at_hotel" ? t("checkout.payAtHotel") : m.label}</Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={[s.muted, { marginTop: 10, fontSize: 13 }]}>{hint}</Text>
        </View>

        <View style={{ marginTop: 20 }}>
          <Button
            label={method === "pay_at_hotel" ? t("checkout.reserve") : t("checkout.pay", { amount: charged })}
            onPress={submit}
            disabled={submitting}
            icon={submitting ? <ActivityIndicator color={colors.white} /> : undefined}
          />
          <Text style={[s.muted, { fontSize: 12, marginTop: 10, textAlign: "center" }]}>{t("checkout.terms")}</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  notice: { flexDirection: "row", gap: 8, backgroundColor: colors.sun100, borderRadius: radius.sm, padding: 12, marginTop: 12 },
  box: { padding: 16, marginTop: 14 },
  overline: { fontSize: 11, fontWeight: "800", color: colors.muted, textTransform: "uppercase", letterSpacing: 0.6 },
  divider: { height: 1, backgroundColor: colors.line, marginVertical: 12 },
  line: { flexDirection: "row", justifyContent: "space-between", marginTop: 4 },
  label: { fontWeight: "700", color: colors.ink, fontSize: 13 },
  input: { marginTop: 6, borderWidth: 1, borderColor: colors.line, borderRadius: radius.sm, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, color: colors.ink, backgroundColor: colors.white },
  error: { color: colors.red, fontSize: 12, fontWeight: "700", marginTop: 4 },
  method: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line },
  methodOn: { borderColor: colors.brand600, borderWidth: 2, backgroundColor: colors.brand50 },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: colors.line, alignItems: "center", justifyContent: "center" },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.brand600 },
});
