/**
 * Retry a failing operation with a growing delay. Used where a transient
 * network failure (for example, Vercel to Supabase) must not fail a whole
 * scheduled run.
 */

export interface RetryOptions {
  /** Total tries, including the first. Default 3. */
  attempts?: number;
  /** Delay before retry n: baseDelayMs * n. Default 500. */
  baseDelayMs?: number;
  /** Return false to give up immediately. Default: retry every failure. */
  shouldRetry?: (err: unknown) => boolean;
  /** Injectable for tests. Defaults to a real timer. */
  sleep?: (ms: number) => Promise<void>;
}

const defaultSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function withRetries<T>(fn: () => Promise<T>, options: RetryOptions = {}): Promise<T> {
  const attempts = Math.max(1, Math.floor(options.attempts ?? 3));
  const baseDelayMs = options.baseDelayMs ?? 500;
  const shouldRetry = options.shouldRetry ?? (() => true);
  const sleep = options.sleep ?? defaultSleep;

  let lastErr: unknown;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (attempt >= attempts || !shouldRetry(err)) break;
      await sleep(baseDelayMs * attempt);
    }
  }
  throw lastErr;
}

/**
 * Transient network failures, such as undici's "fetch failed" when a
 * connection drops. Permanent answers (permissions, bad SQL) are not matched.
 */
export function isRetryableNetworkError(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err);
  return /fetch failed|network|econnreset|econnrefused|etimedout|socket hang up|terminated/i.test(message);
}
