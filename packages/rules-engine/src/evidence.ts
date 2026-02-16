import type { EvidenceTag, RuleTraceEntry } from "./types";
import { EVIDENCE_WEIGHTS } from "./constants";

/**
 * Calculates evidence score (0–5) from evidence tags.
 * Takes the best evidence tag as the primary score,
 * with minor bonuses for additional supporting evidence.
 */
export function calculateEvidenceScore(
  evidenceTags: EvidenceTag[]
): { score: number; trace: RuleTraceEntry[] } {
  const trace: RuleTraceEntry[] = [];

  if (evidenceTags.length === 0) {
    trace.push({
      rule: "no_tags",
      field: "evidence_tags",
      input: "[]",
      score_contribution: 0,
      detail: "Kanıt etiketi bulunamadı",
    });
    return { score: 0, trace };
  }

  // Sort tags by weight descending
  const sorted = [...evidenceTags].sort(
    (a, b) => EVIDENCE_WEIGHTS[b] - EVIDENCE_WEIGHTS[a]
  );

  // Primary score from best evidence
  const bestTag = sorted[0];
  let score = EVIDENCE_WEIGHTS[bestTag];

  trace.push({
    rule: "best_evidence",
    field: "evidence_tags",
    input: bestTag,
    score_contribution: score,
    detail: `En güçlü kanıt: ${bestTag} (${score} puan)`,
  });

  // Minor bonus for additional supporting evidence (max +1 total)
  let bonus = 0;
  for (let i = 1; i < sorted.length && bonus < 1; i++) {
    const tag = sorted[i];
    const tagBonus = Math.min(EVIDENCE_WEIGHTS[tag] * 0.2, 0.5);
    bonus += tagBonus;

    if (tagBonus > 0) {
      trace.push({
        rule: "supporting_evidence",
        field: "evidence_tags",
        input: tag,
        score_contribution: tagBonus,
        detail: `Destekleyici kanıt: ${tag} (+${tagBonus.toFixed(1)})`,
      });
    }
  }

  bonus = Math.min(bonus, 1);
  score += bonus;

  // Penalty for conflicting evidence
  if (evidenceTags.includes("conflicting")) {
    const penalty = -0.5;
    score += penalty;
    trace.push({
      rule: "conflicting_penalty",
      field: "evidence_tags",
      input: "conflicting",
      score_contribution: penalty,
      detail: "Çelişkili kanıt cezası (-0.5)",
    });
  }

  // Clamp to 0–5
  score = Math.max(0, Math.min(5, Math.round(score * 10) / 10));

  return { score, trace };
}
