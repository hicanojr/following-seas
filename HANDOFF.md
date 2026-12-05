# Handoff — Following Seas

2026-11-19

1. **What was done:** Committed and pushed both commits (`de530c5` docs, `be93862` Writer phase) to `origin/main`. T-04 Writer phase complete: cover letter and note drafts for the person to review and send themselves. All 317 tests pass, lint passes, typecheck passes, build passes (24 routes including `/writer`). `draft` gate action already on allow-list; no gate changes needed.
2. **Where it is:** Branch `main` pushed to `origin/main` at `be93862`, 2 commits ahead of the previous `origin/main` (`acd8494`). Working tree clean.
3. **What's next:** Deploy per DEPLOY_CHECKLIST.md — all remaining steps are blocked waiting on credentials from Drako the Destroyer: (a) create `.env.local` with `NEXT_PUBLIC_SUPABASE_URL`/`NEXT_PUBLIC_SUPABASE_ANON_KEY`, (b) provision Supabase project and run migrations `0001`–`0007`, (c) set Vercel env vars and import the repo, (d) add Supabase redirect URL, (e) Greptile PR review, (f) smoke test. `.env.local` is never committed.
4. **Who's next:** Drako the Destroyer — needs to provide Supabase project credentials and Vercel access before Cline can continue deploy steps.
5. **Open questions:** What are the Supabase URL/anon key, and does Drako want to provision the Supabase project or share access? Vercel account for importing and env vars?


2026-11-19

1. **What was done:** Committed the outstanding HANDOFF.md tracking change so the working tree is clean; HEAD == origin/main == be93862 (Writer phase) with all docs (BOARD.md, HANDOFF.md, DEPLOY_CHECKLIST.md, README.md, CLAUDE.md) committed in de530c5. DEPLOY_CHECKLIST.md item 1 now complete.
2. **Where it is:** `main` pushed to `origin/main`; working tree clean. All remaining deploy steps are blocked.
3. **What's next:** Nothing further Cline can do without credentials from Drako the Destroyer: (a) `.env.local` with `NEXT_PUBLIC_SUPABASE_URL`/`NEXT_PUBLIC_SUPABASE_ANON_KEY`, (b) Supabase project provisioned + migrations `0001`–`0007` run, (c) Vercel env vars set + repo imported, (d) Supabase redirect URL added, (e) Greptile PR review, (f) smoke test. `.env.local` is never committed.
4. **Who's next:** Drako the Destroyer — needs to provide Supabase project credentials and Vercel access before deploy steps can proceed.
5. **Open questions:** Supabase URL/anon key; does Drako want to provision Supabase or share access? Which Vercel account for import/env vars?


2026-12-04

1. **What was done:** Six hardening jobs from Drako's list (BOARD T-06..T-11). Node pinned to `24.x` (engines, CI, README/CLAUDE) after Vercel built on Node 26. `/api/score` and `/api/chief` now answer a clear 503 "AI is temporarily unavailable: the Anthropic credit balance is too low" when credits run out (new shared `src/lib/anthropic.ts`; scoring aborts the run instead of recording N identical failures). New `GET /api/health` checks Supabase (free HEAD read) and the Anthropic key (`models.list`, no tokens spent): 200 ok / 503 down-or-unconfigured. Daily cron `usersWithActiveProfiles` retries transient "fetch failed" (new `src/lib/retry.ts`) and keeps the PostgREST cause in logs. Verified job sources already fail soft without APIFY_TOKEN/USAJOBS keys (tests cover it; nothing was crashing). Tooling: next 16.4.3 to 16.5.0, eslint 9 (deprecated) to 10, `npm audit` now 0 vulnerabilities, `allowScripts` entry for unrs-resolver (npm 12).
2. **Where it is:** Branch `cline/hardening-dec4` at `ea7fc25`, PR https://github.com/hicanojr/following-seas/pull/16 against main; Greptile is the reviewer. Local verification: 354 tests pass (37 files), lint clean on eslint 10, typecheck clean, build clean on Next 16.5.0 (25 routes incl. `/api/health`). Install-time ERESOLVE override warnings remain because eslint-config-next's pinned plugins declare peers only up to eslint ^9; lint runs clean regardless.
3. **What's next:** Drako reviews/merges the PR. After merge: confirm Vercel builds on Node 24, point an uptime monitor at `/api/health`, add Anthropic credits, and set `APIFY_TOKEN` / `USAJOBS_API_KEY` / `USAJOBS_USER_AGENT` when those sources are wanted. If "could not list users: fetch failed" recurs after the retry, the logged `cause` will name the real network problem (paused project, DNS, TLS).
4. **Who's next:** Drako the Destroyer — merge the PR if Greptile is happy, then the Vercel checks above. Rotation after that: ChatGPT, Claude, the Grok bots, then Cline.
5. **Open questions:** Is the Supabase project on the free tier (auto-pauses after a week idle)? That is the likeliest root cause of the 6:50 AM cron failure. Several old DEPLOY_CHECKLIST items look done in practice (Vercel import, env vars, Supabase provisioning) — Drako to confirm and tick.
