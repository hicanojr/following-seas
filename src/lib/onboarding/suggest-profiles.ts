/**
 * Suggested search profiles from the parsed resume. Pure functions, no I/O,
 * no model call.
 *
 * Every string in a suggestion is copied from the resume (job titles,
 * headline, location, credentials). Must-haves, deal-breakers, and pay are
 * left empty: those are the person's decisions. The person approves each
 * suggestion before anything is saved.
 */

import type { ParsedResume } from "@/lib/resume/parsed";
import type { ProfileFormInput } from "@/lib/shortlist/profile-form";

export const MAX_SUGGESTIONS = 3;
const MAX_TITLES_PER_PROFILE = 4;

export interface SuggestedProfile {
  /** Stable key for the suggestion, derived from its primary title. */
  key: string;
  name: string;
  /** Why it is suggested, in plain words that point at the resume. */
  basis: string;
  form: ProfileFormInput;
}

function text(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const t = value.replace(/\s+/g, " ").trim();
  return t ? t : null;
}

function slug(value: string): string {
  return value
    .toLowerCase()
    .replace(/\+/g, " plus ")
    .replace(/#/g, " sharp ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function uniqueKey(base: string, used: Set<string>): string {
  const root = base || "profile";
  let key = root;
  let n = 2;
  while (used.has(key)) {
    key = `${root}-${n}`;
    n += 1;
  }
  used.add(key);
  return key;
}

/** Experience titles in resume order, unique ignoring case. */
export function experienceTitles(parsed: ParsedResume): string[] {
  if (!Array.isArray(parsed.experience)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of parsed.experience) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const title = text((item as Record<string, unknown>).title);
    if (!title || seen.has(title.toLowerCase())) continue;
    seen.add(title.toLowerCase());
    out.push(title);
  }
  return out;
}

function credentialList(parsed: ParsedResume): string[] {
  if (!Array.isArray(parsed.credentials)) return [];
  return parsed.credentials.flatMap((c) => {
    const t = text(c);
    return t ? [t] : [];
  });
}

function emptyForm(): ProfileFormInput {
  return {
    name: "",
    target_titles: "",
    locations: "",
    min_base_pay: "",
    must_haves: "",
    deal_breakers: "",
    plus_factors: "",
    noise_keywords: "",
    noise_allow: "",
  };
}

/**
 * Up to MAX_SUGGESTIONS profiles. The first targets the most recent titles; the
 * second targets the earlier titles, if the person held different ones. Names
 * already in `existingNames` are skipped so a suggestion never collides with a
 * saved profile.
 */
export function suggestProfiles(parsed: ParsedResume | null, existingNames: readonly string[] = []): SuggestedProfile[] {
  if (!parsed) return [];
  const titles = experienceTitles(parsed);
  if (titles.length === 0) return [];

  const location = text(parsed.location) ?? "";
  const credentials = credentialList(parsed);
  const taken = new Set(existingNames.map((n) => n.trim().toLowerCase()));

  const groups: { titles: string[]; basis: string }[] = [];
  const recent = titles.slice(0, MAX_TITLES_PER_PROFILE);
  groups.push({ titles: recent, basis: "Your most recent job titles on your resume." });
  const earlier = titles.slice(MAX_TITLES_PER_PROFILE);
  if (earlier.length > 0) {
    groups.push({ titles: earlier.slice(0, MAX_TITLES_PER_PROFILE), basis: "Earlier job titles on your resume." });
  }

  const out: SuggestedProfile[] = [];
  const usedKeys = new Set<string>();
  for (const group of groups) {
    const primary = group.titles[0];
    const name = `${primary} search`;
    if (taken.has(name.toLowerCase())) continue;
    const form = emptyForm();
    form.name = name;
    form.target_titles = group.titles.join("\n");
    form.locations = location;
    // Credentials are plus factors, not must-haves; the person decides what is required.
    form.plus_factors = credentials.join("\n");
    out.push({ key: uniqueKey(slug(primary), usedKeys), name, basis: group.basis, form });
    if (out.length >= MAX_SUGGESTIONS) break;
  }
  return out;
}
