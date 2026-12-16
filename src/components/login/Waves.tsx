/**
 * Three layers of rolling waves with a small sailboat riding them and the
 * plotted course to the next post, along the bottom of the sign in page. Each wave path holds two identical swells, so
 * sliding it left by half its width loops without a seam. Decorative only;
 * everything holds still under prefers-reduced-motion.
 */
const SWELL = (y: number, a: number) =>
  `M0 ${y} C 120 ${y - a}, 240 ${y - a}, 360 ${y} S 600 ${y + a}, 720 ${y} S 960 ${y - a}, 1080 ${y} S 1320 ${y + a}, 1440 ${y} V 120 H 0 Z`;

// Night sea colors, the same in light and dark mode because the waves sit under the night sky.
const LAYERS = [
  { d: SWELL(54, 16), fill: "#2b8f8a", opacity: 0.35, className: "animate-wave-slow" },
  { d: SWELL(66, 12), fill: "#0f3c6b", opacity: 0.9, className: "animate-wave-mid" },
  { d: SWELL(82, 10), fill: "#0a2a4f", opacity: 1, className: "animate-wave-fast" },
];

export function Waves({ className = "" }: { className?: string }) {
  return (
    <div className={`pointer-events-none relative overflow-hidden ${className}`} aria-hidden>
      {LAYERS.slice(0, 2).map((layer) => (
        <svg
          key={layer.className}
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className={`absolute bottom-0 left-0 h-full w-[200%] ${layer.className}`}
        >
          <path d={layer.d} fill={layer.fill} fillOpacity={layer.opacity} />
        </svg>
      ))}

      {/* The plotted course: a dotted line from the boat over the water to the next post */}
      <div className="animate-course-reveal absolute inset-0">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          <path
            d="M24 40 Q 56 6 88 30"
            fill="none"
            stroke="var(--signal)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray="0.5 8"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <div className="absolute right-[6%] bottom-[50%] flex flex-col items-center">
          <span className="mb-1 text-[11px] font-semibold tracking-[0.04em] whitespace-nowrap text-white">Next post</span>
          <svg viewBox="0 0 24 24" className="h-5 w-5">
            <path
              d="M12 1.5 14.9 8 22 8.7 16.6 13.4 18.2 20.4 12 16.7 5.8 20.4 7.4 13.4 2 8.7 9.1 8Z"
              fill="var(--signal)"
              stroke="#030a17"
              strokeWidth="1"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      {/* Sailboat riding between the middle and front swells */}
      <div className="absolute bottom-[38%] left-[8%] w-14 sm:left-[18%] sm:w-16">
        <svg viewBox="0 0 64 56" className="animate-bob block h-auto w-full">
          <path d="M33 4v38" stroke="#e6edf5" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M33 6 33 4 40 6.5 33 9Z" fill="var(--signal)" />
          <path d="M35 10 C 46 20, 52 30, 54 40 H 35Z" fill="#f4efe1" stroke="#0b2545" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M31 14 C 24 24, 18 32, 14 40 H 31Z" fill="#e3e9ee" stroke="#0b2545" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M8 43 H 58 L 51 52 H 16Z" fill="#030a17" stroke="#a8dadc" strokeOpacity=".5" strokeWidth="1" strokeLinejoin="round" />
          <path d="M13 47 H 54" stroke="var(--signal)" strokeWidth="1.6" />
        </svg>
      </div>

      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className={`absolute bottom-0 left-0 h-full w-[200%] ${LAYERS[2].className}`}
      >
        <path d={LAYERS[2].d} fill={LAYERS[2].fill} fillOpacity={LAYERS[2].opacity} />
      </svg>
    </div>
  );
}
