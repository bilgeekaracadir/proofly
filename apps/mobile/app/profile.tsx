import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Switch,
  StyleSheet,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import type { Goal, UserProfile } from "../../../packages/rules-engine/src/types";

const AGE_BANDS = ["18-29", "30-44", "45-59", "60+"];

export default function ProfileScreen() {
  const { supplementId, goal } = useLocalSearchParams<{
    supplementId: string;
    goal: string;
  }>();
  const router = useRouter();

  const [ageBand, setAgeBand] = useState("30-44");
  const [pregnantOrBreastfeeding, setPregnantOrBreastfeeding] = useState(false);
  const [chronicConditions, setChronicConditions] = useState("");
  const [meds, setMeds] = useState("");
  const [allergyHistory, setAllergyHistory] = useState(false);
  const [caffeineSensitive, setCaffeineSensitive] = useState(false);
  const [hypertension, setHypertension] = useState(false);
  const [redFlags, setRedFlags] = useState(false);
  const [triedBefore, setTriedBefore] = useState(false);
  const [adverseEffects, setAdverseEffects] = useState(false);

  function handleSubmit() {
    const profile: UserProfile = {
      age_band: ageBand,
      pregnant_or_breastfeeding: pregnantOrBreastfeeding,
      chronic_conditions: chronicConditions
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      meds: meds
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      allergy_history: allergyHistory,
      caffeine_sensitive: caffeineSensitive,
      hypertension,
      red_flags: redFlags,
      tried_before: triedBefore,
      adverse_effects: adverseEffects,
      goal: (goal as Goal) || "sleep",
    };

    router.push({
      pathname: "/result",
      params: {
        supplementId,
        goal: goal || "sleep",
        profile: JSON.stringify(profile),
      },
    });
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Profil Bilgileriniz</Text>
      <Text style={styles.subtitle}>
        Daha doğru değerlendirme için 10 kısa soru
      </Text>

      {/* 1. Age Band */}
      <View style={styles.field}>
        <Text style={styles.label}>Yaş aralığınız</Text>
        <View style={styles.chipRow}>
          {AGE_BANDS.map((ab) => (
            <TouchableOpacity
              key={ab}
              style={[styles.chip, ageBand === ab && styles.chipActive]}
              onPress={() => setAgeBand(ab)}
            >
              <Text
                style={[
                  styles.chipText,
                  ageBand === ab && styles.chipTextActive,
                ]}
              >
                {ab}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* 2. Pregnancy */}
      <View style={styles.switchField}>
        <Text style={styles.label}>Hamile veya emziriyor musunuz?</Text>
        <Switch
          value={pregnantOrBreastfeeding}
          onValueChange={setPregnantOrBreastfeeding}
          trackColor={{ true: "#66BB6A" }}
        />
      </View>

      {/* 3. Chronic Conditions */}
      <View style={styles.field}>
        <Text style={styles.label}>
          Kronik hastalıklarınız (virgülle ayırın)
        </Text>
        <TextInput
          style={styles.textInput}
          placeholder="ör: diyabet, hipertansiyon"
          value={chronicConditions}
          onChangeText={setChronicConditions}
          placeholderTextColor="#bbb"
        />
      </View>

      {/* 4. Medications */}
      <View style={styles.field}>
        <Text style={styles.label}>
          Kullandığınız ilaçlar (virgülle ayırın)
        </Text>
        <TextInput
          style={styles.textInput}
          placeholder="ör: sertralin, metformin"
          value={meds}
          onChangeText={setMeds}
          placeholderTextColor="#bbb"
        />
      </View>

      {/* 5. Allergy History */}
      <View style={styles.switchField}>
        <Text style={styles.label}>Alerji öykünüz var mı?</Text>
        <Switch
          value={allergyHistory}
          onValueChange={setAllergyHistory}
          trackColor={{ true: "#66BB6A" }}
        />
      </View>

      {/* 6. Caffeine Sensitive */}
      <View style={styles.switchField}>
        <Text style={styles.label}>Kafeine duyarlı mısınız?</Text>
        <Switch
          value={caffeineSensitive}
          onValueChange={setCaffeineSensitive}
          trackColor={{ true: "#66BB6A" }}
        />
      </View>

      {/* 7. Hypertension */}
      <View style={styles.switchField}>
        <Text style={styles.label}>Tanılı hipertansiyonunuz var mı?</Text>
        <Switch
          value={hypertension}
          onValueChange={setHypertension}
          trackColor={{ true: "#66BB6A" }}
        />
      </View>

      {/* 8. Red Flags */}
      <View style={styles.switchField}>
        <Text style={styles.label}>
          Ciddi sağlık sorunu / kırmızı bayrak?
        </Text>
        <Switch
          value={redFlags}
          onValueChange={setRedFlags}
          trackColor={{ true: "#66BB6A" }}
        />
      </View>

      {/* 9. Tried Before */}
      <View style={styles.switchField}>
        <Text style={styles.label}>Bu takviyeyi daha önce denediniz mi?</Text>
        <Switch
          value={triedBefore}
          onValueChange={setTriedBefore}
          trackColor={{ true: "#66BB6A" }}
        />
      </View>

      {/* 10. Adverse Effects */}
      <View style={styles.switchField}>
        <Text style={styles.label}>Daha önce yan etki yaşadınız mı?</Text>
        <Switch
          value={adverseEffects}
          onValueChange={setAdverseEffects}
          trackColor={{ true: "#66BB6A" }}
        />
      </View>

      {/* Submit */}
      <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
        <Text style={styles.submitButtonText}>Değerlendir</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FAFAFA" },
  content: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 22, fontWeight: "700", color: "#1a1a1a", marginBottom: 4 },
  subtitle: { fontSize: 14, color: "#888", marginBottom: 24 },
  field: { marginBottom: 20 },
  switchField: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 12,
  },
  label: { fontSize: 15, color: "#333", fontWeight: "500", flex: 1 },
  chipRow: { flexDirection: "row", gap: 8, marginTop: 8 },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#f0f0f0",
  },
  chipActive: { backgroundColor: "#E8F5E9", borderWidth: 1, borderColor: "#66BB6A" },
  chipText: { fontSize: 14, color: "#666" },
  chipTextActive: { color: "#2E7D32", fontWeight: "600" },
  textInput: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    marginTop: 8,
  },
  submitButton: {
    backgroundColor: "#2E7D32",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 12,
  },
  submitButtonText: { color: "#fff", fontSize: 18, fontWeight: "700" },
});
