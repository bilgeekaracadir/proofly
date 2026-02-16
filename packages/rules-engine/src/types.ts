// ---- Supplement (matches DB) ----
export interface Supplement {
  id: string;
  name: string;
  claims: string[];
  evidence_tags: EvidenceTag[];
  risk_tags: RiskTag[];
  contraindications: string[];
  notes: string;
}

// ---- Evidence Tags ----
export type EvidenceTag =
  | "meta_analysis"
  | "rct"
  | "cohort_study"
  | "case_control"
  | "expert_opinion"
  | "traditional_use"
  | "animal_study"
  | "in_vitro"
  | "no_evidence"
  | "conflicting";

// ---- Risk Tags ----
export type RiskTag =
  | "blood_thinner_interaction"
  | "ssri_interaction"
  | "maoi_interaction"
  | "antiepileptic_interaction"
  | "immunosuppressant_interaction"
  | "liver_toxic"
  | "kidney_load"
  | "pregnancy_risk"
  | "lactation_risk"
  | "bipolar_risk"
  | "thyroid_interaction"
  | "hypotension_risk"
  | "hypertension_risk"
  | "hypoglycemia_risk"
  | "sedation"
  | "stimulant"
  | "hormonal"
  | "heavy_metal_risk"
  | "high_dose_toxicity"
  | "gi_upset"
  | "allergy_common"
  | "none";

// ---- User Profile (matches DB: user_profiles) ----
export type Goal = "sleep" | "stress" | "energy" | "gut" | "skin";

export interface UserProfile {
  age_band: string;
  pregnant_or_breastfeeding: boolean;
  chronic_conditions: string[];
  meds: string[];
  allergy_history: boolean;
  caffeine_sensitive: boolean;
  hypertension: boolean;
  red_flags: boolean;
  tried_before: boolean;
  adverse_effects: boolean;
  goal: Goal; // passed at evaluation time, not stored in DB profile
}

// ---- Medication Categories ----
export type MedicationCategory =
  | "warfarin"
  | "noac"
  | "ssri"
  | "snri"
  | "maoi"
  | "antiepileptic"
  | "immunosuppressant"
  | "lithium"
  | "thyroid_med"
  | "insulin"
  | "antihypertensive";

// ---- Scores ----
export interface Scores {
  evidence: number; // 0–5
  risk: number; // 0–5
  fit: number; // 0–5
}

// ---- Verdict ----
export type Verdict = "AL" | "BEKLE" | "GEREK_YOK";

// ---- Rule Trace ----
export interface RuleTraceEntry {
  rule: string;
  field: string;
  input: string;
  score_contribution: number;
  detail: string;
}

export interface RuleTrace {
  evidence_trace: RuleTraceEntry[];
  risk_trace: RuleTraceEntry[];
  fit_trace: RuleTraceEntry[];
  verdict_rule: string;
}

// ---- Evaluation Result ----
export interface EvaluationResult {
  scores: Scores;
  verdict: Verdict;
  cautions: string[];
  rule_trace: RuleTrace;
}
