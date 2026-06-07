# YYBC GrowthOS Lite

MVP for a B2B conversion-improvement analytics SaaS. The app issues one JS tag, ingests PV / CTA / form / CV events through the Cloudflare Worker runtime, and shows Summary, CTA Analysis, Form Analysis, AI Reports, and Project Settings.

## Stack

- pnpm
- SvelteKit
- Tailwind CSS + shadcn-svelte
- Cloudflare adapter / Workers runtime
- Turso + Drizzle
- Better Auth
- Resend for Better Auth email verification
- Tinybird via server-side ingest only
- Cloudflare Workers AI for AI Reports

## Local Setup

```sh
pnpm install
cp .env.example .env
pnpm db:push
pnpm dev
```

For local development, `.env.example` uses `DATABASE_URL=file:local.db`. Production should use Turso credentials.

## Environment Variables

- `ORIGIN`: dashboard origin, such as `http://localhost:5173`.
- `TRACKER_ORIGIN`: origin used in issued script tags.
- `DATABASE_URL`: Turso/libsql URL or `file:local.db`.
- `DATABASE_AUTH_TOKEN`: Turso auth token. Empty is acceptable for local file DB.
- `BETTER_AUTH_SECRET`: high-entropy auth secret.
- `RESEND_API_KEY`: Resend API key for verification emails.
- `RESEND_FROM_EMAIL`: verified sender address, such as `YYBC GrowthOS Lite <onboarding@example.com>`.
- `TINYBIRD_EVENTS_URL`: Tinybird Events API endpoint.
- `TINYBIRD_TOKEN`: server-side write token. Never expose it to browser code.
- `TINYBIRD_QUERY_CACHE_SECONDS`: server-side dashboard aggregate cache TTL. Defaults to `300`.
- `TINYBIRD_EMPTY_ON_QUERY_ERROR`: set `false` to fail dashboard requests instead of showing an empty Tinybird-unavailable state.
- `TINYBIRD_QUERY_DISABLED`: emergency switch to stop dashboard/AI/notification Tinybird pipe queries.
- `TINYBIRD_INGEST_DISABLED`: emergency switch to accept valid `/e` events but skip Tinybird ingest and record diagnostics as skipped.
- `AI_MODEL`: Cloudflare Workers AI model name for AI Reports. The app uses the `AI` binding from `wrangler.jsonc` and falls back to aggregate mock generation when the binding is unavailable locally.
- `CRON_SECRET`: bearer secret for `POST /api/notifications/run`.
- `NOTIFICATION_WEEKLY_REPORTS`: set `false` to disable weekly AI report emails.
- `NOTIFICATION_TRACKING_STOP_HOURS`: hours without an accepted event before tracking stopped email.
- `INGEST_MAX_PAYLOAD_BYTES`, `INGEST_MAX_EVENTS`, `INGEST_RATE_LIMIT_PER_MINUTE`: `/e` abuse limits.

## Database

```sh
pnpm db:generate
pnpm db:migrate
pnpm db:push
```

See `docs/db.md` for table scope.

## Tinybird

Validate and deploy analytics resources:

```sh
pnpm exec tinybird build --dry-run
pnpm exec tinybird deploy
```

The required resources are `raw_events`, `dashboard_summary`, `dashboard_pages`, `dashboard_cta`, and `dashboard_forms`.

If Tinybird limits are reached, set `TINYBIRD_QUERY_DISABLED=true` to stop read queries immediately. If write limits are also affected, set `TINYBIRD_INGEST_DISABLED=true`; `/e` will continue validating events and writing metadata-only diagnostics, but it will not send events to Tinybird until the flag is cleared.

## Privacy and Security

The tracker does not collect input values, textarea values, select values, page text, cookies, localStorage, or sessionStorage. URL query storage is limited to UTM parameters. Tinybird token is used only on the server/Worker side. Tracking Keys are hashed before storage.

See `docs/security.md` for the acceptance rules.

## Tracker Installation

Create a project from `/dashboard/projects/new`, then install the issued script tag on the measured site.

Direct HTML install:

```html
<script async src="https://your-growthos-origin.example/t.js" data-key="gos_xxxxx"></script>
```

Place it before `</head>` or near the end of `<body>`. The tracker sends `page_view`, `cta_click`, `form_view`, `form_start`, `field_focus`, `submit_attempt`, and explicit `conversion/custom_event` events without collecting form values or page text.

Google Tag Manager install:

1. Open the target GTM container.
2. Create a new Tag.
3. Choose `Custom HTML`.
4. Paste the issued GrowthOS script tag:

```html
<script async src="https://your-growthos-origin.example/t.js" data-key="gos_xxxxx"></script>
```

5. Set the trigger to `All Pages`.
6. Save and publish the container.
7. Open the site and confirm events in GrowthOS Summary.

Optional GTM conversion tag:

Create a second `Custom HTML` tag for a thank-you page or other conversion trigger:

```html
<script>
  window.growthos && window.growthos.track('conversion', { custom_event_name: 'thank_you' });
</script>
```

Use GTM tag sequencing so the GrowthOS base tag fires before this conversion tag. Do not pass form values, email addresses, phone numbers, page text, cookies, `localStorage`, or `sessionStorage` into `window.growthos.track()`.

## Deployment

Build for Cloudflare:

```sh
pnpm build
pnpm preview
```

Deploy with the repository's Cloudflare workflow or Wrangler after configuring production environment variables, secrets, and the Workers AI binding. Store `TINYBIRD_TOKEN`, `BETTER_AUTH_SECRET`, `RESEND_API_KEY`, and Turso credentials as deployment secrets.

## Notifications

Run production email notifications from a trusted cron:

```sh
curl -X POST "$ORIGIN/api/notifications/run" \
  -H "Authorization: Bearer $CRON_SECRET"
```

The runner sends weekly AI report emails, tracking stopped alerts, CVR drop alerts, and form drop-off alerts. It uses aggregate metrics and diagnostics only.

See `docs/operations.md` for preview/production separation, migration, Tinybird deploy, Workers AI binding, and monitoring checks.
