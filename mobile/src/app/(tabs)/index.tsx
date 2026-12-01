import { router } from "expo-router";
import { CalendarDays, MapPin, Search as SearchIcon } from "lucide-react-native";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  CITIES,
  COUNTRIES,
  OFFER_KINDS,
  SAMPLE_HOTELS,
  addDays,
  dateChip,
  searchHotels,
  todayISO,
  type OfferKind,
} from "@roomi/shared";
import { HotelArt } from "@/components/HotelArt";
import { HotelCard } from "@/components/HotelCard";
import { Button, Chip, KindIcon, s } from "@/components/ui";
import { usePrefs } from "@/lib/prefs";
import { colors, radius } from "@/theme";

export default function Home() {
  const { lang, t } = usePrefs();
  const insets = useSafeAreaInsets();
  const today = todayISO();
  const dates = useMemo(() => Array.from({ length: 10 }, (_, i) => addDays(today, i)), [today]);
  const [city, setCity] = useState(CITIES[0].id);
  const [date, setDate] = useState(today);
  const [kind, setKind] = useState<OfferKind | "all">("all");
  const top = searchHotels({ sort: "rating" }).slice(0, 5);

  const search = () => router.push({ pathname: "/search", params: { city, date, kind } });

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
      <View style={[st.hero, { paddingTop: insets.top + 20 }]}>
        <Text style={st.logo}>roomi</Text>
        <Text style={st.title}>{t("home.title")}</Text>
        <Text style={st.subtitle}>{t("home.subtitle")}</Text>
      </View>

      <View style={st.searchCard}>
        <View style={st.label}>
          <MapPin size={16} color={colors.brand600} />
          <Text style={st.labelText}>{t("search.city")}</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.chips}>
          {CITIES.map((c) => (
            <Chip key={c.id} label={c.name[lang]} active={city === c.id} onPress={() => setCity(c.id)} />
          ))}
        </ScrollView>

        <View style={st.label}>
          <CalendarDays size={16} color={colors.brand600} />
          <Text style={st.labelText}>{t("search.date")}</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.chips}>
          {dates.map((d) => {
            const c = dateChip(d, lang);
            return <Chip key={d} label={c.day} sub={c.weekday} active={date === d} onPress={() => setDate(d)} style={{ borderRadius: radius.sm, alignItems: "center" }} />;
          })}
        </ScrollView>

        <Text style={[st.labelText, { marginTop: 12 }]}>{t("search.what")}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.chips}>
          {(["all", ...OFFER_KINDS] as const).map((k) => (
            <Chip key={k} label={t(`kind.${k}`)} active={kind === k} onPress={() => setKind(k)} icon={<KindIcon kind={k} size={15} color={kind === k ? colors.white : colors.brand700} />} />
          ))}
        </ScrollView>

        <View style={{ marginTop: 14 }}>
          <Button label={t("search.submit")} onPress={search} icon={<SearchIcon size={18} color={colors.white} />} />
        </View>
      </View>

      <View style={st.section}>
        <Text style={s.h2}>{t("home.citiesTitle")}</Text>
        <Text style={s.muted}>{t("home.citiesSubtitle")}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingTop: 12 }}>
          {CITIES.map((c, i) => (
            <Pressable key={c.id} onPress={() => router.push({ pathname: "/search", params: { city: c.id, date } })} style={st.city}>
              <HotelArt palette={c.palette} kind={i % 2 ? "pool" : "dayroom"} seed={i} style={StyleSheet.absoluteFill} />
              <View style={st.cityShade} />
              <View style={{ padding: 12 }}>
                <Text style={st.cityCountry}>{COUNTRIES[c.country].name[lang]}</Text>
                <Text style={st.cityName}>{c.name[lang]}</Text>
                <Text style={st.cityCount}>{t("home.hotelCount", { count: SAMPLE_HOTELS.filter((h) => h.cityId === c.id).length })}</Text>
              </View>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <View style={st.section}>
        <Text style={s.h2}>{t("home.topTitle")}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingTop: 12 }}>
          {top.map((h) => (
            <HotelCard key={h.id} hotel={h} date={today} width={280} />
          ))}
        </ScrollView>
      </View>

      <View style={st.section}>
        <Text style={s.h2}>{t("home.howTitle")}</Text>
        {(
          [
            ["home.how1Title", "home.how1Body"],
            ["home.how2Title", "home.how2Body"],
            ["home.how3Title", "home.how3Body"],
          ] as const
        ).map(([h, b], i) => (
          <View key={h} style={[s.card, { padding: 16, marginTop: 10, flexDirection: "row", gap: 12 }]}>
            <View style={st.step}>
              <Text style={{ fontWeight: "800", color: colors.sun500 }}>{i + 1}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.bold}>{t(h)}</Text>
              <Text style={[s.muted, { marginTop: 2 }]}>{t(b)}</Text>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  hero: { backgroundColor: colors.brand800, paddingHorizontal: 20, paddingBottom: 64 },
  logo: { color: colors.white, fontSize: 24, fontWeight: "800" },
  title: { color: colors.white, fontSize: 32, fontWeight: "800", marginTop: 18, lineHeight: 36 },
  subtitle: { color: "rgba(255,255,255,.85)", fontSize: 15, marginTop: 8, lineHeight: 21 },
  searchCard: { marginHorizontal: 16, marginTop: -44, backgroundColor: colors.white, borderRadius: radius.xl, padding: 16, shadowColor: "#000", shadowOpacity: 0.12, shadowRadius: 20, shadowOffset: { width: 0, height: 8 }, elevation: 6 },
  label: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 6 },
  labelText: { fontSize: 11, fontWeight: "800", color: colors.muted, textTransform: "uppercase", letterSpacing: 0.6 },
  chips: { gap: 8, paddingVertical: 8 },
  section: { paddingHorizontal: 16, marginTop: 28 },
  city: { width: 150, height: 190, borderRadius: radius.lg, overflow: "hidden", justifyContent: "flex-end" },
  cityShade: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,.28)" },
  cityCountry: { color: "rgba(255,255,255,.85)", fontSize: 10, fontWeight: "700", textTransform: "uppercase" },
  cityName: { color: colors.white, fontSize: 18, fontWeight: "800" },
  cityCount: { color: colors.sun400, fontSize: 12, fontWeight: "800", marginTop: 2 },
  step: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.sun100, alignItems: "center", justifyContent: "center" },
});
