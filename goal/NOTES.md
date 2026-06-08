# goal/NOTES.md

Codex must record questions, assumptions, tradeoffs, and deferred items here.

## Assumptions

- Tinybird is removed from this MVP.
- SvelteKit Worker and Hono Worker are separate deploy targets.
- Hono API owns Better Auth and all data access.
- MVP dashboards read Turso aggregate tables.
- R2 raw events are saved for future DuckDB/ClickHouse analysis.
- AI Reports must work with rule-based fallback if no AI API key exists.

## Deferred by Default

- Billing
- Stripe
- Slack/HubSpot/Google Sheets integrations
- ClickHouse
- Server-side DuckDB API
- Browser DuckDB explorer
- Parquet compaction job
- Session replay
- Heatmaps
- Webhook delivery dashboard
