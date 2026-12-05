import Anthropic from "@anthropic-ai/sdk";
import { describe, expect, it } from "vitest";
import {
  anthropicUnavailableMessage,
  BAD_KEY_MESSAGE,
  isCreditBalanceError,
  OUT_OF_CREDIT_MESSAGE,
  RATE_LIMIT_MESSAGE,
} from "../anthropic";

const creditBody = {
  type: "error",
  error: { type: "invalid_request_error", message: "Your credit balance is too low to access the Anthropic API." },
} as const;

const creditError = () => new Anthropic.APIError(400, creditBody, "400 credit balance is too low", new Headers());

describe("isCreditBalanceError", () => {
  it("matches the Anthropic out-of-credit response (400 with the credit message)", () => {
    expect(isCreditBalanceError(creditError())).toBe(true);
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
    expect(isCreditBalanceError(new Anthropic.RateLimitError(429, creditBody, "429", new Headers()))).toBe(false);
    expect(isCreditBalanceError(new Error("credit balance is too low"))).toBe(false);
    expect(isCreditBalanceError("credit balance is too low")).toBe(false);
  });
});

describe("anthropicUnavailableMessage", () => {
  it("explains an empty credit balance", () => {
    expect(anthropicUnavailableMessage(creditError())).toBe(OUT_OF_CREDIT_MESSAGE);
  });

  it("explains a rejected API key", () => {
    const err = new Anthropic.AuthenticationError(401, creditBody, "401 invalid x-api-key", new Headers());
    expect(anthropicUnavailableMessage(err)).toBe(BAD_KEY_MESSAGE);
  });

  it("returns null for transient errors (rate limits are answered separately)", () => {
    expect(anthropicUnavailableMessage(new Anthropic.RateLimitError(429, creditBody, "429", new Headers()))).toBeNull();
    expect(anthropicUnavailableMessage(new Error("fetch failed"))).toBeNull();
  });
});

describe("friendly messages", () => {
  it("all say AI is temporarily unavailable", () => {
    for (const message of [OUT_OF_CREDIT_MESSAGE, BAD_KEY_MESSAGE, RATE_LIMIT_MESSAGE]) {
      expect(message).toContain("AI is temporarily unavailable");
    }
  });
});
