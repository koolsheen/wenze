import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { PrefsProvider } from "@/lib/prefs";
import { colors } from "@/theme";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <PrefsProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            headerTintColor: colors.ink,
            headerTitleStyle: { fontWeight: "800" },
            headerShadowVisible: false,
            headerStyle: { backgroundColor: colors.sand },
            contentStyle: { backgroundColor: colors.sand },
            headerBackButtonDisplayMode: "minimal",
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="search" options={{ title: "" }} />
          <Stack.Screen name="hotel/[slug]" options={{ title: "", headerTransparent: true }} />
          <Stack.Screen name="checkout" options={{ title: "" }} />
          <Stack.Screen name="booking/[ref]" options={{ title: "" }} />
        </Stack>
      </PrefsProvider>
    </SafeAreaProvider>
  );
}
