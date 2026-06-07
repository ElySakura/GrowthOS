# Database

YYBC GrowthOS Lite MVP uses Turso with Drizzle ORM.

## App Tables

- `user`, `session`, `account`, `verification`: Better Auth tables.
- `organizations`: signup-time company container.
- `organization_members`: user to organization membership.
- `projects`: measured B2B sites with `site_url` and `allowed_domains`.
- `tracking_keys`: stores only `key_hash`, `key_prefix`, and status. Raw keys are shown only at issuance/regeneration.
- `conversion_rules`: MVP conversion definition, primarily URL arrival such as `/thanks`.
- `ai_reports`: weekly and manual reports generated from aggregate data.
- `cta_labels`, `form_labels`: optional display labels for hashed identifiers.
- `audit_logs`: metadata-only operation records.

## Commands

```sh
pnpm db:generate
pnpm db:migrate
pnpm db:push
```

Use `DATABASE_URL=file:local.db` for local MVP development. Use Turso `libsql://...` plus `DATABASE_AUTH_TOKEN` for production.
