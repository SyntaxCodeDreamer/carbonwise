import React, { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { useColors } from "@/hooks/useColors";
import { useTheme, ThemePreference } from "@/context/ThemeContext";
import { useApp } from "@/context/AppContext";
import { useAuth } from "@/context/AuthContext";
import { usePDFReport } from "@/hooks/usePDFReport";
import BadgeCard from "@/components/BadgeCard";
import { BADGES, formatKg } from "@/constants/carbonData";

const THEME_OPTIONS: { id: ThemePreference; label: string; icon: string }[] = [
  { id: "light", label: "Light", icon: "sun" },
  { id: "dark", label: "Dark", icon: "moon" },
  { id: "system", label: "System", icon: "smartphone" },
];

export default function ProfileScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { themePreference, setThemePreference } = useTheme();
  const { userProfile, updateProfile, totalCarbonSaved, activities, streak, latestCalculation } =
    useApp();
  const { userName, logout } = useAuth();
  const { downloadReport, generating } = usePDFReport();
  const [editModal, setEditModal] = useState(false);
  const [nameInput, setNameInput] = useState(userProfile.name);
  const [confirmingLogout, setConfirmingLogout] = useState(false);

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const displayName = userName || userProfile.name;
  const initials = displayName
    .split(" ")
    .map((w: string) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  function handleSave() {
    if (nameInput.trim()) {
      updateProfile({ name: nameInput.trim() });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    setEditModal(false);
  }

  async function handleDownloadReport(period: "daily" | "weekly" | "monthly") {
    if (!latestCalculation) {
      alert("Calculate your footprint first, then download a report.");
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const result = await downloadReport(period);
    if (result?.success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  }

  function handleLogout() {
    if (!confirmingLogout) {
      setConfirmingLogout(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setTimeout(() => setConfirmingLogout(false), 4000);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      logout();
    }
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
      <View style={styles.headerRow}>
        <Text style={[styles.heading, { color: colors.text }]}>Profile</Text>
        <TouchableOpacity
          style={[styles.editBtn, { borderColor: colors.border }]}
          onPress={() => { setNameInput(userProfile.name); setEditModal(true); }}
        >
          <Feather name="edit-2" size={16} color={colors.mutedForeground} />
        </TouchableOpacity>
      </View>

      <View style={[styles.profileCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <Text style={[styles.avatarText, { color: colors.primaryForeground }]}>{initials}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.name, { color: colors.text }]}>{displayName}</Text>
          <Text style={[styles.memberLabel, { color: colors.mutedForeground }]}>
            CarbonWise Member
          </Text>
        </View>
        <View style={[styles.pointsChip, { backgroundColor: colors.primary }]}>
          <Feather name="award" size={13} color={colors.primaryForeground} />
          <Text style={[styles.pointsText, { color: colors.primaryForeground }]}>
            {userProfile.totalPoints} pts
          </Text>
        </View>
      </View>

      <View style={styles.statsGrid}>
        <StatBox label="Activities logged" value={activities.length.toString()} icon="check-circle" colors={colors} />
        <StatBox label="CO₂ saved" value={formatKg(totalCarbonSaved)} icon="trending-down" colors={colors} />
        <StatBox label="Day streak" value={`${streak}d`} icon="zap" colors={colors} />
        <StatBox
          label="Daily footprint"
          value={latestCalculation ? formatKg(latestCalculation.result.dailyTotal) : "—"}
          icon="activity"
          colors={colors}
        />
      </View>

      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.sectionHeader}>
          <Feather name="sliders" size={16} color={colors.primary} />
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Appearance</Text>
        </View>
        <View style={styles.themeRow}>
          {THEME_OPTIONS.map((opt) => {
            const selected = themePreference === opt.id;
            return (
              <TouchableOpacity
                key={opt.id}
                style={[
                  styles.themeBtn,
                  {
                    backgroundColor: selected ? colors.primary : colors.muted,
                    borderColor: selected ? colors.primary : colors.border,
                    flex: 1,
                  },
                ]}
                onPress={() => {
                  setThemePreference(opt.id);
                  Haptics.selectionAsync();
                }}
                activeOpacity={0.8}
              >
                <Feather
                  name={opt.icon as any}
                  size={16}
                  color={selected ? colors.primaryForeground : colors.mutedForeground}
                />
                <Text
                  style={[
                    styles.themeBtnText,
                    { color: selected ? colors.primaryForeground : colors.text },
                  ]}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={styles.sectionHeader}>
          <Feather name="download" size={16} color={colors.primary} />
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Download PDF Report</Text>
        </View>
        <Text style={[styles.reportNote, { color: colors.mutedForeground }]}>
          Generate a PDF of your carbon footprint data to save or share.
        </Text>
        {(["daily", "weekly", "monthly"] as const).map((period) => {
          const isGenerating = generating === period;
          return (
            <TouchableOpacity
              key={period}
              style={[
                styles.reportBtn,
                { backgroundColor: colors.muted, borderColor: colors.border },
                isGenerating && { opacity: 0.6 },
              ]}
              onPress={() => handleDownloadReport(period)}
              disabled={!!generating}
              activeOpacity={0.8}
            >
              {isGenerating ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <Feather name="file-text" size={16} color={colors.primary} />
              )}
              <Text style={[styles.reportBtnText, { color: colors.text }]}>
                {isGenerating
                  ? "Generating…"
                  : `${period.charAt(0).toUpperCase() + period.slice(1)} Report`}
              </Text>
              {!isGenerating && (
                <Feather name="download" size={16} color={colors.mutedForeground} />
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={[styles.badgeHeading, { color: colors.text }]}>Badges</Text>
      <Text style={[styles.badgeSub, { color: colors.mutedForeground }]}>
        {userProfile.earnedBadges.length} / {BADGES.length} earned
      </Text>
      <View style={[styles.progressBar, { backgroundColor: colors.muted }]}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${(userProfile.earnedBadges.length / BADGES.length) * 100}%` as any,
              backgroundColor: colors.primary,
            },
          ]}
        />
      </View>
      <View style={styles.badgeGrid}>
        {BADGES.map((b) => (
          <BadgeCard key={b.id} badge={b} earned={userProfile.earnedBadges.includes(b.id)} />
        ))}
      </View>

      {latestCalculation && (
        <>
          <Text style={[styles.badgeHeading, { color: colors.text }]}>Footprint snapshot</Text>
          <View style={[styles.snapshotCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {Object.entries(latestCalculation.result.breakdown).map(([key, val]) => {
              const pct = (val / latestCalculation.result.dailyTotal) * 100;
              return (
                <View key={key} style={styles.snapshotRow}>
                  <Text style={[styles.snapshotLabel, { color: colors.text }]}>
                    {key.charAt(0).toUpperCase() + key.slice(1)}
                  </Text>
                  <View style={[styles.snapshotTrack, { backgroundColor: colors.muted }]}>
                    <View
                      style={[
                        styles.snapshotFill,
                        { width: `${pct}%` as any, backgroundColor: colors.primary },
                      ]}
                    />
                  </View>
                  <Text style={[styles.snapshotVal, { color: colors.mutedForeground }]}>
                    {val.toFixed(2)} kg
                  </Text>
                </View>
              );
            })}
          </View>
        </>
      )}

      {confirmingLogout ? (
        <View style={styles.logoutConfirmRow}>
          <TouchableOpacity
            style={[styles.logoutConfirmBtn, { backgroundColor: colors.destructive }]}
            onPress={handleLogout}
            activeOpacity={0.85}
          >
            <Feather name="log-out" size={16} color="#fff" />
            <Text style={styles.logoutConfirmText}>Yes, sign out</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.logoutCancelBtn, { borderColor: colors.border, backgroundColor: colors.muted }]}
            onPress={() => setConfirmingLogout(false)}
            activeOpacity={0.8}
          >
            <Text style={[styles.logoutCancelText, { color: colors.text }]}>Cancel</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity
          style={[styles.logoutBtn, { borderColor: colors.destructive + "50" }]}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <Feather name="log-out" size={17} color={colors.destructive} />
          <Text style={[styles.logoutText, { color: colors.destructive }]}>Sign Out</Text>
        </TouchableOpacity>
      )}

      <Modal visible={editModal} animationType="slide" presentationStyle="formSheet">
        <View style={[styles.modal, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Edit Display Name</Text>
            <TouchableOpacity onPress={() => setEditModal(false)} hitSlop={8}>
              <Feather name="x" size={22} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>
          <View style={styles.modalBody}>
            <Text style={[styles.fieldLabel, { color: colors.mutedForeground }]}>Name</Text>
            <TextInput
              value={nameInput}
              onChangeText={setNameInput}
              style={[
                styles.nameInput,
                { color: colors.text, borderColor: colors.border, backgroundColor: colors.card },
              ]}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleSave}
            />
            <TouchableOpacity
              style={[styles.saveBtn, { backgroundColor: colors.primary }]}
              onPress={handleSave}
            >
              <Text style={[styles.saveBtnText, { color: colors.primaryForeground }]}>
                Save changes
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

function StatBox({
  label, value, icon, colors,
}: {
  label: string; value: string; icon: string;
  colors: ReturnType<typeof import("@/hooks/useColors").useColors>;
}) {
  return (
    <View style={[statStyles.box, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Feather name={icon as any} size={18} color={colors.primary} />
      <Text style={[statStyles.val, { color: colors.text }]} numberOfLines={1}>{value}</Text>
      <Text style={[statStyles.label, { color: colors.mutedForeground }]} numberOfLines={2}>{label}</Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  box: { width: "47%", borderRadius: 14, borderWidth: 1, padding: 14, gap: 6 },
  val: { fontSize: 22, fontFamily: "Inter_700Bold" },
  label: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 16 },
});

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 16 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  heading: { fontSize: 26, fontFamily: "Inter_700Bold" },
  editBtn: { width: 38, height: 38, borderRadius: 12, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  profileCard: { borderRadius: 18, borderWidth: 1, padding: 18, flexDirection: "row", alignItems: "center", gap: 14 },
  avatar: { width: 54, height: 54, borderRadius: 17, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 20, fontFamily: "Inter_700Bold" },
  name: { fontSize: 17, fontFamily: "Inter_700Bold" },
  memberLabel: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 2 },
  pointsChip: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  pointsText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  section: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 14 },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  sectionTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  themeRow: { flexDirection: "row", gap: 8 },
  themeBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 7, paddingVertical: 11, borderRadius: 12, borderWidth: 1,
  },
  themeBtnText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  reportNote: { fontSize: 13, fontFamily: "Inter_400Regular", lineHeight: 18 },
  reportBtn: {
    flexDirection: "row", alignItems: "center", gap: 12,
    paddingHorizontal: 14, paddingVertical: 13, borderRadius: 12, borderWidth: 1,
  },
  reportBtnText: { flex: 1, fontSize: 14, fontFamily: "Inter_500Medium" },
  badgeHeading: { fontSize: 16, fontFamily: "Inter_600SemiBold", marginTop: 4 },
  badgeSub: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: -8 },
  progressBar: { height: 6, borderRadius: 3, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 3 },
  badgeGrid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 10 },
  snapshotCard: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 14 },
  snapshotRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  snapshotLabel: { fontSize: 13, fontFamily: "Inter_400Regular", width: 80 },
  snapshotTrack: { flex: 1, height: 8, borderRadius: 4, overflow: "hidden" },
  snapshotFill: { height: "100%", borderRadius: 4 },
  snapshotVal: { fontSize: 12, fontFamily: "Inter_500Medium", width: 56, textAlign: "right" },
  modal: { flex: 1 },
  modalHeader: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1, paddingTop: 56,
  },
  modalTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  modalBody: { padding: 20, gap: 12 },
  fieldLabel: { fontSize: 13, fontFamily: "Inter_500Medium" },
  nameInput: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, fontFamily: "Inter_400Regular" },
  saveBtn: { borderRadius: 14, paddingVertical: 16, alignItems: "center", marginTop: 8 },
  saveBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  logoutBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 10, paddingVertical: 14, borderRadius: 14, borderWidth: 1, marginTop: 4,
  },
  logoutText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  logoutConfirmRow: { flexDirection: "row", gap: 10, marginTop: 4 },
  logoutConfirmBtn: {
    flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, paddingVertical: 14, borderRadius: 14,
  },
  logoutConfirmText: { fontSize: 15, fontFamily: "Inter_600SemiBold", color: "#fff" },
  logoutCancelBtn: {
    flex: 1, alignItems: "center", justifyContent: "center",
    paddingVertical: 14, borderRadius: 14, borderWidth: 1,
  },
  logoutCancelText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
});
