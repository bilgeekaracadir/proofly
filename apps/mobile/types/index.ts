// Re-export from rules engine for mobile use
export type {
  Supplement,
  UserProfile,
  Goal,
  Scores,
  Verdict,
  EvaluationResult,
} from "../../../packages/rules-engine/src/types";

// API response type
export interface EvaluateResponse {
  supplement_id: string;
  supplement_name: string;
  goal: string;
  scores: { evidence: number; risk: number; fit: number };
  verdict: "AL" | "BEKLE" | "GEREK_YOK";
  cautions: string[];
  rationale: string;
  alternatives: string[];
  disclaimer: string;
}

// DB row types
export interface SupplementRow {
  id: string;
  name: string;
  claims: string[];
  evidence_tags: string[];
  risk_tags: string[];
  contraindications: string[];
  notes: string;
  created_at: string;
}

export interface EvaluationRow {
  id: string;
  user_id: string;
  supplement_id: string;
  goal: string;
  evidence_score: number;
  risk_score: number;
  fit_score: number;
  verdict: string;
  cautions: string[];
  rationale: string;
  alternatives: string[];
  rule_trace: Record<string, unknown>;
  created_at: string;
}
