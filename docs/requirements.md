# docs/requirements.md

# YYBC GrowthOS Lite MVP Requirements

## 1. Product Summary

YYBC GrowthOS Lite is a lightweight website growth analytics tool for B2B companies.

A customer installs one JavaScript tag on their website. The product tracks privacy-safe behavioral events and shows actionable dashboards:

- Summary Dashboard
- CTA Analysis
- Form Analysis
- AI Weekly Reports
- Project Settings

The MVP must prioritize simple installation, privacy safety, and stable architecture over advanced analytics.

## 2. Target User

Primary user:

- B2B company operator
- website owner
- marketing staff
- web agency managing client websites

They want to know:

- how many visits occurred
- which CTA buttons were clicked
- where form engagement happened
- whether conversion attempts increased
- what to improve this week

## 3. Deployment Architecture

```txt
apps/web
  SvelteKit Admin UI
  Cloudflare Workers deploy
  ↓
apps/api
  Hono API Worker
  Better Auth
  Admin API
  Ingest API
  Queue Producer / Consumer
  ↓
Turso + Drizzle
  app DB + aggregate DB
  ↓
Cloudflare Queues
  event buffering
  ↓
Cloudflare R2
  raw event lake
```

## 4. Apps

### 4.1 `apps/web`

SvelteKit管理画面。

Required routes:

- `/`
- `/login`
- `/signup`
- `/dashboard`
- `/projects`
- `/projects/new`
- `/projects/[projectId]`
- `/projects/[projectId]/setup`
- `/projects/[projectId]/summary`
- `/projects/[projectId]/cta`
- `/projects/[projectId]/forms`
- `/projects/[projectId]/reports`
- `/projects/[projectId]/settings`

Responsibilities:

- render UI
- use API client for Hono API
- show empty/loading/error states
- provide JS tag copy UI
- never expose secrets

### 4.2 `apps/api`

Hono Cloudflare Worker。

Required route groups:

```txt
/auth/*
/v1/me
/v1/organizations
/v1/projects
/v1/projects/:projectId
/v1/projects/:projectId/sites
/v1/projects/:projectId/tracking-key
/v1/projects/:projectId/analytics/summary
/v1/projects/:projectId/analytics/cta
/v1/projects/:projectId/analytics/forms
/v1/projects/:projectId/reports/weekly
/ingest/v1/events
/tracker.js
/health
```

Responsibilities:

- Better Auth integration
- session validation
- tenant/project authorization
- Tracking Key generation and hash validation
- ingest event validation
- enqueue events
- queue consumer event persistence
- R2 writes
- Turso aggregate upsert
- analytics API responses

## 5. Authentication

Use Better Auth.

Auth should be owned by `apps/api`.

`apps/web` should call API auth endpoints and rely on API responses/session cookies.

Required:

- signup
- login
- logout
- current user endpoint
- organization creation for first-time users
- project access restricted by organization membership

## 6. Data Model

Use Turso + Drizzle.

Required business tables:

### `organizations`

- `id`
- `name`
- `slug`
- `created_at`
- `updated_at`

### `organization_members`

- `id`
- `organization_id`
- `user_id`
- `role` — `owner` / `admin` / `member`
- `created_at`

### `projects`

- `id`
- `organization_id`
- `name`
- `domain`
- `created_at`
- `updated_at`

### `sites`

- `id`
- `organization_id`
- `project_id`
- `name`
- `domain`
- `created_at`
- `updated_at`

### `tracking_keys`

- `id`
- `organization_id`
- `project_id`
- `site_id`
- `key_prefix`
- `key_hash`
- `status` — `active` / `revoked`
- `created_at`
- `revoked_at`

Rules:

- never store plaintext key
- show generated key only once
- lookup by hash

### `event_files`

- `id`
- `organization_id`
- `project_id`
- `site_id`
- `r2_key`
- `event_count`
- `from_ts`
- `to_ts`
- `created_at`

### `daily_metrics`

- `id`
- `organization_id`
- `project_id`
- `site_id`
- `date`
- `page_views`
- `cta_clicks`
- `form_starts`
- `form_submit_attempts`
- `conversions`
- `created_at`
- `updated_at`

### `hourly_metrics`

- `id`
- `organization_id`
- `project_id`
- `site_id`
- `date`
- `hour`
- `page_views`
- `cta_clicks`
- `form_starts`
- `form_submit_attempts`
- `conversions`
- `created_at`
- `updated_at`

### `cta_metrics_daily`

- `id`
- `organization_id`
- `project_id`
- `site_id`
- `date`
- `cta_id`
- `href_path`
- `clicks`
- `created_at`
- `updated_at`

### `form_metrics_daily`

- `id`
- `organization_id`
- `project_id`
- `site_id`
- `date`
- `form_id`
- `action_path`
- `starts`
- `submit_attempts`
- `created_at`
- `updated_at`

### `weekly_reports`

- `id`
- `organization_id`
- `project_id`
- `site_id`
- `week_start_date`
- `week_end_date`
- `summary`
- `insights_json`
- `recommendations_json`
- `provider` — `rule_based` / `ai`
- `created_at`

## 7. Tracking Event Schema

All events must be normalized server-side before enqueue.

### Common fields from tracker

```ts
type ClientEvent = {
	type: 'page_view' | 'cta_click' | 'form_start' | 'form_submit_attempt' | 'conversion';
	trackingKey: string;
	eventId: string;
	occurredAt: string;
	visitorId?: string;
	sessionId?: string;
	url: {
		origin?: string;
		path: string;
		utm?: {
			utm_source?: string;
			utm_medium?: string;
			utm_campaign?: string;
			utm_term?: string;
			utm_content?: string;
			utm_id?: string;
		};
	};
	referrer?: {
		origin?: string;
		path?: string;
	};
	data?: Record<string, unknown>;
};
```

