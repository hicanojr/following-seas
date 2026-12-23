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

const CERT_TOKENS = ["ASCP", "AMT", "AAB", "PMP", "CPHQ", "CPA", "SBB", "MLS", "MLT", "CLS"] as const;
const CERT_TOKEN_RE: Record<(typeof CERT_TOKENS)[number], RegExp> = {
  ASCP: /\bASCP\b/,
  AMT: /\bAMT\b/,
  AAB: /\bAAB\b/,
  PMP: /\bPMP\b/,
  CPHQ: /\bCPHQ\b/,
  CPA: /\bCPA\b/,
  SBB: /\bSBB\b/,
  MLS: /\bMLS\b/,
  MLT: /\bMLT\b/,
  CLS: /\bCLS\b/,
};

const MASTER_ABBR: { token: RegExp; spelled: RegExp }[] = [
  { token: /\bMBA\b/, spelled: /(?i:\bmaster(?:'|’)?s?(?:\s+of|\s+in)?\s+business(?:\s+administration)?\b)/ },
  { token: /\bMPH\b/, spelled: /(?i:\bmaster(?:'|’)?s?(?:\s+of|\s+in)?\s+public\s+health\b)/ },
  { token: /\bMHS\b/, spelled: /(?i:\bmaster(?:'|’)?s?(?:\s+of|\s+in)?\s+health\s+sciences?\b)/ },
  { token: /\bMS\b|\bM\.S\./, spelled: /(?i:\bmaster(?:'|’)?s?(?:\s+of|\s+in)?\s+science\b)/ },
];

const MASTER_FIELD = /(?i:\bmaster(?:'|’)?s?\s+(?:of|in)\s+)([A-Za-z][A-Za-z0-9&/'’.\- ]{1,80})/;

// Abbreviations are case-sensitive on purpose so "BS" and "MS" do not match ordinary words.
export const EVIDENCE_RULES: readonly EvidenceRule[] = [
  {
    id: "bachelor",
    // Spelled-out forms stay case-insensitive; BS/BA/BSc stay case-sensitive.
    claim: /(?i:\b(?:bachelor|baccalaureate)\b)|\bBS\b|\bB\.S\.?c?\.?\b|\bBSc\b|\bBA\b|\bB\.A\.?\b/,
    evidence: /(?i:\b(?:bachelor|baccalaureate)\b)|\bBS\b|\bB\.S\.|\bBSc\b|\bBA\b|\bB\.A\./,
  },
  {
    id: "master",
    // Spelled-out forms are case-insensitive; MBA/MHS/MPH/MS stay case-sensitive.
    claim: /(?i:\bmaster(?:'|’)?s?\b)|\bMBA\b|\bMHS\b|\bMPH\b|\bMS\b/,
    evidence: /(?i:\bmaster(?:'|’)?s?\b)|\bMBA\b|\bMHS\b|\bMPH\b|\bMS\b|\bM\.S\./,
  },
  {
    id: "doctoral",
    // Spelled-out forms, PhD, and DCLS stay case-insensitive; MD/M.D./DO/D.O. do not,
    // so ordinary words such as "do" and lowercase "md" are not treated as claims.
    claim:
      /(?i:\b(?:doctoral|doctorate|doctor of)\b|\bPh\.?\s?D\b|\bDCLS\b)|\bMD\b|\bM\.D\.?\b|\bDO\b|\bD\.O\.?\b/,
    evidence:
      /(?i:\b(?:doctoral|doctorate|doctor of)\b)|\bPh\.?\s?D\b|\bDCLS\b|\bMD\b|\bM\.D\.|\bDO\b|\bD\.O\./,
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

const CREDENTIAL_MD_SUFFIX =
  /\b(?:Dr\.?\s+)?[A-Z][a-z]+(?:\s+[A-Z]\.)?(?:\s+[A-Z][a-z'-]+)+,\s*MD\b(?!\s*\d{5})/g;

/**
 * Multi-word Maryland places that the credential-suffix pattern would otherwise
 * keep as a person's name. Match the whole phrase so "Jane Park, MD" stays a
 * credential while "Silver Spring, MD" does not.
 */
const KNOWN_MULTIWORD_MD_PLACES = new Set([
  "aberdeen proving ground",
  "andrews air force base",
  "aspen hill",
  "bel air",
  "berwyn heights",
  "brooklyn park",
  "bryans road",
  "cabin john",
  "camp springs",
  "capitol heights",
  "charlotte hall",
  "chesapeake beach",
  "chesapeake city",
  "chevy chase",
  "chevy chase view",
  "chevy chase village",
  "clear spring",
  "college park",
  "coral hills",
  "cottage city",
  "deal island",
  "deer park",
  "district heights",
  "eagle harbor",
  "east new market",
  "ellicott city",
  "forest heights",
  "forest hill",
  "fort meade",
  "fort washington",
  "four corners",
  "friendship heights",
  "glen burnie",
  "glen echo",
  "golden beach",
  "great mills",
  "havre de grace",
  "hillcrest heights",
  "hunt valley",
  "indian head",
  "joint base andrews",
  "kemp mill",
  "kent island",
  "la plata",
  "la vale",
  "landover hills",
  "langley park",
  "leisure world",
  "lexington park",
  "linthicum heights",
  "loch lynn heights",
  "mardela springs",
  "marlow heights",
  "maryland city",
  "middle river",
  "mount airy",
  "mount rainier",
  "mountain lake park",
  "national harbor",
  "new carrollton",
  "new market",
  "new windsor",
  "north beach",
  "north bethesda",
  "north chevy chase",
  "north east",
  "north laurel",
  "north potomac",
  "ocean city",
  "ocean pines",
  "owings mills",
  "oxon hill",
  "patuxent river",
  "perry hall",
  "piney point",
  "pocomoke city",
  "point of rocks",
  "port deposit",
  "port tobacco",
  "prince frederick",
  "princess anne",
  "rising sun",
  "riverdale park",
  "rock hall",
  "sandy spring",
  "seat pleasant",
  "severna park",
  "silver spring",
  "smith island",
  "snow hill",
  "south laurel",
  "takoma park",
  "tall timbers",
  "temple hills",
  "tilghman island",
  "union bridge",
  "university park",
  "upper marlboro",
  "west laurel",
  "west ocean city",
  "white hall",
  "white marsh",
  "white plains",
]);

function normalizePlaceName(place: string): string {
  return place.toLowerCase().replace(/[^a-z\s]/g, " ").replace(/\s+/g, " ").trim();
}

/** True when "Silver Spring, MD" or a similar known city/state phrase was captured as a name suffix. */
function isGeographicMdPlace(credentialMatch: string): boolean {
  const place = credentialMatch
    .replace(/,\s*MD\b.*$/i, "")
    .replace(/^(?:Dr\.?\s+)/i, "")
    .trim();
  return KNOWN_MULTIWORD_MD_PLACES.has(normalizePlaceName(place));
}

/**
 * Drop geographic Maryland so "Baltimore, MD", "Silver Spring, MD", "in MD",
 * and "MD 21201" are not read as a medical degree. A credential mention such as
 * "MD required" stays. Evidence may keep a name suffix such as "Jane Smith, MD".
 */
export function withoutGeographicMd(text: string, keepCredentialSuffix = false): string {
  const kept: string[] = [];
  let out = text;
  if (keepCredentialSuffix) {
    out = out.replace(CREDENTIAL_MD_SUFFIX, (match) => {
      if (isGeographicMdPlace(match)) return match;
      kept.push(match);
      return `__MDCRED${kept.length - 1}__`;
    });
  }
  out = out
    .replace(/,\s*MD\b/g, ",")
    .replace(/\b(?:in|from|near)\s+MD\b/gi, (match) => match.replace(/\s+MD\b/i, ""))
    .replace(/\bMD\s+\d{5}(?:-\d{4})?\b/g, "");
  kept.forEach((match, index) => {
    out = out.replace(`__MDCRED${index}__`, match);
  });
  return out;
}

function withoutMsOffice(text: string): string {
  return text.replace(
    /\bMS\s+(?:Office|Excel|Word|PowerPoint|Project|Teams|Outlook|Access|Visio|SharePoint|365|SQL(?:\s+Server)?|Azure|Dynamics|OneNote|Publisher)\b/gi,
    "",
  );
}

function offersAlternatives(claim: string): boolean {
  return /\bor\b/i.test(claim);
}

function hasWord(text: string, word: string): boolean {
  const haystack = text.toLowerCase();
  const needle = word.toLowerCase();
  if (!needle) return false;
  let from = 0;
  while (from <= haystack.length - needle.length) {
    const at = haystack.indexOf(needle, from);
    if (at < 0) return false;
    const before = at === 0 || !/[A-Za-z0-9_]/.test(haystack[at - 1]);
    const after = at + needle.length === haystack.length || !/[A-Za-z0-9_]/.test(haystack[at + needle.length]);
    if (before && after) return true;
    from = at + 1;
  }
  return false;
}

function tokensIn(text: string, tokens: readonly (typeof CERT_TOKENS)[number][]): (typeof CERT_TOKENS)[number][] {
  return tokens.filter((token) => CERT_TOKEN_RE[token].test(text));
}

function certificationSupported(claim: string, evidenceText: string): boolean {
  const claimed = tokensIn(claim, CERT_TOKENS);
  if (claimed.length === 0) return EVIDENCE_RULES.find((rule) => rule.id === "certification")!.evidence.test(evidenceText);
  const matches = (token: (typeof CERT_TOKENS)[number]) => CERT_TOKEN_RE[token].test(evidenceText);
  return offersAlternatives(claim) ? claimed.some(matches) : claimed.every(matches);
}

function namedMasterField(claim: string): string | null {
  const match = MASTER_FIELD.exec(claim);
  if (!match) return null;
  const field = match[1]
    .replace(/\b(?:required|preferred|minimum|must|or equivalent)\b.*$/i, "")
    .replace(/[.,;:!?].*$/, "")
    .trim();
  if (!field || /^(?:degree|degrees)\b/i.test(field)) return null;
  return field;
}

function fieldSupported(field: string, evidenceText: string): boolean {
  const lower = field.toLowerCase();
  if (/\bhealth\s+sciences?\b/.test(lower)) {
    return /\bMHS\b/.test(evidenceText) || /(?i:\bmaster(?:'|’)?s?(?:\s+of|\s+in)?\s+health\s+sciences?\b)/.test(evidenceText);
  }
  if (/\bpublic\s+health\b/.test(lower)) {
    return /\bMPH\b/.test(evidenceText) || /(?i:\bmaster(?:'|’)?s?(?:\s+of|\s+in)?\s+public\s+health\b)/.test(evidenceText);
  }
  if (/\bbusiness(?:\s+administration)?\b/.test(lower)) {
    return /\bMBA\b/.test(evidenceText) || /(?i:\bmaster(?:'|’)?s?(?:\s+of|\s+in)?\s+business(?:\s+administration)?\b)/.test(evidenceText);
  }
  if (/\bscience\b/.test(lower)) {
    const specialty = lower.match(/\bin\s+([a-z][a-z\s]+)$/);
    const hasMs =
      /\bMS\b|\bM\.S\./.test(evidenceText) || /(?i:\bmaster(?:'|’)?s?(?:\s+of|\s+in)?\s+science\b)/.test(evidenceText);
    if (!specialty) return hasMs;
    const specialtyWords = specialty[1].split(/\s+/).filter((word) => word.length > 2);
    return (
      specialtyWords.length > 0 &&
      specialtyWords.every((word) => hasWord(evidenceText, word)) &&
      (hasMs || /(?i:\bmaster(?:'|’)?s?\b)/.test(evidenceText) || /\bMSN\b/.test(evidenceText))
    );
  }
  const words = lower.split(/\s+/).filter((word) => word.length > 2 && !["the", "and", "degree"].includes(word));
  return (
    words.length > 0 &&
    /(?i:\bmaster(?:'|’)?s?\b)/.test(evidenceText) &&
    words.every((word) => hasWord(evidenceText, word))
  );
}

function masterSupported(claim: string, evidenceText: string): boolean {
  const evidence = withoutMsOffice(evidenceText);
  const claimText = withoutMsOffice(claim);
  const evidenceRule = EVIDENCE_RULES.find((rule) => rule.id === "master")!;
  const named = MASTER_ABBR.filter(({ token }) => token.test(claimText));
  if (named.length > 0) {
    const supported = ({ token, spelled }: { token: RegExp; spelled: RegExp }) => token.test(evidence) || spelled.test(evidence);
    return offersAlternatives(claim) ? named.some(supported) : named.every(supported);
  }
  const field = namedMasterField(claimText);
  if (field) return fieldSupported(field, evidence);
  return evidenceRule.evidence.test(evidence);
}

function ruleClaimText(rule: EvidenceRule, text: string): string {
  if (rule.id === "doctoral") return withoutGeographicMd(text);
  if (rule.id === "master") return withoutMsOffice(text);
  return text;
}

function ruleSupported(rule: EvidenceRule, item: string, evidenceText: string): boolean {
  const evidence = rule.id === "doctoral" ? withoutGeographicMd(evidenceText, true) : evidenceText;
  if (rule.id === "certification") return certificationSupported(item, evidence);
  if (rule.id === "master") return masterSupported(item, evidence);
  return rule.evidence.test(evidence);
}

export interface GuardResult {
  met: string[];
  unconfirmed: string[];
}

/**
 * Split model-claimed requirements into those the evidence supports and those it
 * does not. An item with no verifiable claim passes through unchanged. An item
 * with a verifiable claim stays only if the evidence names the specific thing
 * claimed. Empty evidence supports nothing.
 */
export function guardRequirementsMet(items: readonly string[], evidenceText: string): GuardResult {
  const met: string[] = [];
  const unconfirmed: string[] = [];
  for (const item of items) {
    const rules = EVIDENCE_RULES.filter((rule) => rule.claim.test(ruleClaimText(rule, item)));
    const unsupported = rules.some((rule) => !ruleSupported(rule, item, evidenceText));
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
