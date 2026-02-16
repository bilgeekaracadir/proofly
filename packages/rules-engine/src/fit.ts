import type { Goal, RuleTraceEntry } from "./types";
import { GOAL_CLAIM_KEYWORDS } from "./constants";

/**
 * Calculates fit score (0–5) based on how well supplement claims
 * match the user's goal.
 */
export function calculateFitScore(
  claims: string[],
  goal: Goal
): { score: number; trace: RuleTraceEntry[] } {
  const trace: RuleTraceEntry[] = [];

  if (claims.length === 0) {
    trace.push({
      rule: "no_claims",
      field: "claims",
      input: "[]",
      score_contribution: 0,
      detail: "Takviyenin iddia bilgisi yok",
    });
    return { score: 0, trace };
  }

  const keywords = GOAL_CLAIM_KEYWORDS[goal] || [];
  if (keywords.length === 0) {
    trace.push({
      rule: "unknown_goal",
      field: "goal",
      input: goal,
      score_contribution: 0,
      detail: `Bilinmeyen hedef: ${goal}`,
    });
    return { score: 0, trace };
  }

  const claimsLower = claims.map((c) => c.toLowerCase());
  let matchCount = 0;
  const matchedKeywords: string[] = [];

  for (const keyword of keywords) {
    const matched = claimsLower.some((claim) => claim.includes(keyword));
    if (matched) {
      matchCount++;
      matchedKeywords.push(keyword);
    }
  }

  // Score based on match ratio (0–5)
  // At least 1 match = 2, 2 matches = 3, 3+ matches = 4, 5+ matches = 5
  let score: number;
  if (matchCount === 0) {
    score = 0;
  } else if (matchCount === 1) {
    score = 2;
  } else if (matchCount === 2) {
    score = 3;
  } else if (matchCount <= 4) {
    score = 4;
  } else {
    score = 5;
  }

  if (matchCount > 0) {
    trace.push({
      rule: "goal_match",
      field: "claims",
      input: `goal=${goal}, matched=[${matchedKeywords.join(", ")}]`,
      score_contribution: score,
      detail: `${matchCount} eşleşme bulundu: ${matchedKeywords.join(", ")} → ${score} puan`,
    });
  } else {
    trace.push({
      rule: "no_goal_match",
      field: "claims",
      input: `goal=${goal}, claims=[${claims.join(", ")}]`,
      score_contribution: 0,
      detail: `"${goal}" hedefi ile eşleşen iddia bulunamadı`,
    });
  }

  // Bonus: if the goal word itself appears in any claim directly
  const goalDirect = claimsLower.some((c) => c.includes(goal));
  if (goalDirect && score < 5) {
    score = Math.min(5, score + 1);
    trace.push({
      rule: "direct_goal_mention",
      field: "claims",
      input: goal,
      score_contribution: 1,
      detail: `Hedef "${goal}" doğrudan iddialarda geçiyor (+1)`,
    });
  }

  return { score: Math.max(0, Math.min(5, score)), trace };
}
