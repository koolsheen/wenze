import { useFocusEffect, useLocalSearchParams } from "expo-router";
import { CheckCircle2, Navigation, XCircle } from "lucide-react-native";
import { useCallback, useState } from "react";
import { Alert, Linking, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { PAYMENT_METHODS, formatDate, formatMoney, formatTime, getHotelById, getOffer, type Booking } from "@roomi/shared";
import { HotelArt } from "@/components/HotelArt";
import { Button, s } from "@/components/ui";
import { cancelBooking, loadBookings } from "@/lib/bookings";
import { usePrefs } from "@/lib/prefs";
import { colors, radius } from "@/theme";

export default function BookingScreen() {
  const { ref, new: isNew } = useLocalSearchParams<{ ref: string; new?: string }>();
  const { lang, t } = usePrefs();
  const [booking, setBooking] = useState<Booking | null | undefined>(undefined);

  useFocusEffect(
    useCallback(() => {
      loadBookings().then((list) => setBooking(list.find((b) => b.reference === ref) ?? null));
    }, [ref]),
  );

  if (booking === undefined) return null;
  const hotel = booking && getHotelById(booking.hotelId);
  const offer = hotel && booking && getOffer(hotel, booking.offerId);
  if (!booking || !hotel || !offer)
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Text style={s.muted}>{t("confirm.notFound")}</Text>
      </View>
    );
  const cancelled = booking.status === "cancelled";

  const directions = () => {
    const q = `${hotel.lat},${hotel.lng}`;
    const url = Platform.OS === "ios" ? `maps:0,0?q=${encodeURIComponent(hotel.name)}@${q}` : `geo:0,0?q=${q}(${encodeURIComponent(hotel.name)})`;
    Linking.openURL(url).catch(() => Linking.openURL(`https://www.openstreetmap.org/?mlat=${hotel.lat}&mlon=${hotel.lng}#map=16/${q.replace(",", "/")}`));
  };

  const cancel = () =>
    Alert.alert(t("bookings.cancel"), booking.reference, [
      { text: t("common.back"), style: "cancel" },
      {
        text: t("bookings.cancel"),
        style: "destructive",
        onPress: async () => {
          await cancelBooking(booking.reference);
          setBooking({ ...booking, status: "cancelled" });
        },
      },
    ]);

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      {isNew === "1" && !cancelled && (
        <View style={{ alignItems: "center", marginBottom: 16 }}>
          <CheckCircle2 size={52} color={colors.brand600} />
          <Text style={[s.h1, { marginTop: 8 }]}>{t("confirm.title")}</Text>
          <Text style={[s.muted, { textAlign: "center", marginTop: 4 }]}>{t("confirm.body", { email: booking.guest.email })}</Text>
        </View>
      )}
      <View style={[s.card, { overflow: "hidden" }]}>
        <HotelArt palette={hotel.palette} kind={offer.kind} style={{ height: 130 }} />
        <View style={{ padding: 16 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 8 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 17, fontWeight: "800", color: colors.ink }}>{hotel.name}</Text>
              <Text style={s.muted}>{offer.name[lang]}</Text>
            </View>
            <View style={[st.status, cancelled && { backgroundColor: "#fdecec" }]}>
              <Text style={{ fontWeight: "800", fontSize: 12, color: cancelled ? colors.red : colors.brand800 }}>
                {cancelled ? t("bookings.cancelled") : t("bookings.confirmed")}
              </Text>
            </View>
          </View>
          <View style={st.code}>
            <Text style={st.codeLabel}>{t("confirm.code")}</Text>
            <Text style={st.codeText}>{booking.reference}</Text>
          </View>
          <View style={st.grid}>
            <Info label={t("search.date")} value={formatDate(booking.date, lang, { long: true })} />
            <Info label={t("common.time")} value={`${formatTime(booking.slot, lang)} – ${formatTime(booking.endTime, lang)}`} />
            <Info label={t("search.guests")} value={String(booking.guests)} />
            <Info label={t("checkout.total")} value={`${formatMoney(booking.total, booking.currency, lang)} · ${PAYMENT_METHODS[booking.paymentMethod].label}`} />
          </View>
          <Text style={[s.muted, { marginTop: 12 }]}>{hotel.address}</Text>
          <View style={{ gap: 10, marginTop: 16 }}>
            <Button variant="dark" label={t("confirm.directions")} onPress={directions} icon={<Navigation size={18} color={colors.white} />} />
            {!cancelled && <Button variant="danger" label={t("bookings.cancel")} onPress={cancel} icon={<XCircle size={18} color={colors.red} />} />}
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ width: "50%", paddingRight: 8, marginTop: 12 }}>
      <Text style={s.muted}>{label}</Text>
      <Text style={{ fontWeight: "700", color: colors.ink }}>{value}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  status: { backgroundColor: colors.brand50, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, alignSelf: "flex-start" },
  code: { marginTop: 16, borderWidth: 2, borderStyle: "dashed", borderColor: colors.brand200, backgroundColor: colors.brand50, borderRadius: radius.md, padding: 16, alignItems: "center" },
  codeLabel: { fontSize: 11, fontWeight: "800", letterSpacing: 2, color: colors.brand800, textTransform: "uppercase" },
  codeText: { fontSize: 32, fontWeight: "800", letterSpacing: 4, color: colors.ink, marginTop: 4, fontVariant: ["tabular-nums"] },
  grid: { flexDirection: "row", flexWrap: "wrap" },
});
