export type FitBand = "strong" | "maybe" | "weak";

/** 8 to 10 is strong, 5 to 7 is maybe, below 5 is weak. Display only; scoring is unchanged. */
export function fitBand(fit: number): FitBand {
  if (fit >= 8) return "strong";
  if (fit >= 5) return "maybe";
  return "weak";
}

const BAND_LABEL: Record<FitBand, string> = { strong: "Strong", maybe: "Maybe", weak: "Weak" };

const BAND_TEXT: Record<FitBand, string> = {
  strong: "text-fit-strong",
  maybe: "text-fit-maybe",
  weak: "text-fit-weak",
};

const SIZES = {
  sm: { px: 36, number: "text-[13px]" },
  md: { px: 44, number: "text-[15px]" },
  lg: { px: 56, number: "text-lg" },
} as const;

const RADIUS = 18;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
// Ten bezel ticks, one for each point on the scale, like the marks on a compass ring.
const TICKS = Array.from({ length: 10 }, (_, i) => (i * 360) / 10);

/**
 * A ring gauge for a 1 to 10 fit score. The arc fills to the score and takes the
 * band color; the number in the middle carries the meaning, so color is never the
 * only cue. Pass `fit={null}` for a job that is not scored yet.
 */
export function ScoreBadge({
  fit,
  size = "md",
  showLabel = false,
}: {
  fit: number | null;
  size?: keyof typeof SIZES;
  showLabel?: boolean;
}) {
  const { px, number } = SIZES[size];
  const scored = fit !== null && Number.isFinite(fit);
  // Clamp and round once, so the number, the spoken label, the arc and the band always agree.
  const value = scored ? Math.round(Math.max(0, Math.min(10, fit))) : 0;
  const band = scored ? fitBand(value) : null;
  const label = scored && band ? `Fit ${value} out of 10, ${BAND_LABEL[band].toLowerCase()}` : "Not scored yet";

  return (
    <div className="flex shrink-0 flex-col items-center gap-1" role="img" aria-label={label}>
      <div className={`relative ${band ? BAND_TEXT[band] : "text-muted"}`} style={{ width: px, height: px }}>
        <svg viewBox="0 0 48 48" width={px} height={px} aria-hidden className="block">
          <g stroke="var(--line-strong)" strokeWidth="1" strokeLinecap="round">
            {TICKS.map((deg) => (
              <line key={deg} x1="24" y1="1.5" x2="24" y2="3.5" transform={`rotate(${deg} 24 24)`} />
            ))}
          </g>
          <circle
            cx="24"
            cy="24"
            r={RADIUS}
            fill="var(--card)"
            stroke="var(--gauge-track)"
            strokeWidth="4"
            strokeDasharray={scored ? undefined : "2 3"}
          />
          {scored && value > 0 ? (
            <circle
              cx="24"
              cy="24"
              r={RADIUS}
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={`${(CIRCUMFERENCE * value) / 10} ${CIRCUMFERENCE}`}
              transform="rotate(-90 24 24)"
            />
          ) : null}
          {/* North mark in brass at the top of the ring */}
          <path d="M24 0.5 25.6 3.4H22.4Z" fill="var(--brass)" />
        </svg>
        <span
          className={`absolute inset-0 flex items-center justify-center font-semibold leading-none tabular-nums text-foreground ${number}`}
          aria-hidden
        >
          {scored ? value : "–"}
        </span>
      </div>
      {showLabel && band ? (
        <span className={`text-[10px] font-semibold uppercase leading-none tracking-[0.12em] ${BAND_TEXT[band]}`} aria-hidden>
          {BAND_LABEL[band]}
        </span>
      ) : null}
    </div>
  );
}
