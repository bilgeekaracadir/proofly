import React from "react";
import { View, Text, StyleSheet } from "react-native";

interface ScoreCardProps {
  label: string;
  score: number;
  maxScore?: number;
  color: string;
}

export function ScoreCard({ label, score, maxScore = 5, color }: ScoreCardProps) {
  const percentage = (score / maxScore) * 100;

  return (
    <View style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.score, { color }]}>{score}</Text>
      <View style={styles.barBackground}>
        <View style={[styles.barFill, { width: `${percentage}%`, backgroundColor: color }]} />
      </View>
      <Text style={styles.maxScore}>/ {maxScore}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  label: {
    fontSize: 13,
    color: "#666",
    marginBottom: 4,
    fontWeight: "500",
  },
  score: {
    fontSize: 28,
    fontWeight: "700",
  },
  barBackground: {
    height: 6,
    backgroundColor: "#f0f0f0",
    borderRadius: 3,
    marginTop: 8,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 3,
  },
  maxScore: {
    fontSize: 12,
    color: "#999",
    marginTop: 4,
  },
});
