import React, { useState } from "react";
import {
  KeyboardAvoidingView,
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
import { useAuth } from "@/context/AuthContext";

export default function LoginScreen() {
  const insets = useSafeAreaInsets();
  const { setUserName } = useAuth();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleStart() {
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Please enter your name to continue.");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    setError("");
    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      await setUserName(trimmed);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={[styles.root, { backgroundColor: "#0A1A13" }]}>
      <View style={styles.circle1} />
      <View style={styles.circle2} />
      <View style={styles.circle3} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scroll,
            { paddingTop: insets.top + 60, paddingBottom: insets.bottom + 40 },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.brandWrap}>
            <View style={styles.logoRing}>
              <Feather name="wind" size={36} color="#52B788" />
            </View>
            <Text style={styles.brand}>CarbonWise</Text>
            <Text style={styles.tagline}>Track your carbon. Make a difference.</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Welcome</Text>
            <Text style={styles.cardSub}>
              Enter your name to get started on your eco journey
            </Text>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Your name</Text>
              <View style={[styles.fieldRow, error ? styles.fieldRowError : null]}>
                <Feather name="user" size={18} color="#5B8F72" />
                <TextInput
                  style={styles.fieldInput}
                  value={name}
                  onChangeText={(v) => { setName(v); setError(""); }}
                  placeholder="e.g. Alex"
                  placeholderTextColor="#3D6650"
                  autoCapitalize="words"
                  autoCorrect={false}
                  returnKeyType="go"
                  onSubmitEditing={handleStart}
                  autoFocus
                />
              </View>
              {error ? (
                <View style={styles.errorRow}>
                  <Feather name="alert-circle" size={13} color="#FF6B75" />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}
            </View>

            <TouchableOpacity
              style={[styles.submitBtn, (!name.trim() || loading) && { opacity: 0.55 }]}
              onPress={handleStart}
              disabled={!name.trim() || loading}
              activeOpacity={0.85}
            >
              <Text style={styles.submitText}>Get Started</Text>
              <Feather name="arrow-right" size={18} color="#0A1A13" />
            </TouchableOpacity>
          </View>

          <View style={styles.features}>
            {[
              { icon: "activity", text: "Track your carbon footprint" },
              { icon: "trending-down", text: "Log eco-friendly activities" },
              { icon: "award", text: "Earn badges & set goals" },
              { icon: "download", text: "Download PDF reports" },
            ].map((f) => (
              <View key={f.icon} style={styles.featureRow}>
                <View style={styles.featureIcon}>
                  <Feather name={f.icon as any} size={15} color="#52B788" />
                </View>
                <Text style={styles.featureText}>{f.text}</Text>
              </View>
            ))}
          </View>

          <Text style={styles.privacyNote}>
            Your data stays on your device — no account required.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  circle1: {
    position: "absolute", width: 320, height: 320, borderRadius: 160,
    backgroundColor: "#52B78812", top: -100, right: -100,
  },
  circle2: {
    position: "absolute", width: 220, height: 220, borderRadius: 110,
    backgroundColor: "#2D6A4F18", bottom: 80, left: -80,
  },
  circle3: {
    position: "absolute", width: 140, height: 140, borderRadius: 70,
    backgroundColor: "#40916C10", top: 180, left: -40,
  },
  scroll: { paddingHorizontal: 24, gap: 28, alignItems: "center" },
  brandWrap: { alignItems: "center", gap: 14 },
  logoRing: {
    width: 80, height: 80, borderRadius: 24,
    backgroundColor: "#52B78818", borderWidth: 1.5, borderColor: "#52B78840",
    alignItems: "center", justifyContent: "center",
  },
  brand: { fontSize: 32, fontFamily: "Inter_700Bold", color: "#C8EDD4", letterSpacing: -0.5 },
  tagline: { fontSize: 15, fontFamily: "Inter_400Regular", color: "#5B8F72", textAlign: "center" },
  card: {
    width: "100%", backgroundColor: "#0F2119",
    borderRadius: 24, padding: 24, gap: 20,
    borderWidth: 1, borderColor: "#1A3526",
  },
  cardTitle: { fontSize: 24, fontFamily: "Inter_700Bold", color: "#C8EDD4" },
  cardSub: { fontSize: 14, fontFamily: "Inter_400Regular", color: "#5B8F72", marginTop: -10, lineHeight: 20 },
  fieldGroup: { gap: 8 },
  fieldLabel: { fontSize: 13, fontFamily: "Inter_500Medium", color: "#74C69D" },
  fieldRow: {
    flexDirection: "row", alignItems: "center", gap: 12,
    backgroundColor: "#081410", borderWidth: 1, borderColor: "#1A3526",
    borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14,
  },
  fieldRowError: { borderColor: "#FF6B7560" },
  fieldInput: {
    flex: 1, fontSize: 16, fontFamily: "Inter_400Regular",
    color: "#C8EDD4", padding: 0,
  },
  errorRow: {
    flexDirection: "row", alignItems: "center", gap: 6,
    paddingHorizontal: 4,
  },
  errorText: { fontSize: 13, fontFamily: "Inter_400Regular", color: "#FF6B75" },
  submitBtn: {
    backgroundColor: "#52B788", borderRadius: 14,
    paddingVertical: 17, flexDirection: "row",
    alignItems: "center", justifyContent: "center", gap: 10, marginTop: 4,
  },
  submitText: { fontSize: 16, fontFamily: "Inter_700Bold", color: "#0A1A13" },
  features: { width: "100%", gap: 12 },
  featureRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  featureIcon: {
    width: 32, height: 32, borderRadius: 10,
    backgroundColor: "#52B78814", borderWidth: 1, borderColor: "#52B78828",
    alignItems: "center", justifyContent: "center",
  },
  featureText: { fontSize: 14, fontFamily: "Inter_400Regular", color: "#74C69D" },
  privacyNote: {
    fontSize: 12, fontFamily: "Inter_400Regular",
    color: "#2D6A4F", textAlign: "center", paddingHorizontal: 16,
  },
});
