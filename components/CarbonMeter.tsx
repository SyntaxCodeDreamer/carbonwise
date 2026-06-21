import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { useColors } from "@/hooks/useColors";
import { getCarbonLevel } from "@/constants/carbonData";

const SIZE = 180;
const RADIUS = 72;
const STROKE = 14;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
const GLOBAL_AVERAGE = 14;

interface Props {
  dailyKg: number;
}

export default function CarbonMeter({ dailyKg }: Props) {
  const colors = useColors();
  const progress = Math.min(dailyKg / GLOBAL_AVERAGE, 1);
  const offset = CIRCUMFERENCE * (1 - progress);
  const level = getCarbonLevel(dailyKg);

  return (
    <View style={styles.container}>
      <Svg width={SIZE} height={SIZE}>
        <Circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          stroke={colors.muted}
          strokeWidth={STROKE}
          fill="none"
        />
        <Circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          stroke={level.color}
          strokeWidth={STROKE}
          fill="none"
          strokeDasharray={`${CIRCUMFERENCE} ${CIRCUMFERENCE}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
          rotation="-90"
          origin={`${SIZE / 2}, ${SIZE / 2}`}
        />
      </Svg>
      <View style={styles.center} pointerEvents="none">
        <Text style={[styles.value, { color: level.color }]}>
          {dailyKg.toFixed(1)}
        </Text>
        <Text style={[styles.unit, { color: colors.mutedForeground }]}>
          kg CO₂/day
        </Text>
        <View style={[styles.badge, { backgroundColor: level.color + "20" }]}>
          <Text style={[styles.badgeText, { color: level.color }]}>
            {level.label}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: SIZE,
    height: SIZE,
    alignItems: "center",
    justifyContent: "center",
  },
  center: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  value: { fontSize: 34, fontWeight: "700", fontFamily: "Inter_700Bold", letterSpacing: -1 },
  unit: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  badge: { marginTop: 6, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3 },
  badgeText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
});
