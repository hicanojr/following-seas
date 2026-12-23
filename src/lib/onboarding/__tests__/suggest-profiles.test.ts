import { describe, expect, it } from "vitest";
import { experienceTitles, suggestProfiles } from "../suggest-profiles";

const t = (title: string) => ({ title });
const resume = {
  location: "Norfolk, VA",
  credentials: ["MLT(ASCP)"],
  experience: [t("Lab Director"), t("Lab Manager"), t("lab director"), t("Supervisor"), t("Technologist"), t("Corpsman")],
};

describe("suggestProfiles", () => {
  it("returns nothing without titles", () => {
    expect(suggestProfiles(null)).toEqual([]);
    expect(suggestProfiles({ experience: [] })).toEqual([]);
  });
  it("dedupes titles ignoring case", () => {
    expect(experienceTitles(resume)).toEqual(["Lab Director", "Lab Manager", "Supervisor", "Technologist", "Corpsman"]);
  });
  it("copies only resume text and leaves decisions empty", () => {
    const [first] = suggestProfiles(resume);
    expect(first.name).toBe("Lab Director search");
    expect(first.form.target_titles.split("\n")).toEqual(["Lab Director", "Lab Manager", "Supervisor", "Technologist"]);
    expect(first.form.locations).toBe("Norfolk, VA");
    expect(first.form.plus_factors).toBe("MLT(ASCP)");
    expect(first.form.must_haves).toBe("");
    expect(first.form.deal_breakers).toBe("");
    expect(first.form.min_base_pay).toBe("");
  });
  it("adds an earlier-titles profile when there are more titles", () => {
    expect(suggestProfiles(resume).map((s) => s.name)).toEqual(["Lab Director search", "Corpsman search"]);
  });
  it("skips names already saved", () => {
    expect(suggestProfiles(resume, ["lab director search"]).map((s) => s.name)).toEqual(["Corpsman search"]);
  });
  it("gives C++ and C# titles different suggestion keys", () => {
    const parsed = {
      experience: [
        t("C++ Developer"),
        t("Backend Engineer"),
        t("Platform Engineer"),
        t("Staff Engineer"),
        t("C# Developer"),
      ],
    };
    const keys = suggestProfiles(parsed).map((s) => s.key);
    expect(keys).toEqual(["c-plus-plus-developer", "c-sharp-developer"]);
    expect(new Set(keys).size).toBe(keys.length);
  });
});
