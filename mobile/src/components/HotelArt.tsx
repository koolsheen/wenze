import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Circle, Defs, Ellipse, LinearGradient, Path, Rect, Stop } from "react-native-svg";
import type { OfferKind } from "@roomi/shared";

/** Illustrated placeholder until partner hotels upload photos (same art as the website). */
export function HotelArt({
  palette,
  kind = "dayroom",
  seed = 0,
  style,
}: {
  palette: [string, string];
  kind?: OfferKind;
  seed?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const [a, b] = palette;
  const id = `g${seed}${kind}${a.slice(1)}`;
  const sunX = 70 + (seed % 5) * 40;
  return (
    <View style={[styles.wrap, style]}>
      <Svg width="100%" height="100%" viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice">
        <Defs>
          <LinearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={b} />
            <Stop offset="1" stopColor={a} stopOpacity={0.85} />
          </LinearGradient>
          <LinearGradient id={`${id}w`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#7fd3e0" />
            <Stop offset="1" stopColor="#2b8fb0" />
          </LinearGradient>
        </Defs>
        <Rect width="400" height="260" fill={`url(#${id}s)`} />
        <Circle cx={sunX} cy="70" r="34" fill="#fff6dc" opacity={0.9} />
        {kind === "pool" ? (
          <>
            <Rect x="0" y="150" width="400" height="110" fill={`url(#${id}w)`} />
            {[170, 195, 220, 245].map((y, i) => (
              <Path key={y} d={`M0 ${y} q25 -8 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0`} stroke="#fff" strokeOpacity={0.5 - i * 0.08} strokeWidth={3} fill="none" />
            ))}
            <Path d="M300 150 v-70 M300 80 q-30 -5 -45 15 M300 80 q30 -5 45 15 M300 80 q-10 -25 -35 -25 M300 80 q10 -25 35 -25" stroke={a} strokeWidth={6} fill="none" strokeLinecap="round" />
          </>
        ) : kind === "spa" ? (
          <>
            <Rect x="0" y="180" width="400" height="80" fill={a} opacity={0.55} />
            <Ellipse cx="200" cy="190" rx="90" ry="14" fill="#fff" opacity={0.35} />
            {[0, 1, 2].map((i) => (
              <Ellipse key={i} cx={170 + i * 30} cy={170 - i * 6} rx="22" ry="12" fill="#fff" opacity={0.8 - i * 0.15} />
            ))}
            <Path d="M200 150 c-20 -30 -10 -60 0 -70 c10 10 20 40 0 70z" fill="#fff" opacity={0.7} />
          </>
        ) : kind === "workspace" ? (
          <>
            <Rect x="0" y="190" width="400" height="70" fill={a} opacity={0.6} />
            <Rect x="120" y="150" width="160" height="10" rx="3" fill="#fff" opacity={0.9} />
            <Rect x="160" y="100" width="80" height="50" rx="4" fill="#fff" opacity={0.85} />
            <Rect x="135" y="160" width="8" height="40" fill="#fff" opacity={0.8} />
            <Rect x="257" y="160" width="8" height="40" fill="#fff" opacity={0.8} />
          </>
        ) : (
          <>
            <Rect x="0" y="185" width="400" height="75" fill={a} opacity={0.55} />
            <Rect x="110" y="140" width="180" height="50" rx="10" fill="#fff" opacity={0.92} />
            <Rect x="110" y="120" width="60" height="30" rx="8" fill="#fff" opacity={0.75} />
            <Rect x="230" y="120" width="60" height="30" rx="8" fill="#fff" opacity={0.75} />
            <Rect x="100" y="185" width="200" height="12" rx="4" fill="#fff" opacity={0.6} />
          </>
        )}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({ wrap: { overflow: "hidden", backgroundColor: "#d0efe5" } });
