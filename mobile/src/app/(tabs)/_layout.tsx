import { Tabs } from "expo-router";
import { CalendarCheck, Search, UserRound } from "lucide-react-native";
import { usePrefs } from "@/lib/prefs";
import { colors } from "@/theme";

export default function TabsLayout() {
  const { t } = usePrefs();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.brand600,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontWeight: "700" },
        sceneStyle: { backgroundColor: colors.sand },
      }}
    >
      <Tabs.Screen name="index" options={{ title: t("common.search"), tabBarIcon: ({ color, size }) => <Search color={color} size={size} /> }} />
      <Tabs.Screen name="bookings" options={{ title: t("nav.bookings"), tabBarIcon: ({ color, size }) => <CalendarCheck color={color} size={size} /> }} />
      <Tabs.Screen name="account" options={{ title: t("nav.account"), tabBarIcon: ({ color, size }) => <UserRound color={color} size={size} /> }} />
    </Tabs>
  );
}