### `page_view`

Allowed `data`:

```ts
{
}
```

Do not send page title by default.

### `cta_click`

Allowed `data`:

```ts
{
  ctaId?: string;
  tagName?: string;
  hrefPath?: string;
}
```

Do not send button text, link text, label text, or innerText.

### `form_start`

Allowed `data`:

```ts
{
  formId?: string;
  actionPath?: string;
}
```

### `form_submit_attempt`

Allowed `data`:

```ts
{
  formId?: string;
  actionPath?: string;
}
```

### `conversion`

Allowed `data`:

```ts
{
  conversionId?: string;
}
```

## 8. Privacy Requirements

The tracker must not collect:

- field values
- textarea values
- select values
- checkbox labels
- radio labels
- textContent
- innerText
- arbitrary URL query parameters
- full referrer query
- arbitrary DOM text

Allowed URL query parameters:

- `utm_source`
- `utm_medium`
- `utm_campaign`
- `utm_term`
- `utm_content`
- `utm_id`

## 9. Tracker Behavior

The tracker should:

- initialize once
- avoid duplicate listeners
- use `data-yybc-key`
- send initial `page_view`
- detect CTA click by `data-yybc-cta` or `data-yybc-cta-id`
- detect form interaction start without reading values
- detect form submit attempt without reading values
- support manual conversion call, e.g. `window.yybc.track('conversion', { conversionId: 'demo-request' })`
- prefer `sendBeacon`
- fallback to `fetch` with `keepalive`

Example install tag:

```html
<script async src="https://api.example.com/tracker.js" data-yybc-key="trk_live_xxx"></script>
```

## 10. Ingest API

Endpoint:

```txt
POST /ingest/v1/events
```

Required behavior:

1. parse JSON body
2. validate schema
3. hash `trackingKey`
4. find active key
5. resolve org/project/site
6. normalize event
7. enqueue to Cloudflare Queue
8. return `{ "ok": true }`

Do not write heavy analytics directly in the request path.

## 11. Queue Consumer

Required behavior:

1. receive event batch
2. group by org/project/site/date/hour
3. write NDJSON batch to R2
4. insert `event_files` record
5. upsert aggregate tables in Turso
6. ack processed messages

R2 path format:

```txt
raw/org_id=<orgId>/project_id=<projectId>/site_id=<siteId>/date=YYYY-MM-DD/hour=HH/batch=<timestamp>-<random>.ndjson
```

## 12. Analytics API

Use Turso aggregate tables for MVP dashboards.

### Summary

Endpoint:

```txt
GET /v1/projects/:projectId/analytics/summary?siteId=&from=&to=
```

Return:

- total page views
- total CTA clicks
- total form starts
- total form submit attempts
- total conversions
- conversion rate approximation
- daily trend

### CTA Analysis

Endpoint:

```txt
GET /v1/projects/:projectId/analytics/cta?siteId=&from=&to=
```

Return:

- CTA id
- href path
- clicks
- daily trend

### Form Analysis

Endpoint:

```txt
GET /v1/projects/:projectId/analytics/forms?siteId=&from=&to=
```

Return:

- form id
- action path
- starts
- submit attempts
- submit attempt rate

### Weekly Reports

Endpoint:

```txt
GET /v1/projects/:projectId/reports/weekly?siteId=&week=
POST /v1/projects/:projectId/reports/weekly
```

Required:

- work without external AI key
- generate rule-based Japanese summary
- save report to `weekly_reports`

## 13. DuckDB Compatibility

MVP dashboards use Turso aggregates.

R2 raw files must still be saved in a partitioned NDJSON format that is easy to query later with DuckDB.

README should include example queries conceptually, such as:

```sql
SELECT type, count(*)
FROM read_json_auto('raw/project_id=*/date=*/hour=*/*.ndjson')
GROUP BY type;
```

Do not expose arbitrary SQL query execution to customers in MVP.

## 14. UI Requirements

Use a clean SaaS dashboard UI.

Required pages:

### Dashboard / Project List

- list projects
- create project button
- empty state

### Project Setup

- show Tracking Key once after generation
- show copyable JS tag
- explain privacy-safe tracking

### Summary

- cards for PV, CTA clicks, form starts, submit attempts, conversions
- simple trend table or chart-ready data display

### CTA Analysis

- CTA table
- clicks by CTA
- empty state when no data

### Form Analysis

- forms table
- starts / submit attempts / rate
- empty state when no data

### AI Reports

- generate weekly report button
- report summary
- insights
- recommendations
- provider badge: `rule_based` or `ai`

### Settings

- project name/domain
- site name/domain
- tracking key status
- revoke key action

## 15. Environment Variables

Example variables:

### web

```txt
PUBLIC_API_BASE_URL=
PUBLIC_TRACKER_URL=
```

### api

```txt
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=
WEB_ORIGIN=
TURSO_DATABASE_URL=
TURSO_AUTH_TOKEN=
TRACKING_KEY_PEPPER=
AI_PROVIDER=rule_based
OPENAI_API_KEY=
```

Cloudflare bindings:

```txt
EVENTS_QUEUE
EVENTS_BUCKET
```

## 16. Out of Scope

Do not implement in MVP:

- billing
- Stripe
- HubSpot integration
- Slack integration
- Google Sheets integration
- public custom SQL explorer
- complex funnel builder
- heatmaps
- session replay
- ad blocker blocking
- webhook delivery dashboard
- team invitation flow beyond basic organization membership
- advanced RBAC
