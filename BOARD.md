# Following Seas — Task Board

| ID | Task | Owner | Status | Last updated |
|----|------|-------|--------|--------------|
| T-01 | Set up project tracking (BOARD.md, HANDOFF.md) | Cline | done | 2026-11-18 |
| T-02 | Install dependencies and verify lint/typecheck/test/build pass | Cline | done | 2026-11-18 |
| T-03 | Update stale README/CLAUDE.md roadmap (says Phase 0; Phases 0-4 are merged) | Cline | done | 2026-11-18 |
| T-04 | Phase 5 / Writer: cover letter and note drafts for the person to review and send | Cline | done | 2026-11-19 |
| T-05 | Create DEPLOY_CHECKLIST.md (deploy-checklist rule) | Cline | done | 2026-11-18 |
| T-06 | Pin Node to 24.x in package.json engines (Vercel built on Node 26) | Cline | done | 2026-12-04 |
| T-07 | Graceful "AI temporarily unavailable" when Anthropic credits run out (/api/score, /api/chief) | Cline | done | 2026-12-04 |
| T-08 | Add /api/health: Supabase + Anthropic key respond, no tokens spent | Cline | done | 2026-12-04 |
| T-09 | Fix daily cron "could not list users: fetch failed" (retry transient failures, log cause) | Cline | done | 2026-12-04 |
| T-10 | Verify job sources fail soft without APIFY_TOKEN / USAJOBS keys | Cline | done | 2026-12-04 |
| T-11 | Tooling: npm audit items, deprecated eslint 9 to 10, unrs-resolver allowScripts warning | Cline | done | 2026-12-04 |

## Notes
- All Phases 0-4 (Foundation, Data sources, Search/scoring, Shortlist/tracker, Chief of Staff) are merged to `main` per git history.
- `node_modules` is installed; `.env.local` does not exist. The app builds without Supabase env vars.
- CI runs lint, typecheck, tests, and build (no env vars) plus worker unit tests on every push/PR.
- Node is pinned to 24.x (`engines.node`, CI, docs). `package.json allowScripts` covers npm 12's install-script review for `unrs-resolver`.
- T-06..T-11 delivered on branch `cline/hardening-dec4` (PR #16, 2026-12-04); verified locally: 354 tests, lint, typecheck, build (25 routes).
- Owner on this board: address as Drako the Destroyer; Hector means the same person.
