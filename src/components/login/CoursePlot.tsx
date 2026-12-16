/**
 * A small sea chart with a dotted course from today to a star marked "Next post".
 * The course line draws itself once (the one moving piece on the page) and is
 * shown complete under prefers-reduced-motion. Inline SVG only.
 */
const COURSE = "M36 142 C 78 128, 92 96, 132 92 S 196 104, 222 74 S 262 40, 284 36";

export function CoursePlot({ className = "" }: { className?: string }) {
  return (
    <figure className={`overflow-hidden rounded-2xl border border-line bg-card shadow-sm ${className}`}>
      <svg
        viewBox="0 0 320 176"
        className="block h-auto w-full"
        role="img"
        aria-label="A sea chart with a dotted course plotted from today to a star marked Next post"
      >
        <defs>
          <pattern id="course-grid" width="16" height="16" patternUnits="userSpaceOnUse">
            <path d="M16 0H0V16" fill="none" stroke="var(--line)" strokeWidth="0.75" />
          </pattern>
          <mask id="course-reveal" maskUnits="userSpaceOnUse" x="0" y="0" width="320" height="176">
            <path
              d={COURSE}
              pathLength={1}
              fill="none"
              stroke="#fff"
              strokeWidth="8"
              strokeLinecap="round"
              className="animate-course"
            />
          </mask>
        </defs>

        <rect width="320" height="176" fill="var(--card-sunk)" />
        <rect width="320" height="176" fill="url(#course-grid)" />

        {/* Coastline and a depth contour */}
        <path
          d="M0 0H320V18C292 30 270 14 246 22 222 30 214 10 190 12 170 14 160 0 140 0Z"
          fill="var(--gauge-track)"
          stroke="var(--line-strong)"
          strokeWidth="1"
        />
        <path
          d="M0 176V150C24 158 30 170 58 164 80 160 92 176 112 176Z"
          fill="var(--gauge-track)"
          stroke="var(--line-strong)"
          strokeWidth="1"
        />
        <path
          d="M0 120C60 108 90 140 150 128 210 116 240 138 320 118"
          fill="none"
          stroke="var(--line-strong)"
          strokeWidth="0.75"
          strokeDasharray="4 4"
        />
        <g fill="var(--muted)" fontSize="8" fontFamily="var(--font-sans)" aria-hidden>
          <text x="70" y="62">12</text>
          <text x="170" y="150">18</text>
          <text x="246" y="128">24</text>
          <text x="118" y="38">9</text>
        </g>

        {/* Small compass rose, top left */}
        <g transform="translate(30 42)" stroke="var(--muted)" fill="none" strokeWidth="0.9" aria-hidden>
          <circle r="13" />
          <path d="M0-17V17M-17 0H17" strokeOpacity=".6" />
          <path d="M0-12 3 0 0 12-3 0Z" fill="var(--foreground)" stroke="none" />
        </g>

        {/* The course: dotted, revealed by the animated mask */}
        <path
          d={COURSE}
          fill="none"
          stroke="var(--signal-ink)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="0.5 7"
          mask="url(#course-reveal)"
        />

        {/* Start: today */}
        <circle cx="36" cy="142" r="5" fill="var(--card)" stroke="var(--foreground)" strokeWidth="2" />
        <text x="44" y="160" fill="var(--foreground)" fontSize="10.5" fontWeight="600" fontFamily="var(--font-sans)">
          Today
        </text>

        {/* Destination: the next post */}
        <path
          d="M284 24 287.3 31.4 295.4 32.2 289.3 37.6 291 45.6 284 41.5 277 45.6 278.7 37.6 272.6 32.2 280.7 31.4Z"
          fill="var(--signal)"
          stroke="var(--abyss)"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <text
          x="292"
          y="62"
          textAnchor="end"
          fill="var(--foreground)"
          fontSize="10.5"
          fontWeight="600"
          fontFamily="var(--font-sans)"
        >
          Next post
        </text>
      </svg>
    </figure>
  );
}
