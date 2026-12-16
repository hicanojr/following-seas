import type { ReactNode } from "react";
import { CompassRose } from "@/components/CompassRose";

/**
 * Page title with its one line subtitle. `hero` turns it into a deep ocean band
 * with a compass rose, used on the Brief, the first screen after sign in.
 */
export function PageHeader({ title, subtitle, hero }: { title: string; subtitle: string; hero?: boolean }) {
  if (hero) {
    return (
      <header className="hero-sea relative -mx-5 -mt-7 mb-6 overflow-hidden px-5 pt-8 pb-9 sm:mx-0 sm:mt-0 sm:rounded-3xl sm:px-7">
        <CompassRose className="animate-compass pointer-events-none absolute -top-10 -right-14 h-64 w-64 text-seafoam/15" />
        <p className="relative text-[11px] font-semibold uppercase tracking-[0.18em] text-seafoam">Fair Winds</p>
        <h1 className="relative mt-2 text-[2.625rem] leading-[1.05] font-semibold text-white">{title}</h1>
        <p className="relative mt-2 max-w-[30ch] text-[15px] leading-snug text-seafoam">{subtitle}</p>
        <HeaderRule onDark />
      </header>
    );
  }
  return (
    <header className="mb-7">
      <h1 className="text-display font-semibold">{title}</h1>
      <p className="mt-2 text-[15px] leading-snug text-muted">{subtitle}</p>
      <HeaderRule />
    </header>
  );
}

/** A course line that ends in a signal orange diamond, like a plotted mark on a chart. */
function HeaderRule({ onDark }: { onDark?: boolean }) {
  return (
    <svg viewBox="0 0 64 8" width="64" height="8" className="relative mt-4 block" aria-hidden>
      <path d="M0 4h52" stroke={onDark ? "var(--seafoam)" : "var(--accent)"} strokeWidth="1.5" strokeLinecap="round" />
      <path d="M58 1 61 4 58 7 55 4Z" fill="var(--signal)" />
    </svg>
  );
}

/** A calm horizon: low sun, two swells and a distant sail. Drawn inline, no image files. */
function HorizonArt() {
  return (
    <svg viewBox="0 0 160 64" width="160" height="64" className="block h-auto w-36 text-foreground" aria-hidden>
      <circle cx="112" cy="40" r="14" fill="var(--signal-wash)" stroke="var(--signal)" strokeWidth="1.25" />
      <rect x="0" y="40.75" width="160" height="24" fill="var(--card)" />
      <path d="M4 40h152" stroke="currentColor" strokeOpacity=".55" strokeWidth="1.25" strokeLinecap="round" />
      <path
        d="M20 50c6-3 12-3 18 0s12 3 18 0 12-3 18 0M86 58c6-3 12-3 18 0s12 3 18 0"
        fill="none"
        stroke="var(--muted)"
        strokeOpacity=".7"
        strokeWidth="1.25"
        strokeLinecap="round"
      />
      <path d="M44 38V22l9 14z" fill="currentColor" fillOpacity=".75" />
      <path d="M41 38h14l-2 2.5H43z" fill="currentColor" fillOpacity=".75" />
    </svg>
  );
}

export function EmptyState({
  heading,
  children,
  upcoming,
  line,
}: {
  heading: string;
  children: ReactNode;
  upcoming: string[];
  /** A short, warm opening line shown above the heading. */
  line?: string;
}) {
  return (
    <section className="rounded-2xl border border-line bg-card p-6 shadow-sm">
      <HorizonArt />
      {line ? <p className="mt-4 font-serif text-[15px] italic text-accent">{line}</p> : null}
      <h2 className={`${line ? "mt-1" : "mt-4"} text-title font-semibold`}>{heading}</h2>
      <div className="mt-2 space-y-2 text-sm leading-relaxed text-muted">{children}</div>
      {upcoming.length > 0 ? (
        <ul className="mt-5 space-y-2.5 border-t border-line pt-4 text-sm">
          {upcoming.map((item) => (
            <li key={item} className="flex gap-3">
              <svg viewBox="0 0 10 10" width="10" height="10" className="mt-[5px] shrink-0" aria-hidden>
                <path d="M5 0.5 9.5 5 5 9.5 0.5 5Z" fill="var(--signal)" />
              </svg>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
