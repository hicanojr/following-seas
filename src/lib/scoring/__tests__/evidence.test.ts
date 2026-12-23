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

  it("does not treat the ordinary word do as a doctoral claim", () => {
    const r = guardRequirementsMet(["Ability to do independent research"], "MBA");
    expect(r.met).toEqual(["Ability to do independent research"]);
    expect(r.unconfirmed).toEqual([]);
  });

  it("does not treat lowercase md or do as doctoral abbreviations", () => {
    expect(guardRequirementsMet(["needs md on staff"], "MBA").met).toEqual(["needs md on staff"]);
    expect(guardRequirementsMet(["must do the work"], "MBA").met).toEqual(["must do the work"]);
  });

  it("treats MD, M.D., DO, and D.O. as doctoral claims", () => {
    for (const claim of ["MD required", "M.D. required", "DO required", "D.O. required"]) {
      expect(guardRequirementsMet([claim], "MBA").unconfirmed).toEqual([
        `${NOT_CONFIRMED_PREFIX}${claim}`,
      ]);
      expect(guardRequirementsMet([claim], claim).met).toEqual([claim]);
    }
  });

  it("matches spelled-out doctoral claims case-insensitively", () => {
    for (const claim of ["Doctoral degree", "DOCTORATE in chemistry", "Doctor of pharmacy"]) {
      expect(guardRequirementsMet([claim], "MBA").unconfirmed).toHaveLength(1);
      expect(guardRequirementsMet([claim], "PhD").met).toEqual([claim]);
    }
  });

  it("recognizes capitalized master's degree claims", () => {
    for (const claim of ["Master's degree", "Master’s degree", "Masters"]) {
      const r = guardRequirementsMet([claim], "BS, Biology");
      expect(r.met).toEqual([]);
      expect(r.unconfirmed).toEqual([`${NOT_CONFIRMED_PREFIX}${claim}`]);
    }
  });

  it("still recognizes lowercase spelled-out master claims", () => {
    expect(guardRequirementsMet(["master's degree"], "BS, Biology").unconfirmed).toHaveLength(1);
    expect(guardRequirementsMet(["MASTER'S DEGREE"], "BS, Biology").unconfirmed).toHaveLength(1);
  });

  it("keeps master abbreviations case-sensitive", () => {
    expect(guardRequirementsMet(["mba preferred"], "BS").met).toEqual(["mba preferred"]);
    expect(guardRequirementsMet(["uses ms office"], "BS").met).toEqual(["uses ms office"]);
    expect(guardRequirementsMet(["MBA required"], "BS").unconfirmed).toHaveLength(1);
    expect(guardRequirementsMet(["MS in biology"], "MS, Biology").met).toEqual(["MS in biology"]);
  });

  it("needs a P&L or budget mention for budget claims", () => {
    expect(guardRequirementsMet(["P&L ownership"], "Managed department budget").met).toHaveLength(1);
    expect(guardRequirementsMet(["P&L ownership"], "Ran the lab").unconfirmed).toHaveLength(1);
  });

  it("does not treat geographic MD as a doctoral claim or as doctoral evidence", () => {
    expect(guardRequirementsMet(["Based in MD"], "MBA").met).toEqual(["Based in MD"]);
    expect(guardRequirementsMet(["Onsite in Baltimore, MD"], "MBA").met).toEqual(["Onsite in Baltimore, MD"]);
    expect(guardRequirementsMet(["MD required"], "Baltimore, MD").unconfirmed).toHaveLength(1);
    expect(guardRequirementsMet(["MD required"], "MD, University Hospital").met).toEqual(["MD required"]);
  });

  it("keeps bachelor abbreviations case-sensitive and spelled-out forms case-insensitive", () => {
    expect(guardRequirementsMet(["bs preferred"], "MBA").met).toEqual(["bs preferred"]);
    expect(guardRequirementsMet(["ba in passing"], "MBA").met).toEqual(["ba in passing"]);
    expect(guardRequirementsMet(["BS in biology"], "MBA").unconfirmed).toHaveLength(1);
    expect(guardRequirementsMet(["BACHELOR'S DEGREE"], "BACHELOR of Science").met).toEqual(["BACHELOR'S DEGREE"]);
  });

  it("confirms spelled-out master and doctoral evidence regardless of case", () => {
    expect(guardRequirementsMet(["Master's degree"], "MASTER OF SCIENCE").met).toEqual(["Master's degree"]);
    expect(guardRequirementsMet(["Doctoral degree"], "DOCTORATE in chemistry").met).toEqual(["Doctoral degree"]);
  });

  it("requires the specific certification named in the claim", () => {
    expect(guardRequirementsMet(["PMP certification"], "MLT(ASCP)").unconfirmed).toHaveLength(1);
    expect(guardRequirementsMet(["CPA certification"], "MLT(ASCP)").unconfirmed).toHaveLength(1);
    expect(guardRequirementsMet(["MLT(ASCP)"], "MLT(ASCP)").met).toEqual(["MLT(ASCP)"]);
    expect(guardRequirementsMet(["ASCP certification"], "MLT(ASCP)").met).toEqual(["ASCP certification"]);
  });

  it("does not let an MBA validate an unrelated named master's degree", () => {
    expect(guardRequirementsMet(["Master of Public Health"], "MBA").unconfirmed).toHaveLength(1);
    expect(guardRequirementsMet(["MPH"], "MBA").unconfirmed).toHaveLength(1);
    expect(guardRequirementsMet(["MBA"], "MS, Biology").unconfirmed).toHaveLength(1);
    expect(guardRequirementsMet(["Master of Public Health"], "MPH, State University").met).toEqual([
      "Master of Public Health",
    ]);
    expect(guardRequirementsMet(["Master's degree"], "MBA, University X").met).toEqual(["Master's degree"]);
    expect(guardRequirementsMet(["Master of Science"], "Bachelor of Science").unconfirmed).toHaveLength(1);
    expect(guardRequirementsMet(["Master of Science"], "MS, Biology").met).toEqual(["Master of Science"]);
  });

  it("keeps a credential suffix MD while still ignoring geographic MD", () => {
    expect(guardRequirementsMet(["MD required"], "Jane Smith, MD").met).toEqual(["MD required"]);
    expect(guardRequirementsMet(["MD required"], "Baltimore, MD").unconfirmed).toHaveLength(1);
  });

  it("does not treat multi-word place names with MD as credential evidence", () => {
    expect(guardRequirementsMet(["MD required"], "Silver Spring, MD").unconfirmed).toHaveLength(1);
    expect(guardRequirementsMet(["MD required"], "College Park, MD").unconfirmed).toHaveLength(1);
    expect(guardRequirementsMet(["MD required"], "Chevy Chase, MD").unconfirmed).toHaveLength(1);
    expect(guardRequirementsMet(["MD required"], "Ocean City, MD").unconfirmed).toHaveLength(1);
    expect(guardRequirementsMet(["MD required"], "North Bethesda, MD").unconfirmed).toHaveLength(1);
    expect(guardRequirementsMet(["MD required"], "University Park, MD").unconfirmed).toHaveLength(1);
    expect(guardRequirementsMet(["MD required"], "Jane Smith, MD").met).toEqual(["MD required"]);
    expect(guardRequirementsMet(["MD required"], "Baltimore, MD").unconfirmed).toHaveLength(1);
    expect(guardRequirementsMet(["MD required"], "Dr. Jane Hall, MD").met).toEqual(["MD required"]);
    expect(guardRequirementsMet(["MD required"], "Jane Park, MD").met).toEqual(["MD required"]);
    expect(guardRequirementsMet(["MD required"], "Jane Green, MD").met).toEqual(["MD required"]);
    expect(guardRequirementsMet(["MD required"], "West Smith, MD").met).toEqual(["MD required"]);
    expect(guardRequirementsMet(["Onsite in Silver Spring, MD"], "MBA").met).toEqual([
      "Onsite in Silver Spring, MD",
    ]);
  });

  it("does not treat requirement prose as part of a named master's field", () => {
    expect(guardRequirementsMet(["Master of Nursing required"], "Master of Nursing").met).toEqual([
      "Master of Nursing required",
    ]);
  });

  it("accepts one named alternative when a requirement lists or", () => {
    expect(guardRequirementsMet(["PMP or CPA certification"], "CPA").met).toEqual(["PMP or CPA certification"]);
    expect(guardRequirementsMet(["MBA or MPH required"], "MPH").met).toEqual(["MBA or MPH required"]);
  });

  it("does not treat MS Office as a master's degree", () => {
    expect(guardRequirementsMet(["Master's degree"], "MS Office").unconfirmed).toHaveLength(1);
  });

  it("does not treat Microsoft MS product claims as a master's degree", () => {
    for (const claim of [
      "MS Office proficiency",
      "MS Word",
      "MS Excel",
      "MS PowerPoint",
      "MS Project",
      "MS Access",
      "MS Teams",
      "MS Outlook",
      "MS Visio",
      "MS SharePoint",
      "MS 365",
      "MS SQL proficiency",
      "MS Azure",
      "MS Dynamics",
    ]) {
      expect(guardRequirementsMet([claim], "MBA").met).toEqual([claim]);
      expect(guardRequirementsMet([claim], "").met).toEqual([claim]);
    }
    expect(guardRequirementsMet(["Master's degree"], "MS Visio").unconfirmed).toHaveLength(1);
    expect(guardRequirementsMet(["Master's degree"], "MS SharePoint").unconfirmed).toHaveLength(1);
    expect(guardRequirementsMet(["Master's degree"], "MS 365").unconfirmed).toHaveLength(1);
    expect(guardRequirementsMet(["Master's degree"], "MS SQL").unconfirmed).toHaveLength(1);
    expect(guardRequirementsMet(["Master's degree"], "MS Azure").unconfirmed).toHaveLength(1);
    expect(guardRequirementsMet(["Master's degree"], "MS Dynamics").unconfirmed).toHaveLength(1);
    expect(guardRequirementsMet(["Master's degree"], "BS, Biology").unconfirmed).toHaveLength(1);
    expect(guardRequirementsMet(["Ability to do independent research"], "MBA").met).toEqual([
      "Ability to do independent research",
    ]);
  });

  it("does not let a generic MS confirm a named Master of Science specialty", () => {
    expect(guardRequirementsMet(["Master of Science in Nursing"], "MS, Biology").unconfirmed).toHaveLength(1);
    expect(guardRequirementsMet(["Master of Science in Nursing"], "Master of Science in Nursing").met).toEqual([
      "Master of Science in Nursing",
    ]);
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
