import type { EvidenceTag, RiskTag, MedicationCategory } from "./types";

// ---- Evidence Tag Weights (higher = stronger evidence) ----
export const EVIDENCE_WEIGHTS: Record<EvidenceTag, number> = {
  meta_analysis: 5,
  rct: 4,
  cohort_study: 3,
  case_control: 2,
  expert_opinion: 1.5,
  traditional_use: 1,
  animal_study: 1,
  in_vitro: 0.5,
  no_evidence: 0,
  conflicting: 0.5,
};

// ---- Risk Tag Base Severity (0-5 scale contribution) ----
export const RISK_BASE_SEVERITY: Record<RiskTag, number> = {
  blood_thinner_interaction: 2,
  ssri_interaction: 2,
  maoi_interaction: 3,
  antiepileptic_interaction: 2,
  immunosuppressant_interaction: 3,
  liver_toxic: 2.5,
  kidney_load: 2,
  pregnancy_risk: 3,
  lactation_risk: 2.5,
  bipolar_risk: 2.5,
  thyroid_interaction: 2,
  hypotension_risk: 1.5,
  hypertension_risk: 1.5,
  hypoglycemia_risk: 1.5,
  sedation: 1,
  stimulant: 1,
  hormonal: 1.5,
  heavy_metal_risk: 2,
  high_dose_toxicity: 1.5,
  gi_upset: 0.5,
  allergy_common: 1,
  none: 0,
};

// ---- Medication to Risk Tag Mapping ----
export const MEDICATION_RISK_MAP: Record<MedicationCategory, RiskTag[]> = {
  warfarin: ["blood_thinner_interaction"],
  noac: ["blood_thinner_interaction"],
  ssri: ["ssri_interaction"],
  snri: ["ssri_interaction"],
  maoi: ["maoi_interaction"],
  antiepileptic: ["antiepileptic_interaction"],
  immunosuppressant: ["immunosuppressant_interaction"],
  lithium: ["bipolar_risk"],
  thyroid_med: ["thyroid_interaction"],
  insulin: ["hypoglycemia_risk"],
  antihypertensive: ["hypotension_risk"],
};

// ---- Medication keyword matching ----
export const MEDICATION_KEYWORDS: Record<MedicationCategory, string[]> = {
  warfarin: ["warfarin", "coumadin", "kumadin"],
  noac: ["rivaroxaban", "apixaban", "dabigatran", "edoxaban", "xarelto", "eliquis", "pradaxa"],
  ssri: ["sertralin", "fluoksetin", "paroksetin", "sitalopram", "essitalopram", "fluvoksamin", "zoloft", "prozac", "paxil", "cipralex"],
  snri: ["venlafaksin", "duloksetin", "efexor", "cymbalta"],
  maoi: ["moklobemid", "fenelzin", "tranilsipromin", "selegilin", "aurorix"],
  antiepileptic: ["valproat", "karbamazepin", "fenitoin", "lamotrijin", "levetirasetam", "topiramat", "depakin", "tegretol"],
  immunosuppressant: ["siklosporin", "takrolimus", "mikofenolat", "azatioprin", "metotreksat"],
  lithium: ["lityum", "lithium"],
  thyroid_med: ["levotiroksin", "euthyrox", "leventa", "metimazol", "tiamazol", "propiltiyourasil"],
  insulin: ["insülin", "insulin", "metformin", "gliklazid", "glimepirid"],
  antihypertensive: ["amlodipin", "lisinopril", "ramipril", "losartan", "valsartan", "atenolol", "metoprolol"],
};

// ---- Goal → Claim keyword mapping ----
export const GOAL_CLAIM_KEYWORDS: Record<string, string[]> = {
  sleep: ["uyku", "sleep", "relax", "melatonin", "gaba", "rahatlama", "sedatif"],
  stress: ["stres", "stress", "anksiyete", "anxiety", "adaptogen", "kortizol", "sakinleştirici"],
  energy: ["enerji", "energy", "performans", "güç", "dayanıklılık", "uyanıklık", "kafein"],
  gut: ["sindirim", "bağırsak", "gut", "probiyotik", "prebiyotik", "mide", "ibs", "kolon"],
  skin: ["cilt", "skin", "kolajen", "akne", "yaşlanma", "nem", "saç", "tırnak"],
};

// ---- Chronic Condition → Risk Amplifiers ----
export const CONDITION_RISK_AMPLIFIERS: Record<string, RiskTag[]> = {
  "karaciğer yetmezliği": ["liver_toxic"],
  "böbrek yetmezliği": ["kidney_load"],
  "bipolar bozukluk": ["bipolar_risk"],
  "tiroid hastalığı": ["thyroid_interaction"],
  "hipertansiyon": ["hypertension_risk"],
  "hipotansiyon": ["hypotension_risk"],
  "diyabet": ["hypoglycemia_risk"],
  "epilepsi": ["antiepileptic_interaction"],
};
