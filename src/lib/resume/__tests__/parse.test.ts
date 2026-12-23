import { describe, expect, it, vi } from "vitest";
import { parseJsonObject, parseResumeText, sanitizeResume } from "../parse";

describe("sanitizeResume", () => {
  it("copies only the cached resume fields", () => {
    const parsed = sanitizeResume({
      name: " Ada ",
      credentials: ["MLT(ASCP)", ""],
      experience: [{ title: "Lab Director", organization: "Hospital", highlights: ["Ran the core lab"] }],
      education: [{ credential: "B.S.", institution: "State", year: "2012" }],
      invented: "nope",
    });
    expect(parsed).toMatchObject({
      name: "Ada",
      credentials: ["MLT(ASCP)"],
      experience: [{ title: "Lab Director", organization: "Hospital", highlights: ["Ran the core lab"] }],
      education: [{ credential: "B.S.", institution: "State", year: "2012" }],
    });
    expect(parsed).not.toHaveProperty("invented");
  });

  it("rejects a non-object parse", () => {
    expect(() => sanitizeResume(["nope"])).toThrow(/JSON object/);
  });
});

describe("parseResumeText", () => {
  it("parses fenced JSON from the model and sanitizes it", async () => {
    const create = vi.fn().mockResolvedValue({
      stop_reason: "end_turn",
      content: [{ type: "text", text: '```json\n{"name":"Ada","credentials":["B.S."]}\n```' }],
    });
    const parsed = await parseResumeText("Ada\nB.S.", { messages: { create } }, "test-model");
    expect(parsed.name).toBe("Ada");
    expect(parsed.credentials).toEqual(["B.S."]);
    expect(create).toHaveBeenCalledOnce();
  });

  it("reads a JSON object and rejects arrays", () => {
    expect(parseJsonObject('{"name":"Ada"}')).toEqual({ name: "Ada" });
    expect(() => parseJsonObject("[]")).toThrow(/JSON object/);
  });
});
