import type { ReactNode } from "react";
import type { EasyApply } from "@/lib/jobs/types";
import { ScoreBadge } from "@/components/ScoreBadge";
import { capitalizeFirst } from "@/lib/text";

export interface ScoredJob {
  jobId: string;
  title: string;
  company: string | null;
  location: string | null;
  salary: string | null;
  url: string | null;
  easyApply: EasyApply;
  fit: number;
  reason: string | null;
  requirementsMet: string[];
  gaps: string[];
  unmetMustHaves: string[];
  dealBreakerHit: string | null;
  /** Required terms on the posting that were not found in the resume. Suggestions only. */
  keywordGaps: string[];
  /** The posting explicitly encourages or prefers veteran applicants. */
  veteranPreference: boolean;
}

const EASY_APPLY_LABEL: Record<EasyApply, string> = { yes: "Yes", no: "No", unknown: "Unknown" };

/** Only http(s) links are shown, so a stored URL can never run script. */
export function safeHttpUrl(url: string | null): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.toString() : null;
  } catch {
    return null;
  }
}

type ListTone = "met" | "gap" | "unmet" | "keyword";

const LIST_TONE: Record<ListTone, { heading: string; icon: string }> = {
  met: { heading: "text-muted", icon: "text-fit-strong" },
  gap: { heading: "text-muted", icon: "text-fit-maybe" },
  unmet: { heading: "text-red-800 dark:text-red-300", icon: "text-red-700 dark:text-red-300" },
  keyword: { heading: "text-muted", icon: "text-muted" },
};

