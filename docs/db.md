# Database

YYBC GrowthOS Lite MVP uses Turso with Drizzle ORM.

## App Tables

- `user`, `session`, `account`, `verification`: Better Auth tables.
- `organizations`: signup-time company container.
- `organization_members`: user to organization membership.
- `projects`: measured B2B sites with project name and primary domain.
- `sites`: site records attached to projects.
- `tracking_keys`: stores only `key_hash`, `key_prefix`, and status. Raw keys are shown only at issuance/regeneration.
- `event_files`: R2 raw NDJSON batch metadata.
- `daily_metrics`, `hourly_metrics`: Turso aggregate metrics.
- `cta_metrics_daily`, `form_metrics_daily`: Turso aggregate analysis tables.
- `weekly_reports`: rule-based weekly reports generated from aggregate data.

## Commands

```sh
pnpm db:generate
pnpm db:migrate
pnpm db:push
```

Runtime DB access uses `@tursodatabase/serverless`, so `TURSO_DATABASE_URL` must point to a remote Turso URL such as `libsql://your-database.turso.io`, plus `TURSO_AUTH_TOKEN`.

The serverless SDK does not open `file:` URLs. Docker smoke tests therefore validate install/lint/check/build and DuckDB fixture queries without opening a Turso connection.
