import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { Goal } from "@/context/AppContext";

interface Props {
  goal: Goal;
  onIncrement: () => void;
  onDelete: () => void;
}

export default function GoalCard({ goal, onIncrement, onDelete }: Props) {
  const colors = useColors();
  const progress = Math.min(goal.currentValue / goal.targetValue, 1);
  const pct = Math.round(progress * 100);
  const daysLeft = Math.max(
    0,
    Math.ceil((new Date(goal.deadline).getTime() - Date.now()) / 86400000)
  );

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: goal.completed ? colors.primary : colors.border,
          borderWidth: goal.completed ? 1.5 : 1,
        },
      ]}
    >
      <View style={styles.header}>
        <View style={styles.titleRow}>
          {goal.completed && (
            <View style={[styles.completedBadge, { backgroundColor: colors.primary }]}>
              <Feather name="check" size={10} color={colors.primaryForeground} />
            </View>
          )}
          <Text
            style={[styles.title, { color: goal.completed ? colors.primary : colors.text }]}
            numberOfLines={2}
          >
            {goal.title}
          </Text>
        </View>
        <TouchableOpacity onPress={onDelete} hitSlop={8}>
          <Feather name="trash-2" size={16} color={colors.mutedForeground} />
        </TouchableOpacity>
      </View>

      <View style={styles.progress}>
        <View style={[styles.track, { backgroundColor: colors.muted }]}>
          <View
            style={[
              styles.fill,
              {
                width: `${pct}%` as any,
                backgroundColor: goal.completed ? colors.primary : colors.accent,
              },
            ]}
          />
        </View>
        <Text style={[styles.pct, { color: colors.primary }]}>{pct}%</Text>
      </View>

      <View style={styles.footer}>
        <Text style={[styles.meta, { color: colors.mutedForeground }]}>
          {goal.currentValue} / {goal.targetValue} {goal.unit}
        </Text>
        {!goal.completed ? (
          <View style={styles.footerRight}>
            <Text style={[styles.days, { color: colors.mutedForeground }]}>
              {daysLeft}d left
            </Text>
            <TouchableOpacity
              style={[styles.btn, { backgroundColor: colors.primary }]}
              onPress={onIncrement}
            >
              <Feather name="plus" size={14} color={colors.primaryForeground} />
            </TouchableOpacity>
          </View>
        ) : (
          <Text style={[styles.done, { color: colors.primary }]}>Completed</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, padding: 16, marginBottom: 12, gap: 12 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", gap: 8 },
  titleRow: { flex: 1, flexDirection: "row", alignItems: "center", gap: 8 },
  completedBadge: { width: 18, height: 18, borderRadius: 9, alignItems: "center", justifyContent: "center" },
  title: { fontSize: 15, fontFamily: "Inter_600SemiBold", flex: 1 },
  progress: { flexDirection: "row", alignItems: "center", gap: 10 },
  track: { flex: 1, height: 8, borderRadius: 4, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 4 },
  pct: { fontSize: 13, fontFamily: "Inter_600SemiBold", width: 36, textAlign: "right" },
  footer: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  footerRight: { flexDirection: "row", alignItems: "center", gap: 8 },
  meta: { fontSize: 12, fontFamily: "Inter_400Regular" },
  days: { fontSize: 12, fontFamily: "Inter_400Regular" },
  btn: { width: 28, height: 28, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  done: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
});
