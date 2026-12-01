import { ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LANGS, type CurrencyCode } from "@roomi/shared";
import { Chip, s } from "@/components/ui";
import { usePrefs, type DisplayCurrency } from "@/lib/prefs";
import { colors } from "@/theme";

const CURRENCIES: (CurrencyCode | "local")[] = ["local", "USD", "CDF", "ZAR"];

export default function Account() {
  const { lang, currency, setLang, setCurrency, t } = usePrefs();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingTop: insets.top + 12 }}>
      <Text style={s.h1}>{t("nav.account")}</Text>
      <View style={[s.card, { padding: 16, marginTop: 16 }]}>
        <Text style={s.muted}>{t("account.signInSoon")}</Text>
      </View>
      <Text style={[s.h2, { marginTop: 24 }]}>{t("account.prefs")}</Text>
      <Text style={[s.bold, { marginTop: 14 }]}>{t("nav.language")}</Text>
      <View style={{ flexDirection: "row", gap: 8, marginTop: 8 }}>
        {LANGS.map((l) => (
          <Chip key={l.id} label={l.label} active={lang === l.id} onPress={() => setLang(l.id)} />
        ))}
      </View>
      <Text style={[s.bold, { marginTop: 18 }]}>{t("nav.currency")}</Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
        {CURRENCIES.map((c) => (
          <Chip key={c} label={c === "local" ? t("nav.localCurrency") : c} active={currency === c} onPress={() => setCurrency(c as DisplayCurrency)} />
        ))}
      </View>
      <Text style={[s.muted, { marginTop: 32, fontSize: 12, color: colors.muted }]}>{t("common.sampleData")}</Text>
    </ScrollView>
  );
}
