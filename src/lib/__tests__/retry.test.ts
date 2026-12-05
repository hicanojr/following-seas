import { describe, expect, it, vi } from "vitest";
import { isRetryableNetworkError, withRetries } from "../retry";

const noSleep = async () => {};

describe("withRetries", () => {
  it("returns the first success without retrying or sleeping", async () => {
    const sleep = vi.fn(noSleep);
    const fn = vi.fn(async () => "ok");
    await expect(withRetries(fn, { sleep })).resolves.toBe("ok");
    expect(fn).toHaveBeenCalledTimes(1);
    expect(sleep).not.toHaveBeenCalled();
  });

  it("retries with a growing delay, then succeeds", async () => {
    const sleep = vi.fn(async (_ms: number) => {});
    let calls = 0;
    const value = await withRetries(
      async () => {
        calls += 1;
        if (calls < 3) throw new TypeError("fetch failed");
        return "ok";
      },
      { attempts: 3, baseDelayMs: 100, sleep },
    );
    expect(value).toBe("ok");
    expect(calls).toBe(3);
    expect(sleep.mock.calls.map(([ms]) => ms)).toEqual([100, 200]);
  });

  it("gives up after the last attempt and throws the last error", async () => {
    const fn = vi.fn(async () => {
      throw new TypeError("fetch failed");
    });
    await expect(withRetries(fn, { attempts: 3, sleep: noSleep })).rejects.toThrow("fetch failed");
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it("does not retry when shouldRetry says the failure is permanent", async () => {
    const sleep = vi.fn(noSleep);
    const fn = vi.fn(async () => {
      throw new Error("permission denied for table profiles");
    });
    await expect(withRetries(fn, { sleep, shouldRetry: isRetryableNetworkError })).rejects.toThrow("permission denied");
    expect(fn).toHaveBeenCalledTimes(1);
    expect(sleep).not.toHaveBeenCalled();
  });
});

describe("isRetryableNetworkError", () => {
  it("matches transient connection failures, including wrapped ones", () => {
    expect(isRetryableNetworkError(new TypeError("fetch failed"))).toBe(true);
    expect(isRetryableNetworkError(new Error("Could not list users: fetch failed"))).toBe(true);
    expect(isRetryableNetworkError(new Error("request to https://x failed, reason: connect ETIMEDOUT"))).toBe(true);
    expect(isRetryableNetworkError(new Error("read ECONNRESET"))).toBe(true);
  });

  it("does not match permanent errors", () => {
    expect(isRetryableNetworkError(new Error("permission denied for table profiles"))).toBe(false);
    expect(isRetryableNetworkError(new Error('relation "public.profiles" does not exist'))).toBe(false);
  });
});
