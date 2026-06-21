import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import { DailySaved } from "@/context/AppContext";
import { getDayLabel } from "@/constants/carbonData";

interface Props {
  data: DailySaved[];
}

const MAX_HEIGHT = 64;

export default function WeeklyChart({ data }: Props) {
  const colors = useColors();
  const maxVal = Math.max(...data.map((d) => d.carbonSaved), 0.1);

  return (
    <View style={styles.container}>
      {data.map((item) => {
        const height = Math.max((item.carbonSaved / maxVal) * MAX_HEIGHT, 4);
        const isToday = item.date === new Date().toISOString().split("T")[0];
        const barColor = item.carbonSaved > 0 ? colors.primary : colors.border;
        return (
          <View key={item.date} style={styles.barGroup}>
            <View style={[styles.barBg, { height: MAX_HEIGHT, backgroundColor: colors.muted, borderRadius: 6 }]}>
              <View
                style={[
                  styles.bar,
                  {
                    height,
                    backgroundColor: barColor,
                    borderRadius: 6,
                    opacity: isToday ? 1 : 0.7,
                  },
                ]}
              />
            </View>
            {item.carbonSaved > 0 ? (
              <Text style={[styles.val, { color: colors.primary }]}>
                {item.carbonSaved.toFixed(0)}
              </Text>
            ) : (
              <Text style={[styles.val, { color: colors.mutedForeground }]}>—</Text>
            )}
            <Text
              style={[
                styles.day,
                {
                  color: isToday ? colors.primary : colors.mutedForeground,
                  fontFamily: isToday ? "Inter_600SemiBold" : "Inter_400Regular",
                },
              ]}
            >
              {getDayLabel(item.date)}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", paddingHorizontal: 4 },
  barGroup: { flex: 1, alignItems: "center", gap: 4 },
  barBg: { width: "80%", justifyContent: "flex-end", overflow: "hidden" },
  bar: { width: "100%" },
  val: { fontSize: 9, fontFamily: "Inter_500Medium" },
  day: { fontSize: 11 },
});
