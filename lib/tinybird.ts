/**
 * Tinybird Definitions
 *
 * Server-side analytics schema and endpoint pipes for YYBC GrowthOS Lite.
 * Do not import the Tinybird client from browser code.
 */

import {
	defineDatasource,
	defineEndpoint,
	Tinybird,
	node,
	t,
	p,
	engine,
	type InferRow,
	type InferParams,
	type InferOutputRow
} from '@tinybirdco/sdk';

const dashboardFilters = `
	project_id = {{String(project_id)}}
	AND organization_id = {{String(organization_id)}}
	AND timestamp >= {{DateTime(date_from)}}
	AND timestamp <= {{DateTime(date_to)}}
	AND (
		{{String(page_origin, '', required=False)}} = ''
		OR page_origin = {{String(page_origin, '', required=False)}}
	)
`;

export const rawEvents = defineDatasource('raw_events', {
	description: 'Privacy-safe GrowthOS tracking events accepted by /e',
	schema: {
		event_id: t.uuid(),
		project_id: t.string(),
		organization_id: t.string(),
		tracking_key_id: t.string(),
		event_type: t.string().lowCardinality(),
		timestamp: t.dateTime64(3),
		created_at: t.dateTime64(3),
		visitor_id: t.string(),
		session_id: t.string(),
		page_origin: t.string().lowCardinality(),
		page_path: t.string(),
		referrer_domain: t.string().lowCardinality().nullable(),
		utm_source: t.string().lowCardinality().nullable(),
		utm_medium: t.string().lowCardinality().nullable(),
		utm_campaign: t.string().nullable(),
		utm_term: t.string().nullable(),
		utm_content: t.string().nullable(),
		device_type: t.string().lowCardinality().nullable(),
		browser: t.string().lowCardinality().nullable(),
		os: t.string().lowCardinality().nullable(),
		country: t.string().lowCardinality().nullable(),
		element_tag: t.string().lowCardinality().nullable(),
		element_role: t.string().lowCardinality().nullable(),
		element_id_hash: t.string().nullable(),
		element_name_hash: t.string().nullable(),
		element_selector_hash: t.string().nullable(),
		form_id_hash: t.string().nullable(),
		form_name_hash: t.string().nullable(),
		field_name_hash: t.string().nullable(),
		field_type: t.string().lowCardinality().nullable(),
		custom_event_name: t.string().lowCardinality().nullable(),
		user_agent_hash: t.string().nullable()
	},
	engine: engine.mergeTree({
		sortingKey: ['project_id', 'event_type', 'timestamp'],
		partitionKey: 'toYYYYMM(timestamp)',
		ttl: 'toDateTime(timestamp) + INTERVAL 90 DAY'
	})
});

export type RawEventsRow = InferRow<typeof rawEvents>;

const dashboardParams = {
	project_id: p.string(),
	organization_id: p.string(),
	date_from: p.dateTime(),
	date_to: p.dateTime(),
	page_origin: p.string().optional(''),
	timezone: p.string().optional('UTC')
};

export const dashboardSummary = defineEndpoint('dashboard_summary', {
	description: 'Summary metrics for a project and period',
	params: dashboardParams,
	nodes: [
		node({
			name: 'endpoint',
			sql: `
				SELECT
					countIf(event_type = 'page_view') AS pv,
					countIf(event_type = 'cta_click') AS cta_clicks,
					countIf(event_type = 'conversion') AS cv,
					if(pv = 0, 0.0, cv / pv) AS cvr,
					countIf(event_type = 'form_view') AS form_views,
					countIf(event_type = 'form_start') AS form_starts,
					countIf(event_type = 'submit_attempt') AS submit_attempts,
					max(timestamp) AS last_event_at
				FROM raw_events
				WHERE ${dashboardFilters}
			`
		})
	],
	output: {
		pv: t.uint64(),
		cta_clicks: t.uint64(),
		cv: t.uint64(),
		cvr: t.float64(),
		form_views: t.uint64(),
		form_starts: t.uint64(),
		submit_attempts: t.uint64(),
		last_event_at: t.dateTime64(3).nullable()
	}
});

