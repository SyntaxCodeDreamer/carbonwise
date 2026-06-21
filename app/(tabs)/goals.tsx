import React, { useState } from "react";
import {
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
import { useApp } from "@/context/AppContext";
import GoalCard from "@/components/GoalCard";

const GOAL_TEMPLATES = [
  { title: "Use public transport 15 times", unit: "times", targetValue: 15, days: 30 },
  { title: "Log 20 eco activities", unit: "activities", targetValue: 20, days: 30 },
  { title: "Walk 20 km this month", unit: "km", targetValue: 20, days: 30 },
  { title: "Plant 3 trees", unit: "trees", targetValue: 3, days: 90 },
  { title: "Zero plastic waste days", unit: "days", targetValue: 10, days: 30 },
  { title: "Have 12 plant-based meals", unit: "meals", targetValue: 12, days: 30 },
];

export default function GoalsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { goals, addGoal, updateGoalProgress, deleteGoal } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [customTitle, setCustomTitle] = useState("");
  const [customTarget, setCustomTarget] = useState("10");
  const [customUnit, setCustomUnit] = useState("activities");
  const [customDays, setCustomDays] = useState("30");
  const [selectedTemplate, setSelectedTemplate] = useState<number | null>(null);

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;
  const activeGoals = goals.filter((g) => !g.completed);
  const doneGoals = goals.filter((g) => g.completed);

  function handleAdd() {
    let title = customTitle.trim();
    let unit = customUnit.trim() || "activities";
    let target = parseInt(customTarget) || 10;
    let days = parseInt(customDays) || 30;

    if (selectedTemplate !== null) {
      const t = GOAL_TEMPLATES[selectedTemplate]!;
      title = t.title;
      unit = t.unit;
      target = t.targetValue;
      days = t.days;
    }

    if (!title) return;

    const deadline = new Date();
    deadline.setDate(deadline.getDate() + days);

    addGoal({ title, unit, targetValue: target, deadline: deadline.toISOString().split("T")[0] as string });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setShowModal(false);
    setCustomTitle("");
    setSelectedTemplate(null);
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingTop: topPad + 16, paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.heading, { color: colors.text }]}>Goals</Text>
            <Text style={[styles.sub, { color: colors.mutedForeground }]}>
              {activeGoals.length} active · {doneGoals.length} completed
            </Text>
          </View>
          <TouchableOpacity
            style={[styles.addBtn, { backgroundColor: colors.primary }]}
            onPress={() => setShowModal(true)}
            activeOpacity={0.85}
          >
            <Feather name="plus" size={18} color={colors.primaryForeground} />
          </TouchableOpacity>
        </View>

        {goals.length === 0 && (
          <View style={[styles.empty, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Feather name="flag" size={36} color={colors.mutedForeground} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              Set your first goal
            </Text>
            <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
              Sustainability goals help you build lasting eco-friendly habits
            </Text>
            <TouchableOpacity
              style={[styles.emptyBtn, { backgroundColor: colors.primary }]}
              onPress={() => setShowModal(true)}
            >
              <Text style={[styles.emptyBtnText, { color: colors.primaryForeground }]}>
                Add a goal
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {activeGoals.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Active</Text>
            {activeGoals.map((g) => (
              <GoalCard
                key={g.id}
                goal={g}
                onIncrement={() => updateGoalProgress(g.id, 1)}
                onDelete={() => deleteGoal(g.id)}
              />
            ))}
          </>
        )}

        {doneGoals.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Completed</Text>
            {doneGoals.map((g) => (
              <GoalCard
                key={g.id}
                goal={g}
                onIncrement={() => {}}
                onDelete={() => deleteGoal(g.id)}
              />
            ))}
          </>
        )}
      </ScrollView>

      <Modal visible={showModal} animationType="slide" presentationStyle="pageSheet">
        <View style={[styles.modal, { backgroundColor: colors.background }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Add Goal</Text>
            <TouchableOpacity onPress={() => setShowModal(false)} hitSlop={8}>
              <Feather name="x" size={22} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.modalScroll}
            contentContainerStyle={styles.modalContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={[styles.modalSection, { color: colors.text }]}>Quick templates</Text>
            {GOAL_TEMPLATES.map((t, i) => (
              <TouchableOpacity
                key={i}
                style={[
                  styles.template,
                  {
                    backgroundColor: selectedTemplate === i ? colors.secondary : colors.card,
                    borderColor: selectedTemplate === i ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => {
                  setSelectedTemplate(i);
                  setCustomTitle("");
                  Haptics.selectionAsync();
                }}
              >
                <View style={styles.templateRow}>
                  <Feather
                    name={selectedTemplate === i ? "check-circle" : "circle"}
                    size={16}
                    color={selectedTemplate === i ? colors.primary : colors.mutedForeground}
                  />
                  <Text style={[styles.templateText, { color: colors.text }]}>{t.title}</Text>
                </View>
                <Text style={[styles.templateMeta, { color: colors.mutedForeground }]}>
                  Target: {t.targetValue} {t.unit} · {t.days} days
                </Text>
              </TouchableOpacity>
            ))}

            <Text style={[styles.modalSection, { color: colors.text }]}>Custom goal</Text>
            <View style={[styles.inputGroup, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <TextInput
                value={customTitle}
                onChangeText={(v) => { setCustomTitle(v); setSelectedTemplate(null); }}
                placeholder="Goal title..."
                placeholderTextColor={colors.mutedForeground}
                style={[styles.textInput, { color: colors.text, borderBottomColor: colors.border }]}
              />
              <View style={styles.inputRow2}>
                <View style={styles.inputField}>
                  <Text style={[styles.inputLbl, { color: colors.mutedForeground }]}>Target</Text>
                  <TextInput
                    value={customTarget}
                    onChangeText={setCustomTarget}
                    keyboardType="number-pad"
                    style={[styles.inlineInput, { color: colors.text }]}
                    onFocus={() => setSelectedTemplate(null)}
                  />
                </View>
                <View style={styles.inputField}>
                  <Text style={[styles.inputLbl, { color: colors.mutedForeground }]}>Unit</Text>
                  <TextInput
                    value={customUnit}
                    onChangeText={setCustomUnit}
                    style={[styles.inlineInput, { color: colors.text }]}
                    onFocus={() => setSelectedTemplate(null)}
                  />
                </View>
                <View style={styles.inputField}>
                  <Text style={[styles.inputLbl, { color: colors.mutedForeground }]}>Days</Text>
                  <TextInput
                    value={customDays}
                    onChangeText={setCustomDays}
                    keyboardType="number-pad"
                    style={[styles.inlineInput, { color: colors.text }]}
                    onFocus={() => setSelectedTemplate(null)}
                  />
                </View>
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.confirmBtn,
                {
                  backgroundColor:
                    selectedTemplate !== null || customTitle.trim()
                      ? colors.primary
                      : colors.muted,
                },
              ]}
              onPress={handleAdd}
            >
              <Text
                style={[
                  styles.confirmText,
                  {
                    color:
                      selectedTemplate !== null || customTitle.trim()
                        ? colors.primaryForeground
                        : colors.mutedForeground,
                  },
                ]}
              >
                Add Goal
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 12 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  heading: { fontSize: 26, fontFamily: "Inter_700Bold" },
  sub: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: 2 },
  addBtn: { width: 42, height: 42, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  sectionTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginTop: 4 },
  empty: { borderRadius: 18, borderWidth: 1, padding: 36, alignItems: "center", gap: 12, marginTop: 8 },
  emptyTitle: { fontSize: 18, fontFamily: "Inter_600SemiBold" },
  emptyText: { fontSize: 14, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 20 },
  emptyBtn: { borderRadius: 12, paddingHorizontal: 24, paddingVertical: 12 },
  emptyBtnText: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  modal: { flex: 1 },
  modalHeader: {
    flexDirection: "row", justifyContent: "space-between", alignItems: "center",
    paddingHorizontal: 20, paddingVertical: 16, borderBottomWidth: 1, paddingTop: 56,
  },
  modalTitle: { fontSize: 18, fontFamily: "Inter_700Bold" },
  modalScroll: { flex: 1 },
  modalContent: { padding: 20, gap: 12, paddingBottom: 60 },
  modalSection: { fontSize: 14, fontFamily: "Inter_600SemiBold", marginTop: 8 },
  template: { borderRadius: 12, borderWidth: 1, padding: 14, gap: 6 },
  templateRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  templateText: { fontSize: 14, fontFamily: "Inter_500Medium", flex: 1 },
  templateMeta: { fontSize: 12, fontFamily: "Inter_400Regular" },
  inputGroup: { borderRadius: 14, borderWidth: 1, overflow: "hidden" },
  textInput: { fontSize: 15, fontFamily: "Inter_400Regular", padding: 14, borderBottomWidth: 1 },
  inputRow2: { flexDirection: "row" },
  inputField: { flex: 1, padding: 12, gap: 4 },
  inputLbl: { fontSize: 11, fontFamily: "Inter_400Regular" },
  inlineInput: { fontSize: 15, fontFamily: "Inter_500Medium", padding: 0 },
  confirmBtn: { borderRadius: 14, paddingVertical: 16, alignItems: "center", marginTop: 8 },
  confirmText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
});
