"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import Anthropic from "@anthropic-ai/sdk";
import { resumeContentHash } from "@/lib/resume/hash";
import { parseResumeText, resumeParseModel } from "@/lib/resume/parse";
import { isParsedResume } from "@/lib/resume/parsed";
import { parseQueryForm, queryFormInput } from "@/lib/queries/form";
import { suggestProfiles } from "@/lib/onboarding/suggest-profiles";
import { isAccent } from "@/lib/theme/accent";
import { formInput, parseProfileForm } from "@/lib/shortlist/profile-form";
import { createClient } from "@/lib/supabase/server";

/**
 * Profile editor actions. Each one checks the session itself (Server Actions are
 * reachable by direct POST) and uses the anon-key client, so RLS applies.
 * These are the person's own edits, not agent actions; they are logged to audit_log.
 */

export interface ProfileFormState {
  status: "idle" | "saved" | "error";
  message: string;
  errors: Record<string, string>;
}

const Id = z.uuid();

async function session() {
  const supabase = await createClient();
  if (!supabase) return { error: "Supabase is not configured on this server." } as const;
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { error: "Your session has ended. Sign in again." } as const;
  return { supabase, userId: data.user.id } as const;
}

export interface ResumeFormState {
  status: "idle" | "saved" | "error";
  message: string;
}

export interface QueryFormState {
  status: "idle" | "saved" | "error";
  message: string;
  errors: Record<string, string>;
}

const MAX_RESUME_CHARS = 80_000;

/** Save the base resume. The text is the person's. Saving parses it so suggestions can appear. */
export async function saveResume(_prev: ResumeFormState, formData: FormData): Promise<ResumeFormState> {
  const s = await session();
  if ("error" in s) return { status: "error", message: s.error as string };
  const { supabase, userId } = s;
  const text = String(formData.get("raw_text") ?? "").trim();
  if (!text) return { status: "error", message: "Paste your resume before saving." };
  if (text.length > MAX_RESUME_CHARS) {
    return { status: "error", message: "That resume is too long to store. Shorten it and try again." };
  }
  const hash = resumeContentHash(text);
  const { data: existing } = await supabase
    .from("resumes")
    .select("content_hash, parsed")
    .eq("user_id", userId)
    .maybeSingle();
  const { error } = await supabase.from("resumes").upsert(
    { user_id: userId, raw_text: text, content_hash: hash },
    { onConflict: "user_id" },
  );
  if (error) {
    console.error("resume save failed", error.message);
    return {
      status: "error",
      message: "Could not save the resume. If this install is new, run the latest database migration and try again.",
    };
  }

  const alreadyParsed =
    existing?.content_hash === hash && isParsedResume(existing.parsed) && Object.keys(existing.parsed).length > 0;
  let parsedNow = alreadyParsed;
  if (!alreadyParsed) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (apiKey) {
      try {
        const parsed = await parseResumeText(text, new Anthropic({ apiKey }), resumeParseModel());
        const { data: cached, error: parseError } = await supabase
          .from("resumes")
          .update({
            parsed,
            parsed_model: resumeParseModel(),
            parsed_at: new Date().toISOString(),
            content_hash: hash,
          })
          .eq("user_id", userId)
          .eq("content_hash", hash)
          .select("user_id");
        if (parseError) console.error("resume parse cache failed", parseError.message);
        else parsedNow = Array.isArray(cached) && cached.length > 0;
      } catch (err) {
        console.error("resume parse failed", err instanceof Error ? err.message : err);
      }
    }
  }

  await audit(supabase, "resume_save", "resumes", userId, { chars: text.length, parsed: parsedNow });
  refresh();
  return {
    status: "saved",
    message: parsedNow
      ? "Saved and parsed. Profile suggestions can use this resume now. The next JobSpy run will embed it."
      : "Saved. Parsing did not finish, so suggestions will appear after a later parse. The next JobSpy run can still parse and embed it.",
  };
}

