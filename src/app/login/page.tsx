import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-5 py-12">
      <div className="mb-8 text-center">
        <svg viewBox="0 0 64 64" width="64" height="64" className="mx-auto text-foreground" aria-hidden>
          <circle cx="32" cy="32" r="27" fill="var(--card)" stroke="currentColor" strokeWidth="2" />
          <circle cx="32" cy="32" r="21" fill="none" stroke="currentColor" strokeOpacity=".2" strokeWidth="1" />
          <path d="M32 5v5M32 54v5M5 32h5M54 32h5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M32 14v36M14 32h36" stroke="currentColor" strokeWidth="1" opacity=".25" />
          <path d="M41 23 35.5 35.5 23 41 28.5 28.5Z" fill="var(--brass)" />
          <circle cx="32" cy="32" r="2" fill="currentColor" />
        </svg>
        <h1 className="mt-5 text-display font-semibold">Fair Winds</h1>
        <p className="mt-2 text-[15px] text-muted">Your job search, kept steady and private.</p>
      </div>
      <Suspense fallback={<div className="h-40" />}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