export const dashboardPages = defineEndpoint('dashboard_pages', {
	description: 'Page-level PV, conversion, and CVR metrics',
	params: { ...dashboardParams, limit: p.int32().optional(20) },
	nodes: [
		node({
			name: 'endpoint',
			sql: `
				SELECT
					page_path AS path,
					countIf(event_type = 'page_view') AS pv,
					countIf(event_type = 'conversion') AS cv,
					if(pv = 0, 0.0, cv / pv) AS cvr
				FROM raw_events
				WHERE ${dashboardFilters}
				GROUP BY page_path
				ORDER BY pv DESC
				LIMIT {{Int32(limit, 20)}}
			`
		})
	],
	output: {
		path: t.string(),
		pv: t.uint64(),
		cv: t.uint64(),
		cvr: t.float64()
	}
});

export const dashboardCta = defineEndpoint('dashboard_cta', {
	description: 'CTA click ranking for hashed CTA identifiers',
	params: { ...dashboardParams, limit: p.int32().optional(20) },
	nodes: [
		node({
			name: 'endpoint',
			sql: `
				WITH (
					SELECT countIf(event_type = 'page_view')
					FROM raw_events
					WHERE ${dashboardFilters}
				) AS page_views
				SELECT
					coalesce(
						nullIf(element_selector_hash, ''),
						nullIf(element_id_hash, ''),
						nullIf(element_name_hash, ''),
						'unknown'
					) AS id,
					id AS label,
					count() AS clicks,
					if(page_views = 0, 0.0, clicks / page_views) AS rate,
					0.0 AS delta
				FROM raw_events
				WHERE ${dashboardFilters}
					AND event_type = 'cta_click'
				GROUP BY id
				ORDER BY clicks DESC
				LIMIT {{Int32(limit, 20)}}
			`
		})
	],
	output: {
		id: t.string(),
		label: t.string(),
		clicks: t.uint64(),
		rate: t.float64(),
		delta: t.float64()
	}
});

export const dashboardForms = defineEndpoint('dashboard_forms', {
	description: 'Form funnel metrics for hashed form identifiers',
	params: { ...dashboardParams, limit: p.int32().optional(20) },
	nodes: [
		node({
			name: 'endpoint',
			sql: `
				SELECT
					coalesce(nullIf(form_id_hash, ''), nullIf(form_name_hash, ''), 'unknown') AS id,
					id AS label,
					countIf(event_type = 'form_view') AS views,
					countIf(event_type = 'form_start') AS starts,
					countIf(event_type = 'field_focus') AS focuses,
					countIf(event_type = 'submit_attempt') AS submits,
					countIf(event_type = 'conversion') AS conversions
				FROM raw_events
				WHERE ${dashboardFilters}
					AND event_type IN ('form_view', 'form_start', 'field_focus', 'submit_attempt', 'conversion')
				GROUP BY id
				ORDER BY views DESC, starts DESC
				LIMIT {{Int32(limit, 20)}}
			`
		})
	],
	output: {
		id: t.string(),
		label: t.string(),
		views: t.uint64(),
		starts: t.uint64(),
		focuses: t.uint64(),
		submits: t.uint64(),
		conversions: t.uint64()
	}
});

export type DashboardSummaryParams = InferParams<typeof dashboardSummary>;
export type DashboardSummaryOutput = InferOutputRow<typeof dashboardSummary>;
export type DashboardPagesParams = InferParams<typeof dashboardPages>;
export type DashboardPagesOutput = InferOutputRow<typeof dashboardPages>;
export type DashboardCtaParams = InferParams<typeof dashboardCta>;
export type DashboardCtaOutput = InferOutputRow<typeof dashboardCta>;
export type DashboardFormsParams = InferParams<typeof dashboardForms>;
export type DashboardFormsOutput = InferOutputRow<typeof dashboardForms>;

export const tinybird = new Tinybird({
	datasources: { rawEvents },
	pipes: { dashboardSummary, dashboardPages, dashboardCta, dashboardForms }
});
