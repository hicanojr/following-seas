import { Suspense, type ReactNode } from "react";
import { AccentStyle } from "@/components/AccentStyle";
import { TabBar } from "@/components/TabBar";

/** The Fair Winds mark: a compass ring with a signal orange needle pointing a little east of north. */
function CompassMark() {
  return (
    <svg viewBox="0 0 32 32" width="26" height="26" className="shrink-0 text-white" aria-hidden>
      <circle cx="16" cy="16" r="13" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="16" cy="16" r="10" fill="none" stroke="currentColor" strokeOpacity=".25" strokeWidth="1" />
      <path d="M16 3.5v2.5M16 26v2.5M3.5 16H6M26 16h2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M20.5 11.5 17.6 17.6 11.5 20.5 14.4 14.4Z" fill="var(--signal)" />
      <circle cx="16" cy="16" r="1.25" fill="currentColor" />
    </svg>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Suspense fallback={null}>
        <AccentStyle />
      </Suspense>
      <div className="hero-sea sticky top-0 z-10 border-b border-white/10 pt-[env(safe-area-inset-top)] shadow-[0_10px_24px_-18px_rgb(3_10_23/0.7)]">
        <div className="mx-auto flex max-w-xl items-center justify-between pr-[max(0.75rem,env(safe-area-inset-right))] pl-[max(1.25rem,env(safe-area-inset-left))] py-1.5">
          <span className="flex items-center gap-2.5">
            <CompassMark />
            <span className="font-serif text-[1.1875rem] font-semibold tracking-[0.01em] text-white">Fair Winds</span>
          </span>
          <form action="/auth/signout" method="post">
            <button
              type="submit"
              className="group inline-flex min-h-11 items-center px-2 text-xs font-medium text-white/85 transition-colors duration-150 hover:text-white"
            >
              <span className="rounded-full border border-white/30 px-3 py-1 transition-colors duration-150 group-hover:border-white/70">
                Sign out
              </span>
            </button>
          </form>
        </div>
      </div>
      <main className="mx-auto w-full max-w-xl flex-1 px-5 pt-7 pb-[calc(6.5rem+env(safe-area-inset-bottom))]">
        {children}
      </main>
      <TabBar />
    </>
  );
}
