# goal/PLAN.md

## Current Plan

Implement YYBC GrowthOS Lite MVP as the required pnpm workspace:

```txt
apps/web          SvelteKit admin UI Worker
apps/api          Hono API Worker
packages/db       Drizzle schema, Turso client, migrations
packages/shared   event schemas, response types, validation helpers
packages/tracker  privacy-safe tracker source
```

Tinybird is not part of the target MVP. Dashboard metrics must come from Turso aggregate tables. Raw events are buffered through Cloudflare Queues and persisted to R2 as DuckDB-friendly NDJSON partitions.

## Implementation Steps

- [x] 1. Read `goal/GOAL.md`, `AGENTS.md`, `docs/requirements.md`, and `docs/architecture.md`
- [x] 2. Inspect current repository structure and identify drift from required architecture
- [x] 3. Convert root tooling to pnpm workspace commands
- [x] 4. Create `packages/shared` with privacy-safe event schemas, UTM filtering, URL sanitization, and API types
- [x] 5. Create `packages/db` with Drizzle schema for auth/business/aggregate tables and Turso client helpers
- [x] 6. Create `packages/tracker` with lightweight tracker that never reads form values or DOM text
- [x] 7. Create `apps/api` Hono Worker with `/health`, auth boundary, admin APIs, ingest API, tracker serving, queue producer, and queue consumer
- [x] 8. Implement tracking key generation, prefix/hash lookup, revoke, and one-time display contract
- [x] 9. Implement Queue consumer R2 NDJSON writes and Turso aggregate upserts
- [x] 10. Implement analytics APIs for Summary, CTA, Forms, and rule-based weekly reports from Turso aggregates
- [x] 11. Create/relocate `apps/web` SvelteKit admin UI focused on API calls only
- [x] 12. Implement required web routes, empty/loading/error states, setup tag copy UI, dashboards, reports, and settings
- [x] 13. Remove Tinybird runtime dependency and stale Tinybird docs/config from the target MVP path
- [x] 14. Update README and env examples for web/api, Turso, Queues, R2, tracker, and DuckDB partition notes
- [x] 15. Run `pnpm install`
- [x] 16. Run `pnpm check`
- [x] 17. Run `pnpm build`
- [x] 18. Verify privacy constraints in tracker/shared/API code
- [x] 19. Verify tracking key plaintext is not stored
- [x] 20. Update `goal/MVP_CHECKLIST.md` with completed evidence
- [x] 21. Generate Drizzle migration in `packages/db/migrations`
- [x] 22. Strengthen web route integration so project, setup, summary, CTA, forms, reports, and settings pages call the Hono API
- [x] 23. Move web auth/session operations behind `apps/api` Better Auth endpoints and remove web-local Better Auth/Turso/Resend dependencies
- [x] 24. Add required web route compatibility redirects for `/login`, `/signup`, and `/projects/*` without duplicating UI
- [x] 25. Wire MVP Project Settings update and Tracking Key revoke actions through Hono API endpoints
- [x] 26. Enforce Queue-only ingest handoff so raw R2 writes and aggregate upserts only happen in the queue consumer

## Stop Conditions

Stop implementation and log details in `goal/LOG.md` if:

- Required dependency installation cannot proceed after retry with approved network access.
- SvelteKit or Hono build tooling cannot be made to run without replacing the requested architecture.
- A Cloudflare binding requirement needs an external ID or credential that cannot be represented as a placeholder in config.

## Notes

- Keep MVP scope small: no billing, Stripe, Slack, CRM, heatmaps, replay, custom SQL explorer, or advanced RBAC.
- The tracker may send stable IDs and sanitized paths only. It must never collect input/textarea/select values, contenteditable text, innerText, textContent, free text, or non-UTM URL parameters.
- AI Reports must work with `provider = "rule_based"` without external AI keys.

## GOAL_V2 Migration Plan

GOAL_V2 changes this from a minimal workspace scaffold into a migration/refactor task. The current root `src` contains the richer dashboard, auth, settings, UI components, i18n, and route behavior, so the next work must preserve that implementation while placing it under the workspace boundary.

- [x] A. Inspect root `src`, root SvelteKit config, i18n config, and existing workspace packages before moving files.
- [x] B. Move/copy the existing root SvelteKit implementation into `apps/web/src` without redesigning dashboard UI.
- [x] C. Move/copy `static`, `messages`, and `project.inlang` context needed by the existing web UI into `apps/web`.
- [x] D. Update `apps/web` SvelteKit/Vite/tsconfig/package dependencies to match the migrated app.
- [x] E. Keep Hono API in `apps/api` and shared/db/tracker packages in `packages/*`; avoid reintroducing Tinybird into the target workspace runtime.
- [x] F. Run Svelte autofixer on representative migrated dashboard/auth pages.
- [x] G. Run `pnpm check`, `pnpm build`, privacy scans, Tinybird target scans, and web secret scans.
- [x] H. Log the migration results in `goal/LOG.md` and update checklist evidence.
- [x] I. Split `apps/api/src/index.ts` into `routes`, `services`, `middleware`, and `queue` modules while preserving existing API behavior.
