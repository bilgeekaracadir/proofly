import type { RiskTag, UserProfile, RuleTraceEntry } from "./types";
import {
  RISK_BASE_SEVERITY,
  MEDICATION_KEYWORDS,
  MEDICATION_RISK_MAP,
  CONDITION_RISK_AMPLIFIERS,
} from "./constants";

/**
 * Detects medication categories from user's free-text medication list.
 */
function detectMedications(meds: string[]): string[] {
  const detected: Set<string> = new Set();
  const medsLower = meds.map((m) => m.toLowerCase().trim());

  for (const [category, keywords] of Object.entries(MEDICATION_KEYWORDS)) {
    for (const med of medsLower) {
      if (keywords.some((kw) => med.includes(kw))) {
        detected.add(category);
        break;
      }
    }
  }

  return Array.from(detected);
}

/**
 * Calculates risk score (0–5) from risk tags and user profile.
 * Amplifies risk when user profile indicates vulnerability.
 */
export function calculateRiskScore(
  riskTags: RiskTag[],
  userProfile: UserProfile
): { score: number; trace: RuleTraceEntry[]; cautions: string[] } {
  const trace: RuleTraceEntry[] = [];
  const cautions: string[] = [];

  if (riskTags.length === 0 || (riskTags.length === 1 && riskTags[0] === "none")) {
    trace.push({
      rule: "no_risk_tags",
      field: "risk_tags",
      input: "none",
      score_contribution: 0,
      detail: "Bilinen risk etiketi yok",
    });
    return { score: 0, trace, cautions };
  }

  let totalRisk = 0;

  // Base risk from tags
  for (const tag of riskTags) {
    if (tag === "none") continue;
    const baseSeverity = RISK_BASE_SEVERITY[tag];
    trace.push({
      rule: "base_risk",
      field: "risk_tags",
      input: tag,
      score_contribution: baseSeverity,
      detail: `Risk etiketi: ${tag} (taban: ${baseSeverity})`,
    });
    totalRisk += baseSeverity;
  }

  // Medication-based amplification
  const detectedMeds = detectMedications(userProfile.meds);
  for (const medCat of detectedMeds) {
    const relevantRiskTags = MEDICATION_RISK_MAP[medCat as keyof typeof MEDICATION_RISK_MAP] || [];
    for (const riskTag of relevantRiskTags) {
      if (riskTags.includes(riskTag)) {
        const amp = 1.5;
        totalRisk += amp;
        const cautionMsg = `${medCat} kullanımı ile ${riskTag} etkileşim riski yüksek`;
        cautions.push(cautionMsg);
        trace.push({
          rule: "medication_amplifier",
          field: "meds",
          input: `${medCat} → ${riskTag}`,
          score_contribution: amp,
          detail: cautionMsg,
        });
      }
    }
  }

  // Pregnancy/breastfeeding amplification
  if (userProfile.pregnant_or_breastfeeding && riskTags.includes("pregnancy_risk")) {
    totalRisk += 2;
    cautions.push("Gebelik/emzirme döneminde kullanım riski nedeniyle dikkat");
    trace.push({
      rule: "pregnancy_amplifier",
      field: "pregnant_or_breastfeeding",
      input: "true",
      score_contribution: 2,
      detail: "Gebelik/emzirme risk amplifikasyonu (+2)",
    });
  }
  if (userProfile.pregnant_or_breastfeeding && riskTags.includes("lactation_risk")) {
    totalRisk += 1.5;
    cautions.push("Emzirme döneminde kullanım riski");
    trace.push({
      rule: "lactation_amplifier",
      field: "pregnant_or_breastfeeding",
      input: "true",
      score_contribution: 1.5,
      detail: "Emzirme risk amplifikasyonu (+1.5)",
    });
  }

  // Chronic condition amplification
  for (const condition of userProfile.chronic_conditions) {
    const condLower = condition.toLowerCase();
    for (const [condKey, amplifiedTags] of Object.entries(CONDITION_RISK_AMPLIFIERS)) {
      if (condLower.includes(condKey)) {
        for (const ampTag of amplifiedTags) {
          if (riskTags.includes(ampTag)) {
            totalRisk += 1;
            cautions.push(`${condition} ile ${ampTag} etkileşim riski`);
            trace.push({
              rule: "condition_amplifier",
              field: "chronic_conditions",
              input: `${condition} → ${ampTag}`,
              score_contribution: 1,
              detail: `Kronik durum amplifikasyonu: ${condition} (+1)`,
            });
          }
        }
      }
    }
  }

  // Hypertension check
  if (userProfile.hypertension && riskTags.includes("hypertension_risk")) {
    totalRisk += 1;
    cautions.push("Hipertansiyon ile etkileşim riski");
    trace.push({
      rule: "hypertension_amplifier",
      field: "hypertension",
      input: "true",
      score_contribution: 1,
      detail: "Hipertansiyon amplifikasyonu (+1)",
    });
  }

  // Caffeine sensitivity + stimulant
  if (userProfile.caffeine_sensitive && riskTags.includes("stimulant")) {
    totalRisk += 0.5;
    cautions.push("Kafein duyarlılığı nedeniyle stimülan riski artmış");
    trace.push({
      rule: "caffeine_amplifier",
      field: "caffeine_sensitive",
      input: "true",
      score_contribution: 0.5,
      detail: "Kafein duyarlılığı amplifikasyonu (+0.5)",
    });
  }

  // Red flags → automatic high risk
  if (userProfile.red_flags) {
    totalRisk = Math.max(totalRisk, 4);
    cautions.push("Kırmızı bayrak tespit edildi — doktorunuza danışın");
    trace.push({
      rule: "red_flag",
      field: "red_flags",
      input: "true",
      score_contribution: 4,
      detail: "Kırmızı bayrak → minimum risk 4",
    });
  }

  // Age amplification for 60+
  if (userProfile.age_band === "60+") {
    totalRisk += 0.5;
    trace.push({
      rule: "age_amplifier",
      field: "age_band",
      input: "60+",
      score_contribution: 0.5,
      detail: "60+ yaş grubu risk amplifikasyonu (+0.5)",
    });
  }

  // Adverse effects history
  if (userProfile.adverse_effects) {
    totalRisk += 0.5;
    cautions.push("Daha önce yan etki yaşanmış");
    trace.push({
      rule: "adverse_effects",
      field: "adverse_effects",
      input: "true",
      score_contribution: 0.5,
      detail: "Önceki yan etki geçmişi (+0.5)",
    });
  }

  // Normalize to 0–5
  const score = Math.max(0, Math.min(5, Math.round(totalRisk * 10) / 10));

  return { score, trace, cautions };
}
