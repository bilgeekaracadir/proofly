import React from "react";
import { View, Text, StyleSheet } from "react-native";

const VERDICT_CONFIG = {
  AL: {
    label: "AL",
    description: "Deneyebilirsiniz",
    bg: "#E8F5E9",
    color: "#2E7D32",
    border: "#66BB6A",
  },
  BEKLE: {
    label: "BEKLE",
    description: "Doktorunuza danışın",
    bg: "#FFF3E0",
    color: "#E65100",
    border: "#FFB74D",
  },
  GEREK_YOK: {
    label: "GEREK YOK",
    description: "Şu an gerekli değil",
    bg: "#ECEFF1",
    color: "#546E7A",
    border: "#90A4AE",
  },
} as const;

interface VerdictBadgeProps {
  verdict: "AL" | "BEKLE" | "GEREK_YOK";
  size?: "sm" | "lg";
}

export function VerdictBadge({ verdict, size = "lg" }: VerdictBadgeProps) {
  const config = VERDICT_CONFIG[verdict];

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: config.bg,
          borderColor: config.border,
        },
        size === "sm" && styles.badgeSm,
      ]}
    >
      <Text
        style={[
          styles.label,
          { color: config.color },
          size === "sm" && styles.labelSm,
        ]}
      >
        {config.label}
      </Text>
      {size === "lg" && (
        <Text style={[styles.description, { color: config.color }]}>
          {config.description}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 12,
    borderWidth: 1.5,
    padding: 16,
    alignItems: "center",
    marginVertical: 12,
  },
  badgeSm: {
    padding: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginVertical: 0,
  },
  label: {
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: 1,
  },
  labelSm: {
    fontSize: 12,
    fontWeight: "700",
  },
  description: {
    fontSize: 14,
    marginTop: 4,
    fontWeight: "500",
  },
});
