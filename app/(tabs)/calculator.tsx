import React, { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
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
import { useFocusEffect } from "expo-router";
import * as Haptics from "expo-haptics";
import { Pedometer } from "expo-sensors";
import { useColors } from "@/hooks/useColors";
import { useApp } from "@/context/AppContext";
import {
  calculateCarbon,
  CarbonInput,
  CarbonResult,
  FoodType,
  formatKg,
  getCarbonLevel,
  getRecommendations,
  simulateModeChange,
  TransportMode,
} from "@/constants/carbonData";

const TRANSPORT_OPTIONS: { id: TransportMode; label: string; icon: string }[] = [
  { id: "car", label: "Car", icon: "truck" },
  { id: "motorcycle", label: "Motorcycle", icon: "navigation" },
  { id: "bus", label: "Bus", icon: "map" },
  { id: "metro", label: "Metro", icon: "arrow-right" },
  { id: "walking", label: "Walking", icon: "user" },
];

const FOOD_OPTIONS: { id: FoodType; label: string; icon: string }[] = [
  { id: "vegan", label: "Vegan", icon: "feather" },
  { id: "vegetarian", label: "Vegetarian", icon: "heart" },
  { id: "non-vegetarian", label: "Non-Veg", icon: "align-left" },
];

export default function CalculatorScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { saveCalculation, latestCalculation } = useApp();
  const scrollRef = useRef<ScrollView>(null);

  const [transportMode, setTransportMode] = useState<TransportMode>(
    latestCalculation?.input.transportMode ?? "car"
  );
  const [distance, setDistance] = useState(
    latestCalculation?.input.transportDistance.toString() ?? "20"
  );
  const [electricity, setElectricity] = useState(
    latestCalculation?.input.monthlyElectricity.toString() ?? "150"
  );
  const [foodType, setFoodType] = useState<FoodType>(
    latestCalculation?.input.foodType ?? "vegetarian"
  );
  const [plastic, setPlastic] = useState(
    latestCalculation?.input.monthlyPlasticWaste.toString() ?? "2"
  );
  const [paper, setPaper] = useState(
    latestCalculation?.input.monthlyPaperWaste.toString() ?? "1"
  );
  const [foodWaste, setFoodWaste] = useState(
    latestCalculation?.input.monthlyFoodWaste.toString() ?? "5"
  );
  const [result, setResult] = useState<CarbonResult | null>(
    latestCalculation?.result ?? null
  );
  const [stepCount, setStepCount] = useState<number | null>(null);
  const [loadingSteps, setLoadingSteps] = useState(false);
  const [justCalculated, setJustCalculated] = useState(false);

  const topPad = Platform.OS === "web" ? Math.max(insets.top, 67) : insets.top;

  useFocusEffect(
    useCallback(() => {
      return () => {
        setJustCalculated(false);
      };
    }, [])
  );

  async function handleGetSteps() {
    if (Platform.OS === "web") {
      Alert.alert(
        "Mobile only",
        "Step counting is available on iOS and Android. Please enter your walking distance manually."
      );
      return;
    }
    setLoadingSteps(true);
    try {
      const { granted } = await Pedometer.requestPermissionsAsync();
      if (!granted) {
        Alert.alert(
          "Permission needed",
          "Allow motion & fitness access in Settings so CarbonWise can read your step count."
        );
        return;
      }
      const now = new Date();
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const data = await Pedometer.getStepCountAsync(start, now);
      const km = parseFloat((data.steps * 0.000762).toFixed(2));
      setStepCount(data.steps);
      setDistance(km.toString());
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {
      Alert.alert(
        "Not available",
        "Step counting is not supported on this device. Enter distance manually."
      );
    } finally {
      setLoadingSteps(false);
    }
  }

  function handleCalculate() {
    const input: CarbonInput = {
      transportMode,
      transportDistance: parseFloat(distance) || 0,
      monthlyElectricity: parseFloat(electricity) || 0,
      foodType,
      monthlyPlasticWaste: parseFloat(plastic) || 0,
      monthlyPaperWaste: parseFloat(paper) || 0,
      monthlyFoodWaste: parseFloat(foodWaste) || 0,
    };
    const r = calculateCarbon(input);
    setResult(r);
    setJustCalculated(true);
    saveCalculation(input, r);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }

  const level = result ? getCarbonLevel(result.dailyTotal) : null;
  const recs = latestCalculation ? getRecommendations(latestCalculation.input) : [];
  const metroSaving =
    latestCalculation && transportMode === "car"
      ? simulateModeChange(latestCalculation.input, "metro")
      : 0;

  function chip(label: string, icon: string, selected: boolean, onPress: () => void) {
    return (
      <TouchableOpacity
        key={label}
        style={[
          styles.chip,
          {
            backgroundColor: selected ? colors.primary : colors.card,
            borderColor: selected ? colors.primary : colors.border,
          },
        ]}
        onPress={onPress}
        activeOpacity={0.8}
      >
        <Feather
          name={icon as any}
          size={14}
          color={selected ? colors.primaryForeground : colors.mutedForeground}
        />
        <Text style={[styles.chipText, { color: selected ? colors.primaryForeground : colors.text }]}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  }

  function numInput(
    label: string,
    value: string,
    onChange: (v: string) => void,
    unit: string,
    note?: string
  ) {
    return (
      <View style={styles.inputRow}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.inputLabel, { color: colors.text }]}>{label}</Text>
          {note ? (
            <Text style={[styles.inputNote, { color: colors.mutedForeground }]}>{note}</Text>
          ) : null}
        </View>
        <View style={[styles.inputWrap, { borderColor: colors.border, backgroundColor: colors.card }]}>
          <TextInput
            value={value}
            onChangeText={onChange}
            keyboardType="decimal-pad"
            style={[styles.input, { color: colors.text }]}
            placeholderTextColor={colors.mutedForeground}
          />
          <Text style={[styles.unit, { color: colors.mutedForeground }]}>{unit}</Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      ref={scrollRef}
      style={[styles.scroll, { backgroundColor: colors.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topPad + 16, paddingBottom: insets.bottom + 100 },
      ]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[styles.heading, { color: colors.text }]}>Carbon Calculator</Text>
      <Text style={[styles.sub, { color: colors.mutedForeground }]}>
        All values are calculated on a daily basis
      </Text>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Transportation</Text>
        <View style={styles.chips}>
          {TRANSPORT_OPTIONS.map((o) =>
            chip(o.label, o.icon, transportMode === o.id, () => {
              setTransportMode(o.id);
              if (o.id !== "walking") setStepCount(null);
              Haptics.selectionAsync();
            })
          )}
        </View>

        {transportMode === "walking" ? (
          <View style={styles.walkSection}>
            <TouchableOpacity
              style={[
                styles.stepBtn,
                { backgroundColor: colors.secondary, borderColor: colors.primary },
              ]}
              onPress={handleGetSteps}
              disabled={loadingSteps}
              activeOpacity={0.8}
            >
              {loadingSteps ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <Feather name="activity" size={16} color={colors.primary} />
              )}
              <Text style={[styles.stepBtnText, { color: colors.primary }]}>
                {loadingSteps
                  ? "Reading steps…"
                  : stepCount !== null
                  ? `${stepCount.toLocaleString()} steps today — refresh`
                  : "Use step counter"}
              </Text>
            </TouchableOpacity>

            {stepCount !== null && (
              <View style={[styles.stepConfirm, { backgroundColor: colors.primary + "18" }]}>
                <Feather name="check-circle" size={13} color={colors.primary} />
                <Text style={[styles.stepConfirmText, { color: colors.primary }]}>
                  {stepCount.toLocaleString()} steps → {distance} km auto-filled
                </Text>
              </View>
            )}

            {numInput("Walking distance", distance, setDistance, "km/day", "or enter manually")}
          </View>
        ) : (
          numInput("Daily distance", distance, setDistance, "km/day")
        )}
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Electricity</Text>
        {numInput("Monthly usage", electricity, setElectricity, "kWh/mo")}
        {electricity ? (
          <View style={[styles.hint, { backgroundColor: colors.muted }]}>
            <Text style={[styles.hintText, { color: colors.mutedForeground }]}>
              Daily average:{" "}
              <Text style={{ color: colors.primary, fontFamily: "Inter_600SemiBold" }}>
                {((parseFloat(electricity) || 0) / 30).toFixed(1)} kWh/day
              </Text>
            </Text>
          </View>
        ) : null}
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Food habits</Text>
        <View style={styles.chips}>
          {FOOD_OPTIONS.map((o) =>
            chip(o.label, o.icon, foodType === o.id, () => {
              setFoodType(o.id);
              Haptics.selectionAsync();
            })
          )}
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.cardTitle, { color: colors.text }]}>Monthly waste</Text>
        <Text style={[styles.cardNote, { color: colors.mutedForeground }]}>
          Converted to daily automatically
        </Text>
        {numInput("Plastic", plastic, setPlastic, "kg")}
        {numInput("Paper", paper, setPaper, "kg")}
        {numInput("Food waste", foodWaste, setFoodWaste, "kg")}
      </View>

      <TouchableOpacity
        style={[styles.calcBtn, { backgroundColor: colors.primary }]}
        onPress={handleCalculate}
        activeOpacity={0.85}
      >
        <Feather name="activity" size={18} color={colors.primaryForeground} />
        <Text style={[styles.calcBtnText, { color: colors.primaryForeground }]}>
          Calculate Footprint
        </Text>
      </TouchableOpacity>

      {result && level && (
        <>
          <View
            style={[
              styles.resultCard,
              { backgroundColor: level.color + "18", borderColor: level.color + "50" },
            ]}
          >
            <View style={[styles.resultBadge, { backgroundColor: level.color }]}>
              <Text style={[styles.resultBadgeText, { color: "#fff" }]}>{level.label}</Text>
            </View>
            <Text style={[styles.resultDesc, { color: level.color }]}>
              {level.description}
            </Text>
            <View style={[styles.dailyBox, { backgroundColor: level.color + "22" }]}>
              <Text style={[styles.dailyVal, { color: level.color }]}>
                {result.dailyTotal.toFixed(2)}
              </Text>
              <Text style={[styles.dailyUnit, { color: level.color + "BB" }]}>
                kg CO₂ / day
              </Text>
            </View>
            <View style={styles.resultRow}>
              <ResultStat label="Monthly" value={formatKg(result.monthlyTotal)} color={level.color} />
              <View style={[styles.resultDivider, { backgroundColor: level.color + "30" }]} />
              <ResultStat label="Annual" value={formatKg(result.annualTotal)} color={level.color} />
            </View>
          </View>

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Daily breakdown</Text>
            {Object.entries(result.breakdown).map(([key, val]) => (
              <BreakdownRow
                key={key}
                label={key.charAt(0).toUpperCase() + key.slice(1)}
                value={val}
                total={result.dailyTotal}
                barColor={colors.primary}
                trackColor={colors.muted}
                labelColor={colors.text}
                valueColor={colors.mutedForeground}
              />
            ))}
          </View>

          {transportMode === "car" && metroSaving > 0 && (
            <View style={[styles.simCard, { backgroundColor: colors.secondary, borderColor: colors.primary + "40" }]}>
              <View style={styles.simHeader}>
                <Feather name="zap" size={16} color={colors.primary} />
                <Text style={[styles.simTitle, { color: colors.primary }]}>
                  What if you switched to metro?
                </Text>
              </View>
              <Text style={[styles.simText, { color: colors.text }]}>
                Your {distance} km daily commute by car vs. metro
              </Text>
              <Text style={[styles.simSaving, { color: colors.primary }]}>
                Save {formatKg(metroSaving)} CO₂/year
              </Text>
            </View>
          )}

          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.cardTitle, { color: colors.text }]}>Recommendations</Text>
            {recs.map((r, i) => (
              <View key={i} style={styles.recRow}>
                <View style={[styles.recDot, { backgroundColor: colors.primary }]} />
                <Text style={[styles.recText, { color: colors.text }]}>{r}</Text>
              </View>
            ))}
          </View>
        </>
      )}
    </ScrollView>
  );
}

