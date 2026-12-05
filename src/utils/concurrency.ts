/**
 * Concurrency utilities for parallel and sequential workloads.
 * Provides a robust `mapWithConcurrency` that runs at most `limit` promises
 * in parallel, keeping input order, and includes an abort‑flag guard for
 * reliable failure handling.
 */

/**
 * Run `fn` over `items`, at most `limit` at a time, keeping input order.
 * Each worker will keep track of whether a fatal error has occurred, so that
 * we can stop the run early if needed.
 *
 * @param items - Array of items to process.
 * @param limit - Maximum number of concurrent workers.
 * @param fn - Async function to run on each item.
 * @returns Array of results in input order.
 */
export async function mapWithConcurrency<T, R>(
  items: readonly T[],
  limit: number,
  fn: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let next = 0;
  let failed = false;
  let failure: unknown;
  const workers = Array.from(
    { length: Math.max(1, Math.min(limit, items.length)) },
    async () => {
      while (next < items.length && !failed) {
        const index = next++;
        try {
          results[index] = await fn(items[index], index);
        } catch (err) {
          if (!failed) {
            failed = true;
            failure = err;
          }
        }
      }
    }
  );
  await Promise.all(workers);
  if (failed) throw failure;
  return results;
}

/**
 * Simple wrapper around `mapWithConcurrency` that also writes results to a
 * database. Useful for services that need to persist each job’s result as it
 * is scored.
 *
 * @param items - Items to process.
 * @param limit - Max concurrent workers.
 * @param deps - Supabase client and other dependencies.
 * @param fn - Async function that writes to DB after each item.
 * @returns Outcome object with success/failure details.
 */
export async function scoreJobsWithConcurrency<T, R>(
  items: readonly T[],
  limit: number,
  deps: { supabase: any; table: string },
  fn: (item: T, index: number, deps: { supabase: any; table: string }) => Promise<R>,
): Promise<{ results: R[]; scored: number; failed: { jobId: string; error: string }[] }> {
  const outcome = await mapWithConcurrency(items, limit, async (item) => {
    const { supabase, table } = deps;
    const result = await fn(item, 0, deps);
    const { error } = await supabase.from(table).upsert(result, { onConflict: "job_id,profile_id" });
    if (error) throw new Error(error.message);
    return result;
  });
  return { results: outcome, scored: outcome.length, failed: [] };
}