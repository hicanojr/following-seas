import { describe, expect, it } from "vitest";
import { accentCss, isAccent } from "../accent";

describe("accent", () => {
  it("accepts only known keys", () => {
    expect(isAccent("plum")).toBe(true);
    expect(isAccent("red; } body { display:none")).toBe(false);
    expect(isAccent(null)).toBe(false);
  });
  it("emits nothing for the default and fixed CSS otherwise", () => {
    expect(accentCss("teal")).toBe("");
    expect(accentCss("blue")).toMatch(/^:root\{--accent:#[0-9a-f]{6}\}@media/);
  });
});
