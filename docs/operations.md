# Production Operations

YYBC GrowthOS Liteの本番運用手順です。秘密値はCloudflare/Turso/R2/Queues側のsecretまたはbindingとして管理し、client bundle、tracker、HTMLへ出さないでください。

## Environments

Previewとproductionは別の環境変数・外部リソースを使います。

| Area                  | Preview                 | Production             |
| --------------------- | ----------------------- | ---------------------- |
| Web Worker            | `growth-os-web-preview` | `growth-os-web`        |
| API Worker            | `growth-os-api-preview` | `growth-os-api`        |
| Turso                 | preview DB or branch    | production DB          |
| Queue                 | preview queue           | production queue       |
| R2                    | preview bucket          | production bucket      |
| `PUBLIC_API_BASE_URL` | preview API URL         | production API URL     |
| `PUBLIC_TRACKER_URL`  | preview tracker URL     | production tracker URL |

Required API private env/secrets:

- `BETTER_AUTH_SECRET`
- `BETTER_AUTH_URL`
- `WEB_ORIGIN`
- `TURSO_DATABASE_URL`
- `TURSO_AUTH_TOKEN`
- `TRACKING_KEY_PEPPER`
- `AI_PROVIDER=rule_based`

Required API bindings:

- `EVENTS_QUEUE`
- `EVENTS_BUCKET`

Required web public env:

- `PUBLIC_API_BASE_URL`
- `PUBLIC_TRACKER_URL`

## Turso / Drizzle

Runtime DB access uses `@tursodatabase/serverless`; configure a remote Turso URL and token:

```txt
TURSO_DATABASE_URL=libsql://your-database.turso.io
TURSO_AUTH_TOKEN=...
```

Generate migrations from schema changes:

```sh
pnpm db:generate
```

Apply migrations:

```sh
pnpm db:migrate
```

Minimum live schema checks:

- Better Auth tables exist: `user`, `session`, `account`, `verification`.
- Business tables exist: `organizations`, `organization_members`, `projects`, `sites`, `tracking_keys`.
- Event lake metadata exists: `event_files`.
- Aggregate tables exist: `daily_metrics`, `hourly_metrics`, `cta_metrics_daily`, `form_metrics_daily`.
- Reports table exists: `weekly_reports`.

## Queue And R2

The Hono API validates `/ingest/v1/events` and sends normalized events to `EVENTS_QUEUE`.

The queue consumer writes private R2 objects in this partition format:

```txt
raw/org_id=<orgId>/project_id=<projectId>/site_id=<siteId>/date=YYYY-MM-DD/hour=HH/batch=<timestamp>-<random>.ndjson
```

R2 objects are raw event lake records for future internal DuckDB analysis. They are not public and are not directly exposed to customers.

After syncing R2 raw files locally, run a DuckDB summary:

```sh
RAW_EVENTS_GLOB='raw/org_id=*/project_id=*/site_id=*/date=*/hour=*/*.ndjson' pnpm duckdb:summary
```

For a local smoke test against the included fixture:

```sh
pnpm duckdb:smoke
```

## Rule-Based Reports

MVP weekly reports must work with:

```txt
AI_PROVIDER=rule_based
```

Reports use Turso aggregate metrics only. Raw events, visitor IDs, session IDs, form values, page text, cookies, `localStorage`, and `sessionStorage` must not be added to report payloads.

## Monitoring Checks

Minimum production checks:

- `GET /health` on `apps/api` returns `{ "ok": true }`.
- `GET /tracker.js` returns JavaScript with no server secrets.
- `POST /ingest/v1/events` accepts a valid event with an active tracking key.
- `POST /ingest/v1/events` rejects invalid key, invalid origin, malformed payload, and PII-risk payload.
- `GET /v1/projects/:projectId/analytics/summary` returns Turso aggregate metrics after sign-in.
- `pnpm check` and `pnpm build` pass before deploy.
- Generated client/static output contains no `TURSO_AUTH_TOKEN`, `TRACKING_KEY_PEPPER`, `BETTER_AUTH_SECRET`, or R2/Queue credentials.

## Incident Notes

If API routes return `no such table` or `no such column`, apply the missing Turso migration before changing app code.

If ingest accepts events but dashboards do not change:

- confirm `EVENTS_QUEUE` producer and consumer bindings are attached to the API Worker
- confirm `EVENTS_BUCKET` binding exists
- confirm the queue consumer logs do not show R2 write or Turso upsert failures
- inspect `event_files` and aggregate tables in Turso
