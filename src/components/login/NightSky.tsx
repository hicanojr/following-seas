/**
 * The night sky above the waterline on the sign in page: a crescent moon, the Big Dipper with its
 * pointer stars leading to Polaris, a scatter of faint stars, and storm clouds
 * rolling along the top and drifting across the sky, with a soft, occasional glow of lightning (one gentle
 * pulse every 11 seconds, far below the WCAG limit of three flashes a second).
 * It fills its parent, the sky region above the waves, so nothing drops into the sea.
 * Decorative only; everything holds still under prefers-reduced-motion.
 */

// Big Dipper, then Polaris, in a 120 by 120 box.
const DIPPER = [
  { x: 10, y: 96, r: 1.5 }, // Alkaid
  { x: 32, y: 86, r: 1.6 }, // Mizar
  { x: 50, y: 84, r: 1.7 }, // Alioth
  { x: 68, y: 88, r: 1.3 }, // Megrez
  { x: 72, y: 104, r: 1.6 }, // Phecda
  { x: 96, y: 106, r: 1.7 }, // Merak
  { x: 94, y: 86, r: 1.9 }, // Dubhe
];
const POLARIS = { x: 88, y: 24, r: 2.3 };

// Scattered background stars as fractions of the sky, so they spread at any width.
const SCATTER = [
  [6, 34], [14, 62], [22, 30], [31, 50], [38, 26], [46, 74], [55, 40], [61, 24],
  [68, 66], [74, 30], [83, 88], [91, 46], [96, 26], [4, 80], [27, 86], [50, 92],
  [36, 70], [60, 84], [18, 46], [42, 40], [78, 56],
];

// A cloud bank that repeats exactly once across its width, so a -50% slide loops cleanly.
const CLOUDS_BACK =
  "M0 0H1440V44C1400 64 1350 70 1300 56 1260 78 1190 80 1150 60 1110 74 1050 70 1020 52 980 66 930 68 900 50 860 60 790 66 720 44 680 64 630 70 580 56 540 78 470 80 430 60 390 74 330 70 300 52 260 66 210 68 180 50 140 60 70 66 0 44Z";
const CLOUDS_FRONT =
  "M0 0H1440V30C1410 48 1360 56 1320 42 1280 60 1220 58 1190 40 1150 52 1100 50 1080 34 1040 46 990 50 960 34 920 44 860 52 720 30 690 48 640 56 600 42 560 60 500 58 470 40 430 52 380 50 360 34 320 46 270 50 240 34 200 44 140 52 0 30Z";

export function NightSky() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {/* Faint scattered stars */}
      <svg className="absolute inset-0 h-full w-full">
        {SCATTER.map(([x, y], i) => (
          <circle
            key={`${x}-${y}`}
            cx={`${x}%`}
            cy={`${y}%`}
            r={i % 3 === 0 ? 1.2 : 0.8}
            fill="#ffffff"
            fillOpacity={i % 3 === 0 ? 0.7 : 0.45}
            className="animate-twinkle"
            style={{ animationDelay: `${(i * 0.7) % 5}s` }}
          />
        ))}
      </svg>

      {/* Loose storm clouds sailing across the sky at different speeds */}
      {[
        { top: "top-[38%]", width: "w-32", duration: "34s", delay: "-6s", fill: "#1c2b44", opacity: 0.85 },
        { top: "top-[62%]", width: "w-20", duration: "22s", delay: "-15s", fill: "#2a3d5c", opacity: 0.7 },
        { top: "top-[18%]", width: "w-28", duration: "48s", delay: "-30s", fill: "#14223a", opacity: 0.85 },
      ].map((c) => (
        <svg
          key={c.top}
          viewBox="0 0 120 40"
          className={`animate-cloud-drift absolute left-0 ${c.top} ${c.width} h-auto`}
          style={{ animationDuration: c.duration, animationDelay: c.delay }}
        >
          <path
            d="M10 34C2 34 0 24 8 21 6 11 18 7 25 13 29 3 45 2 50 12 56 5 70 6 72 16 82 10 96 14 96 24 106 22 116 28 110 34Z"
            fill={c.fill}
            fillOpacity={c.opacity}
          />
        </svg>
      ))}

      {/* Storm clouds along the top, with a soft lightning glow */}
      <div className="absolute inset-x-0 top-0 h-12 overflow-hidden">
        <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="animate-cloud-slow absolute inset-y-0 left-0 h-full w-[200%]">
          <path d={CLOUDS_BACK} fill="#1c2b44" fillOpacity=".85" />
        </svg>
        <svg viewBox="0 0 400 80" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          <defs>
            <radialGradient id="storm-glow" cx="0.5" cy="0.4" r="0.5">
              <stop offset="0" stopColor="#dfe9f5" stopOpacity=".55" />
              <stop offset="1" stopColor="#dfe9f5" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="270" cy="34" rx="70" ry="30" fill="url(#storm-glow)" className="animate-lightning" />
          <path
            d="M272 42 266 54 272 54 264 70"
            fill="none"
            stroke="#eef4fb"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-lightning"
          />
        </svg>
        <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="animate-cloud-fast absolute inset-y-0 left-0 h-full w-[200%]">
          <path d={CLOUDS_FRONT} fill="#020814" fillOpacity=".92" />
        </svg>
      </div>
      {/* Crescent moon with a soft halo, drawn above the clouds so it always shows */}
      <svg
        viewBox="0 0 80 80"
        className="absolute top-[30%] left-[7%] h-14 w-14 sm:left-[14%] sm:h-20 sm:w-20"
      >
        <defs>
          <radialGradient id="moon-halo">
            <stop offset="0" stopColor="#f4efe1" stopOpacity=".35" />
            <stop offset="1" stopColor="#f4efe1" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="40" cy="40" r="38" fill="url(#moon-halo)" />
        {/* Crescent: the lit edge of an r18 disc, less a second r17 disc offset up and right */}
        <path d="M35.59 22.55A18 18 0 1 0 55.83 48.57 17 17 0 0 1 35.59 22.55Z" fill="#f4efe1" />
      </svg>

      {/* Big Dipper, with the pointer stars leading to Polaris, top right */}
      <svg
        viewBox="0 0 120 120"
        className="absolute top-[8%] right-[5%] h-24 w-24 sm:right-[14%] sm:h-36 sm:w-36"
      >
        <path
          d={`M${DIPPER.map((s) => `${s.x} ${s.y}`).join(" L")} L${DIPPER[3].x} ${DIPPER[3].y}`}
          fill="none"
          stroke="#a8dadc"
          strokeOpacity=".35"
          strokeWidth=".8"
        />
        <path
          d={`M${DIPPER[5].x} ${DIPPER[5].y} L${POLARIS.x} ${POLARIS.y}`}
          fill="none"
          stroke="#a8dadc"
          strokeOpacity=".3"
          strokeWidth=".7"
          strokeDasharray="2 3"
        />
        {[...DIPPER, POLARIS].map((s, i) => (
          <circle
            key={`${s.x}-${s.y}`}
            cx={s.x}
            cy={s.y}
            r={s.r}
            fill="#ffffff"
            className="animate-twinkle"
            style={{ animationDelay: `${(i * 0.9) % 4}s` }}
          />
        ))}
        <path
          d={`M${POLARIS.x} ${POLARIS.y - 6}V${POLARIS.y + 6}M${POLARIS.x - 6} ${POLARIS.y}H${POLARIS.x + 6}`}
          stroke="#ffffff"
          strokeOpacity=".5"
          strokeWidth=".6"
          strokeLinecap="round"
        />
      </svg>

    </div>
  );
}
