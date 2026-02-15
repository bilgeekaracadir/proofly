import type { Scores, Verdict, RuleTrace } from "./types";

/**
 * Determines verdict based on scores using deterministic thresholds.
 *
 * Rules (evaluated in order):
 * 1. Risk ≥ 4 → BEKLE
 * 2. Risk = 3 ve Evidence ≤ 2 → GEREK_YOK
 * 3. Evidence ≥ 4 ve Risk ≤ 2 ve Fit ≥ 3 → AL
 * 4. Diğer → BEKLE
 */
export function determineVerdict(scores: Scores): { verdict: Verdict; rule: string } {
  const { evidence, risk, fit } = scores;

  // Rule 1: High risk → BEKLE
  if (risk >= 4) {
    return {
      verdict: "BEKLE",
      rule: "risk_high: Risk ≥ 4 → BEKLE (doktorunuza danışın)",
    };
  }

  // Rule 2: Medium risk + weak evidence → GEREK YOK
  if (risk === 3 && evidence <= 2) {
    return {
      verdict: "GEREK_YOK",
      rule: "risk_medium_low_evidence: Risk = 3 ve Evidence ≤ 2 → GEREK YOK",
    };
  }

  // Rule 3: Strong evidence + low risk + good fit → AL
  if (evidence >= 4 && risk <= 2 && fit >= 3) {
    return {
      verdict: "AL",
      rule: "strong_evidence_low_risk: Evidence ≥ 4 ve Risk ≤ 2 ve Fit ≥ 3 → AL",
    };
  }

  // Rule 4: Everything else → BEKLE
  return {
    verdict: "BEKLE",
    rule: "default: Diğer kombinasyon → BEKLE",
  };
}
