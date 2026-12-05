import { NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { createClient } from "@supabase/supabase-js";
import { getSupabasePublicConfig } from "@/lib/supabase/env";

/** Each check gets this long before it counts as down. */
const TIMEOUT_MS = 5_000;

export const maxDuration = 15;

type CheckStatus = "ok" | "down" | "unconfigured";

/**
 * Supabase: a free HEAD read on profiles with the anon key. Row Level
 * Security returns zero rows to a signed-out caller, which still proves the
 * API and the database answer. A paused or unreachable project fails here.
 */
async function checkSupabase(): Promise<CheckStatus> {
  const config = getSupabasePublicConfig();
  if (!config) return "unconfigured";
  try {
    const supabase = createClient(config.url, config.anonKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
    const { error } = await supabase
      .from("profiles")
      .select("user_id", { count: "exact", head: true })
      .abortSignal(AbortSignal.timeout(TIMEOUT_MS));
    if (error) throw new Error(error.message);
    return "ok";
  } catch (err) {
    console.error("health check: Supabase does not respond", err);
    return "down";
  }
}

/**
 * Anthropic: listing models validates the key without spending tokens.
 * A rejected key (bad or out of credit at the auth layer) counts as down.
 */
async function checkAnthropic(): Promise<CheckStatus> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return "unconfigured";
  try {
    const client = new Anthropic({ apiKey, maxRetries: 0, timeout: TIMEOUT_MS });
    await client.models.list({ limit: 1 });
    return "ok";
  } catch (err) {
    console.error("health check: Anthropic does not respond", err);
    return "down";
  }
}

/**
 * GET /api/health: do Supabase and the Anthropic key respond?
 *
 * Unauthenticated and safe to poll: the answer is only "ok", "down", or
 * "unconfigured" per service — no secrets, counts, or internals. 200 when
 * both respond, 503 otherwise, so an uptime monitor can alert on it.
 * No tokens are spent.
 */
export async function GET() {
  const [supabase, anthropic] = await Promise.all([checkSupabase(), checkAnthropic()]);
  const ok = supabase === "ok" && anthropic === "ok";
  return NextResponse.json(
    { ok, checks: { supabase, anthropic } },
    { status: ok ? 200 : 503, headers: { "cache-control": "no-store" } },
  );
}
