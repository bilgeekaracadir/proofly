import type {
  Supplement,
  UserProfile,
  EvaluationResult,
  RuleTrace,
} from "./types";
import { calculateEvidenceScore } from "./evidence";
import { calculateRiskScore } from "./risk";
import { calculateFitScore } from "./fit";
import { determineVerdict } from "./verdict";

export { calculateEvidenceScore } from "./evidence";
export { calculateRiskScore } from "./risk";
export { calculateFitScore } from "./fit";
export { determineVerdict } from "./verdict";
export * from "./types";
export * from "./constants";

/**
 * Main evaluation function.
 * Combines all scoring modules and produces a deterministic result.
 * LLM CANNOT modify these scores.
 */
export function evaluate(
  supplement: Supplement,
  userProfile: UserProfile
): EvaluationResult {
  // 1. Evidence score
  const evidence = calculateEvidenceScore(supplement.evidence_tags);

  // 2. Risk score
  const risk = calculateRiskScore(supplement.risk_tags, userProfile);

  // 3. Fit score
  const fit = calculateFitScore(supplement.claims, userProfile.goal);

  const scores = {
    evidence: evidence.score,
    risk: risk.score,
    fit: fit.score,
  };

  // 4. Verdict (deterministic)
  const { verdict, rule: verdictRule } = determineVerdict(scores);

  // 5. Build rule trace
  const rule_trace: RuleTrace = {
    evidence_trace: evidence.trace,
    risk_trace: risk.trace,
    fit_trace: fit.trace,
    verdict_rule: verdictRule,
  };

  return {
    scores,
    verdict,
    cautions: risk.cautions,
    rule_trace,
  };
}
