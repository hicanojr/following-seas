import { describe, expect, it } from "vitest";
import { chiefContextBlock, greetingFor, hasPersonContext, personContext } from "../person";

const resume = {
  name: "Hector Cano",
  headline: "Laboratory Administrator",
  location: "Norfolk, VA",
  credentials: ["MLT(ASCP)", "MBA"],
  experience: [
    { title: "Lab Director", organization: "Memorial", highlights: ["Cut turnaround time", "Led 40 staff"] },
    { title: "Supervisor", organization: "Navy", highlights: ["Ran a clinic"] },
  ],
};

describe("personContext", () => {
  it("copies fields from the resume", () => {
    const c = personContext(resume);
    expect(c.firstName).toBe("Hector");
    expect(c.currentTitle).toBe("Lab Director");
    expect(c.currentOrganization).toBe("Memorial");
    expect(c.credentials).toEqual(["MLT(ASCP)", "MBA"]);
    expect(c.highlights).toEqual(["Cut turnaround time", "Led 40 staff", "Ran a clinic"]);
  });
  it("is empty for no resume and ignores wrong types", () => {
    expect(hasPersonContext(personContext(null))).toBe(false);
    const c = personContext({ name: 5, experience: "x", credentials: [1, "ok"] });
    expect(c.name).toBeNull();
    expect(c.credentials).toEqual(["ok"]);
  });
});

describe("outputs", () => {
  it("builds a Chief block only from resume fields", () => {
    const block = chiefContextBlock(personContext(resume));
    expect(block).toContain("Name: Hector Cano");
    expect(block).toContain("Most recent role: Lab Director, Memorial");
    expect(chiefContextBlock(personContext(null))).toBe("");
  });
  it("greets by first name, or plainly", () => {
    expect(greetingFor(personContext(resume))).toBe("Welcome back, Hector");
    expect(greetingFor(personContext(null))).toBe("Welcome back");
  });
});
