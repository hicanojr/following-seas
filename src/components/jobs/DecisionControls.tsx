"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { NOTE_MAX, SKIP_REASONS, type SkipReason } from "@/lib/shortlist/reasons";

export interface CurrentDecision {
  decision: "keep" | "skip";
  reason: string | null;
}

type Mode = "idle" | "keep" | "skip";

async function postJson(url: string, payload: unknown): Promise<{ ok: true; body: Record<string, unknown> } | { ok: false; text: string }> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const isJson = res.headers.get("content-type")?.includes("application/json");
    if (res.redirected || !isJson) return { ok: false, text: "Your session has ended. Sign in again." };
    const body = (await res.json()) as Record<string, unknown>;
    if (!res.ok) {
      const text = typeof body.message === "string" ? body.message : "That did not save. Try again.";
      return { ok: false, text };
    }
    return { ok: true, body };
  } catch {
    return { ok: false, text: "Could not reach the server. Check your connection and try again." };
  }
}

const buttonBase =
  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full px-5 text-sm transition-[background-color,color,box-shadow,transform] duration-150 active:translate-y-px disabled:opacity-50";
/** Keep and the save buttons: filled navy (brass in dark mode), the clear primary action. */
const primary = `${buttonBase} bg-navy font-semibold text-white shadow-sm hover:bg-accent dark:bg-brass dark:text-navy dark:hover:bg-brass-ink`;
/** Skip, Cancel and the tracker: quiet outline, so it reads as the second choice. */
const secondary = `${buttonBase} border border-line-strong font-medium text-foreground hover:bg-card-sunk`;

function KeepIcon() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="m3.5 8.5 3 3 6-7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Keep or Skip for one job under one profile. The person decides; nothing here
 * applies anywhere. Save to tracker only adds a "saved" row to the tracker.
 */
export function DecisionControls({
  jobId,
  profileId,
  current,
  trackerStatus,
}: {
  jobId: string;
  profileId: string;
  current: CurrentDecision | null;
  trackerStatus: string | null;
}) {
  const router = useRouter();
  const ids = useId();
  const [mode, setMode] = useState<Mode>("idle");
  const [chip, setChip] = useState<SkipReason | null>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [refreshing, startTransition] = useTransition();
  const working = busy || refreshing;

  function open(next: Mode) {
    setMessage(null);
    setChip(null);
    setNote("");
    setMode(next);
  }

  async function save(decision: "keep" | "skip") {
    if (decision === "skip" && !chip && !note.trim()) {
      setMessage({ tone: "error", text: "Pick a reason or write one." });
      return;
    }
    setBusy(true);
    const result = await postJson("/api/decisions", {
      jobId,
      profileId,
      decision,
      chip: decision === "skip" ? chip : null,
      note: note.trim() || null,
    });
    setBusy(false);
    if (!result.ok) {
      setMessage({ tone: "error", text: result.text });
      return;
    }
    setMode("idle");
    setMessage({ tone: "ok", text: decision === "keep" ? "Kept." : "Skipped." });
    startTransition(() => router.refresh());
  }

  async function saveToTracker() {
    setBusy(true);
    const result = await postJson("/api/decisions/tracker", { jobId });
    setBusy(false);
    if (!result.ok) {
      setMessage({ tone: "error", text: result.text });
      return;
    }
    setMessage({
      tone: "ok",
      text: result.body.created ? "Saved to your tracker. You apply yourself when ready." : "Already in your tracker.",
    });
    startTransition(() => router.refresh());
  }

  return (
    <div className="mt-4 border-t border-line pt-3">
      {current && mode === "idle" ? (
        <p className="text-sm">
          <span
            className={`mr-1 inline-block h-2 w-2 rounded-full align-middle ${current.decision === "keep" ? "bg-fit-strong" : "bg-fit-weak"}`}
            aria-hidden
          />
          <span className="font-medium">{current.decision === "keep" ? "Kept" : "Skipped"}</span>
          {current.reason ? <span className="text-muted"> · {current.reason}</span> : null}
        </p>
      ) : null}

      {mode === "idle" ? (
        <div className="mt-2 flex flex-wrap gap-2">
          {current?.decision !== "keep" ? (
            <button type="button" className={`${primary} flex-1 sm:flex-none`} disabled={working} onClick={() => open("keep")}>
              <KeepIcon />
              {current ? "Change to keep" : "Keep"}
            </button>
          ) : null}
          {current?.decision !== "skip" ? (
            <button type="button" className={`${secondary} flex-1 sm:flex-none`} disabled={working} onClick={() => open("skip")}>
              {current ? "Change to skip" : "Skip"}
            </button>
          ) : null}
          {current?.decision === "keep" ? (
            trackerStatus ? (
              <span className="self-center text-sm text-muted">In tracker: {trackerStatus}</span>
            ) : (
              <button type="button" className={secondary} disabled={working} onClick={saveToTracker}>
                Save to tracker
              </button>
            )
          ) : null}
        </div>
      ) : null}

      {mode === "keep" ? (
        <div className="mt-2 space-y-2">
          <label htmlFor={`${ids}-keep-note`} className="block text-sm font-medium">
            Note <span className="font-normal text-muted">(optional)</span>
          </label>
          <textarea
            id={`${ids}-keep-note`}
            value={note}
            maxLength={NOTE_MAX}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
            className="w-full rounded-xl border border-line-strong bg-card px-3 py-2.5 text-base sm:text-sm"
            placeholder="Why it is worth a look"
          />
          <div className="flex flex-wrap gap-2">
            <button type="button" className={primary} disabled={working} onClick={() => save("keep")}>
              {working ? "Saving..." : "Save keep"}
            </button>
            <button type="button" className={secondary} disabled={working} onClick={() => setMode("idle")}>
              Cancel
            </button>
          </div>
        </div>
      ) : null}

      {mode === "skip" ? (
        <fieldset className="mt-2 space-y-2">
          <legend className="text-sm font-medium">Why skip?</legend>
          <div className="flex flex-wrap gap-2">
            {SKIP_REASONS.map((r) => {
              const selected = chip === r;
              return (
                <button
                  key={r}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setChip(selected ? null : r)}
                  className={`inline-flex min-h-11 items-center rounded-full border px-3.5 text-sm transition-colors duration-150 ${
                    selected
                      ? "border-foreground bg-foreground text-background"
                      : "border-line-strong text-muted hover:border-foreground/40 hover:text-foreground"
                  }`}
                >
                  {r}
                </button>
              );
            })}
          </div>
          <label htmlFor={`${ids}-skip-note`} className="sr-only">
            Reason in your words
          </label>
          <input
            id={`${ids}-skip-note`}
            type="text"
            value={note}
            maxLength={NOTE_MAX}
            onChange={(e) => setNote(e.target.value)}
            className="w-full rounded-xl border border-line-strong bg-card px-3 py-2.5 text-base sm:text-sm"
            placeholder={chip === "Other" ? "Say what it was" : "Add detail (optional)"}
          />
          <div className="flex flex-wrap gap-2">
            <button type="button" className={primary} disabled={working} onClick={() => save("skip")}>
              {working ? "Saving..." : "Save skip"}
            </button>
            <button type="button" className={secondary} disabled={working} onClick={() => setMode("idle")}>
              Cancel
            </button>
          </div>
        </fieldset>
      ) : null}

      <p
        role="status"
        aria-live="polite"
        className={`mt-2 text-xs ${message?.tone === "error" ? "text-red-800 dark:text-red-300" : "text-muted"}`}
      >
        {message?.text ?? ""}
      </p>
    </div>
  );
}
