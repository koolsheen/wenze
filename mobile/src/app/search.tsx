import { Stack, useLocalSearchParams } from "expo-router";
import { List, Map as MapIcon } from "lucide-react-native";
import { useState } from "react";
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { OFFER_KINDS, fromPrice, getCity, isValidISODate, searchHotels, todayISO, type OfferKind, type SearchQuery } from "@roomi/shared";
import { HotelCard } from "@/components/HotelCard";
import { HotelMap } from "@/components/HotelMap";
import { Chip, KindIcon, s } from "@/components/ui";
import { usePrefs } from "@/lib/prefs";
import { colors } from "@/theme";

const KINDS = ["all", ...OFFER_KINDS] as const;
const SORTS = ["recommended", "price", "rating"] as const;

export default function Search() {
  const params = useLocalSearchParams<{ city?: string; date?: string; kind?: string }>();
  const { lang, money, t } = usePrefs();
  const insets = useSafeAreaInsets();
  const today = todayISO();
  const city = getCity(params.city) ?? getCity("kinshasa")!;
  const date = isValidISODate(params.date) && params.date >= today ? params.date : today;
  const [kind, setKind] = useState<OfferKind | "all">((KINDS as readonly string[]).includes(params.kind ?? "") ? (params.kind as OfferKind | "all") : "all");
  const [sort, setSort] = useState<NonNullable<SearchQuery["sort"]>>("recommended");
  const [showMap, setShowMap] = useState(false);
  const hotels = searchHotels({ cityId: city.id, kind, sort });

  const header = (
    <View>
      <Text style={s.h1}>{hotels.length === 1 ? t("search.resultsOne", { city: city.name[lang] }) : t("search.results", { count: hotels.length, city: city.name[lang] })}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.chips}>
        {KINDS.map((k) => (
          <Chip key={k} label={t(`kind.${k}`)} active={kind === k} onPress={() => setKind(k)} icon={<KindIcon kind={k} size={15} color={kind === k ? colors.white : colors.brand700} />} />
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[st.chips, { paddingTop: 0 }]}>
        {SORTS.map((x) => (
          <Chip key={x} label={t(`search.sort.${x}`)} active={sort === x} onPress={() => setSort(x)} style={{ paddingVertical: 6 }} />
        ))}
      </ScrollView>
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen options={{ title: city.name[lang] }} />
      {showMap ? (
        <HotelMap
          center={city}
          points={hotels.map((h) => {
            const o = fromPrice(h, kind);
            return { id: h.id, lat: h.lat, lng: h.lng, label: o ? money(o.price, h.currency) : h.name, href: { pathname: "/hotel/[slug]", params: { slug: h.slug, date } } };
          })}
        />
      ) : (
        <FlatList
          data={hotels}
          keyExtractor={(h) => h.id}
          ListHeaderComponent={header}
          ListEmptyComponent={<Text style={[s.muted, { textAlign: "center", marginTop: 40 }]}>{t("search.noResults")}</Text>}
          ListFooterComponent={<Text style={[s.muted, { fontSize: 12, marginTop: 8 }]}>{t("common.sampleData")}</Text>}
          renderItem={({ item }) => <HotelCard hotel={item} date={date} kind={kind} />}
          ItemSeparatorComponent={() => <View style={{ height: 14 }} />}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
        />
      )}
      <Pressable onPress={() => setShowMap((v) => !v)} style={[st.toggle, { bottom: insets.bottom + 20 }]} accessibilityRole="button">
        {showMap ? <List size={16} color={colors.white} /> : <MapIcon size={16} color={colors.white} />}
        <Text style={st.toggleText}>{showMap ? t("search.showList") : t("search.showMap")}</Text>
      </Pressable>
    </View>
  );
}

const st = StyleSheet.create({
  chips: { gap: 8, paddingVertical: 12 },
  toggle: { position: "absolute", alignSelf: "center", flexDirection: "row", gap: 8, alignItems: "center", backgroundColor: colors.ink, borderRadius: 999, paddingHorizontal: 20, paddingVertical: 12, elevation: 6, shadowColor: "#000", shadowOpacity: 0.2, shadowRadius: 10 },
  toggleText: { color: colors.white, fontWeight: "800" },
});
