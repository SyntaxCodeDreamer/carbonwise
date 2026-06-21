import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import CarbonMeter from "@/components/CarbonMeter";
import StatCard from "@/components/StatCard";
import WeeklyChart from "@/components/WeeklyChart";
import ActivityItem from "@/components/ActivityItem";
import { formatKg } from "@/constants/carbonData";

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const {
    latestCalculation,
    todayActivities,
    todayCarbonSaved,
    weeklyData,
    totalCarbonSaved,
    streak,
    userProfile,
  } = useApp();

  const topPad =
    Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const daily = latestCalculation?.result.dailyTotal ?? 0;
  const netDaily = Math.max(0, daily - todayCarbonSaved);

  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: topPad + 16,
          paddingBottom: insets.bottom + 90,
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.mutedForeground }]}>
            {getGreeting()}, {userProfile.name.split(" ")[0]}
          </Text>
          <Text style={[styles.date, { color: colors.text }]}>
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </Text>
        </View>
        <View style={[styles.pointsBadge, { backgroundColor: colors.secondary }]}>
          <Feather name="award" size={14} color={colors.primary} />
          <Text style={[styles.pointsText, { color: colors.primary }]}>
            {userProfile.totalPoints} pts
          </Text>
        </View>
      </View>

      {latestCalculation ? (
        <View style={styles.meterSection}>
          <View style={styles.meterRow}>
            <CarbonMeter dailyKg={netDaily} />
            <View style={styles.meterMeta}>
              <View style={[styles.metaItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.metaVal, { color: colors.text }]}>{streak}</Text>
                <Text style={[styles.metaLabel, { color: colors.mutedForeground }]}>day streak</Text>
              </View>
              <View style={[styles.metaItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.metaVal, { color: colors.primary }]}>{formatKg(totalCarbonSaved)}</Text>
                <Text style={[styles.metaLabel, { color: colors.mutedForeground }]}>CO₂ saved</Text>
              </View>
              <View style={[styles.metaItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Text style={[styles.metaVal, { color: colors.text }]}>{todayActivities.length}</Text>
                <Text style={[styles.metaLabel, { color: colors.mutedForeground }]}>today's acts</Text>
              </View>
            </View>
          </View>
        </View>
      ) : (
        <TouchableOpacity
          style={[styles.calcPrompt, { backgroundColor: colors.primary }]}
          onPress={() => router.push("/(tabs)/calculator")}
          activeOpacity={0.85}
        >
          <Feather name="activity" size={20} color={colors.primaryForeground} />
          <View>
            <Text style={[styles.calcTitle, { color: colors.primaryForeground }]}>
              Calculate your footprint
            </Text>
            <Text style={[styles.calcSub, { color: colors.primaryForeground + "CC" }]}>
              Tap to get started with your carbon score
            </Text>
          </View>
          <Feather name="chevron-right" size={20} color={colors.primaryForeground} />
        </TouchableOpacity>
      )}

      <View style={styles.statsRow}>
        <StatCard
          label="Daily"
          value={formatKg(daily)}
          icon="sun"
          subtitle="baseline"
        />
        <StatCard
          label="Monthly"
          value={formatKg(daily * 30)}
          icon="calendar"
        />
        <StatCard
          label="Annual"
          value={formatKg(daily * 365)}
          icon="globe"
          iconColor={colors.warning}
        />
      </View>

      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            This week's savings
          </Text>
          <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>
            kg CO₂ saved
          </Text>
        </View>
        <WeeklyChart data={weeklyData} />
      </View>

      <View style={styles.sectionHeaderRow}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Recent activities
        </Text>
        <TouchableOpacity onPress={() => router.push("/(tabs)/tracker")}>
          <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
        </TouchableOpacity>
      </View>

      {todayActivities.length === 0 ? (
        <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Feather name="check-circle" size={28} color={colors.mutedForeground} />
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            No activities logged today
          </Text>
          <TouchableOpacity
            style={[styles.emptyBtn, { borderColor: colors.primary }]}
            onPress={() => router.push("/(tabs)/tracker")}
          >
            <Text style={[styles.emptyBtnText, { color: colors.primary }]}>
              Log an activity
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={[styles.actCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {todayActivities.slice(0, 5).map((act) => (
            <ActivityItem key={act.id} activity={act} />
          ))}
        </View>
      )}
    </ScrollView>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 16 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  greeting: { fontSize: 13, fontFamily: "Inter_400Regular" },
  date: { fontSize: 20, fontFamily: "Inter_700Bold", marginTop: 2 },
  pointsBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  pointsText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  meterSection: { alignItems: "center" },
  meterRow: { flexDirection: "row", alignItems: "center", gap: 16 },
  meterMeta: { gap: 8, flex: 1 },
  metaItem: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
    alignItems: "center",
  },
  metaVal: { fontSize: 18, fontFamily: "Inter_700Bold" },
  metaLabel: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 1 },
  calcPrompt: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 18,
    borderRadius: 16,
  },
  calcTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  calcSub: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  statsRow: { flexDirection: "row", gap: 10 },
  section: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    gap: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  sectionSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  seeAll: { fontSize: 13, fontFamily: "Inter_500Medium" },
  emptyCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 32,
    alignItems: "center",
    gap: 12,
  },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  emptyBtn: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  emptyBtnText: { fontSize: 14, fontFamily: "Inter_500Medium" },
  actCard: { borderRadius: 16, borderWidth: 1, paddingHorizontal: 16 },
});
