/**
 * Evidence guard for "requirements met". Pure functions, no I/O.
 *
 * The model may only call a requirement met when the person's own words support
 * it. For the claims that matter most (degrees, certifications, P&L or budget
 * experience, doctoral credentials) this guard checks that the career facts or
 * the parsed resume actually name the thing. A claim with no support moves to
 * the gaps as "not confirmed", never to met.
 */

export interface EvidenceRule {
  id: string;
  /** Matches a requirements_met item that makes this kind of claim. */
  claim: RegExp;
  /** Must match somewhere in the person's own text for the claim to stand. */
  evidence: RegExp;
}

// Abbreviations are case-sensitive on purpose so "BS" and "MS" do not match ordinary words.
export const EVIDENCE_RULES: readonly EvidenceRule[] = [
  {
    id: "bachelor",
    claim: /\b(?:bachelor|baccalaureate)\b|\bB\.?S\.?c?\b|\bB\.?A\.?\b/i,
    evidence: /\b(?:[Bb]achelor|[Bb]accalaureate)|\bBS\b|\bB\.S\.|\bBSc\b|\bBA\b|\bB\.A\./,
  },
  {
    id: "master",
    // Spelled-out forms are case-insensitive; MBA/MHS/MPH/MS stay case-sensitive.
    claim: /(?i:\bmaster(?:'|’)?s?\b)|\bMBA\b|\bMHS\b|\bMPH\b|\bMS\b/,
    evidence: /\b[Mm]aster(?:'|’)?s?\b|\bMBA\b|\bMHS\b|\bMPH\b|\bMS\b|\bM\.S\./,
  },
  {
    id: "doctoral",
    // Spelled-out forms, PhD, and DCLS stay case-insensitive; MD/M.D./DO/D.O. do not,
    // so ordinary words such as "do" and lowercase "md" are not treated as claims.
    claim:
      /(?i:\b(?:doctoral|doctorate|doctor of)\b|\bPh\.?\s?D\b|\bDCLS\b)|\bMD\b|\bM\.D\.?\b|\bDO\b|\bD\.O\.?\b/,
    evidence: /\b(?:[Dd]octoral|[Dd]octorate|[Dd]octor of)\b|\bPh\.?\s?D\b|\bDCLS\b|\bMD\b|\bM\.D\.|\bDO\b|\bD\.O\./,
  },
  {
    id: "pl_budget",
    claim: /\bP&L\b|\bprofit and loss\b|\bbudget(?:ary|ing)?\b/i,
    evidence: /\bP&L\b|\bprofit and loss\b|\bbudget(?:ary|ing|s)?\b/i,
  },
  {
    id: "certification",
    claim: /\b(?:ASCP|AMT|AAB|PMP|CPHQ|CPA|SBB)\b|\bM(?:LS|LT)\b|\bCLS\b/,
    evidence: /\b(?:ASCP|AMT|AAB|PMP|CPHQ|CPA|SBB)\b|\bM(?:LS|LT)\b|\bCLS\b/,
  },
];

export const NOT_CONFIRMED_PREFIX = "Not confirmed in your resume or career facts: ";

/** Fit never exceeds this while a required item is not confirmed. */
export const UNCONFIRMED_FIT_CAP = 8;

function sentenceCase(text: string): string {
  const t = text.trim();
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
}

export interface GuardResult {
  met: string[];
  unconfirmed: string[];
}

/**
 * Split model-claimed requirements into those the evidence supports and those it
 * does not. An item with no verifiable claim passes through unchanged. An item
 * with a verifiable claim stays only if the evidence names at least one thing
 * of that kind. Empty evidence supports nothing.
 */
export function guardRequirementsMet(items: readonly string[], evidenceText: string): GuardResult {
  const met: string[] = [];
  const unconfirmed: string[] = [];
  for (const item of items) {
    const rules = EVIDENCE_RULES.filter((rule) => rule.claim.test(item));
    const unsupported = rules.some((rule) => !rule.evidence.test(evidenceText));
    if (unsupported) unconfirmed.push(`${NOT_CONFIRMED_PREFIX}${sentenceCase(item)}`);
    else met.push(item);
  }
  return { met, unconfirmed };
}

/** The person's own text, joined for matching. Parsed resume values are included in full. */
export function evidenceText(
  facts: { credentials: string; experience: string; other: string } | null,
  parsed: Record<string, unknown> | null,
): string {
  const parts: string[] = [];
  if (facts) parts.push(facts.credentials, facts.experience, facts.other);
  if (parsed) parts.push(JSON.stringify(parsed));
  return parts.filter((p) => p.trim()).join("\n");
}
