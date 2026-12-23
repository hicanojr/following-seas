/**
 * One-time resume parse, matching the JobSpy worker's extraction rules.
 * Callers cache the JSON; this module does not write to the database.
 */

import type { ParsedResume } from "./parsed";

export const DEFAULT_RESUME_PARSE_MODEL = "claude-haiku-4-5-20251001";

export const RESUME_PARSE_SYSTEM_PROMPT = `You extract a resume into JSON. You copy only what is written.

Rules:
- Never invent employers, titles, dates, credentials, skills, or numbers.
- If a field is not on the resume, use null or an empty list.
- skills and credentials are short phrases copied from the resume, not guesses.
- experience highlights are sentences copied or lightly trimmed, not rewritten into new claims.
- Return one JSON object and nothing else, with these keys:
  name, headline, location, credentials, skills, experience, education, other.
- experience items have title, organization, location, dates, highlights.
- education items have credential, institution, year.
`;

export interface ResumeParseClient {
  messages: {
    create: (args: {
      model: string;
      max_tokens: number;
      system: string;
      messages: { role: "user"; content: string }[];
    }) => Promise<{ stop_reason?: string | null; content: { type: string; text?: string }[] }>;
  };
}

export function resumeParseModel(): string {
  return process.env.RESUME_PARSE_MODEL?.trim() || DEFAULT_RESUME_PARSE_MODEL;
}

function clip(value: string): string {
  return value.trim().slice(0, 500);
}

function textField(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? clip(value) : null;
}

function stringList(value: unknown, limit: number): string[] {
  if (!Array.isArray(value)) return [];
  const out: string[] = [];
  for (const item of value) {
    if (typeof item === "string" && item.trim()) out.push(clip(item));
    if (out.length >= limit) break;
  }
  return out;
}

/** Keep only the cached resume shape. Extra keys and invented types are dropped. */
export function sanitizeResume(raw: unknown): ParsedResume {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error("Resume parse was not a JSON object");
  }
  const input = raw as Record<string, unknown>;
  const experience: Record<string, unknown>[] = [];
  for (const item of Array.isArray(input.experience) ? input.experience : []) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const record = item as Record<string, unknown>;
    experience.push({
      title: textField(record.title),
      organization: textField(record.organization),
      location: textField(record.location),
      dates: textField(record.dates),
      highlights: stringList(record.highlights, 12),
    });
    if (experience.length >= 30) break;
  }
  const education: Record<string, unknown>[] = [];
  for (const item of Array.isArray(input.education) ? input.education : []) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const record = item as Record<string, unknown>;
    education.push({
      credential: textField(record.credential),
      institution: textField(record.institution),
      year: textField(record.year),
    });
    if (education.length >= 15) break;
  }
  return {
    name: textField(input.name),
    headline: textField(input.headline),
    location: textField(input.location),
    credentials: stringList(input.credentials, 40),
    skills: stringList(input.skills, 80),
    experience,
    education,
    other: stringList(input.other, 40),
  };
}

export function parseJsonObject(text: string): Record<string, unknown> {
  let cleaned = text.trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/, "").replace(/\s*```$/, "");
  }
  const value: unknown = JSON.parse(cleaned);
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Resume parse was not a JSON object");
  }
  return value as Record<string, unknown>;
}

/** One Claude call. The caller stores the result; do not call this when the cache is still valid. */
export async function parseResumeText(
  rawText: string,
  client: ResumeParseClient,
  model = resumeParseModel(),
): Promise<ParsedResume> {
  const response = await client.messages.create({
    model,
    max_tokens: 4000,
    system: RESUME_PARSE_SYSTEM_PROMPT,
    messages: [{ role: "user", content: rawText.slice(0, 60_000) }],
  });
  if (response.stop_reason === "refusal") throw new Error("The model declined to parse the resume.");
  const text = response.content
    .filter((block) => block.type === "text" && typeof block.text === "string")
    .map((block) => block.text)
    .join("");
  return sanitizeResume(parseJsonObject(text));
}
