# Security

## Privacy Rules

- Tracker JS must not read or send `input.value`, `textarea.value`, `select.value`, page text, cookies, localStorage, or sessionStorage.
- URL storage is limited to `origin`, `pathname`, and UTM parameters.
- Query parameters outside `utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, and `utm_content` are discarded.
- Hash fragments are discarded.
- CTA and form identifiers use hashed `id`, `name`, and selector seeds. `innerText` and `aria-label` are not collected.

## Server Rules

- Tinybird token is read only from private server/Worker env.
- Browser, tracker JS, and HTML must never include `TINYBIRD_TOKEN`.
- Resend API key is read only from private server/Worker env and is required for Better Auth email verification.
- Better Auth requires email verification before dashboard access; unverified users are redirected to the check-email flow.
- Tracking Keys are public installation keys, but the DB stores only SHA-256 hashes.
- Ingest rejects invalid Tracking Keys, disallowed origins, malformed events, and obvious PII-risk payloads.
- AI Reports use Cloudflare Workers AI with aggregate dashboard data only. Raw events are not sent to the model.
- Email notifications use aggregate metrics, AI report summaries, and metadata-only diagnostics. Raw events are not sent in email bodies.
- CTA/Form labels are user-entered display names for hashed identifiers. The app must not auto-collect CTA text, form text, `innerText`, or `aria-label` to create labels.

## MVP Non-goals

No session replay, heatmaps, A/B testing, ad integrations, CRM integrations, Stripe billing, independent tracker domain cloaking, or excessive obfuscation.
