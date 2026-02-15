import { describe, it, expect } from "vitest";
import { calculateRiskScore } from "../src/risk";
import type { UserProfile, RiskTag } from "../src/types";

function makeProfile(overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    age_band: "30-44",
    pregnant_or_breastfeeding: false,
    chronic_conditions: [],
    meds: [],
    allergy_history: false,
    caffeine_sensitive: false,
    hypertension: false,
    red_flags: false,
    tried_before: false,
    adverse_effects: false,
    goal: "sleep",
    ...overrides,
  };
}

describe("calculateRiskScore", () => {
  it("returns 0 for no risk tags", () => {
    const { score } = calculateRiskScore([], makeProfile());
    expect(score).toBe(0);
  });

  it("returns 0 for ['none']", () => {
    const { score } = calculateRiskScore(["none"], makeProfile());
    expect(score).toBe(0);
  });

  it("calculates base risk from tags", () => {
    const { score } = calculateRiskScore(["gi_upset"], makeProfile());
    expect(score).toBe(0.5); // gi_upset = 0.5
  });

  it("amplifies risk for medication interactions", () => {
    const profile = makeProfile({ meds: ["warfarin"] });
    const { score, cautions } = calculateRiskScore(
      ["blood_thinner_interaction"],
      profile
    );
    // base 2 + medication amp 1.5 = 3.5
    expect(score).toBe(3.5);
    expect(cautions.length).toBeGreaterThan(0);
  });

  it("amplifies risk for SSRI interaction", () => {
    const profile = makeProfile({ meds: ["sertralin"] });
    const { score } = calculateRiskScore(["ssri_interaction"], profile);
    // base 2 + medication amp 1.5 = 3.5
    expect(score).toBe(3.5);
  });

  it("amplifies risk for pregnancy", () => {
    const profile = makeProfile({ pregnant_or_breastfeeding: true });
    const { score, cautions } = calculateRiskScore(["pregnancy_risk"], profile);
    // base 3 + pregnancy amp 2 = 5
    expect(score).toBe(5);
    expect(cautions).toContain(
      "Gebelik/emzirme döneminde kullanım riski nedeniyle dikkat"
    );
  });

  it("amplifies risk for chronic conditions", () => {
    const profile = makeProfile({
      chronic_conditions: ["karaciğer yetmezliği"],
    });
    const { score } = calculateRiskScore(["liver_toxic"], profile);
    // base 2.5 + condition amp 1 = 3.5
    expect(score).toBe(3.5);
  });

  it("amplifies risk for hypertension", () => {
    const profile = makeProfile({ hypertension: true });
    const { score } = calculateRiskScore(["hypertension_risk"], profile);
    // base 1.5 + hypertension amp 1 = 2.5
    expect(score).toBe(2.5);
  });

  it("amplifies risk for caffeine sensitivity with stimulant", () => {
    const profile = makeProfile({ caffeine_sensitive: true });
    const { score } = calculateRiskScore(["stimulant"], profile);
    // base 1 + caffeine amp 0.5 = 1.5
    expect(score).toBe(1.5);
  });

  it("sets minimum risk 4 for red flags", () => {
    const profile = makeProfile({ red_flags: true });
    const { score, cautions } = calculateRiskScore(["gi_upset"], profile);
    // base 0.5 but red_flag → min 4
    expect(score).toBeGreaterThanOrEqual(4);
    expect(cautions).toContain(
      "Kırmızı bayrak tespit edildi — doktorunuza danışın"
    );
  });

  it("adds age amplification for 60+", () => {
    const profile = makeProfile({ age_band: "60+" });
    const scoreYoung = calculateRiskScore(["gi_upset"], makeProfile()).score;
    const { score } = calculateRiskScore(["gi_upset"], profile);
    expect(score).toBe(scoreYoung + 0.5);
  });

  it("adds adverse effects amplification", () => {
    const profile = makeProfile({ adverse_effects: true });
    const { score, cautions } = calculateRiskScore(["gi_upset"], profile);
    // base 0.5 + adverse 0.5 = 1
    expect(score).toBe(1);
    expect(cautions).toContain("Daha önce yan etki yaşanmış");
  });

  it("clamps score to max 5", () => {
    const profile = makeProfile({
      pregnant_or_breastfeeding: true,
      meds: ["warfarin"],
      red_flags: true,
      adverse_effects: true,
    });
    const { score } = calculateRiskScore(
      ["blood_thinner_interaction", "pregnancy_risk", "liver_toxic"],
      profile
    );
    expect(score).toBeLessThanOrEqual(5);
  });

  it("provides trace entries for each risk factor", () => {
    const profile = makeProfile({ hypertension: true });
    const { trace } = calculateRiskScore(["hypertension_risk"], profile);
    expect(trace.length).toBeGreaterThanOrEqual(2);
    expect(trace.some((t) => t.rule === "base_risk")).toBe(true);
    expect(trace.some((t) => t.rule === "hypertension_amplifier")).toBe(true);
  });
});
