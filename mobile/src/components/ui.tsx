import { BedDouble, Briefcase, Flower2, LayoutGrid, Star, Waves } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from "react-native";
import { ratingLabel, type Lang, type OfferKind } from "@roomi/shared";
import { colors, radius } from "@/theme";

export function KindIcon({ kind, size = 18, color = colors.brand700 }: { kind: OfferKind | "all"; size?: number; color?: string }) {
  const p = { size, color };
  if (kind === "dayroom") return <BedDouble {...p} />;
  if (kind === "pool") return <Waves {...p} />;
  if (kind === "spa") return <Flower2 {...p} />;
  if (kind === "workspace") return <Briefcase {...p} />;
  return <LayoutGrid {...p} />;
}

export function Chip({
  label,
  active,
  onPress,
  icon,
  disabled,
  sub,
  subStyle,
  style,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
  icon?: ReactNode;
  disabled?: boolean;
  sub?: string;
  subStyle?: StyleProp<TextStyle>;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ selected: active, disabled }}
      style={({ pressed }) => [s.chip, active && s.chipActive, disabled && { opacity: 0.4 }, pressed && { opacity: 0.8 }, style]}
    >
      <View style={s.row}>
        {icon}
        <Text style={[s.chipText, active && { color: colors.white }]}>{label}</Text>
      </View>
      {sub != null && <Text style={[s.chipSub, active && { color: "rgba(255,255,255,.85)" }, subStyle]}>{sub}</Text>}
    </Pressable>
  );
}

export function Button({ label, onPress, disabled, variant = "primary", icon }: { label: string; onPress?: () => void; disabled?: boolean; variant?: "primary" | "dark" | "danger"; icon?: ReactNode }) {
  const bg = variant === "dark" ? colors.ink : variant === "danger" ? colors.white : colors.brand600;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        s.btn,
        { backgroundColor: disabled ? colors.brand200 : bg },
        variant === "danger" && { borderWidth: 1, borderColor: "#f3c2c2" },
        pressed && { opacity: 0.85 },
      ]}
    >
      {icon}
      <Text style={[s.btnText, variant === "danger" && { color: colors.red }]}>{label}</Text>
    </Pressable>
  );
}

export function RatingBadge({ rating, lang, reviews, compact }: { rating: number; lang: Lang; reviews?: number; compact?: boolean }) {
  return (
    <View style={s.row}>
      <View style={s.rating}>
        <Text style={s.ratingText}>{rating.toFixed(1)}</Text>
      </View>
      {!compact && <Text style={s.bold}>{ratingLabel(lang, rating)}</Text>}
      {reviews != null && <Text style={s.muted}>({reviews})</Text>}
    </View>
  );
}

export function Stars({ count }: { count: number }) {
  return (
    <View style={[s.row, { gap: 1 }]}>
      {Array.from({ length: count }).map((_, i) => (
        <Star key={i} size={11} color={colors.sun400} fill={colors.sun400} />
      ))}
    </View>
  );
}

export function SampleTag({ label }: { label: string }) {
  return (
    <View style={s.sample}>
      <Text style={s.sampleText}>{label}</Text>
    </View>
  );
}

export const s = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 6 },
  chip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line },
  chipActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  chipText: { fontWeight: "700", color: colors.ink, fontSize: 14 },
  chipSub: { fontSize: 11, color: colors.muted, marginTop: 2 },
  btn: { flexDirection: "row", gap: 8, alignItems: "center", justifyContent: "center", paddingVertical: 16, borderRadius: radius.md },
  btnText: { color: colors.white, fontWeight: "800", fontSize: 16 },
  rating: { backgroundColor: colors.brand600, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  ratingText: { color: colors.white, fontWeight: "800", fontSize: 12 },
  bold: { fontWeight: "700", color: colors.ink },
  muted: { color: colors.muted },
  sample: { backgroundColor: "rgba(0,0,0,.45)", borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2, alignSelf: "flex-start" },
  sampleText: { color: colors.white, fontSize: 10, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.5 },
  h1: { fontSize: 28, fontWeight: "800", color: colors.ink },
  h2: { fontSize: 20, fontWeight: "800", color: colors.ink },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, borderWidth: 1, borderColor: "rgba(0,0,0,.05)" },
});
