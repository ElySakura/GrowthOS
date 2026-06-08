# YYBC GrowthOS Lite

Privacy-safe MVP analytics for B2B websites.

The target architecture is a pnpm workspace:

```txt
apps/web          SvelteKit admin UI on Cloudflare Workers
apps/api          Hono API Worker on Cloudflare Workers
packages/db       Drizzle schema, Turso client, migrations
packages/shared   event schemas, response types, privacy validation
packages/tracker  lightweight tracker source
```

Events flow through Hono ingest, Cloudflare Queues, R2 raw NDJSON storage, and Turso aggregate tables.

## Stack

- pnpm workspace
- SvelteKit Worker for the admin UI
- Hono Worker for auth, admin API, ingest, queue consumer, R2, and Turso
- Turso + Drizzle via `@tursodatabase/serverless`
- Better Auth
- Cloudflare Queues
- Cloudflare R2
- DuckDB CLI for local raw-event lake checks
- Rule-based AI weekly reports without external AI keys

## Local Setup

```sh
pnpm install
cp .env.example .env
pnpm db:push
pnpm check
pnpm build
```

Run the workers separately:

```sh
pnpm dev:api
pnpm dev
```

## Environment Variables

### Web

- `PUBLIC_API_BASE_URL`: Hono API origin, such as `http://localhost:8787`.
- `PUBLIC_TRACKER_URL`: tracker script URL, such as `http://localhost:8787/tracker.js`.

### API

- `BETTER_AUTH_SECRET`: high-entropy auth secret.
- `BETTER_AUTH_URL`: API auth base URL, such as `http://localhost:8787/auth`.
- `WEB_ORIGIN`: allowed admin UI origin.
- `TURSO_DATABASE_URL`: Turso remote URL, for example `libsql://your-database.turso.io`.
- `TURSO_AUTH_TOKEN`: Turso auth token.
- `TRACKING_KEY_PEPPER`: server-only pepper for tracking key hashes.
- `AI_PROVIDER`: `rule_based` for MVP.

Cloudflare bindings:

- `EVENTS_QUEUE`: Queue producer and consumer binding for validated events.
- `EVENTS_BUCKET`: R2 bucket for raw NDJSON event files.

## Database

```sh
pnpm db:generate
pnpm db:migrate
pnpm db:push
```

The schema lives in `packages/db/src/schema.ts` and includes Better Auth tables, organizations, projects, sites, tracking keys, R2 event file records, aggregate metric tables, and weekly reports.

## Tracker Installation

After creating a project and generating a tracking key, install:

```html
<script async src="https://api.example.com/tracker.js" data-yybc-key="trk_live_xxx"></script>
```

The tracker sends:

- `page_view`
- `cta_click`
- `form_start`
- `form_submit_attempt`
- `conversion`

It does not collect input values, textarea values, select values, contenteditable text, arbitrary `innerText`, arbitrary `textContent`, cookies, localStorage, sessionStorage, or non-UTM URL query parameters.

## DuckDB-Friendly R2 Layout

Queue consumers write raw NDJSON files to partitioned R2 keys:

```txt
raw/org_id=<orgId>/project_id=<projectId>/site_id=<siteId>/date=YYYY-MM-DD/hour=HH/batch=<timestamp>-<random>.ndjson
```

DuckDB CLI can read the event lake after R2 objects are synced locally, or against the sample fixture:

```sh
pnpm duckdb:smoke

RAW_EVENTS_GLOB='raw/org_id=*/project_id=*/site_id=*/date=*/hour=*/*.ndjson' pnpm duckdb:summary
```

The summary script runs:

```sql
WITH events AS (
  SELECT *
  FROM read_json_auto('raw/org_id=*/project_id=*/site_id=*/date=*/hour=*/*.ndjson', union_by_name = true, filename = true)
)
SELECT projectId, siteId, type, count(*) AS events
FROM events
GROUP BY 1, 2, 3;
```

MVP dashboards do not execute arbitrary customer SQL. They read Turso aggregate tables through the Hono Admin API.

## Privacy And Security

- Tracking keys are generated once and stored only as `key_prefix` + `key_hash`.
- `TRACKING_KEY_PEPPER`, Turso credentials, R2 bindings, Queue bindings, Better Auth secret, and AI keys stay server-side.
- Admin APIs enforce session authentication and organization membership.
- Ingest validates event schema and tracking key before enqueue.
- Raw events are not sent to AI reports. MVP reports use aggregate metrics and `provider = "rule_based"`.

## Deployment

Build all workspace projects:

```sh
pnpm build
```

Deploy `apps/api` and `apps/web` as separate Cloudflare Workers after configuring secrets and bindings.

## Docker Test Image

Build the test image to run install, lint, type checks, production build, and the DuckDB smoke query in a clean Node 22 container:

```sh
docker build -t growth-os-test .
```

The Docker test does not require Turso credentials because it does not open a remote DB connection. Runtime API requests still require `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN`.
