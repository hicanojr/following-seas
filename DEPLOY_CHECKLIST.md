# Deploy checklist (Drako's progress bar)

100% means ready to deploy, not deployed. Deploying still needs Drako the Destroyer's explicit OK.

## Done (verified)

- [x] Phases 0–4 implemented and merged to `main` (Foundation, Data sources, Search/scoring, Shortlist/tracker, Chief of Staff) — latest commit acd8494, PR #9
- [x] `npm run lint` passes
- [x] `npm run typecheck` passes (`next typegen` + `tsc --noEmit`)
- [x] `npm test` passes — 307 tests across 30 files
- [x] `npm run build` passes with no env vars set (all 23 routes generated)
- [x] Docs corrected: README status line and CLAUDE.md roadmap reflect implemented phases
- [x] `BOARD.md` and `HANDOFF.md` created
- [x] Node pinned to 24.x in `engines.node` (Vercel had built on Node 26), CI and docs updated to match
- [x] Out-of-credit handling: `/api/score` and `/api/chief` return a clear 503 "AI is temporarily unavailable: the Anthropic credit balance is too low" instead of throwing
- [x] `GET /api/health` confirms Supabase and the Anthropic key respond, without spending tokens (200 ok / 503 down or unconfigured)
- [x] Daily cron retries transient "fetch failed" when listing users and keeps the underlying cause in logs
- [x] Job sources verified fail-soft: without `APIFY_TOKEN` / `USAJOBS_API_KEY` / `USAJOBS_USER_AGENT`, queries are skipped in the daily run and manual runs get a 503 missing_config (covered by tests)
- [x] `npm audit` clean (0 vulnerabilities: next 16.4.3 to 16.5.0, cross-spawn and minimatch chains fixed), deprecated eslint 9 replaced with eslint 10, npm 12 `allowScripts` entry added for `unrs-resolver`

## Left to do (not deployed yet)

- [x] Commit `BOARD.md`, `HANDOFF.md`, `README.md`, `CLAUDE.md`, and this `DEPLOY_CHECKLIST.md`
- [ ] Create `.env.local` with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` for local sign-in testing (never commit; `.env*` is gitignored)
- [ ] Provision a Supabase project and run migrations `0001_init` through `0007_jobspy` (SQL Editor or `npx supabase db push`)
- [ ] Set Vercel environment variables (server-only where marked): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`, `ANTHROPIC_API_KEY`, `APIFY_TOKEN`, `USAJOBS_API_KEY`, `USAJOBS_USER_AGENT`, plus optional `SCORING_MODEL`, `CHIEF_MODEL`, `DAILY_SEARCH_CAP`
- [ ] Import the GitHub repo in Vercel and deploy (framework preset: Next.js)
- [ ] Add `https://<vercel-domain>/auth/callback` to Supabase Authentication > URL Configuration redirect URLs
- [ ] Greptile PR review passes (Gemini manual backup via `@gemini_cli /review`)
- [ ] End-to-end smoke test of the deployed app: magic-link sign-in, `/brief`, `/chief`, `/jobs`, `/profiles`, `/tracker`
- [ ] Configure the JobSpy worker (Docker cron / GitHub Actions schedule) and its env vars (`SUPABASE_URL`/`SUPABASE_SERVICE_ROLE_KEY`, `ANTHROPIC_API_KEY`, `JOBSPY_*`, `EMBEDDING_*`)
- [ ] Run `supabase/migrations/0006_brief.sql` before the first scheduled daily run; run `0007_jobspy.sql` before the first worker run

## Notes

- Do not commit `.env.local` or any secrets. `.env.example` holds names only.
- The worker (Indeed/ZipRecruiter/Glassdoor/Google via JobSpy) runs outside the Next.js app; it is a separate deploy target.
- 100% checked = ready to deploy. Actual deploy requires Drako the Destroyer's explicit OK.
- 2026-12-04: per Drako the app is already live on Vercel with Supabase and `ANTHROPIC_API_KEY` (balance at $0 as of tonight); `APIFY_TOKEN`, `USAJOBS_API_KEY`, and `USAJOBS_USER_AGENT` are not set there yet, and the app now handles that gracefully. Some unchecked items above are likely done in practice — Drako to confirm and tick.
