import { describe, it, expect } from "vitest";
import { determineVerdict } from "../src/verdict";

describe("determineVerdict", () => {
  // Rule 1: Risk ≥ 4 → BEKLE
  it("returns BEKLE when risk >= 4", () => {
    const { verdict } = determineVerdict({ evidence: 5, risk: 4, fit: 5 });
    expect(verdict).toBe("BEKLE");
  });

  it("returns BEKLE when risk = 5", () => {
    const { verdict } = determineVerdict({ evidence: 5, risk: 5, fit: 5 });
    expect(verdict).toBe("BEKLE");
  });

  // Rule 2: Risk = 3 and Evidence ≤ 2 → GEREK_YOK
  it("returns GEREK_YOK when risk=3 and evidence<=2", () => {
    const { verdict } = determineVerdict({ evidence: 2, risk: 3, fit: 4 });
    expect(verdict).toBe("GEREK_YOK");
  });

  it("returns GEREK_YOK when risk=3 and evidence=0", () => {
    const { verdict } = determineVerdict({ evidence: 0, risk: 3, fit: 5 });
    expect(verdict).toBe("GEREK_YOK");
  });

  // Rule 3: Evidence ≥ 4, Risk ≤ 2, Fit ≥ 3 → AL
  it("returns AL when evidence high, risk low, fit good", () => {
    const { verdict } = determineVerdict({ evidence: 4, risk: 2, fit: 3 });
    expect(verdict).toBe("AL");
  });

  it("returns AL when evidence=5, risk=0, fit=5", () => {
    const { verdict } = determineVerdict({ evidence: 5, risk: 0, fit: 5 });
    expect(verdict).toBe("AL");
  });

  // Rule 4: Default → BEKLE
  it("returns BEKLE for medium evidence, medium risk", () => {
    const { verdict } = determineVerdict({ evidence: 3, risk: 3, fit: 3 });
    expect(verdict).toBe("BEKLE");
  });

  it("returns BEKLE when evidence low but risk also low", () => {
    const { verdict } = determineVerdict({ evidence: 2, risk: 1, fit: 4 });
    expect(verdict).toBe("BEKLE");
  });

  it("returns BEKLE when fit is too low despite good evidence/risk", () => {
    const { verdict } = determineVerdict({ evidence: 5, risk: 1, fit: 2 });
    expect(verdict).toBe("BEKLE");
  });

  // Edge cases
  it("prioritizes Rule 1 over Rule 3", () => {
    // High evidence + high risk → BEKLE (not AL)
    const { verdict } = determineVerdict({ evidence: 5, risk: 4, fit: 5 });
    expect(verdict).toBe("BEKLE");
  });

  it("includes rule description", () => {
    const { rule } = determineVerdict({ evidence: 5, risk: 0, fit: 5 });
    expect(rule).toContain("AL");
  });

  it("all scores zero returns BEKLE", () => {
    const { verdict } = determineVerdict({ evidence: 0, risk: 0, fit: 0 });
    expect(verdict).toBe("BEKLE");
  });
});
