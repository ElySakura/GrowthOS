# AGENTS.md

## Project

YYBC GrowthOS Lite MVP.

B2B企業向けの軽量Web計測SaaS。顧客サイトにJSタグを設置し、PV / CTAクリック / フォーム行動 / CVを計測し、管理画面で分析と週次レポートを表示する。

## Architecture Rule

This repository must be implemented as a pnpm monorepo.

```txt
apps/web          SvelteKit admin app deployed to Cloudflare Workers
apps/api          Hono API Worker deployed to Cloudflare Workers
packages/db       Drizzle schema, Turso client, migrations
packages/shared   shared types, schemas, validation helpers
packages/tracker  lightweight tracker JS source
```

### Responsibility Split

`apps/web`:

- UI only
- SvelteKit routes/pages
- calls `apps/api` through `PUBLIC_API_BASE_URL`
- no direct secret access from browser code
- no direct Turso/R2/Queue access from client-side code

`apps/api`:

- Better Auth endpoints
- Admin API
- Ingest API
- Tracking Key validation
- Cloudflare Queues producer
- Cloudflare Queues consumer
- R2 writes
- Turso reads/writes and aggregate updates

`packages/db`:

- Drizzle schema
- migrations
- DB client utilities

`packages/shared`:

- event schemas
- API response types
- shared validation helpers

`packages/tracker`:

- tracking script source
- privacy-safe event collector

## Commands

Use pnpm.

```bash
pnpm install
pnpm check
pnpm build
pnpm lint
```

If a command is unavailable, add it if reasonable. If it cannot be added safely, record the reason in `goal/LOG.md`.

## Implementation Policy

- Read `GOAL.md` and `docs/requirements.md` first.
- Update `goal/PLAN.md` before implementation.
- Update `goal/LOG.md` after each meaningful step.
- Update `goal/MVP_CHECKLIST.md` whenever an item is completed.
- Keep implementation MVP-scoped.
- Do not add billing, CRM integrations, team invitations, webhook dashboards, or complex custom analytics unless explicitly required.

## Sub-agent Policy

If Codex sub-agents are available, start or delegate to appropriate agents before implementation.

Recommended roles:

1. `architect-reviewer`
   - confirm monorepo structure
   - confirm SvelteKit Worker + Hono Worker split
   - confirm data flow and privacy constraints

2. `backend-developer`
   - implement Hono API, Better Auth, Turso/Drizzle, Queues, R2

3. `frontend-developer`
   - implement SvelteKit dashboard UI and API client

4. `security-reviewer`
   - verify Tracking Key hashing, auth, tenant isolation, CORS, privacy constraints

5. `code-reviewer`
   - verify build/check, route existence, MVP checklist

If sub-agents cannot be started due to tool limitations, proceed manually while following the same responsibilities.

## Privacy Rules

The tracker must never collect or send:

- input values
- textarea values
- select values
- contenteditable body text
- arbitrary textContent / innerText
- free-form user text
- passwords
- emails typed into forms
- phone numbers typed into forms
- arbitrary URL query parameters

Allowed URL query parameters:

- `utm_source`
- `utm_medium`
- `utm_campaign`
- `utm_term`
- `utm_content`
- `utm_id`

CTA events may send:

- `cta_id` from `data-yybc-cta-id` or `data-yybc-cta`
- tag name
- href path with query stripped, if present

Form events may send:

- stable form id from `data-yybc-form-id`, `id`, or hashed action/path
- action path with query stripped
- event type only

Do not collect field names unless explicitly allow-listed in code comments and documented.

## Security Rules

- Store Tracking Key only as hash.
- Use a server-side pepper/salt for Tracking Key hash if available.
- Show Tracking Key only once when generated.
- Do not expose Turso tokens, R2 credentials, Queue bindings, Better Auth secret, AI API keys, or internal secrets to browser code.
- Enforce tenant access checks on every admin API route.
- Do not expose arbitrary SQL query endpoints.
- Do not assume R2 bucket is public.
- Ingest endpoint must validate event schema and tracking key before enqueue.

## Data Pipeline

```txt
Customer Site
  ↓ tracker.js
Hono Ingest API
  ↓ validate + hash key lookup
Cloudflare Queues
  ↓ batch consumer
R2 raw NDJSON files
  ↓
Turso aggregate tables
  ↓
SvelteKit Dashboard via Hono Admin API
```

R2 paths must be DuckDB-friendly:

```txt
raw/org_id=<orgId>/project_id=<projectId>/site_id=<siteId>/date=YYYY-MM-DD/hour=HH/batch=<timestamp>-<random>.ndjson
```

## AI Report Rule

AI Reports must work without external AI API keys.

Implement a rule-based report generator first. If an AI provider key is configured, code may call an adapter, but missing keys must not break MVP.

## Review Checklist Before Final Response

- `goal/MVP_CHECKLIST.md` is fully checked.
- `pnpm install` result is logged.
- `pnpm check` result is logged.
- `pnpm build` result is logged.
- Privacy constraints are verified in code.
- Tracking key hashing is verified in code.
- README is updated.
