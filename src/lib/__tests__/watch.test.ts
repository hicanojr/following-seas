import { describe, expect, it } from "vitest";
import { logLine, watchName } from "../watch";

describe("watchName", () => {
  it("follows the traditional watches", () => {
    expect(watchName(0)).toBe("Middle watch");
    expect(watchName(3)).toBe("Middle watch");
    expect(watchName(4)).toBe("Morning watch");
    expect(watchName(8)).toBe("Forenoon watch");
    expect(watchName(12)).toBe("Afternoon watch");
    expect(watchName(16)).toBe("First dog watch");
    expect(watchName(18)).toBe("Last dog watch");
    expect(watchName(20)).toBe("First watch");
    expect(watchName(23)).toBe("First watch");
  });

  it("wraps hours outside 0 to 23", () => {
    expect(watchName(24)).toBe("Middle watch");
    expect(watchName(-1)).toBe("First watch");
  });
});

describe("logLine", () => {
  it("pairs the watch with the local date", () => {
    expect(logLine(new Date(2026, 11, 16, 6, 30))).toBe("Morning watch, Wednesday, December 16");
  });
});
