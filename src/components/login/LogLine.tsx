"use client";

import { useSyncExternalStore } from "react";
import { logLine } from "@/lib/watch";

function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(id);
}

/**
 * The ship's log line: the current watch and today's date, read from the
 * device clock on the client. The server renders an empty line of the same height.
 */
export function LogLine() {
  const line = useSyncExternalStore(subscribe, () => logLine(new Date()), () => null);
  return (
    <p className="inline-flex min-h-7 items-center gap-2 rounded-full border border-seafoam/30 bg-white/5 px-3 py-1 text-xs font-medium tracking-[0.02em] text-seafoam">
      <svg
        viewBox="0 0 16 16"
        width="14"
        height="14"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M8 2v1.2M4.6 11.5V8.2a3.4 3.4 0 0 1 6.8 0v3.3l1.1 1.3h-9z" />
        <circle cx="8" cy="14" r="0.9" fill="currentColor" stroke="none" />
      </svg>
      <span data-log-line>{line ?? " "}</span>
    </p>
  );
}
