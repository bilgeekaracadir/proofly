import React from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import { useHistory } from "../../hooks/useEvaluate";
import { VerdictBadge } from "../../components/VerdictBadge";
import type { Verdict } from "../../../../packages/rules-engine/src/types";

export default function HistoryScreen() {
  const { data: history, isLoading } = useHistory();

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <Text style={styles.loadingText}>Yükleniyor...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={history || []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.supplementName}>
                {item.supplement_name || "Bilinmeyen"}
              </Text>
              <VerdictBadge verdict={item.verdict as Verdict} size="sm" />
            </View>
            <View style={styles.scoreRow}>
              <Text style={styles.scoreLabel}>
                Kanıt: {item.evidence_score}
              </Text>
              <Text style={styles.scoreLabel}>Risk: {item.risk_score}</Text>
              <Text style={styles.scoreLabel}>Uyum: {item.fit_score}</Text>
            </View>
            <Text style={styles.goal}>Hedef: {item.goal}</Text>
            <Text style={styles.date}>
              {new Date(item.created_at).toLocaleDateString("tr-TR")}
            </Text>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.center}>
            <Text style={styles.emptyText}>
              Henüz değerlendirme yapılmadı
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAFAFA" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingText: { color: "#999", fontSize: 14 },
  list: { padding: 16 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#f0f0f0",
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  supplementName: { fontSize: 16, fontWeight: "600", color: "#1a1a1a", flex: 1 },
  scoreRow: {
    flexDirection: "row",
    gap: 16,
    marginBottom: 4,
  },
  scoreLabel: { fontSize: 13, color: "#666" },
  goal: { fontSize: 13, color: "#888", marginTop: 2 },
  date: { fontSize: 12, color: "#bbb", marginTop: 4 },
  emptyText: { color: "#999", fontSize: 14 },
});
