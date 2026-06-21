import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";

interface Props {
  label: string;
  value: string;
  icon: string;
  iconColor?: string;
  subtitle?: string;
}

export default function StatCard({ label, value, icon, iconColor, subtitle }: Props) {
  const colors = useColors();
  const ic = iconColor ?? colors.primary;

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.iconWrap, { backgroundColor: ic + "18" }]}>
        <Feather name={icon as any} size={18} color={ic} />
      </View>
      <Text style={[styles.value, { color: colors.text }]} numberOfLines={1}>
        {value}
      </Text>
      <Text style={[styles.label, { color: colors.mutedForeground }]} numberOfLines={1}>
        {label}
      </Text>
      {subtitle ? (
        <Text style={[styles.subtitle, { color: colors.accent }]} numberOfLines={1}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, borderRadius: 14, padding: 14, borderWidth: 1, gap: 4 },
  iconWrap: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center", marginBottom: 4 },
  value: { fontSize: 20, fontFamily: "Inter_700Bold", letterSpacing: -0.5 },
  label: { fontSize: 12, fontFamily: "Inter_400Regular" },
  subtitle: { fontSize: 11, fontFamily: "Inter_500Medium", marginTop: 2 },
});
