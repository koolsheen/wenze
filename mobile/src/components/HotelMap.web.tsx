import { StyleSheet, Text, View } from "react-native";
import { colors } from "@/theme";
import type { MapPoint } from "./HotelMap";

export type { MapPoint };

/** react-native-maps has no web build; the website has its own Leaflet map. */
export function HotelMap({ points }: { center: { lat: number; lng: number }; points: MapPoint[]; delta?: number }) {
  return (
    <View style={[StyleSheet.absoluteFill, { alignItems: "center", justifyContent: "center", backgroundColor: colors.brand50 }]}>
      <Text style={{ color: colors.muted }}>Map: {points.length} hotels (native only)</Text>
    </View>
  );
}
