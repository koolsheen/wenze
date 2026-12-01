import { router, useLocalSearchParams } from "expo-router";
import { Check, Clock, MapPin, ShieldCheck, Users } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  AMENITY_LABELS,
  addDays,
  dateChip,
  discountPercent,
  formatTime,
  getCity,
  getHotelBySlug,
  isValidISODate,
  priceBreakdown,
  slotAvailability,
  todayISO,
  type Offer,
} from "@roomi/shared";
import { HotelArt } from "@/components/HotelArt";
import { HotelMap } from "@/components/HotelMap";
import { Button, Chip, KindIcon, RatingBadge, Stars, s } from "@/components/ui";
import { usePrefs } from "@/lib/prefs";
import { colors, radius } from "@/theme";

export default function HotelScreen() {
  const params = useLocalSearchParams<{ slug: string; date?: string; kind?: string }>();
  const { lang, money, t } = usePrefs();
  const insets = useSafeAreaInsets();
  const hotel = getHotelBySlug(params.slug);
  const today = todayISO();
  const [date, setDate] = useState(isValidISODate(params.date) && params.date >= today ? params.date : today);
  const dates = useMemo(() => Array.from({ length: 14 }, (_, i) => addDays(today, i)), [today]);
  const initial = hotel?.offers.find((o) => o.kind === params.kind) ?? hotel?.offers[0];
  const [offerId, setOfferId] = useState(initial?.id);
  const [slot, setSlot] = useState<string | null>(null);
  const [guests, setGuests] = useState(1);

  if (!hotel || !initial) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24 }}>
        <Text style={s.muted}>{t("hotel.notFound")}</Text>
      </View>
    );
  }
  const city = getCity(hotel.cityId)!;
  const offer = hotel.offers.find((o) => o.id === offerId) ?? initial;
  const price = (n: number) => money(n, hotel.currency);

  const pick = (o: Offer, start: string) => {
    setOfferId(o.id);
    setSlot(start);
    setGuests((g) => Math.min(g, o.maxGuests));
  };
  const book = () =>
    slot &&
    router.push({ pathname: "/checkout", params: { hotel: hotel.slug, offer: offer.id, date, slot, guests: String(guests) } });

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 140 }}>
        <HotelArt palette={hotel.palette} kind={hotel.offers[0].kind} seed={1} style={{ height: 300 + insets.top }} />
        <View style={st.pad}>
          <View style={[s.row, { marginTop: 16 }]}>
            <Stars count={hotel.stars} />
            <View style={st.sampleTag}>
              <Text style={st.sampleText}>{t("common.sample")}</Text>
            </View>
          </View>
          <Text style={[s.h1, { marginTop: 4 }]}>{hotel.name}</Text>
          <View style={[s.row, { marginTop: 4 }]}>
            <MapPin size={15} color={colors.muted} />
            <Text style={s.muted}>
              {hotel.neighbourhood}, {city.name[lang]}
            </Text>
          </View>
          <View style={{ marginTop: 10 }}>
            <RatingBadge rating={hotel.rating} reviews={hotel.reviewCount} lang={lang} />
          </View>
          <View style={[s.row, { flexWrap: "wrap", marginTop: 12 }]}>
            {hotel.highlights.map((h, i) => (
              <View key={i} style={st.highlight}>
                <Text style={{ fontWeight: "700", color: colors.ink, fontSize: 13 }}>{h[lang]}</Text>
              </View>
            ))}
          </View>

          <Text style={[s.h2, { marginTop: 28 }]}>{t("hotel.offersTitle")}</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16, paddingVertical: 12 }}>
          {dates.map((d) => {
            const c = dateChip(d, lang);
            return (
              <Chip
                key={d}
                label={c.day}
                sub={c.weekday}
                active={d === date}
                onPress={() => {
                  setDate(d);
                  setSlot(null);
                }}
                style={{ borderRadius: radius.sm, alignItems: "center" }}
              />
            );
          })}
        </ScrollView>

        <View style={[st.pad, { gap: 14 }]}>
          {hotel.offers.map((o) => {
            const slots = slotAvailability(hotel, o, date);
            const discount = discountPercent(o);
            const selected = o.id === offer.id;
            return (
              <View key={o.id} style={[s.card, { padding: 16 }, selected && { borderColor: colors.brand600, borderWidth: 2 }]}>
                <View style={{ flexDirection: "row", gap: 12 }}>
                  <View style={st.kindBox}>
                    <KindIcon kind={o.kind} size={20} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 17, fontWeight: "800", color: colors.ink }}>{o.name[lang]}</Text>
                    <View style={[s.row, { marginTop: 2 }]}>
                      <Clock size={13} color={colors.muted} />
                      <Text style={st.meta}>{t("hotel.hours", { hours: o.durationHours })}</Text>
                      <Users size={13} color={colors.muted} />
                      <Text style={st.meta}>{t("hotel.upTo", { count: o.maxGuests })}</Text>
                    </View>
                  </View>
                  <Text style={{ fontSize: 18, fontWeight: "800", color: colors.ink }}>{price(o.price)}</Text>
                </View>
                {discount && o.nightPrice ? (
                  <Text style={[st.meta, { marginTop: 6 }]}>
                    <Text style={{ fontWeight: "800", color: colors.sun500 }}>-{discount}% </Text>
                    {t("hotel.instead", { price: price(o.nightPrice) })}
                  </Text>
                ) : null}
                <Text style={[s.muted, { marginTop: 8, lineHeight: 20 }]}>{o.description[lang]}</Text>
                <View style={[s.row, { flexWrap: "wrap", marginTop: 8 }]}>
                  {o.includes.map((a) => (
                    <View key={a} style={s.row}>
                      <Check size={13} color={colors.brand700} />
                      <Text style={{ fontSize: 12, fontWeight: "700", color: colors.brand800, marginRight: 6 }}>{AMENITY_LABELS[a][lang]}</Text>
                    </View>
                  ))}
                </View>
                <Text style={st.pickLabel}>{t("hotel.pickSlot")}</Text>
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                  {slots.map((sl) => {
                    const isSel = selected && slot === sl.start;
                    return (
                      <Chip
                        key={sl.start}
                        label={`${formatTime(sl.start, lang)} – ${formatTime(sl.end, lang)}`}
                        sub={sl.available ? (sl.left <= 2 ? t("hotel.left", { count: sl.left }) : " ") : t("hotel.full")}
                        subStyle={!isSel && sl.available && sl.left <= 2 ? { color: colors.red, fontWeight: "700" } : undefined}
                        active={isSel}
                        disabled={!sl.available}
                        onPress={() => pick(o, sl.start)}
                        style={[{ borderRadius: radius.sm }, isSel && { backgroundColor: colors.brand600, borderColor: colors.brand600 }]}
                      />
                    );
                  })}
                </View>
              </View>
            );
          })}

          <Text style={[s.h2, { marginTop: 16 }]}>{t("hotel.about")}</Text>
          <Text style={[s.muted, { lineHeight: 21 }]}>{hotel.description[lang]}</Text>

          <Text style={[s.h2, { marginTop: 8 }]}>{t("hotel.amenities")}</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", rowGap: 8 }}>
            {hotel.amenities.map((a) => (
              <View key={a} style={[s.row, { width: "50%" }]}>
                <Check size={15} color={colors.brand600} />
                <Text style={{ color: colors.ink }}>{AMENITY_LABELS[a][lang]}</Text>
              </View>
            ))}
          </View>

          <Text style={[s.h2, { marginTop: 8 }]}>{t("hotel.location")}</Text>
          <Text style={s.muted}>{hotel.address}</Text>
          <View style={st.map}>
            <HotelMap center={hotel} delta={0.02} points={[{ id: hotel.id, lat: hotel.lat, lng: hotel.lng, label: hotel.name }]} />
          </View>
          <View style={[s.row, { alignItems: "flex-start", marginTop: 4 }]}>
            <ShieldCheck size={16} color={colors.brand600} />
            <Text style={[s.muted, { flex: 1, fontSize: 13 }]}>{t("hotel.policy")}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={[st.bar, { paddingBottom: insets.bottom + 12 }]}>
        <View style={{ flex: 1 }}>
          <Text style={st.meta}>
            {offer.name[lang]}
            {slot ? ` · ${formatTime(slot, lang)}` : ""}
          </Text>
          <Text style={{ fontSize: 20, fontWeight: "800", color: colors.ink }}>{price(slot ? priceBreakdown(offer).total : offer.price)}</Text>
          <View style={[s.row, { marginTop: 4 }]}>
            <Text style={st.meta}>{t("search.guests")}</Text>
            {Array.from({ length: offer.maxGuests }, (_, i) => i + 1).map((n) => (
              <Pressable key={n} onPress={() => setGuests(n)} style={[st.guest, guests === n && st.guestActive]} accessibilityRole="button">
                <Text style={{ fontWeight: "800", color: guests === n ? colors.white : colors.ink, fontSize: 12 }}>{n}</Text>
              </Pressable>
            ))}
          </View>
        </View>
        <View style={{ width: 160 }}>
          <Button label={slot ? t("hotel.book") : t("hotel.pickSlot")} onPress={book} disabled={!slot} />
        </View>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  pad: { paddingHorizontal: 16 },
  sampleTag: { backgroundColor: colors.sun100, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 },
  sampleText: { color: colors.sun500, fontWeight: "800", fontSize: 11 },
  highlight: { backgroundColor: colors.white, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderColor: colors.line },
  kindBox: { width: 42, height: 42, borderRadius: 12, backgroundColor: colors.brand50, alignItems: "center", justifyContent: "center" },
  meta: { color: colors.muted, fontSize: 13 },
  pickLabel: { fontSize: 11, fontWeight: "800", color: colors.muted, textTransform: "uppercase", letterSpacing: 0.6, marginTop: 14, marginBottom: 8 },
  map: { height: 200, borderRadius: radius.lg, overflow: "hidden", marginTop: 8 },
  bar: { position: "absolute", left: 0, right: 0, bottom: 0, flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: colors.white, paddingHorizontal: 16, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.line },
  guest: { width: 26, height: 26, borderRadius: 13, borderWidth: 1, borderColor: colors.line, alignItems: "center", justifyContent: "center" },
  guestActive: { backgroundColor: colors.ink, borderColor: colors.ink },
});
