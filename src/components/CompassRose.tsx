/** A large, quiet compass rose for hero bands. Decorative only. */
export function CompassRose({ className = "" }: { className?: string }) {
  const ticks = Array.from({ length: 72 }, (_, i) => i * 5);
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      <g fill="none" stroke="currentColor">
        <circle cx="100" cy="100" r="96" strokeWidth="1.5" />
        <circle cx="100" cy="100" r="84" strokeWidth="1" />
        <circle cx="100" cy="100" r="40" strokeWidth="1" />
        {ticks.map((deg) => (
          <line
            key={deg}
            x1="100"
            y1="4"
            x2="100"
            y2={deg % 45 === 0 ? 18 : deg % 15 === 0 ? 13 : 9}
            strokeWidth={deg % 45 === 0 ? 2 : 1}
            transform={`rotate(${deg} 100 100)`}
          />
        ))}
      </g>
      <g fill="currentColor">
        <path d="M100 16 108 92 100 100 92 92Z" />
        <path d="M184 100 108 108 100 100 108 92Z" opacity=".75" />
        <path d="M100 184 92 108 100 100 108 108Z" opacity=".75" />
        <path d="M16 100 92 92 100 100 92 108Z" opacity=".75" />
        <path d="M159.4 40.6 106 106 100 100Z" opacity=".5" />
        <path d="M159.4 159.4 94 106 100 100Z" opacity=".5" />
        <path d="M40.6 159.4 94 94 100 100Z" opacity=".5" />
        <path d="M40.6 40.6 106 94 100 100Z" opacity=".5" />
      </g>
    </svg>
  );
}
