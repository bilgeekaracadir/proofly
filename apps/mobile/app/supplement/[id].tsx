import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSupplement } from "../../hooks/useSupplements";

export default function SupplementDetailScreen() {
  const { id, goal } = useLocalSearchParams<{ id: string; goal?: string }>();
  const router = useRouter();
  const { data: supplement, isLoading } = useSupplement(id);

  if (isLoading || !supplement) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>Yükleniyor...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Name */}
      <Text style={styles.name}>{supplement.name}</Text>

      {/* Claims */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Kullanım Alanları</Text>
        <View style={styles.chipRow}>
          {supplement.claims.map((claim, i) => (
            <View key={i} style={styles.chip}>
              <Text style={styles.chipText}>{claim}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Notes */}
      {supplement.notes ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notlar</Text>
          <Text style={styles.notes}>{supplement.notes}</Text>
        </View>
      ) : null}

      {/* Contraindications */}
      {supplement.contraindications.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Kontrendikasyonlar</Text>
          {supplement.contraindications.map((c, i) => (
            <Text key={i} style={styles.contraindicationItem}>
              • {c}
            </Text>
          ))}
        </View>
      )}

      {/* Evidence Tags */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Kanıt Etiketleri</Text>
        <View style={styles.chipRow}>
          {supplement.evidence_tags.map((tag, i) => (
            <View key={i} style={[styles.chip, styles.evidenceChip]}>
              <Text style={styles.chipText}>{tag}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Risk Tags */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Risk Etiketleri</Text>
        <View style={styles.chipRow}>
          {supplement.risk_tags.map((tag, i) => (
            <View key={i} style={[styles.chip, styles.riskChip]}>
              <Text style={styles.chipText}>{tag}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Evaluate Button */}
      <TouchableOpacity
        style={styles.evaluateButton}
        onPress={() =>
          router.push({
            pathname: "/profile",
            params: { supplementId: id, goal: goal || "sleep" },
          })
        }
      >
        <Text style={styles.evaluateButtonText}>Değerlendir</Text>
      </TouchableOpacity>

      {/* Disclaimer */}
      <Text style={styles.disclaimer}>
        Bu bilgiler tıbbi tavsiye niteliğinde değildir.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAFAFA" },
  content: { padding: 16, paddingBottom: 40 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingText: { color: "#999" },
  name: { fontSize: 24, fontWeight: "700", color: "#1a1a1a", marginBottom: 16 },
  section: { marginBottom: 20 },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  chip: {
    backgroundColor: "#f0f0f0",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  evidenceChip: { backgroundColor: "#E3F2FD" },
  riskChip: { backgroundColor: "#FFF3E0" },
  chipText: { fontSize: 12, color: "#555" },
  notes: { fontSize: 15, color: "#444", lineHeight: 22 },
  contraindicationItem: { fontSize: 14, color: "#D84315", marginBottom: 4 },
  evaluateButton: {
    backgroundColor: "#2E7D32",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 8,
  },
  evaluateButtonText: { color: "#fff", fontSize: 18, fontWeight: "700" },
  disclaimer: {
    fontSize: 11,
    color: "#bbb",
    textAlign: "center",
    marginTop: 16,
  },
});
