import { describe, expect, it } from "vitest";
import { capitalizeFirst } from "../text";

describe("capitalizeFirst", () => {
  it("capitalizes a lowercase first letter", () => {
    expect(capitalizeFirst("highly automated lab experience (preferred): not confirmed")).toBe(
      "Highly automated lab experience (preferred): not confirmed",
    );
  });

  it("capitalizes an apostrophe-led word and keeps acronyms", () => {
    expect(capitalizeFirst("master's in business preferred (MBA)")).toBe("Master's in business preferred (MBA)");
  });

  it("leaves an already-capital first letter unchanged", () => {
    expect(capitalizeFirst("MBA preferred")).toBe("MBA preferred");
  });

  it("leaves a leading digit unchanged", () => {
    expect(capitalizeFirst("5 years MT/MLT experience")).toBe("5 years MT/MLT experience");
  });

  it("returns an empty string unchanged", () => {
    expect(capitalizeFirst("")).toBe("");
  });
});