import { describe, it, expect } from "vitest";
import { calculateEvidenceScore } from "../src/evidence";
import type { EvidenceTag } from "../src/types";

describe("calculateEvidenceScore", () => {
  it("returns 0 for empty tags", () => {
    const { score } = calculateEvidenceScore([]);
    expect(score).toBe(0);
  });

  it("returns 5 for meta_analysis", () => {
    const { score } = calculateEvidenceScore(["meta_analysis"]);
    expect(score).toBe(5);
  });

  it("returns 4 for rct", () => {
    const { score } = calculateEvidenceScore(["rct"]);
    expect(score).toBe(4);
  });

  it("returns 0 for no_evidence", () => {
    const { score } = calculateEvidenceScore(["no_evidence"]);
    expect(score).toBe(0);
  });

  it("uses best tag as primary score", () => {
    const { score } = calculateEvidenceScore(["expert_opinion", "rct"]);
    // rct=4 is best, expert_opinion adds small bonus
    expect(score).toBeGreaterThanOrEqual(4);
    expect(score).toBeLessThanOrEqual(5);
  });

  it("adds small bonus for supporting evidence", () => {
    const scoreA = calculateEvidenceScore(["rct"]).score;
    const scoreB = calculateEvidenceScore(["rct", "cohort_study"]).score;
    expect(scoreB).toBeGreaterThanOrEqual(scoreA);
  });

  it("penalizes conflicting evidence", () => {
    const { score } = calculateEvidenceScore(["rct", "conflicting"]);
    // rct=4, conflicting bonus ~0.1, then -0.5 penalty
    expect(score).toBeLessThan(4);
  });

  it("clamps score to max 5", () => {
    const { score } = calculateEvidenceScore([
      "meta_analysis",
      "rct",
      "cohort_study",
      "case_control",
    ]);
    expect(score).toBeLessThanOrEqual(5);
  });

  it("clamps score to min 0", () => {
    const { score } = calculateEvidenceScore(["no_evidence", "conflicting"]);
    expect(score).toBeGreaterThanOrEqual(0);
  });

  it("provides trace entries", () => {
    const { trace } = calculateEvidenceScore(["rct"]);
    expect(trace.length).toBeGreaterThan(0);
    expect(trace[0].rule).toBe("best_evidence");
    expect(trace[0].field).toBe("evidence_tags");
  });
});
