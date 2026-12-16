"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/brief", label: "Brief", icon: CompassIcon },
  { href: "/chief", label: "Chief", icon: ChatIcon },
  { href: "/jobs", label: "Jobs", icon: JobsIcon },
  { href: "/profiles", label: "Profiles", icon: ChartIcon },
  { href: "/tracker", label: "Tracker", icon: LogIcon },
  { href: "/writer", label: "Writer", icon: PenIcon },
] as const;

export function TabBar() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-line bg-card/95 shadow-[var(--shadow-bar)] backdrop-blur-md pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]"
    >
      <ul className="mx-auto grid max-w-xl grid-cols-6">
        {tabs.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`group relative flex h-16 min-w-11 flex-col items-center justify-center gap-1 text-[11px] tracking-[0.02em] transition-colors duration-200 ${
                  active ? "font-semibold text-foreground" : "font-medium text-muted hover:text-foreground"
                }`}
              >
                {/* Signal orange indicator along the top edge of the active tab */}
                <span
                  aria-hidden
                  className={`absolute top-0 left-1/2 h-[3px] w-8 -translate-x-1/2 rounded-b-full bg-signal transition-[opacity,transform] duration-200 ease-out ${
                    active ? "scale-x-100 opacity-100" : "scale-x-50 opacity-0"
                  }`}
                />
                <span
                  className={`flex h-8 w-12 items-center justify-center rounded-full transition-colors duration-200 ${
                    active ? "bg-signal-wash text-signal-ink" : "group-hover:bg-card-sunk"
                  }`}
                >
                  <Icon active={active} />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

type IconProps = { active: boolean };
const stroke = (active: boolean) => ({
  fill: "none",
  stroke: "currentColor",
  strokeWidth: active ? 1.9 : 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
});

/** Compass rose: the daily heading. */
function CompassIcon({ active }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden {...stroke(active)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 5.5 13.6 10.4 18.5 12 13.6 13.6 12 18.5 10.4 13.6 5.5 12 10.4 10.4Z" fill={active ? "currentColor" : "none"} fillOpacity=".2" />
    </svg>
  );
}

/** A speech bubble: talking with the Chief. */
function ChatIcon({ active }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden {...stroke(active)}>
      <path d="M5 4.5h14a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5h-8.5L6 20v-3.5H5A1.5 1.5 0 0 1 3.5 15V6A1.5 1.5 0 0 1 5 4.5z" />
      <path d="M8 9.5h8M8 12.5h5" />
    </svg>
  );
}

/** Stacked postings. */
function JobsIcon({ active }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden {...stroke(active)}>
      <rect x="4" y="7" width="16" height="13" rx="1.5" />
      <path d="M6.5 4h11M9 7V5.5M15 7V5.5" />
      <path d="M8 12h8M8 15.5h5" />
    </svg>
  );
}

/** A folded sea chart with a plotted course: what you are looking for. */
function ChartIcon({ active }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden {...stroke(active)}>
      <path d="M3.5 6 9 4l6 2 5.5-2v14L15 20l-6-2-5.5 2z" />
      <path d="M9 4v14M15 6v14" strokeOpacity=".45" />
      <path d="M6 15.5 11.5 11l5 1.5" strokeDasharray="1.6 2" />
    </svg>
  );
}

/** A logbook with a ribbon. */
function LogIcon({ active }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden {...stroke(active)}>
      <path d="M6 3.5h11.5a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H6a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 6 3.5z" />
      <path d="M8 3.5v17" strokeOpacity=".45" />
      <path d="M14 3.5v5l1.5-1.2L17 8.5v-5" />
      <path d="M11 12.5h5M11 15.5h4" />
    </svg>
  );
}

/** A pen nib: drafts to send yourself. */
function PenIcon({ active }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden {...stroke(active)}>
      <path d="M14.5 4.5 19.5 9.5 10 19l-5.5 1 1-5.5z" />
      <path d="M12.5 6.5l5 5" />
      <path d="M5.5 14.5l4 4" strokeOpacity=".45" />
    </svg>
  );
}
