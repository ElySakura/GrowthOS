# goal/MVP_CHECKLIST.md

## Monorepo / Tooling

- [x] pnpm workspace exists
- [x] `turbo.json` exists for workspace task metadata
- [x] `apps/web` exists
- [x] `apps/api` exists
- [x] `packages/db` exists
- [x] `packages/shared` exists
- [x] `packages/tracker` exists
- [x] root `src` implementation is migrated into `apps/web/src`
- [x] root SvelteKit app artifacts are removed from the workspace root
- [x] workspace package names use the `@yybc/*` scope
- [x] root README updated
- [x] env examples added

## SvelteKit Web

- [x] SvelteKit app builds for Cloudflare Workers
- [x] Web package has no Better Auth/Turso/Drizzle/Resend runtime dependency
- [x] Web session lookup calls Hono API `/v1/me`
- [x] Web auth form actions proxy Hono Better Auth endpoints
- [x] `/login` exists
- [x] `/signup` exists
- [x] `/dashboard` exists
- [x] `/projects` exists
- [x] `/projects/new` exists
- [x] `/projects/[projectId]` exists
- [x] `/projects/[projectId]/setup` exists
- [x] `/projects/[projectId]/summary` exists
- [x] `/projects/[projectId]/cta` exists
- [x] `/projects/[projectId]/forms` exists
- [x] `/projects/[projectId]/reports` exists
- [x] `/projects/[projectId]/settings` exists
- [x] Required `/login`, `/signup`, and `/projects/*` routes redirect to the preserved auth/dashboard implementations
- [x] Empty states exist
- [x] Loading states exist
- [x] Error states exist

## Hono API

- [x] Hono Worker app exists
- [x] API source is split into `routes`, `services`, `middleware`, and `queue`
- [x] `/health` exists
- [x] Better Auth endpoint exists
- [x] Better Auth email verification is handled in `apps/api`
- [x] Better Auth password reset is handled in `apps/api`
- [x] Resend email sending is owned by `apps/api`
- [x] Current user endpoint exists
- [x] Organization API exists
- [x] Project API exists
- [x] Project update API exists
- [x] Site API exists
- [x] Tracking Key API exists
- [x] Tracking Key revoke API exists
- [x] Analytics Summary API exists
- [x] CTA Analysis API exists
- [x] Form Analysis API exists
- [x] Weekly Reports API exists
- [x] Weekly Reports detail API exists
- [x] Ingest API exists
- [x] Tracker JS serving endpoint exists
- [x] CORS is configured safely
- [x] Web app no longer defines its own tracker JS route
- [x] Web app no longer defines its own ingest route
- [x] Web demo routes are removed from `apps/web`

## Auth / Tenant Isolation

- [x] Better Auth is wired
- [x] Signup works or route exists with implementation
- [x] Login works or route exists with implementation
- [x] Logout works or route exists with implementation
- [x] Organization creation works
- [x] Project access checks organization membership
- [x] Admin API routes enforce authentication
- [x] Admin API routes enforce tenant authorization

## Database

- [x] Drizzle schema exists
- [x] Turso client exists
- [x] Better Auth tables exist
- [x] `organizations` table exists
- [x] `organization_members` table exists
- [x] `projects` table exists
- [x] `sites` table exists
- [x] `tracking_keys` table exists
- [x] `event_files` table exists
- [x] `daily_metrics` table exists
- [x] `hourly_metrics` table exists
- [x] `cta_metrics_daily` table exists
- [x] `form_metrics_daily` table exists
- [x] `weekly_reports` table exists
- [x] Useful indexes/unique constraints exist
- [x] Drizzle migration is generated in `packages/db/migrations`

## Tracking Key / JS Tag

- [x] Tracking Key generation exists
- [x] Tracking Key is shown only once
- [x] Tracking Key is not stored in plaintext
- [x] `key_hash` is stored
- [x] `key_prefix` is stored
- [x] Revoke key action exists
- [x] Revoke key action calls Hono API and does not expose plaintext key
- [x] JS tag copy UI exists
- [x] JS tag uses `data-yybc-key`
- [x] JS tag points at Hono API `/tracker.js`

## Tracker JS

- [x] Tracker source exists
- [x] Sends `page_view`
- [x] Sends `cta_click`
- [x] Sends `form_start`
- [x] Sends `form_submit_attempt`
- [x] Supports `conversion`
- [x] Uses `sendBeacon` first
- [x] Uses `fetch keepalive` fallback
- [x] Does not read input values
- [x] Does not read textarea values
- [x] Does not read select values
- [x] Does not read contenteditable body text
- [x] Does not send arbitrary textContent/innerText
- [x] Sends only UTM query parameters
- [x] Strips non-UTM query parameters

## Ingest / Queue / R2

- [x] Ingest validates event schema
- [x] Ingest hashes tracking key for lookup
- [x] Ingest rejects invalid/revoked keys
- [x] Ingest rejects request `Origin` / `Referer` domain mismatch when present
- [x] Ingest enqueues validated events
- [x] Ingest does not write R2 raw files or aggregate metrics directly in the request path
- [x] Queue producer code exists
- [x] Queue consumer code exists
- [x] Consumer writes NDJSON to R2
- [x] R2 path is partitioned by org/project/site/date/hour
- [x] Consumer records `event_files`
- [x] Consumer upserts `daily_metrics`
- [x] Consumer upserts `hourly_metrics`
- [x] Consumer upserts `cta_metrics_daily`
- [x] Consumer upserts `form_metrics_daily`

## Dashboards

- [x] Summary Dashboard UI exists
- [x] Summary Dashboard UI calls Hono Analytics API
- [x] Summary API returns total metrics
- [x] Summary API returns daily trend
- [x] CTA Analysis UI exists
- [x] CTA Analysis UI calls Hono Analytics API
- [x] CTA Analysis API returns CTA rows
- [x] Form Analysis UI exists
- [x] Form Analysis UI calls Hono Analytics API
- [x] Form Analysis API returns form rows
- [x] AI Reports UI exists
- [x] AI Reports UI calls Hono Reports API
- [x] Rule-based weekly report generator exists
- [x] Weekly report can be saved
- [x] Project Settings UI exists
- [x] Project Settings UI shows site and tracking key status from Hono API
- [x] Project Settings update action calls Hono API
- [x] Project Settings Tracking Key revoke action calls Hono API
- [x] Dashboard layout project list calls Hono API
- [x] Project creation action calls Hono API
- [x] Old web-owned GrowthOS DB helper is removed

## Docs / Verification

- [x] README includes setup
- [x] README includes env vars
- [x] README includes Cloudflare bindings
- [x] README includes Turso migration notes
- [x] README includes tracker install instructions
- [x] README includes privacy notes
- [x] README includes DuckDB future analysis notes
- [x] `pnpm install` succeeds
- [x] `pnpm lint` succeeds
- [x] `pnpm check` succeeds
- [x] `pnpm build` succeeds
- [x] Tinybird target scan has no matches
- [x] Web client secret scan has no matches
- [x] Privacy scan only matches the shared deny-list regex
- [x] `goal/LOG.md` is updated with verification results
