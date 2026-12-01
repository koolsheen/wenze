import { Link } from "expo-router";
import { MapPin } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { discountPercent, fromPrice, hasAvailability, type Hotel, type OfferKind } from "@roomi/shared";
import { usePrefs } from "@/lib/prefs";
import { colors, radius } from "@/theme";
import { HotelArt } from "./HotelArt";
import { KindIcon, RatingBadge, SampleTag, Stars } from "./ui";

export function HotelCard({ hotel, date, kind = "all", width }: { hotel: Hotel; date: string; kind?: OfferKind | "all"; width?: number }) {
  const { lang, money, t } = usePrefs();
  const offer = fromPrice(hotel, kind);
  const available = hasAvailability(hotel, date, kind);
  const discount = offer && discountPercent(offer);
  const kinds = Array.from(new Set(hotel.offers.map((o) => o.kind)));

  return (
    <Link href={{ pathname: "/hotel/[slug]", params: { slug: hotel.slug, date, kind } }} asChild>
      <Pressable style={({ pressed }) => [st.card, width ? { width } : null, pressed && { opacity: 0.9 }]}>
        <View>
          <HotelArt palette={hotel.palette} kind={offer?.kind} seed={hotel.reviewCount} style={st.art} />
          {discount ? (
            <View style={st.discount}>
              <Text style={st.discountText}>-{discount}%</Text>
            </View>
          ) : null}
          <View style={st.sample}>
            <SampleTag label={t("common.sample")} />
          </View>
        </View>
        <View style={st.body}>
          <View style={st.top}>
            <View style={{ flex: 1 }}>
              <Stars count={hotel.stars} />
              <Text style={st.name} numberOfLines={1}>
                {hotel.name}
              </Text>
              <View style={st.row}>
                <MapPin size={13} color={colors.muted} />
                <Text style={st.muted}>{hotel.neighbourhood}</Text>
              </View>
            </View>
            <RatingBadge rating={hotel.rating} lang={lang} compact />
          </View>
          <View style={[st.row, { flexWrap: "wrap", marginTop: 8 }]}>
            {kinds.map((k) => (
              <View key={k} style={st.kind}>
                <KindIcon kind={k} size={13} />
                <Text style={st.kindText}>{t(`kindOne.${k}`)}</Text>
              </View>
            ))}
          </View>
          <View style={st.bottom}>
            {available ? (
              <Text style={st.small}>{offer ? `${offer.durationHours} h · ${offer.slots[0]}–${offer.slots[offer.slots.length - 1]}` : ""}</Text>
            ) : (
              <Text style={[st.small, { color: colors.red, fontWeight: "700" }]}>{t("search.soldOut")}</Text>
            )}
            {offer && (
              <View style={{ alignItems: "flex-end" }}>
                <Text style={st.small}>{t("search.from")}</Text>
                <Text style={st.price}>{money(offer.price, hotel.currency)}</Text>
              </View>
            )}
          </View>
        </View>
      </Pressable>
    </Link>
  );
}

const st = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: radius.lg, overflow: "hidden", borderWidth: 1, borderColor: "rgba(0,0,0,.06)" },
  art: { height: 170, width: "100%" },
  discount: { position: "absolute", top: 12, left: 12, backgroundColor: colors.sun400, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  discountText: { fontWeight: "800", color: colors.ink, fontSize: 12 },
  sample: { position: "absolute", bottom: 10, left: 10 },
  body: { padding: 14 },
  top: { flexDirection: "row", gap: 8, alignItems: "flex-start" },
  name: { fontSize: 16, fontWeight: "800", color: colors.ink, marginTop: 2 },
  row: { flexDirection: "row", alignItems: "center", gap: 4 },
  muted: { color: colors.muted, fontSize: 13 },
  kind: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: colors.brand50, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
  kindText: { fontSize: 12, fontWeight: "700", color: colors.brand800 },
  bottom: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginTop: 12 },
  small: { fontSize: 12, color: colors.muted },
  price: { fontSize: 18, fontWeight: "800", color: colors.ink },
});
