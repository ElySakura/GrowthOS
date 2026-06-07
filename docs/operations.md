# Production Operations

YYBC GrowthOS Liteの本番運用手順です。秘密値はCloudflare/Turso/Tinybird/Resend側のsecretとして管理し、client bundle、tracker、HTMLへ出さないでください。

## Environments

Previewとproductionは別の環境変数・外部リソースを使います。

| Area | Preview | Production |
| --- | --- | --- |
| Turso | preview DB or branch | production DB |
| Tinybird | branch workspace | production/main workspace |
| Resend | verified test sender | verified production sender |
| Cloudflare | preview deployment | production Worker/Pages |
| `ORIGIN` | preview URL | production dashboard URL |
| `TRACKER_ORIGIN` | preview tracker origin | production tracker origin |

Required private env/secrets:

- `DATABASE_URL`
- `DATABASE_AUTH_TOKEN`
- `BETTER_AUTH_SECRET`
- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL`
- `TINYBIRD_URL`
- `TINYBIRD_EVENTS_URL`
- `TINYBIRD_TOKEN`
- `AI_MODEL`
- `CRON_SECRET`

## Turso / Drizzle

Generate migrations from schema changes:

```sh
pnpm db:generate
```

Apply migrations:

```sh
pnpm db:migrate
```

If Drizzle CLI cannot apply remote migrations, apply the checked-in SQL files in order and verify the live schema:

```sh
pnpm exec node -e "/* use @libsql/client to inspect sqlite_master and pragma table_info */"
```

Minimum live schema checks after this goal:

- `tracking_diagnostics` exists.
- `ai_reports` has `status`, `prompt_version`, `retry_count`, `error_message`, `aggregate_payload_hash`, and `generated_at`.
- `cta_labels` and `form_labels` exist.
- `audit_logs` exists.

## Tinybird

Validate generated resources locally:

```sh
pnpm exec tinybird build --dry-run
```

Deploy datasource and pipes:

```sh
pnpm exec tinybird deploy
```

Required resources:

- `raw_events`
- `dashboard_summary`
- `dashboard_pages`
- `dashboard_cta`
- `dashboard_forms`

After deploy, dashboard pipe 404s should stop. If they continue, run:

```sh
pnpm exec tinybird info
```

Do not paste token values from this command into logs, docs, PRs, or support messages.

## Workers AI

`wrangler.jsonc` must include the `AI` binding:

```json
{
  "ai": {
    "binding": "AI",
    "remote": true
  }
}
```

AI Reports send only the fixed aggregate schema from `buildAiReportAggregatePayload`. Raw events, visitor IDs, session IDs, form values, page text, cookies, `localStorage`, and `sessionStorage` must not be added to the model payload.

## Email Notifications

The notification runner is server-only:

```http
POST /api/notifications/run
Authorization: Bearer <CRON_SECRET>
```

It sends:

- weekly AI report email
- tracking stopped alert
- CVR drop alert
- form drop-off alert

Recommended cron cadence:

- weekly report: daily runner is acceptable because audit logs dedupe weekly report emails for six days
- tracking stopped / CVR / form alerts: hourly or daily depending on customer volume

Example:

```sh
curl -X POST "$ORIGIN/api/notifications/run" \
  -H "Authorization: Bearer $CRON_SECRET"
```

## Monitoring Checks

Minimum production checks:

- `GET /dashboard` returns 200 after sign-in.
- `GET /t.js` returns JavaScript with no server secrets.
- `POST /e` accepts a valid event.
- `POST /e` rejects invalid key, invalid origin, malformed payload, oversized payload, and PII-risk payload.
- Project Settings Diagnostics shows last event and Tinybird delivery state.
- `pnpm exec tinybird build --dry-run` passes before deploy.
- `pnpm check` and `pnpm build` pass before deploy.
- Generated client/static output contains no `TINYBIRD_TOKEN`, `RESEND_API_KEY`, or `DATABASE_AUTH_TOKEN`.

## Incident Notes

If Settings or Reports returns `no such table` or `no such column`, apply the missing Turso migration before changing app code.

If Dashboard logs `Tinybird pipe ... 404`, deploy Tinybird resources with `pnpm exec tinybird deploy`.

If Tinybird limits are reached, use the emergency switches before continuing investigation:

- `TINYBIRD_QUERY_DISABLED=true`: stops dashboard, AI report, and notification aggregate pipe queries and shows an empty Tinybird-paused state instead of a 500.
- `TINYBIRD_INGEST_DISABLED=true`: keeps `/e` validation and diagnostics active, but skips Tinybird event ingest.
- `TINYBIRD_QUERY_CACHE_SECONDS`: increase this value to reduce repeated dashboard pipe calls. The default is `300`.

Clear the flags after quota recovery and confirm Project Settings Diagnostics shows `tinybird_delivered` again.
