import { describe, expect, it } from 'vitest';
import { buildAiReportAggregatePayload, isLikelyBotUserAgent, resolveDashboardRange, trackingDiagnosticStatusForMessage, type DashboardMetrics } from './growthos';

describe('dashboard range resolver', () => {
	const now = new Date('2026-06-07T14:30:15.000Z');

	it('resolves last 7 days as Tinybird DateTime strings', () => {
		expect(resolveDashboardRange('7d', now, 'UTC')).toMatchObject({
			dateFrom: '2026-05-31 14:30:15',
			dateTo: '2026-06-07 14:30:15',
			timezone: 'UTC'
		});
	});

	it('resolves today from UTC day start', () => {
		expect(resolveDashboardRange('today', now, 'UTC').dateFrom).toBe('2026-06-07 00:00:00');
	});

	it('resolves this_month and last_month without reading client state', () => {
		expect(resolveDashboardRange('this_month', now, 'UTC').dateFrom).toBe('2026-06-01 00:00:00');
		expect(resolveDashboardRange('last_month', now, 'UTC')).toMatchObject({
			dateFrom: '2026-05-01 00:00:00',
			dateTo: '2026-05-31 23:59:59'
		});
	});
});

describe('tracking diagnostic status mapper', () => {
	it('maps ingest validation messages to metadata-only diagnostic statuses', () => {
		expect(trackingDiagnosticStatusForMessage('Invalid tracking key')).toBe('rejected_invalid_key');
		expect(trackingDiagnosticStatusForMessage('Origin is not allowed')).toBe('rejected_origin');
		expect(trackingDiagnosticStatusForMessage('Invalid event payload')).toBe('rejected_payload');
	});
});

describe('ingest abuse helpers', () => {
	it('identifies obvious bot or script traffic without reading request payloads', () => {
		expect(isLikelyBotUserAgent('Googlebot/2.1')).toBe(true);
		expect(isLikelyBotUserAgent('curl/8.0')).toBe(true);
		expect(isLikelyBotUserAgent('Mozilla/5.0 AppleWebKit Safari/605.1.15')).toBe(false);
	});
});

describe('AI report aggregate payload', () => {
	it('uses a fixed aggregate-only schema without raw event or browser storage fields', () => {
		const metrics: DashboardMetrics = {
			range: '7d',
			summary: {
				pv: 100,
				ctaClicks: 12,
				cv: 4,
				cvr: 0.04,
				weekOverWeek: 0,
				aiSummary: 'server-only summary'
			},
			pages: [{ path: '/', pv: 100, cv: 4, cvr: 0.04 }],
			cta: [{ id: 'hash_cta', label: 'hash_cta', clicks: 12, rate: 0.12, delta: 0 }],
			forms: [{ id: 'hash_form', label: 'hash_form', views: 30, starts: 20, focuses: 40, submits: 6, conversions: 4 }]
		};

		const payload = buildAiReportAggregatePayload(metrics);
		const serialized = JSON.stringify(payload);

		expect(Object.keys(payload).sort()).toEqual(['cta', 'forms', 'pages', 'range', 'summary', 'version']);
		expect(Object.keys(payload.summary).sort()).toEqual(['ctaClicks', 'cv', 'cvr', 'pv', 'weekOverWeek']);
		expect(serialized).not.toMatch(/raw|event_id|visitor_id|session_id|input|textarea|select|innerText|cookie|localStorage|sessionStorage/i);
	});
});
