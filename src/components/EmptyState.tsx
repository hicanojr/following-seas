import type { ReactNode } from "react";

export function PageHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <header className="mb-7">
      <h1 className="text-display font-semibold">{title}</h1>
      <p className="mt-2 text-[15px] leading-snug text-muted">{subtitle}</p>
      <HeaderRule />
    </header>
  );
}

/** A brass rule that ends in a small diamond, like a course line on a chart. */
function HeaderRule() {
  return (
    <svg viewBox="0 0 64 8" width="64" height="8" className="mt-4 block" aria-hidden>
      <path d="M0 4h52" stroke="var(--brass)" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M58 1 61 4 58 7 55 4Z" fill="var(--brass)" />
    </svg>
  );
}

/** A calm horizon: low sun, two swells and a distant sail. Drawn inline, no image files. */
function HorizonArt() {
  return (
    <svg viewBox="0 0 160 64" width="160" height="64" className="block h-auto w-36 text-foreground" aria-hidden>
      <circle cx="112" cy="40" r="14" fill="var(--brass-wash)" stroke="var(--brass)" strokeWidth="1.25" />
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
      {line ? <p className="mt-4 font-serif text-[15px] italic text-brass-ink">{line}</p> : null}
      <h2 className={`${line ? "mt-1" : "mt-4"} text-title font-semibold`}>{heading}</h2>
      <div className="mt-2 space-y-2 text-sm leading-relaxed text-muted">{children}</div>
      {upcoming.length > 0 ? (
        <ul className="mt-5 space-y-2.5 border-t border-line pt-4 text-sm">
          {upcoming.map((item) => (
            <li key={item} className="flex gap-3">
              <svg viewBox="0 0 10 10" width="10" height="10" className="mt-[5px] shrink-0" aria-hidden>
                <path d="M5 0.5 9.5 5 5 9.5 0.5 5Z" fill="var(--brass)" />
              </svg>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
