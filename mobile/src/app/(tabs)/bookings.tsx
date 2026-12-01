import { Link, router, useFocusEffect } from "expo-router";
import { CalendarX } from "lucide-react-native";
import { useCallback, useState } from "react";
import { Pressable, SectionList, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { formatDate, formatTime, getHotelById, getOffer, todayISO, type Booking } from "@roomi/shared";
import { HotelArt } from "@/components/HotelArt";
import { Button, s } from "@/components/ui";
import { loadBookings } from "@/lib/bookings";
import { usePrefs } from "@/lib/prefs";
import { colors, radius } from "@/theme";

export default function Bookings() {
  const { lang, t } = usePrefs();
  const insets = useSafeAreaInsets();
  const [list, setList] = useState<Booking[] | null>(null);
  useFocusEffect(useCallback(() => void loadBookings().then(setList), []));

  const today = todayISO();
  const upcoming = (list ?? []).filter((b) => b.date >= today && b.status !== "cancelled").sort((a, b) => (a.date + a.slot).localeCompare(b.date + b.slot));
  const past = (list ?? []).filter((b) => !upcoming.includes(b));
  const sections = [
    { title: t("bookings.upcoming"), data: upcoming },
    { title: t("bookings.past"), data: past },
  ].filter((x) => x.data.length);

  return (
    <View style={{ flex: 1, paddingTop: insets.top + 12 }}>
      <View style={{ paddingHorizontal: 16 }}>
        <Text style={s.h1}>{t("bookings.title")}</Text>
        <Text style={[s.muted, { fontSize: 13 }]}>{t("bookings.deviceNote")}</Text>
      </View>
      {list && list.length === 0 ? (
        <View style={{ alignItems: "center", padding: 32, marginTop: 40 }}>
          <CalendarX size={44} color={colors.muted} />
          <Text style={[s.muted, { textAlign: "center", marginTop: 12 }]}>{t("bookings.empty")}</Text>
          <View style={{ width: 200, marginTop: 20 }}>
            <Button label={t("common.search")} onPress={() => router.navigate("/")} />
          </View>
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(b) => b.reference}
          contentContainerStyle={{ padding: 16 }}
          renderSectionHeader={({ section }) => <Text style={{ fontSize: 12, fontWeight: "800", color: colors.muted, textTransform: "uppercase", marginTop: 12, marginBottom: 8 }}>{section.title}</Text>}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          renderItem={({ item: b }) => {
            const hotel = getHotelById(b.hotelId);
            const offer = hotel && getOffer(hotel, b.offerId);
            if (!hotel || !offer) return null;
            return (
              <Link href={{ pathname: "/booking/[ref]", params: { ref: b.reference } }} asChild>
                <Pressable style={[s.card, { flexDirection: "row", gap: 12, padding: 10 }]}>
                  <HotelArt palette={hotel.palette} kind={offer.kind} style={{ width: 84, height: 72, borderRadius: radius.sm }} />
                  <View style={{ flex: 1 }}>
                    <Text style={s.bold} numberOfLines={1}>
                      {hotel.name}
                    </Text>
                    <Text style={[s.muted, { fontSize: 13 }]}>{offer.name[lang]}</Text>
                    <Text style={{ color: colors.ink, fontSize: 13 }}>
                      {formatDate(b.date, lang)} · {formatTime(b.slot, lang)}–{formatTime(b.endTime, lang)}
                    </Text>
                  </View>
                  <View style={{ alignItems: "flex-end" }}>
                    <Text style={{ fontWeight: "800", color: colors.ink, fontSize: 12 }}>{b.reference}</Text>
                    {b.status === "cancelled" && <Text style={{ color: colors.red, fontSize: 11, fontWeight: "700" }}>{t("bookings.cancelled")}</Text>}
                  </View>
                </Pressable>
              </Link>
            );
          }}
        />
      )}
    </View>
  );
}
