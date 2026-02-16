import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import { useRouter } from "expo-router";
import { useSupplements, useSearchSupplements } from "../../hooks/useSupplements";
import type { Goal } from "../../../../packages/rules-engine/src/types";

const GOALS: { key: Goal; label: string; icon: string }[] = [
  { key: "sleep", label: "Uyku", icon: "😴" },
  { key: "stress", label: "Stres", icon: "🧘" },
  { key: "energy", label: "Enerji", icon: "⚡" },
  { key: "gut", label: "Sindirim", icon: "🫁" },
  { key: "skin", label: "Cilt", icon: "✨" },
];

export default function HomeScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);

  const { data: allSupplements } = useSupplements();
  const { data: searchResults } = useSearchSupplements(searchQuery);

  const supplements = searchQuery.length >= 2 ? searchResults : allSupplements;

  return (
    <SafeAreaView style={styles.container}>
      {/* Goal Selection */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Hedefiniz nedir?</Text>
        <View style={styles.goalRow}>
          {GOALS.map((g) => (
            <TouchableOpacity
              key={g.key}
              style={[
                styles.goalChip,
                selectedGoal === g.key && styles.goalChipActive,
              ]}
              onPress={() => setSelectedGoal(g.key)}
            >
              <Text style={styles.goalIcon}>{g.icon}</Text>
              <Text
                style={[
                  styles.goalLabel,
                  selectedGoal === g.key && styles.goalLabelActive,
                ]}
              >
                {g.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Search */}
      <View style={styles.section}>
        <TextInput
          style={styles.searchInput}
          placeholder="Takviye ara..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholderTextColor="#999"
        />
      </View>

      {/* Supplement List */}
      <FlatList
        data={supplements || []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.supplementCard}
            onPress={() =>
              router.push({
                pathname: "/supplement/[id]",
                params: { id: item.id, goal: selectedGoal || "sleep" },
              })
            }
          >
            <Text style={styles.supplementName}>{item.name}</Text>
            <Text style={styles.supplementClaims}>
              {item.claims.join(" · ")}
            </Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>
              {searchQuery.length >= 2
                ? "Sonuç bulunamadı"
                : "Takviyeler yükleniyor..."}
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAFAFA" },
  section: { paddingHorizontal: 16, paddingTop: 16 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 12,
  },
  goalRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  goalChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#f0f0f0",
    gap: 4,
  },
  goalChipActive: {
    backgroundColor: "#E8F5E9",
    borderWidth: 1,
    borderColor: "#66BB6A",
  },
  goalIcon: { fontSize: 16 },
  goalLabel: { fontSize: 14, color: "#666" },
  goalLabelActive: { color: "#2E7D32", fontWeight: "600" },
  searchInput: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  list: { padding: 16 },
  supplementCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#f0f0f0",
  },
  supplementName: { fontSize: 16, fontWeight: "600", color: "#1a1a1a" },
  supplementClaims: { fontSize: 13, color: "#888", marginTop: 4 },
  empty: { paddingTop: 32, alignItems: "center" },
  emptyText: { color: "#999", fontSize: 14 },
});
