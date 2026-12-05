/**
 * Shared friendly answers for Anthropic API failures, so /api/score and
 * /api/chief say the same thing instead of crashing or leaking internals.
 *
 * No `import "server-only"` here on purpose: the scoring service (imported by
 * tests, which do not run under the react-server condition) uses this module.
 */

import Anthropic from "@anthropic-ai/sdk";

/** The Anthropic account is out of credit. */
export const OUT_OF_CREDIT_MESSAGE =
  "AI is temporarily unavailable: the Anthropic credit balance is too low. Add credits to the Anthropic account, then try again.";

/** The API key was rejected (HTTP 401). */
export const BAD_KEY_MESSAGE =
  "AI is temporarily unavailable: the Anthropic API key was rejected. Check ANTHROPIC_API_KEY on the server.";

/** Anthropic is rate limiting (HTTP 429). Transient; retry shortly. */
export const RATE_LIMIT_MESSAGE =
  "AI is temporarily unavailable: Anthropic is rate limiting requests. Try again in a minute.";

/**
 * True when the API refused the call because the account is out of credit.
 * Anthropic answers with HTTP 400 and "credit balance is too low" in the error
 * body; the SDK has no dedicated error class, so match the message.
 */
export function isCreditBalanceError(err: unknown): boolean {
  return err instanceof Anthropic.APIError && err.status === 400 && /credit balance/i.test(err.message);
}

/**
 * The friendly line for a hard failure that will hit every call the same way
 * (out of credit or rejected key), or null for anything else. Scoring aborts
 * the run on these instead of logging the same failure for every job.
 */
export function anthropicUnavailableMessage(err: unknown): string | null {
  if (isCreditBalanceError(err)) return OUT_OF_CREDIT_MESSAGE;
  if (err instanceof Anthropic.AuthenticationError) return BAD_KEY_MESSAGE;
  return null;
}