type Supabase = NonNullable<Awaited<ReturnType<typeof createClient>>>;

async function audit(supabase: Supabase, action: string, table: string, id: string, details: Record<string, unknown>) {
  const { error } = await supabase
    .from("audit_log")
    .insert({ actor: "user", action, entity_table: table, entity_id: id, details });
  if (error) console.error("audit_log insert failed", action, error.message);
}

function duplicateName(message: string | undefined) {
  return Boolean(message && message.includes("profiles_user_name_active_key"));
}

export async function saveProfile(_prev: ProfileFormState, formData: FormData): Promise<ProfileFormState> {
  const s = await session();
  if ("error" in s) return { status: "error", message: s.error as string, errors: {} };
  const { supabase } = s;

  const rawId = formData.get("id");
  const isNew = rawId === null || rawId === "";
  const id = isNew ? null : Id.safeParse(rawId);
  if (id && !id.success) return { status: "error", message: "That profile was not found.", errors: {} };

  let existing: Record<string, unknown> = {};
  if (id) {
    const { data } = await supabase
      .from("profiles")
      .select("must_haves, deal_breakers, plus_factors, scoring_rubric")
      .eq("id", id.data)
      .is("deleted_at", null)
      .maybeSingle();
    if (!data) return { status: "error", message: "That profile was not found.", errors: {} };
    existing = data;
  }

  const parsed = parseProfileForm(formInput(formData), existing);
  if (!parsed.ok) return { status: "error", message: "Check the highlighted fields.", errors: parsed.errors };

  if (!id) {
    const { data, error } = await supabase.from("profiles").insert(parsed.value).select("id").single();
    if (error || !data) {
      if (duplicateName(error?.message)) {
        return { status: "error", message: "Check the highlighted fields.", errors: { name: "You already have a profile with that name." } };
      }
      console.error("profile insert failed", error?.message);
      return { status: "error", message: "Could not create the profile. Try again.", errors: {} };
    }
    await audit(supabase, "profile_create", "profiles", data.id as string, { name: parsed.value.name });
    redirect(`/profiles?profile=${encodeURIComponent(data.id as string)}`);
  }

  const { error } = await supabase.from("profiles").update(parsed.value).eq("id", id.data).is("deleted_at", null);
  if (error) {
    if (duplicateName(error.message)) {
      return { status: "error", message: "Check the highlighted fields.", errors: { name: "You already have a profile with that name." } };
    }
    console.error("profile update failed", error.message);
    return { status: "error", message: "Could not save the profile. Try again.", errors: {} };
  }
  await audit(supabase, "profile_update", "profiles", id.data, { fields: Object.keys(parsed.value) });
  refresh();
  return { status: "saved", message: "Saved.", errors: {} };
}

/**
 * Create a profile from a resume suggestion. The suggestion is rebuilt on the
 * server from the person's own stored resume; the form only names which one.
 * Nothing client-sent becomes profile content.
 */
export async function approveSuggestedProfile(formData: FormData): Promise<void> {
  const s = await session();
  if ("error" in s) return;
  const { supabase } = s;
  const key = String(formData.get("key") ?? "");
  if (!key || key.length > 120) return;

  const { data: resume } = await supabase.from("resumes").select("parsed").maybeSingle();
  const stored = resume?.parsed;
  const parsedResume = stored && typeof stored === "object" && !Array.isArray(stored) ? (stored as Record<string, unknown>) : null;
  const { data: names } = await supabase.from("profiles").select("name").is("deleted_at", null);
  const existing = (names ?? []).map((r: { name: unknown }) => String(r.name ?? ""));

  const suggestion = suggestProfiles(parsedResume, existing).find((x) => x.key === key);
  if (!suggestion) return;
  const parsed = parseProfileForm(suggestion.form);
  if (!parsed.ok) return;

  const { data, error } = await supabase.from("profiles").insert(parsed.value).select("id").single();
  if (error || !data) {
    console.error("suggested profile insert failed", error?.message);
    return;
  }
  await audit(supabase, "profile_create_from_resume", "profiles", data.id as string, { name: parsed.value.name, key });
  redirect(`/profiles?profile=${encodeURIComponent(data.id as string)}`);
}

