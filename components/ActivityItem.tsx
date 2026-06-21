import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { ActivityLog } from "@/context/AppContext";

interface Props {
  activity: ActivityLog;
}

export default function ActivityItem({ activity }: Props) {
  const colors = useColors();

  return (
    <View style={[styles.row, { borderBottomColor: colors.border }]}>
      <View style={[styles.iconWrap, { backgroundColor: colors.secondary }]}>
        <Feather name="check" size={14} color={colors.primary} />
      </View>
      <View style={styles.info}>
        <Text style={[styles.label, { color: colors.text }]}>{activity.label}</Text>
        <Text style={[styles.date, { color: colors.mutedForeground }]}>
          {new Date(activity.date + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })}
        </Text>
      </View>
      <View style={styles.right}>
        <Text style={[styles.saved, { color: colors.primary }]}>
          -{activity.carbonSaved.toFixed(1)} kg
        </Text>
        <Text style={[styles.pts, { color: colors.mutedForeground }]}>
          +{activity.points} pts
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    gap: 12,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  info: { flex: 1, gap: 2 },
  label: { fontSize: 14, fontFamily: "Inter_500Medium" },
  date: { fontSize: 12, fontFamily: "Inter_400Regular" },
  right: { alignItems: "flex-end", gap: 2 },
  saved: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  pts: { fontSize: 11, fontFamily: "Inter_400Regular" },
});
