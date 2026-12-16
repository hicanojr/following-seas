import { describe, expect, it } from "vitest";
import { NOT_CONFIRMED_PREFIX, UNCONFIRMED_FIT_CAP, evidenceText, guardRequirementsMet } from "../evidence";
import { mergeResult, type ModelScore } from "../model";
import type { PrecheckResult } from "../types";

const pre: PrecheckResult = {
  requirements_met: [],
  gaps: [],
  unmet_must_haves: [],
  confirmed_must_haves: [],
  unconfirmed_must_haves: [],
  deal_breaker_hit: null,
  hard_gaps: [],
};
const score = (o: Partial<ModelScore> = {}): ModelScore => ({ fit: 9, reason: "Good.", requirements_met: [], gaps: [], must_haves_met: [], ...o });

describe("guardRequirementsMet", () => {
  it("keeps a claim the evidence names", () => {
    const r = guardRequirementsMet(["Master's degree"], "MBA, University X");
    expect(r.met).toEqual(["Master's degree"]);
    expect(r.unconfirmed).toEqual([]);
  });

  it("moves an unsupported degree claim to not confirmed", () => {
    const r = guardRequirementsMet(["Doctoral degree in laboratory science"], "MBA\nMLT(ASCP)");
    expect(r.met).toEqual([]);
    expect(r.unconfirmed).toEqual([`${NOT_CONFIRMED_PREFIX}Doctoral degree in laboratory science`]);
  });

  it("does not treat empty evidence as support", () => {
    expect(guardRequirementsMet(["Bachelor's degree"], "").unconfirmed).toHaveLength(1);
  });

  it("lets claims with nothing verifiable pass", () => {
    expect(guardRequirementsMet(["Ten years of lab leadership"], "").met).toEqual(["Ten years of lab leadership"]);
  });

  it("does not match ordinary words as degrees", () => {
    const r = guardRequirementsMet(["Strong communication"], "");
    expect(r.met).toEqual(["Strong communication"]);
  });

  it("needs a P&L or budget mention for budget claims", () => {
    expect(guardRequirementsMet(["P&L ownership"], "Managed department budget").met).toHaveLength(1);
    expect(guardRequirementsMet(["P&L ownership"], "Ran the lab").unconfirmed).toHaveLength(1);
  });
});

describe("evidenceText", () => {
  it("joins facts and parsed resume", () => {
    const t = evidenceText({ credentials: "MBA", experience: "", other: "" }, { name: "A", education: [{ credential: "MS" }] });
    expect(t).toContain("MBA");
    expect(t).toContain("MS");
  });
  it("is empty with no inputs", () => {
    expect(evidenceText(null, null)).toBe("");
  });
});

describe("mergeResult with evidence", () => {
  it("moves unsupported claims to gaps and caps the fit", () => {
    const r = mergeResult(pre, score({ requirements_met: ["PhD in chemistry", "Leads a team"] }), "MBA");
    expect(r.requirements_met).toEqual(["Leads a team"]);
    expect(r.gaps.some((g) => g.startsWith(NOT_CONFIRMED_PREFIX))).toBe(true);
    expect(r.fit).toBe(UNCONFIRMED_FIT_CAP);
  });

  it("keeps old behaviour when no evidence is supplied", () => {
    const r = mergeResult(pre, score({ requirements_met: ["PhD in chemistry"] }));
    expect(r.requirements_met).toEqual(["PhD in chemistry"]);
    expect(r.fit).toBe(9);
  });
});
