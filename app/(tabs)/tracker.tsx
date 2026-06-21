import React, { useState } from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import ActivityItem from "@/components/ActivityItem";
import { ACTIVITY_TYPES, formatKg } from "@/constants/carbonData";

export default function TrackerScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { logActivity, activities, todayActivities, todayCarbonSaved, todayPoints } = useApp();
  const [activeTab, setActiveTab] = useState<"log" | "history">("log");

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  function handleLog(typeId: string) {
    logActivity(typeId);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }

  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 16, paddingBottom: insets.bottom + 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.heading, { color: colors.text }]}>Activity Tracker</Text>
      <Text style={[styles.sub, { color: colors.mutedForeground }]}>
        Log eco-friendly actions to reduce your score
      </Text>

      <View style={[styles.summaryRow, { backgroundColor: colors.primary }]}>
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryVal, { color: colors.primaryForeground }]}>
            {formatKg(todayCarbonSaved)}
          </Text>
          <Text style={[styles.summaryLabel, { color: colors.primaryForeground + "BB" }]}>
            CO₂ saved today
          </Text>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.primaryForeground + "30" }]} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryVal, { color: colors.primaryForeground }]}>
            {todayActivities.length}
          </Text>
          <Text style={[styles.summaryLabel, { color: colors.primaryForeground + "BB" }]}>
            actions today
          </Text>
        </View>
        <View style={[styles.divider, { backgroundColor: colors.primaryForeground + "30" }]} />
        <View style={styles.summaryItem}>
          <Text style={[styles.summaryVal, { color: colors.primaryForeground }]}>
            +{todayPoints}
          </Text>
          <Text style={[styles.summaryLabel, { color: colors.primaryForeground + "BB" }]}>
            points earned
          </Text>
        </View>
      </View>

      <View style={[styles.tabRow, { backgroundColor: colors.muted, borderRadius: 12 }]}>
        {(["log", "history"] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[
              styles.tab,
              activeTab === tab && {
                backgroundColor: colors.card,
                shadowColor: "#000",
                shadowOpacity: 0.06,
                shadowRadius: 6,
                shadowOffset: { width: 0, height: 2 },
                elevation: 2,
              },
            ]}
            onPress={() => setActiveTab(tab)}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.tabText,
                { color: activeTab === tab ? colors.text : colors.mutedForeground },
              ]}
            >
              {tab === "log" ? "Log Activity" : "History"}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {activeTab === "log" ? (
        <View style={styles.grid}>
          {ACTIVITY_TYPES.map((act) => (
            <TouchableOpacity
              key={act.id}
              style={[
                styles.actBtn,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
              onPress={() => handleLog(act.id)}
              activeOpacity={0.75}
            >
              <View style={[styles.actIcon, { backgroundColor: colors.secondary }]}>
                <Feather name={act.icon as any} size={20} color={colors.primary} />
              </View>
              <Text style={[styles.actLabel, { color: colors.text }]} numberOfLines={2}>
                {act.label}
              </Text>
              <Text style={[styles.actSaved, { color: colors.primary }]}>
                -{act.carbonSaved.toFixed(1)} kg
              </Text>
              <View style={[styles.ptsChip, { backgroundColor: colors.primary + "18" }]}>
                <Text style={[styles.ptsText, { color: colors.primary }]}>
                  +{act.points} pts
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      ) : (
        <View>
          {activities.length === 0 ? (
            <View style={[styles.empty, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Feather name="inbox" size={32} color={colors.mutedForeground} />
              <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
                No activities yet. Start logging!
              </Text>
            </View>
          ) : (
            <View style={[styles.histCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {activities.map((act) => (
                <ActivityItem key={act.id} activity={act} />
              ))}
            </View>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 16 },
  heading: { fontSize: 26, fontFamily: "Inter_700Bold" },
  sub: { fontSize: 14, fontFamily: "Inter_400Regular", marginTop: -6 },
  summaryRow: {
    flexDirection: "row",
    borderRadius: 16,
    padding: 18,
    justifyContent: "space-around",
    alignItems: "center",
  },
  summaryItem: { alignItems: "center", gap: 4 },
  summaryVal: { fontSize: 22, fontFamily: "Inter_700Bold" },
  summaryLabel: { fontSize: 11, fontFamily: "Inter_400Regular" },
  divider: { width: 1, height: 36 },
  tabRow: { flexDirection: "row", padding: 4 },
  tab: { flex: 1, paddingVertical: 10, alignItems: "center", borderRadius: 10 },
  tabText: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  actBtn: { width: "47%", borderRadius: 14, borderWidth: 1, padding: 14, gap: 8, alignItems: "flex-start" },
  actIcon: { width: 40, height: 40, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  actLabel: { fontSize: 13, fontFamily: "Inter_500Medium", lineHeight: 18, minHeight: 36 },
  actSaved: { fontSize: 15, fontFamily: "Inter_700Bold" },
  ptsChip: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  ptsText: { fontSize: 11, fontFamily: "Inter_600SemiBold" },
  empty: { borderRadius: 16, borderWidth: 1, padding: 40, alignItems: "center", gap: 12 },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center" },
  histCard: { borderRadius: 16, borderWidth: 1, paddingHorizontal: 16 },
});
