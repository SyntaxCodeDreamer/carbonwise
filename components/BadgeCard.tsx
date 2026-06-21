import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import { useColors } from "@/hooks/useColors";
import { Badge } from "@/constants/carbonData";

interface Props {
  badge: Badge;
  earned: boolean;
}

export default function BadgeCard({ badge, earned }: Props) {
  const colors = useColors();
  const iconColor = earned ? badge.color : colors.mutedForeground;
  const bg = earned ? badge.color + "20" : colors.muted;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: earned ? colors.card : colors.muted,
          borderColor: earned ? badge.color + "40" : "transparent",
          opacity: earned ? 1 : 0.55,
        },
      ]}
    >
      <View style={[styles.iconWrap, { backgroundColor: bg }]}>
        <Feather name={badge.icon as any} size={22} color={iconColor} />
      </View>
      <Text style={[styles.name, { color: earned ? colors.text : colors.mutedForeground }]} numberOfLines={2}>
        {badge.name}
      </Text>
      <Text style={[styles.desc, { color: colors.mutedForeground }]} numberOfLines={2}>
        {badge.description}
      </Text>
      {earned && (
        <View style={[styles.earnedDot, { backgroundColor: badge.color }]} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "46%",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    alignItems: "center",
    gap: 8,
    position: "relative",
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  name: { fontSize: 13, fontFamily: "Inter_600SemiBold", textAlign: "center" },
  desc: { fontSize: 11, fontFamily: "Inter_400Regular", textAlign: "center", lineHeight: 16 },
  earnedDot: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
