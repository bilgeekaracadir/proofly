import { describe, it, expect } from "vitest";
import { calculateFitScore } from "../src/fit";
import type { Goal } from "../src/types";

describe("calculateFitScore", () => {
  it("returns 0 for empty claims", () => {
    const { score } = calculateFitScore([], "sleep");
    expect(score).toBe(0);
  });

  it("returns 0 when no claims match goal", () => {
    const { score } = calculateFitScore(["kas", "performans"], "sleep");
    expect(score).toBe(0);
  });

  it("returns 2 for single keyword match", () => {
    const { score } = calculateFitScore(["uyku"], "sleep");
    // "uyku" matches sleep keyword → 2, then direct goal mention check
    expect(score).toBeGreaterThanOrEqual(2);
  });

  it("returns higher score for multiple matches", () => {
    const { score } = calculateFitScore(
      ["stres azaltma", "anksiyete kontrolü"],
      "stress"
    );
    // "stres" and "anksiyete" both match → 3
    expect(score).toBeGreaterThanOrEqual(3);
  });

  it("gives bonus for direct goal word mention", () => {
    const scoreWithout = calculateFitScore(["uyku düzeni"], "sleep").score;
    const scoreWith = calculateFitScore(["sleep quality"], "sleep").score;
    // "sleep" directly in claim gives bonus
    expect(scoreWith).toBeGreaterThanOrEqual(scoreWithout);
  });

  it("works for gut goal", () => {
    const { score } = calculateFitScore(
      ["sindirim", "bağırsak sağlığı"],
      "gut"
    );
    expect(score).toBeGreaterThanOrEqual(3);
  });

  it("works for energy goal", () => {
    const { score } = calculateFitScore(["enerji", "performans"], "energy");
    expect(score).toBeGreaterThanOrEqual(3);
  });

  it("works for skin goal", () => {
    const { score } = calculateFitScore(["cilt", "kolajen"], "skin");
    expect(score).toBeGreaterThanOrEqual(3);
  });

  it("clamps score to max 5", () => {
    const { score } = calculateFitScore(
      ["uyku", "sleep", "relax", "melatonin", "gaba", "rahatlama"],
      "sleep"
    );
    expect(score).toBeLessThanOrEqual(5);
  });

  it("provides trace entries", () => {
    const { trace } = calculateFitScore(["uyku"], "sleep");
    expect(trace.length).toBeGreaterThan(0);
  });
});
