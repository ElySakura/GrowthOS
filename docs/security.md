# Security

## Privacy Rules

- Tracker JS must not read or send `input.value`, `textarea.value`, `select.value`, contenteditable text, page text, cookies, localStorage, or sessionStorage.
- URL storage is limited to `origin`, `pathname`, and UTM parameters.
- Query parameters outside `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, and `utm_id` are discarded.
- Hash fragments are discarded.
- CTA events may send stable `data-yybc-cta` / `data-yybc-cta-id`, tag name, and sanitized href path only.
- Form events may send stable form id and sanitized action path only.
- `innerText`, `textContent`, labels, placeholders, and `aria-label` are not collected.

## Server Rules

- Turso tokens, R2 bindings, Queue bindings, Better Auth secret, tracking key pepper, and AI keys stay server-side.
- Browser, tracker JS, and HTML must never include Turso credentials, R2 credentials, Queue binding details, Better Auth secret, or `TRACKING_KEY_PEPPER`.
- Tracking Keys are public installation keys, but the DB stores only `key_prefix` and SHA-256 `key_hash` with server-side pepper.
- Tracking Key plaintext is shown only once at generation time.
- Ingest validates event schema and tracking key before enqueue.
- Admin API routes enforce Better Auth session authentication and organization membership.
- Queue consumer writes raw NDJSON to private R2 and updates Turso aggregate tables.
- AI Weekly Reports use aggregate metrics and rule-based generation by default. Raw events are not sent to reports.

## MVP Non-goals

No session replay, heatmaps, A/B testing, ad integrations, CRM integrations, Stripe billing, independent tracker domain cloaking, public SQL explorer, or excessive obfuscation.
