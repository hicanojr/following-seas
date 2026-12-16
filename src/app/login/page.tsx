import type { Metadata } from "next";
import { Suspense } from "react";
import { CompassRose } from "@/components/CompassRose";
import { LogLine } from "@/components/login/LogLine";
import { NightSky } from "@/components/login/NightSky";
import { Waves } from "@/components/login/Waves";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };

const PROMISES = ["Private to you", "Scored for fit", "You always apply yourself"];

export default function LoginPage() {
  return (
    <div className="flex min-h-dvh w-full flex-1 flex-col overflow-x-clip bg-abyss">
      <section className="hero-sea relative overflow-hidden px-6 pt-[calc(env(safe-area-inset-top)+2.5rem)] pb-20 text-center [@media(max-height:800px)]:pt-[calc(env(safe-area-inset-top)+1.5rem)] [@media(max-height:800px)]:pb-16">
        <CompassRose className="animate-compass pointer-events-none absolute top-1/2 left-1/2 h-[30rem] w-[30rem] -translate-x-1/2 -translate-y-1/2 text-seafoam/10" />
        <div className="relative mx-auto max-w-sm">
          <LogLine />
          <svg
            viewBox="0 0 64 64"
            width="64"
            height="64"
            className="mx-auto mt-5 text-white [@media(max-height:800px)]:hidden"
            aria-hidden
          >
            <circle cx="32" cy="32" r="27" fill="var(--abyss-2)" stroke="currentColor" strokeWidth="2" />
            <circle cx="32" cy="32" r="21" fill="none" stroke="currentColor" strokeOpacity=".25" strokeWidth="1" />
            <path d="M32 5v5M32 54v5M5 32h5M54 32h5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M32 14v36M14 32h36" stroke="currentColor" strokeWidth="1" opacity=".25" />
            <path d="M41 23 35.5 35.5 23 41 28.5 28.5Z" fill="var(--signal)" />
            <circle cx="32" cy="32" r="2" fill="currentColor" />
          </svg>
          <h1 className="mt-5 text-[2.75rem] leading-none font-semibold text-white">Fair Winds</h1>
          <p className="mt-3 text-[17px] text-seafoam">Your job search, kept steady and private.</p>
          <ul className="mt-5 flex flex-wrap justify-center gap-2 text-xs font-medium text-white/90">
            {PROMISES.map((p) => (
              <li key={p} className="rounded-full border border-seafoam/30 bg-white/5 px-3 py-1">
                {p}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <main className="relative z-10 mx-auto -mt-12 w-full max-w-sm px-5">
        <Suspense fallback={<div className="h-40 rounded-2xl bg-card shadow-md" />}>
          <LoginForm />
        </Suspense>
      </main>

      {/*
        The night scene fills the rest of the screen, built bottom up: the sea with the
        boat and the plotted course along the bottom, and the sky (storm clouds, moon,
        Big Dipper, stars) in its own region above the waterline.
      */}
      <div className="relative mt-5 flex min-h-[12rem] flex-1 flex-col bg-[linear-gradient(to_bottom,var(--abyss),#030a17)]">
        <div className="relative min-h-24 flex-1">
          <NightSky />
        </div>
        <Waves className="h-[calc(6.5rem+env(safe-area-inset-bottom))] shrink-0 [@media(max-height:800px)]:h-[calc(5rem+env(safe-area-inset-bottom))]" />
      </div>
    </div>
  );
}