function ResultStat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={styles.resultStat}>
      <Text style={[styles.resultVal, { color }]}>{value}</Text>
      <Text style={[styles.resultLabel, { color: color + "AA" }]}>{label}</Text>
    </View>
  );
}

function BreakdownRow({
  label, value, total, barColor, trackColor, labelColor, valueColor,
}: {
  label: string; value: number; total: number;
  barColor: string; trackColor: string; labelColor: string; valueColor: string;
}) {
  const pct = total > 0 ? (value / total) * 100 : 0;
  return (
    <View style={styles.breakRow}>
      <Text style={[styles.breakLabel, { color: labelColor }]}>{label}</Text>
      <View style={[styles.breakTrack, { backgroundColor: trackColor }]}>
        <View style={[styles.breakFill, { width: `${pct}%` as any, backgroundColor: barColor }]} />
      </View>
      <Text style={[styles.breakVal, { color: valueColor }]}>{value.toFixed(2)} kg</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 14 },
  heading: { fontSize: 26, fontFamily: "Inter_700Bold" },
  sub: { fontSize: 13, fontFamily: "Inter_400Regular", marginTop: -6 },
  card: { borderRadius: 16, padding: 16, borderWidth: 1, gap: 12 },
  cardTitle: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
  cardNote: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: -6 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    flexDirection: "row", alignItems: "center", gap: 6,
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1,
  },
  chipText: { fontSize: 13, fontFamily: "Inter_500Medium" },
  walkSection: { gap: 10 },
  stepBtn: {
    flexDirection: "row", alignItems: "center", gap: 10,
    paddingHorizontal: 14, paddingVertical: 12, borderRadius: 12, borderWidth: 1,
  },
  stepBtnText: { fontSize: 14, fontFamily: "Inter_500Medium", flex: 1 },
  stepConfirm: {
    flexDirection: "row", alignItems: "center", gap: 8,
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10,
  },
  stepConfirmText: { fontSize: 13, fontFamily: "Inter_500Medium", flex: 1 },
  inputRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  inputLabel: { fontSize: 14, fontFamily: "Inter_400Regular" },
  inputNote: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 2 },
  inputWrap: {
    flexDirection: "row", alignItems: "center", borderWidth: 1,
    borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, gap: 6, width: 130,
  },
  input: { fontSize: 15, fontFamily: "Inter_500Medium", flex: 1, padding: 0 },
  unit: { fontSize: 12, fontFamily: "Inter_400Regular" },
  hint: { borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8 },
  hintText: { fontSize: 13, fontFamily: "Inter_400Regular" },
  calcBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 10, paddingVertical: 16, borderRadius: 14,
  },
  calcBtnText: { fontSize: 16, fontFamily: "Inter_600SemiBold" },
  resultCard: { borderRadius: 18, padding: 20, borderWidth: 1, gap: 14, alignItems: "center" },
  resultBadge: { borderRadius: 20, paddingHorizontal: 16, paddingVertical: 5 },
  resultBadgeText: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
  resultDesc: { fontSize: 13, fontFamily: "Inter_400Regular" },
  dailyBox: { borderRadius: 16, paddingHorizontal: 28, paddingVertical: 16, alignItems: "center", width: "100%" },
  dailyVal: { fontSize: 48, fontFamily: "Inter_700Bold", letterSpacing: -2 },
  dailyUnit: { fontSize: 14, fontFamily: "Inter_400Regular", marginTop: 4 },
  resultRow: { flexDirection: "row", width: "100%", justifyContent: "center", alignItems: "center" },
  resultDivider: { width: 1, height: 36, marginHorizontal: 24 },
  resultStat: { alignItems: "center", gap: 4 },
  resultVal: { fontSize: 20, fontFamily: "Inter_700Bold" },
  resultLabel: { fontSize: 12, fontFamily: "Inter_400Regular" },
  breakRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  breakLabel: { fontSize: 13, fontFamily: "Inter_400Regular", width: 80 },
  breakTrack: { flex: 1, height: 8, borderRadius: 4, overflow: "hidden" },
  breakFill: { height: "100%", borderRadius: 4 },
  breakVal: { fontSize: 12, fontFamily: "Inter_500Medium", width: 60, textAlign: "right" },
  simCard: { borderRadius: 14, padding: 16, borderWidth: 1, gap: 8 },
  simHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  simTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", flex: 1 },
  simText: { fontSize: 14, fontFamily: "Inter_400Regular" },
  simSaving: { fontSize: 22, fontFamily: "Inter_700Bold" },
  recRow: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  recDot: { width: 6, height: 6, borderRadius: 3, marginTop: 7 },
  recText: { fontSize: 14, fontFamily: "Inter_400Regular", flex: 1, lineHeight: 20 },
});