/** Save the person's link accent. The value must be one of the fixed keys. */
export async function setAccent(formData: FormData): Promise<void> {
  const s = await session();
  if ("error" in s) return;
  const { supabase, userId } = s;
  const accent = formData.get("accent");
  if (!isAccent(accent)) return;
  const { error } = await supabase.from("user_settings").upsert({ user_id: userId, accent }, { onConflict: "user_id" });
  if (error) {
    console.error("accent save failed", error.message);
    return;
  }
  await audit(supabase, "accent_set", "user_settings", userId, { accent });
  refresh();
}

/** Soft delete: sets deleted_at. Profiles are never hard-deleted. */
export async function softDeleteProfile(formData: FormData): Promise<void> {
  const s = await session();
  if ("error" in s) return;
  const { supabase } = s;
  const id = Id.safeParse(formData.get("id"));
  if (!id.success || formData.get("confirm") !== "yes") return;

  const { error } = await supabase
    .from("profiles")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", id.data)
    .is("deleted_at", null);
  if (error) {
    console.error("profile soft delete failed", error.message);
    return;
  }
  await audit(supabase, "profile_soft_delete", "profiles", id.data, {});
  redirect("/profiles");
}

/**
 * Retire or restore a query in the library. Restoring a query marked "noise"
 * resets its quality to "untested", since noise queries must stay retired.
 */
export async function setQueryRetired(formData: FormData): Promise<void> {
  const s = await session();
  if ("error" in s) return;
  const { supabase } = s;
  const id = Id.safeParse(formData.get("id"));
  const retired = formData.get("retired");
  if (!id.success || (retired !== "true" && retired !== "false")) return;

  const { data: query } = await supabase.from("queries").select("id, quality").eq("id", id.data).maybeSingle();
  if (!query) return;

  const update: Record<string, unknown> = { retired: retired === "true" };
  if (retired === "false" && query.quality === "noise") update.quality = "untested";

  const { error } = await supabase.from("queries").update(update).eq("id", id.data);
  if (error) {
    console.error("query retire toggle failed", error.message);
    return;
  }
  await audit(supabase, retired === "true" ? "query_retire" : "query_restore", "queries", id.data, update);
  refresh();
}

/** Add one user-owned saved search. Saving it does not run it. */
export async function saveQuery(_prev: QueryFormState, formData: FormData): Promise<QueryFormState> {
  const s = await session();
  if ("error" in s) return { status: "error", message: s.error as string, errors: {} };
  const { supabase, userId } = s;
  const parsed = parseQueryForm(queryFormInput(formData));
  if (!parsed.ok) return { status: "error", message: "Check the highlighted fields.", errors: parsed.errors };

  const { data: profile } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", parsed.value.profile_id)
    .is("deleted_at", null)
    .maybeSingle();
  if (!profile) return { status: "error", message: "That profile was not found.", errors: {} };

  const { data, error } = await supabase
    .from("queries")
    .insert({ user_id: userId, ...parsed.value })
    .select("id")
    .single();
  if (error || !data) {
    if (error?.code === "23505") return { status: "error", message: "That query already exists for this source.", errors: {} };
    console.error("query insert failed", error?.message);
    return { status: "error", message: "Could not add the query. Try again.", errors: {} };
  }
  await audit(supabase, "query_create", "queries", data.id as string, {
    profile_id: parsed.value.profile_id,
    source: parsed.value.source,
  });
  refresh();
  return { status: "saved", message: "Query added. It will run on the next eligible search.", errors: {} };
}
