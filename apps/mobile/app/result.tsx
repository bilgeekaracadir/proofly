import React, { useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useEvaluate } from "../hooks/useEvaluate";
import { ScoreCard } from "../components/ScoreCard";
import { VerdictBadge } from "../components/VerdictBadge";
import type { Goal, UserProfile, Verdict } from "../../../packages/rules-engine/src/types";

export default function ResultScreen() {
  const { supplementId, goal, profile } = useLocalSearchParams<{
    supplementId: string;
    goal: string;
    profile: string;
  }>();

  const evaluate = useEvaluate();

  useEffect(() => {
    if (supplementId && profile) {
      const userProfile: UserProfile = JSON.parse(profile);
      evaluate.mutate({
        supplementId,
        goal: (goal as Goal) || "sleep",
        userProfile,
      });
    }
  }, [supplementId]);

  if (evaluate.isPending) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2E7D32" />
        <Text style={styles.loadingText}>Değerlendiriliyor...</Text>
      </View>
    );
  }

  if (evaluate.isError) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>
          Değerlendirme sırasında hata oluştu.
        </Text>
        <Text style={styles.errorDetail}>
          {evaluate.error?.message || "Bilinmeyen hata"}
        </Text>
      </View>
    );
  }

  const result = evaluate.data;
  if (!result) return null;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Supplement Name */}
      <Text style={styles.supplementName}>{result.supplement_name}</Text>

      {/* Verdict Badge */}
      <VerdictBadge verdict={result.verdict as Verdict} />

      {/* Score Cards */}
      <View style={styles.scoreGrid}>
        <ScoreCard
          label="Kanıt Düzeyi"
          score={result.scores.evidence}
          color="#1565C0"
        />
        <ScoreCard
          label="Risk Düzeyi"
          score={result.scores.risk}
          color={result.scores.risk >= 4 ? "#C62828" : "#E65100"}
        />
        <ScoreCard
          label="Hedef Uyumu"
          score={result.scores.fit}
          color="#2E7D32"
        />
      </View>

      {/* Cautions */}
      {result.cautions.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Uyarılar</Text>
          {result.cautions.map((c, i) => (
            <View key={i} style={styles.cautionItem}>
              <Text style={styles.cautionIcon}>⚠️</Text>
              <Text style={styles.cautionText}>{c}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Rationale */}
      {result.rationale && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Neden bu karar?</Text>
          <Text style={styles.rationaleText}>{result.rationale}</Text>
        </View>
      )}

      {/* Alternatives */}
      {result.alternatives.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Alternatifler</Text>
          {result.alternatives.map((alt, i) => (
            <Text key={i} style={styles.alternativeItem}>
              {i + 1}. {alt}
            </Text>
          ))}
        </View>
      )}

      {/* Disclaimer */}
      <View style={styles.disclaimerBox}>
        <Text style={styles.disclaimerText}>{result.disclaimer}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAFAFA" },
  content: { padding: 16, paddingBottom: 40 },
  center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 24 },
  loadingText: { color: "#666", marginTop: 12, fontSize: 15 },
  errorText: { color: "#C62828", fontSize: 16, fontWeight: "600" },
  errorDetail: { color: "#999", marginTop: 8, fontSize: 13 },
  supplementName: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1a1a1a",
    textAlign: "center",
  },
  scoreGrid: { marginTop: 16 },
  section: {
    marginTop: 20,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
    marginBottom: 10,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  cautionItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 6,
    gap: 8,
  },
  cautionIcon: { fontSize: 14 },
  cautionText: { fontSize: 14, color: "#D84315", flex: 1, lineHeight: 20 },
  rationaleText: { fontSize: 15, color: "#333", lineHeight: 22 },
  alternativeItem: {
    fontSize: 14,
    color: "#444",
    marginBottom: 6,
    lineHeight: 20,
  },
  disclaimerBox: {
    backgroundColor: "#ECEFF1",
    borderRadius: 8,
    padding: 12,
    marginTop: 24,
  },
  disclaimerText: {
    fontSize: 11,
    color: "#78909C",
    textAlign: "center",
    lineHeight: 16,
  },
});
