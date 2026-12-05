import Anthropic from "@anthropic-ai/sdk";
import { describe, expect, it } from "vitest";
import { isCreditBalanceError, OUT_OF_CREDIT_MESSAGE } from "../anthropic";

const creditBody = {
  type: "error",
  error: { type: "invalid_request_error", message: "Your credit balance is too low to access the Anthropic API." },
} as const;

describe("isCreditBalanceError", () => {
  it("matches the Anthropic out-of-credit response (400 with the credit message)", () => {
    const err = new Anthropic.APIError(400, creditBody, "400 credit balance is too low", new Headers());
    expect(isCreditBalanceError(err)).toBe(true);
  });

  it("ignores other 400 errors", () => {
    const err = new Anthropic.APIError(
      400,
      { type: "error", error: { type: "invalid_request_error", message: "prompt is too long" } },
      "400 prompt is too long",
      new Headers(),
    );
    expect(isCreditBalanceError(err)).toBe(false);
  });

  it("ignores rate limits and non-API errors", () => {
    const rateLimited = new Anthropic.RateLimitError(429, creditBody, "429 too many requests", new Headers());
    expect(isCreditBalanceError(rateLimited)).toBe(false);
    expect(isCreditBalanceError(new Error("credit balance is too low"))).toBe(false);
    expect(isCreditBalanceError("credit balance is too low")).toBe(false);
  });
});

describe("OUT_OF_CREDIT_MESSAGE", () => {
  it("tells the person it is temporary and why", () => {
    expect(OUT_OF_CREDIT_MESSAGE).toContain("temporarily unavailable");
    expect(OUT_OF_CREDIT_MESSAGE).toContain("credit balance");
  });
});
