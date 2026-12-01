import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { colors } from "@/theme";

export interface MapPoint {
  id: string;
  lat: number;
  lng: number;
  label: string;
  href?: { pathname: "/hotel/[slug]"; params: Record<string, string> };
}

/** Native map with price pins. Uses Apple Maps on iOS and Google Maps on Android. */
export function HotelMap({ center, points, delta = 0.12 }: { center: { lat: number; lng: number }; points: MapPoint[]; delta?: number }) {
  return (
    <MapView
      style={StyleSheet.absoluteFill}
      initialRegion={{ latitude: center.lat, longitude: center.lng, latitudeDelta: delta, longitudeDelta: delta }}
    >
      {points.map((p) => (
        <Marker key={p.id} coordinate={{ latitude: p.lat, longitude: p.lng }} onPress={() => p.href && router.push(p.href)}>
          <View style={st.pin}>
            <Text style={st.pinText}>{p.label}</Text>
          </View>
        </Marker>
      ))}
    </MapView>
  );
}

const st = StyleSheet.create({
  pin: { backgroundColor: colors.white, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1, borderColor: "rgba(0,0,0,.1)", shadowColor: "#000", shadowOpacity: 0.15, shadowRadius: 4, elevation: 3 },
  pinText: { fontWeight: "800", fontSize: 12, color: colors.ink },
});
