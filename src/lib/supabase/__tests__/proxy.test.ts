import { describe, expect, it } from "vitest";
import { isPublicPath } from "../proxy";

describe("isPublicPath", () => {
  it("/api/health is treated as public", () => {
    expect(isPublicPath("/api/health")).toBe(true);
  });

  it("/api/cron is treated as public", () => {
    expect(isPublicPath("/api/cron")).toBe(true);
  });

  it("/login is treated as public", () => {
    expect(isPublicPath("/login")).toBe(true);
  });

  it("/auth is treated as public", () => {
    expect(isPublicPath("/auth")).toBe(true);
  });

  it("/dashboard is NOT public (requires sign in)", () => {
    expect(isPublicPath("/dashboard")).toBe(false);
  });
});