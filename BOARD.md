# Following Seas — Task Board

| ID | Task | Owner | Status | Last updated |
|----|------|-------|--------|--------------|
| T-01 | Set up project tracking (BOARD.md, HANDOFF.md) | Cline | done | 2026-11-18 |
| T-02 | Install dependencies and verify lint/typecheck/test/build pass | Cline | done | 2026-11-18 |
| T-03 | Update stale README/CLAUDE.md roadmap (says Phase 0; Phases 0-4 are merged) | Cline | done | 2026-11-18 |
| T-04 | Phase 5 / Writer: cover letter and note drafts for the person to review and send | Cline | done | 2026-11-19 |
| T-05 | Create DEPLOY_CHECKLIST.md (deploy-checklist rule) | Cline | done | 2026-11-18 |
| T-06 | Pin Node to 24.x in package.json engines (Vercel built on Node 26) | Cline | done | 2026-12-04 |
| T-07 | Friendly "AI temporarily unavailable" for Anthropic errors (no credits / 401 / 429) in /api/score and /api/chief | Cline | done | 2026-12-04 |
| T-08 | Fix daily cron "could not list users: fetch failed" | Cline | done | 2026-12-04 |
| T-09 | Move CI and README from Node 22 to Node 24 to match engines.node 24.x | Cline | done | 2026-12-07 |
| T-10 | Add GET /api/health | Cline | done | 2026-12-07 |


## Notes
- All Phases 0-4 (Foundation, Data sources, Search/scoring, Shortlist/tracker, Chief of Staff) are merged to `main` per git history.
- `node_modules` is installed; `.env.local` does not exist. The app builds without Supabase env vars.
- CI runs lint, typecheck, tests, and build (no env vars) plus worker unit tests on every push/PR.
- Owner on this board: address as Drako the Destroyer; Hector means the same person.
