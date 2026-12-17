/**
 * Person context derived from the parsed resume. Pure functions, no I/O.
 *
 * Every string returned here is copied from the parsed resume. Nothing is
 * inferred or invented. When the resume lacks a field, the field is null and
 * callers fall back to neutral wording.
 */

import type { ParsedResume } from "./parsed";

export interface PersonContext {
  /** Full name as written on the resume. */
  name: string | null;
  /** First word of the name, for greetings. */
  firstName: string | null;
  headline: string | null;
  location: string | null;
  credentials: string[];
  /** Most recent job title as written, or null. */
  currentTitle: string | null;
  currentOrganization: string | null;
  /** Up to MAX_HIGHLIGHTS highlight lines copied from the resume. */
  highlights: string[];
}

export const MAX_HIGHLIGHTS = 6;
const MAX_CREDENTIALS = 8;

function text(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const t = value.replace(/\s+/g, " ").trim();
  return t ? t : null;
}

function strings(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    const t = text(item);
    return t ? [t] : [];
  });
}

function firstRecord(value: unknown): Record<string, unknown> | null {
  if (!Array.isArray(value)) return null;
  for (const item of value) {
    if (item && typeof item === "object" && !Array.isArray(item)) return item as Record<string, unknown>;
  }
  return null;
}

/** Context from the parsed resume. A null or empty resume yields all-empty context. */
export function personContext(parsed: ParsedResume | null): PersonContext {
  if (!parsed) {
    return { name: null, firstName: null, headline: null, location: null, credentials: [], currentTitle: null, currentOrganization: null, highlights: [] };
  }
  const name = text(parsed.name);
  const first = firstRecord(parsed.experience);
  const highlights: string[] = [];
  if (Array.isArray(parsed.experience)) {
    for (const item of parsed.experience) {
      if (!item || typeof item !== "object") continue;
      for (const h of strings((item as Record<string, unknown>).highlights)) {
        if (highlights.length < MAX_HIGHLIGHTS) highlights.push(h);
      }
    }
  }
  return {
    name,
    firstName: name ? (name.split(" ")[0] ?? null) : null,
    headline: text(parsed.headline),
    location: text(parsed.location),
    credentials: strings(parsed.credentials).slice(0, MAX_CREDENTIALS),
    currentTitle: first ? text(first.title) : null,
    currentOrganization: first ? text(first.organization) : null,
    highlights,
  };
}

/** True when the resume gave us anything to personalize with. */
export function hasPersonContext(ctx: PersonContext): boolean {
  return Boolean(ctx.name || ctx.headline || ctx.currentTitle || ctx.credentials.length);
}

/**
 * Plain text block for the Chief's user turn. The frozen system prompt stays
 * cacheable; this goes with the date in the user turn. Empty when there is
 * nothing to say.
 */
export function chiefContextBlock(ctx: PersonContext): string {
  if (!hasPersonContext(ctx)) return "";
  const lines = ["About the person (from their own resume; use only this, never add to it):"];
  if (ctx.name) lines.push(`- Name: ${ctx.name}`);
  if (ctx.headline) lines.push(`- Headline: ${ctx.headline}`);
  if (ctx.currentTitle) {
    lines.push(`- Most recent role: ${ctx.currentTitle}${ctx.currentOrganization ? `, ${ctx.currentOrganization}` : ""}`);
  }
  if (ctx.location) lines.push(`- Location: ${ctx.location}`);
  if (ctx.credentials.length) lines.push(`- Credentials: ${ctx.credentials.join("; ")}`);
  lines.push("Match your vocabulary to this person's field. If a detail is not listed here, it is unknown.");
  return lines.join("\n");
}

/**
 * Greeting for the Brief. It has no time of day on purpose: the server clock is
 * not the person's clock. The first name appears only when the resume has one.
 */
export function greetingFor(ctx: PersonContext): string {
  return ctx.firstName ? `Welcome back, ${ctx.firstName}` : "Welcome back";
}

/** A line the Writer may quote: only resume highlights, never paraphrased. */
export function writerFacts(ctx: PersonContext): string[] {
  return ctx.highlights;
}
