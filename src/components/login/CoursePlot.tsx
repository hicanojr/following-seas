/**
 * The plotted course for the sign in page: a dotted line from today to a star
 * marked "Next post" over a faint coastline. Transparent, so it sits on the sea
 * chart grid behind it. The line draws itself once and is shown complete under
 * prefers-reduced-motion. Inline SVG only.
 */
const COURSE = "M40 128 C 92 116, 112 84, 160 80 S 236 94, 266 64 S 316 30, 340 28";

export function CoursePlot({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 380 150"
      preserveAspectRatio="xMidYMid meet"
      className={className}
      role="img"
      aria-label="A sea chart with a dotted course plotted from today to a star marked Next post"
    >
      <defs>
        <mask id="course-reveal" maskUnits="userSpaceOnUse" x="0" y="0" width="380" height="150">
          <path
            d={COURSE}
            pathLength={1}
            fill="none"
            stroke="#fff"
            strokeWidth="10"
            strokeLinecap="round"
            className="animate-course"
          />
        </mask>
      </defs>

      {/* Depth contours and soundings */}
      <g fill="none" stroke="var(--line-strong)" strokeWidth="0.8" strokeDasharray="4 4" aria-hidden>
        <path d="M0 104C70 92 108 124 178 112 248 100 290 122 380 102" />
        <path d="M0 40C60 52 120 30 190 40 260 50 300 30 380 44" strokeOpacity=".7" />
      </g>
      <g fill="var(--muted)" fontSize="8" fontFamily="var(--font-sans)" aria-hidden>
        <text x="84" y="58">12</text>
        <text x="206" y="136">18</text>
        <text x="300" y="112">24</text>
        <text x="150" y="30">9</text>
        <text x="20" y="80">7</text>
      </g>

      {/* Small compass rose */}
      <g transform="translate(34 40)" stroke="var(--muted)" fill="none" strokeWidth="0.9" aria-hidden>
        <circle r="13" />
        <path d="M0-17V17M-17 0H17" strokeOpacity=".6" />
        <path d="M0-12 3 0 0 12-3 0Z" fill="var(--foreground)" stroke="none" />
      </g>

      {/* The course: dotted, revealed by the animated mask */}
      <path
        d={COURSE}
        fill="none"
        stroke="var(--signal-ink)"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeDasharray="0.5 7"
        mask="url(#course-reveal)"
      />

      <circle cx="40" cy="128" r="5" fill="var(--card)" stroke="var(--foreground)" strokeWidth="2" />
      <text x="50" y="146" fill="var(--foreground)" fontSize="11" fontWeight="600" fontFamily="var(--font-sans)">
        Today
      </text>

      <path
        d="M340 16 343.3 23.4 351.4 24.2 345.3 29.6 347 37.6 340 33.5 333 37.6 334.7 29.6 328.6 24.2 336.7 23.4Z"
        fill="var(--signal)"
        stroke="var(--abyss)"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <text
        x="352"
        y="54"
        textAnchor="end"
        fill="var(--foreground)"
        fontSize="11"
        fontWeight="600"
        fontFamily="var(--font-sans)"
      >
        Next post
      </text>
    </svg>
  );
}
