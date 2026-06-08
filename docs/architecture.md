# docs/architecture.md

# YYBC GrowthOS Lite Architecture

## Final MVP Architecture

```txt
Customer Website
  ↓
tracker.js
  ↓ POST /ingest/v1/events
Hono API Worker
  ↓ validate + resolve tracking key
Cloudflare Queues
  ↓ batch consumer
Hono Queue Consumer
  ├─ R2 raw NDJSON event lake
  └─ Turso aggregate tables
        ↓
Hono Admin API
        ↓
SvelteKit Admin Worker
```

## Worker Split

### SvelteKit Worker

Purpose:

- admin UI
- route rendering
- dashboard pages
- calls Hono API

Should not:

- own DB writes
- expose secrets
- access R2 directly from browser code
- run analytics jobs

### Hono Worker

Purpose:

- API gateway
- Better Auth
- tenant authorization
- ingest endpoint
- queue producer
- queue consumer
- Turso access
- R2 access

## Why This Split

The SvelteKit Worker stays focused on the UI. The Hono Worker becomes the stable API boundary. This makes it easier to later replace the analytics backend with DuckDB server-side, ClickHouse, or another OLAP system without changing the frontend.

## MVP Analytics Strategy

Use Turso aggregate tables for normal dashboard display.

Use R2 raw NDJSON as event lake and future DuckDB source.

```txt
Realtime-ish dashboard: Turso aggregates
Long-term raw storage: R2 NDJSON
Future detailed analysis: DuckDB / ClickHouse behind API
```

## Future Upgrade Path

### Phase 1: MVP

```txt
Hono → Queues → R2 NDJSON + Turso aggregates
```

### Phase 2: DuckDB batch/reporting

```txt
Go/Node Analytics API → DuckDB → R2 NDJSON/Parquet
```

### Phase 3: ClickHouse

```txt
Hono API → ClickHouse
R2 remains backup/replay source
```

## Security Boundary

All admin analytics requests must pass through Hono API authorization.

All ingest events must pass through tracking key validation.

Never expose:

- Turso token
- R2 credentials
- Queue binding
- Better Auth secret
- AI API key
- Tracking key hash pepper