/** Small inline marks that stand in for bullets: a check, an open marker, a cross and a tag. */
function ToneIcon({ tone }: { tone: ListTone }) {
  const common = {
    viewBox: "0 0 16 16",
    width: 16,
    height: 16,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    className: `mt-[3px] shrink-0 ${LIST_TONE[tone].icon}`,
  };
  if (tone === "met") {
    return (
      <svg {...common}>
        <circle cx="8" cy="8" r="6.25" />
        <path d="m5.4 8.2 1.8 1.8 3.4-3.6" />
      </svg>
    );
  }
  if (tone === "unmet") {
    return (
      <svg {...common}>
        <circle cx="8" cy="8" r="6.25" />
        <path d="m5.8 5.8 4.4 4.4M10.2 5.8l-4.4 4.4" />
      </svg>
    );
  }
  if (tone === "keyword") {
    return (
      <svg {...common}>
        <path d="M2.75 8.6V3.25a.5.5 0 0 1 .5-.5H8.6l4.65 4.65-5.85 5.85z" />
        <circle cx="5.6" cy="5.6" r="0.9" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="8" cy="8" r="6.25" strokeDasharray="2.2 2" />
      <path d="M8 5v3.4" />
      <circle cx="8" cy="10.8" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

function List({ title, items, tone }: { title: string; items: string[]; tone: ListTone }) {
  if (items.length === 0) return null;
  return (
    <div>
      <h4 className={`text-[11px] font-semibold uppercase tracking-[0.12em] ${LIST_TONE[tone].heading}`}>{title}</h4>
      <ul className="mt-2 space-y-1.5 text-sm leading-snug">
        {items.map((item) => (
          <li key={item} className="flex gap-2">
            <ToneIcon tone={tone} />
            <span>{capitalizeFirst(item)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function KeywordSuggestions({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div className="mt-3 rounded-xl border border-dashed border-line-strong p-3">
      <List title="Keyword suggestions" items={items} tone="keyword" />
      <p className="mt-2 text-xs text-muted">
        Required terms on the posting that were not found in your resume. Suggestions only. A missing word is not a
        verdict, and nothing is sent.
      </p>
    </div>
  );
}

function VeteranBadge({ compact }: { compact?: boolean }) {
  return (
    <p
      className={`inline-flex items-center rounded-full border border-brass/50 bg-brass-wash font-semibold text-brass-ink ${
        compact ? "mb-2 px-2.5 py-1 text-xs" : "mb-3 px-3 py-1 text-xs"
      }`}
    >
      <span aria-hidden>★&nbsp;</span> Veterans encouraged
    </p>
  );
}

function PinIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="shrink-0"
    >
      <path d="M8 14s4.5-4.1 4.5-7.5a4.5 4.5 0 0 0-9 0C3.5 9.9 8 14 8 14z" />
      <circle cx="8" cy="6.5" r="1.5" />
    </svg>
  );
}

function OpenPosting({ href }: { href: string | null }) {
  if (!href) return <span className="text-muted">No link on file</span>;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center gap-1 font-semibold text-accent underline decoration-brass/60 decoration-2 underline-offset-4 transition-colors hover:decoration-brass"
    >
      Open posting
      <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
        <path d="M6 3.5h6.5V10M12.5 3.5 4 12" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  );
}

/** `children` renders under the card, for the person's Keep or Skip controls. */
export function JobCard({ job, children }: { job: ScoredJob; children?: ReactNode }) {
  const href = safeHttpUrl(job.url);
  const hasPlace = Boolean(job.company || job.location);
  return (
    <article
      className={`lift rounded-2xl border bg-card p-5 shadow-sm ${job.veteranPreference ? "border-brass/70 ring-1 ring-brass/20" : "border-line"}`}
    >
      {job.veteranPreference ? <VeteranBadge /> : null}
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <h3 className="font-serif text-[1.125rem] font-semibold leading-snug tracking-[-0.005em] break-words">
            {job.title}
          </h3>
          <p className="mt-1 flex items-start gap-1.5 text-sm text-muted">
            {hasPlace ? <PinIcon /> : null}
            <span className="min-w-0 break-words">
              {job.company ? <span className="font-medium text-foreground/85">{job.company}</span> : null}
              {job.company && job.location ? " · " : null}
              {job.location}
              {hasPlace ? null : "Company and location not listed"}
            </span>
          </p>
          {job.salary ? (
            <p className="mt-2 inline-flex rounded-md bg-brass-wash px-2 py-0.5 text-sm font-semibold tabular-nums">
              {job.salary}
            </p>
          ) : null}
        </div>
        <ScoreBadge fit={job.fit} size="lg" showLabel />
      </div>

      {job.reason ? (
        <p className="mt-4 border-l-2 border-brass/60 pl-3 text-sm leading-relaxed">{capitalizeFirst(job.reason)}</p>
      ) : null}

      {job.unmetMustHaves.length > 0 ? (
        <div className="mt-4 rounded-xl border border-red-700/30 bg-red-700/5 p-3">
          <List title="Unmet must-haves" items={job.unmetMustHaves} tone="unmet" />
        </div>
      ) : null}

      {job.requirementsMet.length > 0 || job.gaps.length > 0 ? (
        <div className="mt-4 grid gap-4 rounded-xl bg-card-sunk p-3 sm:grid-cols-2">
          <List title="Requirements met" items={job.requirementsMet} tone="met" />
          <List title="Gaps" items={job.gaps} tone="gap" />
        </div>
      ) : null}
      <KeywordSuggestions items={job.keywordGaps} />

      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-line pt-2 text-sm">
        <span className="text-muted">
          Easy Apply: <span className="text-foreground">{EASY_APPLY_LABEL[job.easyApply]}</span>
        </span>
        <OpenPosting href={href} />
      </div>
      {children}
    </article>
  );
}

export function ScreenedOutCard({ job, children }: { job: ScoredJob; children?: ReactNode }) {
  const href = safeHttpUrl(job.url);
  return (
    <li className="rounded-xl border border-line bg-card p-4 text-sm shadow-sm">
      {job.veteranPreference ? <VeteranBadge compact /> : null}
      <p className="font-serif text-base font-semibold leading-snug">{job.title}</p>
      <p className="text-muted">{[job.company, job.location].filter(Boolean).join(" · ")}</p>
      <p className="mt-1">
        Deal-breaker: <span className="font-medium">{job.dealBreakerHit}</span>
      </p>
      {href ? <OpenPosting href={href} /> : null}
      <KeywordSuggestions items={job.keywordGaps} />
      {children}
    </li>
  );
}
