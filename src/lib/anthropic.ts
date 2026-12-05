/**
 * Shared handling for Anthropic API failures the operator can act on.
 *
 * No `import "server-only"` here on purpose: the scoring service (imported by
 * tests, which do not run under the react-server condition) uses this module.
 */

import Anthropic from "@anthropic-ai/sdk";

/** What the person sees while the Anthropic account is out of credit. */
export const OUT_OF_CREDIT_MESSAGE =
  "AI is temporarily unavailable: the Anthropic credit balance is too low. Add credits to the Anthropic account, then try again.";

/**
 * True when the API refused the call because the account is out of credit.
 * Anthropic answers with HTTP 400 and "credit balance is too low" in the error
 * body; the SDK has no dedicated error class, so match the message.
 */
export function isCreditBalanceError(err: unknown): boolean {
  return err instanceof Anthropic.APIError && err.status === 400 && /credit balance/i.test(err.message);
}
