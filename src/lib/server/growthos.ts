import { dev } from '$app/environment';
import { and, desc, eq } from 'drizzle-orm';
import { env } from '$env/dynamic/private';
import { db } from '$lib/server/db';
import {
	aiReports,
	auditLogs,
	conversionRules,
	ctaLabels,
	formLabels,
	notificationSettings,
	organizationMembers,
	organizations,
	projects,
	session,
	trackingDiagnostics,
	trackingKeys,
	user
} from '$lib/server/db/schema';
import { generateTrackingKey, sha256Hex, shortKeyPrefix, timingSafeEqualHex } from '$lib/server/crypto';
import { sendNotificationEmail } from '$lib/server/email';
import { sanitizeIncomingEvent, type IncomingEvent, type SanitizedEvent } from '$lib/server/privacy';

export type ProjectWithKey = typeof projects.$inferSelect & {
	trackingKeys?: Array<typeof trackingKeys.$inferSelect>;
	activeKey?: typeof trackingKeys.$inferSelect;
};
export { shortKeyPrefix };

export type DashboardMetrics = {
	range: string;
	summary: {
		pv: number;
		ctaClicks: number;
		cv: number;
		cvr: number;
		weekOverWeek: number;
		aiSummary: string;
	};
	pages: Array<{ path: string; pv: number; cv: number; cvr: number }>;
	cta: Array<{ id: string; label: string; clicks: number; rate: number; delta: number }>;
	forms: Array<{ id: string; label: string; views: number; starts: number; focuses: number; submits: number; conversions: number }>;
};

export type DashboardFilters = {
	range: string;
	dateFrom?: string;
	dateTo?: string;
	domain?: string;
	timezone?: string;
};

export type ProjectNotificationSettings = typeof notificationSettings.$inferSelect;

export const AI_REPORT_PROMPT_VERSION = 'growthos-ai-report-v1';

export type AiReportAggregatePayload = {
	version: typeof AI_REPORT_PROMPT_VERSION;
	range: string;
	summary: Pick<DashboardMetrics['summary'], 'pv' | 'ctaClicks' | 'cv' | 'cvr' | 'weekOverWeek'>;
	pages: DashboardMetrics['pages'];
	cta: DashboardMetrics['cta'];
	forms: DashboardMetrics['forms'];
};

export type TrackingDiagnosticStatus =
	| 'accepted'
	| 'rejected_invalid_key'
	| 'rejected_origin'
	| 'rejected_payload'
	| 'rejected_pii'
	| 'tinybird_delivered'
	| 'tinybird_failed'
	| 'tinybird_skipped'
	| 'test_sent';

export type ProjectTrackingDiagnostics = {
	tagInstalled: boolean;
	lastEventAt: string | null;
	lastAnyEventAt: string | null;
	activeKeyPrefix: string | null;
	lastAcceptedKeyPrefix: string | null;
	staleKeyLastEventAt: string | null;
	hasStaleKeyActivity: boolean;
	invalidKeyCount: number;
	originMismatchCount: number;
	rejectedPayloadCount: number;
	tinybirdStatus: 'delivered' | 'failed' | 'skipped' | 'unknown';
	recent: Array<typeof trackingDiagnostics.$inferSelect>;
};

export type NotificationRunResult = {
	projectsChecked: number;
	emailsSent: number;
	failures: number;
	actions: string[];
};

type TinybirdQueryResult<T> = {
	data?: T[];
};

type TinybirdSummaryRow = {
	pv?: number;
	cta_clicks?: number;
	cv?: number;
	cvr?: number;
	form_views?: number;
	form_starts?: number;
	submit_attempts?: number;
	last_event_at?: string | null;
};

type TinybirdPageRow = { path?: string; pv?: number; cv?: number; cvr?: number };
type TinybirdCtaRow = { id?: string; label?: string; clicks?: number; rate?: number; delta?: number };
type TinybirdFormRow = {
	id?: string;
	label?: string;
	views?: number;
	starts?: number;
	focuses?: number;
	submits?: number;
	conversions?: number;
};

type DashboardMetricsCacheEntry = {
	expiresAt: number;
	value?: DashboardMetrics;
	promise?: Promise<DashboardMetrics>;
};

const dashboardMetricsCache = new Map<string, DashboardMetricsCacheEntry>();

export function parseAllowedDomains(siteUrl: string, rawDomains: string) {
	const domains = new Set<string>();
	try {
		domains.add(new URL(siteUrl).hostname.toLowerCase());
	} catch {
		// Form validation reports the invalid URL separately.
	}
	for (const value of rawDomains.split(/[\n,]/)) {
		const domain = value.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
		if (domain) domains.add(domain);
	}
	return [...domains];
}

export async function ensureOrganizationForUser(userId: string, companyName?: string) {
	const existing = await db.query.organizationMembers.findFirst({
		where: eq(organizationMembers.userId, userId),
		with: { organization: true }
	});
	if (existing?.organization) return existing.organization;

	const [authUser] = await db.select().from(user).where(eq(user.id, userId)).limit(1);
	const [organization] = await db
		.insert(organizations)
		.values({
			name: companyName || authUser?.name || 'Default Organization',
			ownerUserId: userId
		})
		.returning();
	await db.insert(organizationMembers).values({
		organizationId: organization.id,
		userId,
		role: 'owner'
	});
	return organization;
}

export async function getUserProjects(userId: string) {
	const memberships = await db.query.organizationMembers.findMany({
		where: eq(organizationMembers.userId, userId),
		with: { organization: { with: { projects: true } } }
	});
	return memberships.flatMap((membership) => membership.organization.projects);
}

export async function recordAuditLog(input: {
	userId?: string | null;
	organizationId?: string | null;
	projectId?: string | null;
	action: string;
	metadata?: Record<string, string | number | boolean | null>;
}) {
	try {
		await db.insert(auditLogs).values({
			userId: input.userId ?? null,
			organizationId: input.organizationId ?? null,
			projectId: input.projectId ?? null,
			action: input.action,
			metadata: input.metadata ?? {}
		});
	} catch (error) {
		console.error(
			JSON.stringify({
				type: 'audit_log_write_failed',
				action: input.action,
				error: error instanceof Error ? error.message : 'unknown'
			})
		);
	}
}

export async function getProjectForUser(userId: string, projectId: string): Promise<ProjectWithKey | null> {
	const memberships = await db.query.organizationMembers.findMany({
		where: eq(organizationMembers.userId, userId)
	});
	const organizationIds = new Set(memberships.map((membership) => membership.organizationId));
	const project = await db.query.projects.findFirst({
		where: eq(projects.id, projectId),
		with: { trackingKeys: true }
	});
	if (!project || !organizationIds.has(project.organizationId)) return null;
	return {
		...project,
		activeKey: project.trackingKeys.find((key) => key.status === 'active')
	};
}

export async function createProjectForUser(input: {
	userId: string;
	companyName?: string;
	name: string;
	siteUrl: string;
	allowedDomains: string;
	conversionPath: string;
}) {
	const organization = await ensureOrganizationForUser(input.userId, input.companyName);
	const domains = parseAllowedDomains(input.siteUrl, input.allowedDomains);
	if (domains.length === 0) throw new Error('Allowed domain is required');
	const url = new URL(input.siteUrl);
	const key = generateTrackingKey();
	const keyHash = await sha256Hex(key);

	const [project] = await db
		.insert(projects)
		.values({
			organizationId: organization.id,
			name: input.name,
			siteUrl: url.toString(),
			allowedDomains: domains
		})
		.returning();
	await db.insert(trackingKeys).values({
		projectId: project.id,
		keyHash,
		keyPrefix: shortKeyPrefix(key)
	});
	await db.insert(conversionRules).values({
		projectId: project.id,
		type: 'url',
		value: input.conversionPath || '/thanks'
	});

	return { project, organization, key, tag: buildTag(key) };
}

export async function regenerateTrackingKey(userId: string, projectId: string) {
	const project = await getProjectForUser(userId, projectId);
	if (!project) throw new Error('Project not found');
	await db
		.update(trackingKeys)
		.set({ status: 'revoked', revokedAt: new Date().toISOString() })
		.where(and(eq(trackingKeys.projectId, projectId), eq(trackingKeys.status, 'active')));

	const key = generateTrackingKey();
	await db.insert(trackingKeys).values({
		projectId,
		keyHash: await sha256Hex(key),
		keyPrefix: shortKeyPrefix(key)
	});
	return { project, key, keyPrefix: shortKeyPrefix(key), tag: buildTag(key) };
}

export function buildTag(key: string) {
	const trackerOrigin = env.TRACKER_ORIGIN || env.ORIGIN || 'https://track.yybc-growthos.com';
	return `<script async src="${trackerOrigin.replace(/\/$/, '')}/t.js" data-key="${key}"></script>`;
}

export async function verifyTrackingKey(rawKey: string) {
	const keyHash = await sha256Hex(rawKey);
	const candidates = await db.query.trackingKeys.findMany({
		where: eq(trackingKeys.status, 'active'),
		with: { project: true }
	});
	const matched = candidates.find((candidate) => timingSafeEqualHex(candidate.keyHash, keyHash));
	if (!matched) return null;
	return matched;
}

export function isAllowedOrigin(project: typeof projects.$inferSelect, request: Request, eventOrigin?: string) {
	const source = eventOrigin || request.headers.get('origin') || request.headers.get('referer') || '';
	try {
		const hostname = new URL(source).hostname.toLowerCase();
		return project.allowedDomains.includes(hostname);
	} catch {
		return false;
	}
}

export async function validateEvents(input: { key: string; events: IncomingEvent[]; request: Request }) {
	const key = await verifyTrackingKey(input.key);
	if (!key) return { ok: false as const, status: 401, message: 'Invalid tracking key' };
	if (!key.project) return { ok: false as const, status: 401, message: 'Missing project' };

	const sanitized: SanitizedEvent[] = [];
	for (const event of input.events) {
		const normalized = sanitizeIncomingEvent(event);
		if (!normalized) return { ok: false as const, status: 400, message: 'Invalid event payload', project: key.project, trackingKey: key };
		if (!isAllowedOrigin(key.project, input.request, normalized.page_origin)) {
			return { ok: false as const, status: 403, message: 'Origin is not allowed', project: key.project, trackingKey: key, pageOrigin: normalized.page_origin };
		}
		sanitized.push(normalized);
	}

	return {
		ok: true as const,
		project: key.project,
		trackingKey: key,
		events: sanitized.map((event) => ({
			...event,
			event_id: crypto.randomUUID(),
			project_id: key.project.id,
			organization_id: key.project.organizationId,
			tracking_key_id: key.id,
			created_at: new Date().toISOString()
		}))
	};
}

export async function recordTrackingDiagnostic(input: {
	status: TrackingDiagnosticStatus;
	reason: string;
	project?: typeof projects.$inferSelect | null;
	trackingKey?: typeof trackingKeys.$inferSelect | null;
	keyPrefix?: string | null;
	eventCount?: number;
	pageOrigin?: string | null;
	metadata?: Record<string, string | number | boolean | null>;
}) {
	try {
		await db.insert(trackingDiagnostics).values({
			organizationId: input.project?.organizationId ?? null,
			projectId: input.project?.id ?? null,
			trackingKeyId: input.trackingKey?.id ?? null,
			keyPrefix: input.keyPrefix ?? input.trackingKey?.keyPrefix ?? null,
			status: input.status,
			reason: input.reason,
			eventCount: input.eventCount ?? 0,
			pageOrigin: input.pageOrigin ?? null,
			metadata: input.metadata ?? {}
		});
	} catch (error) {
		console.error(
			JSON.stringify({
				type: 'tracking_diagnostic_write_failed',
				status: input.status,
				error: error instanceof Error ? error.message : 'unknown'
			})
		);
	}
}

export function trackingDiagnosticStatusForMessage(message: string): TrackingDiagnosticStatus {
	if (message === 'Invalid tracking key') return 'rejected_invalid_key';
	if (message === 'Origin is not allowed') return 'rejected_origin';
	return 'rejected_payload';
}

export function isLikelyBotUserAgent(userAgent: string | null) {
	return /(bot|crawler|spider|slurp|curl|wget|python-requests|httpclient|scrapy|headlesschrome)/i.test(userAgent || '');
}

export async function sendEventsToTinybird(events: Record<string, unknown>[]) {
	if (tinybirdIngestDisabled()) {
		return { delivered: false, reason: 'Tinybird ingest is disabled' };
	}

	const eventsUrl = tinybirdEventsUrl();
	if (!env.TINYBIRD_TOKEN || !eventsUrl) {
		return { delivered: false, reason: 'Tinybird env is not configured' };
	}

	const body = events.map((event) => JSON.stringify(event)).join('\n');
	const response = await fetch(eventsUrl, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/x-ndjson',
			Authorization: `Bearer ${env.TINYBIRD_TOKEN}`
		},
		body
	});
	if (!response.ok) {
		throw new Error(`Tinybird ingest failed: ${response.status}`);
	}
	return { delivered: true, reason: 'delivered' };
}

export function resolveDashboardRange(rangeOrFilters: string | DashboardFilters, now = new Date(), timezone = env.GROWTHOS_TIMEZONE || 'UTC') {
	const filters = typeof rangeOrFilters === 'string' ? { range: rangeOrFilters } : rangeOrFilters;
	const range = filters.range || '7d';
	const resolvedTimezone = filters.timezone || timezone;
	if (range === 'custom' && filters.dateFrom && filters.dateTo) {
		const start = parseDateInput(filters.dateFrom, false);
		const end = parseDateInput(filters.dateTo, true);
		if (start && end && start <= end) {
			return {
				dateFrom: toTinybirdDateTime(start),
				dateTo: toTinybirdDateTime(end),
				timezone: resolvedTimezone
			};
		}
	}

	const end = new Date(now);
	const start = new Date(now);
	const year = now.getUTCFullYear();
	const month = now.getUTCMonth();

	if (range === 'today') {
		start.setUTCHours(0, 0, 0, 0);
	} else if (range === 'this_month') {
		start.setTime(Date.UTC(year, month, 1, 0, 0, 0, 0));
	} else if (range === 'last_month') {
		start.setTime(Date.UTC(year, month - 1, 1, 0, 0, 0, 0));
		end.setTime(Date.UTC(year, month, 1, 0, 0, 0, 0) - 1000);
	} else {
		const days = range === '30d' ? 30 : 7;
		start.setUTCDate(start.getUTCDate() - days);
	}

	return {
		dateFrom: toTinybirdDateTime(start),
		dateTo: toTinybirdDateTime(end),
		timezone: resolvedTimezone
	};
}

function parseDateInput(value: string, endOfDay: boolean) {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
	const suffix = endOfDay ? 'T23:59:59.999Z' : 'T00:00:00.000Z';
	const date = new Date(`${value}${suffix}`);
	return Number.isNaN(date.getTime()) ? null : date;
}

function toTinybirdDateTime(date: Date) {
	return date.toISOString().replace('T', ' ').replace(/\.\d{3}Z$/, '');
}

export function normalizeDashboardFilters(params: URLSearchParams): DashboardFilters {
	const range = params.get('range') || '7d';
	const dateFrom = params.get('date_from') || undefined;
	const dateTo = params.get('date_to') || undefined;
	const domain = params.get('domain') || undefined;
	const timezone = params.get('timezone') || env.GROWTHOS_TIMEZONE || 'Asia/Tokyo';
	return { range, dateFrom, dateTo, domain, timezone };
}

export function serializeDashboardFilters(filters: DashboardFilters) {
	const params = new URLSearchParams();
	params.set('range', filters.range || '7d');
	if (filters.range === 'custom') {
		if (filters.dateFrom) params.set('date_from', filters.dateFrom);
		if (filters.dateTo) params.set('date_to', filters.dateTo);
	}
	if (filters.domain) params.set('domain', filters.domain);
	if (filters.timezone) params.set('timezone', filters.timezone);
	return params;
}

function domainToOrigin(domain?: string) {
	if (!domain) return '';
	try {
		if (domain.startsWith('http://') || domain.startsWith('https://')) return new URL(domain).origin;
		return new URL(`https://${domain}`).origin;
	} catch {
		return '';
	}
}

function fallbackDashboardMetrics(range: string): DashboardMetrics {
	return {
		range,
		summary: {
			pv: 12480,
			ctaClicks: 836,
			cv: 94,
			cvr: 0.0075,
			weekOverWeek: 0.12,
			aiSummary: 'CTAクリックは増加していますが、フォーム送信試行率に改善余地があります。'
		},
		pages: [
			{ path: '/', pv: 4820, cv: 31, cvr: 0.0064 },
			{ path: '/services', pv: 2910, cv: 27, cvr: 0.0093 },
			{ path: '/contact', pv: 1310, cv: 36, cvr: 0.0275 }
		],
		cta: [
			{ id: 'cta_primary', label: '無料相談CTA', clicks: 412, rate: 0.049, delta: 0.15 },
			{ id: 'cta_download', label: '資料請求CTA', clicks: 221, rate: 0.026, delta: -0.04 },
			{ id: 'cta_header', label: 'ヘッダーCTA', clicks: 203, rate: 0.024, delta: 0.08 }
		],
		forms: [
			{ id: 'contact', label: '問い合わせフォーム', views: 580, starts: 331, focuses: 944, submits: 91, conversions: 73 },
			{ id: 'download', label: '資料請求フォーム', views: 420, starts: 229, focuses: 603, submits: 62, conversions: 48 }
		]
	};
}

function emptyDashboardMetrics(range: string, reason = 'Tinybird query is unavailable'): DashboardMetrics {
	return {
		range,
		summary: {
			pv: 0,
			ctaClicks: 0,
			cv: 0,
			cvr: 0,
			weekOverWeek: 0,
			aiSummary: `${reason}。計測タグ、Tinybirdの利用上限、またはpipeの反映状態を確認してください。`
		},
		pages: [],
		cta: [],
		forms: []
	};
}

function hasTinybirdQueryConfig() {
	return Boolean(env.TINYBIRD_TOKEN && (env.TINYBIRD_URL || env.TINYBIRD_EVENTS_URL));
}

function allowDashboardFallback() {
	return dev || env.GROWTHOS_ALLOW_MOCK_METRICS === 'true';
}

function tinybirdQueryDisabled() {
	return env.TINYBIRD_QUERY_DISABLED === 'true' || env.TINYBIRD_QUERY_DISABLED === '1';
}

function tinybirdIngestDisabled() {
	return env.TINYBIRD_INGEST_DISABLED === 'true' || env.TINYBIRD_INGEST_DISABLED === '1';
}

function tinybirdEmptyOnQueryError() {
	return env.TINYBIRD_EMPTY_ON_QUERY_ERROR !== 'false';
}

function tinybirdQueryCacheMs() {
	const seconds = Number(env.TINYBIRD_QUERY_CACHE_SECONDS || 300);
	if (!Number.isFinite(seconds) || seconds < 0) return 300_000;
	return seconds * 1000;
}

function tinybirdBaseUrl() {
	if (env.TINYBIRD_URL) return env.TINYBIRD_URL.replace(/\/$/, '');
	if (!env.TINYBIRD_EVENTS_URL) return 'https://api.tinybird.co';
	return new URL(env.TINYBIRD_EVENTS_URL).origin;
}

function tinybirdEventsUrl() {
	if (env.TINYBIRD_EVENTS_URL) return env.TINYBIRD_EVENTS_URL;
	if (!env.TINYBIRD_URL) return '';
	const url = new URL('/v0/events', `${tinybirdBaseUrl()}/`);
	url.searchParams.set('name', 'raw_events');
	return url.toString();
}

async function queryTinybirdPipe<T>(pipeName: string, params: Record<string, string | number>) {
	const url = new URL(`/v0/pipes/${pipeName}.json`, `${tinybirdBaseUrl()}/`);
	for (const [key, value] of Object.entries(params)) {
		url.searchParams.set(key, String(value));
	}

	const response = await fetch(url, {
		headers: {
			Authorization: `Bearer ${env.TINYBIRD_TOKEN}`
		}
	});
	if (!response.ok) {
		throw new Error(`Tinybird pipe ${pipeName} failed: ${response.status}`);
	}

	const result = (await response.json()) as TinybirdQueryResult<T>;
	return Array.isArray(result.data) ? result.data : [];
}

function dashboardMetricsCacheKey(project: typeof projects.$inferSelect, filters: DashboardFilters) {
	const dateRange = resolveDashboardRange(filters);
	return JSON.stringify({
		projectId: project.id,
		organizationId: project.organizationId,
		range: filters.range || '7d',
		dateFrom: dateRange.dateFrom,
		dateTo: dateRange.dateTo,
		domain: domainToOrigin(filters.domain),
		timezone: dateRange.timezone
	});
}

async function queryDashboardMetricsFromTinybirdCached(project: typeof projects.$inferSelect, filters: DashboardFilters) {
	const cacheMs = tinybirdQueryCacheMs();
	if (cacheMs === 0) return queryDashboardMetricsFromTinybird(project, filters);

	const now = Date.now();
	const key = dashboardMetricsCacheKey(project, filters);
	const cached = dashboardMetricsCache.get(key);
	if (cached && cached.expiresAt > now) {
		if (cached.value) return cached.value;
		if (cached.promise) return cached.promise;
	}

	const promise = queryDashboardMetricsFromTinybird(project, filters)
		.then((metrics) => {
			dashboardMetricsCache.set(key, { expiresAt: Date.now() + cacheMs, value: metrics });
			return metrics;
		})
		.catch((error) => {
			dashboardMetricsCache.delete(key);
			throw error;
		});
	dashboardMetricsCache.set(key, { expiresAt: now + cacheMs, promise });
	return promise;
}

function metricNumber(value: unknown) {
	return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

function buildAggregateSummary(summary: DashboardMetrics['summary']) {
	if (summary.pv === 0) return '選択期間内のイベントはまだありません。タグ設置状況と送信状態を確認してください。';
	return `選択期間はPV ${summary.pv.toLocaleString()}、CTAクリック ${summary.ctaClicks.toLocaleString()}、CV ${summary.cv.toLocaleString()}、CVR ${(summary.cvr * 100).toFixed(2)}% です。`;
}

function sanitizeDisplayLabel(value: string) {
	return value.trim().replace(/\s+/g, ' ').slice(0, 80);
}

export async function getMetricLabels(projectId: string) {
	const [cta, forms] = await Promise.all([
		db.query.ctaLabels.findMany({ where: eq(ctaLabels.projectId, projectId) }),
		db.query.formLabels.findMany({ where: eq(formLabels.projectId, projectId) })
	]);
	return {
		cta: new Map(cta.map((label) => [label.elementSelectorHash, label.displayName])),
		forms: new Map(forms.map((label) => [label.fieldNameHash, label.displayName]))
	};
}

async function applyMetricLabels(projectId: string, metrics: DashboardMetrics): Promise<DashboardMetrics> {
	const labels = await getMetricLabels(projectId);
	return {
		...metrics,
		cta: metrics.cta.map((item) => ({ ...item, label: labels.cta.get(item.id) || item.label })),
		forms: metrics.forms.map((item) => ({ ...item, label: labels.forms.get(item.id) || item.label }))
	};
}

export async function saveCtaLabel(input: { userId: string; project: typeof projects.$inferSelect; id: string; displayName: string }) {
	const displayName = sanitizeDisplayLabel(input.displayName);
	if (!input.id || input.id === 'unknown') throw new Error('CTA id is required');
	if (!displayName) {
		const existing = await db.query.ctaLabels.findFirst({
			where: and(eq(ctaLabels.projectId, input.project.id), eq(ctaLabels.elementSelectorHash, input.id))
		});
		if (existing) {
			await db.delete(ctaLabels).where(and(eq(ctaLabels.projectId, input.project.id), eq(ctaLabels.elementSelectorHash, input.id)));
		}
	} else {
		await db
			.insert(ctaLabels)
			.values({
				projectId: input.project.id,
				elementSelectorHash: input.id,
				displayName,
				updatedAt: new Date().toISOString()
			})
			.onConflictDoUpdate({
				target: [ctaLabels.projectId, ctaLabels.elementSelectorHash],
				set: { displayName, updatedAt: new Date().toISOString() }
			});
	}
	await recordAuditLog({
		userId: input.userId,
		organizationId: input.project.organizationId,
		projectId: input.project.id,
		action: displayName ? 'label.cta_saved' : 'label.cta_cleared',
		metadata: { hash: input.id }
	});
}

export async function saveFormLabel(input: { userId: string; project: typeof projects.$inferSelect; id: string; displayName: string }) {
	const displayName = sanitizeDisplayLabel(input.displayName);
	if (!input.id || input.id === 'unknown') throw new Error('Form id is required');
	if (!displayName) {
		const existing = await db.query.formLabels.findFirst({
			where: and(eq(formLabels.projectId, input.project.id), eq(formLabels.fieldNameHash, input.id))
		});
		if (existing) {
			await db.delete(formLabels).where(and(eq(formLabels.projectId, input.project.id), eq(formLabels.fieldNameHash, input.id)));
		}
	} else {
		await db
			.insert(formLabels)
			.values({
				projectId: input.project.id,
				fieldNameHash: input.id,
				displayName,
				updatedAt: new Date().toISOString()
			})
			.onConflictDoUpdate({
				target: [formLabels.projectId, formLabels.fieldNameHash],
				set: { displayName, updatedAt: new Date().toISOString() }
			});
	}
	await recordAuditLog({
		userId: input.userId,
		organizationId: input.project.organizationId,
		projectId: input.project.id,
		action: displayName ? 'label.form_saved' : 'label.form_cleared',
		metadata: { hash: input.id }
	});
}

export async function getProjectNotificationSettings(projectId: string) {
	const existing = await db.query.notificationSettings.findFirst({ where: eq(notificationSettings.projectId, projectId) });
	if (existing) return existing;
	const [created] = await db
		.insert(notificationSettings)
		.values({ projectId })
		.returning();
	return created;
}

function boolFromForm(form: FormData, key: string) {
	return form.get(key) === 'on';
}

function intFromForm(form: FormData, key: string, fallback: number, min: number, max: number) {
	const value = Number(form.get(key)?.toString() ?? fallback);
	if (!Number.isFinite(value)) return fallback;
	return Math.min(max, Math.max(min, Math.round(value)));
}

function ratioFromForm(form: FormData, key: string, fallback: number) {
	const value = Number(form.get(key)?.toString() ?? fallback);
	if (!Number.isFinite(value)) return String(fallback);
	return String(Math.min(1, Math.max(0.05, value)));
}

export async function updateProjectNotificationSettings(input: { userId: string; project: typeof projects.$inferSelect; form: FormData }) {
	const values = {
		projectId: input.project.id,
		weeklyReports: boolFromForm(input.form, 'weeklyReports'),
		trackingStopped: boolFromForm(input.form, 'trackingStopped'),
		cvrDrop: boolFromForm(input.form, 'cvrDrop'),
		formDropoff: boolFromForm(input.form, 'formDropoff'),
		trackingStoppedHours: intFromForm(input.form, 'trackingStoppedHours', 24, 1, 168),
		minBaselinePv: intFromForm(input.form, 'minBaselinePv', 100, 1, 1000000),
		minCurrentPv: intFromForm(input.form, 'minCurrentPv', 30, 1, 1000000),
		cvrDropRatio: ratioFromForm(input.form, 'cvrDropRatio', 0.5),
		updatedAt: new Date().toISOString()
	};
	await db
		.insert(notificationSettings)
		.values(values)
		.onConflictDoUpdate({
			target: notificationSettings.projectId,
			set: values
		});
	await recordAuditLog({
		userId: input.userId,
		organizationId: input.project.organizationId,
		projectId: input.project.id,
		action: 'notification.settings_updated',
		metadata: {
			weekly_reports: values.weeklyReports,
			tracking_stopped: values.trackingStopped,
			cvr_drop: values.cvrDrop,
			form_dropoff: values.formDropoff
		}
	});
	return getProjectNotificationSettings(input.project.id);
}

async function queryDashboardMetricsFromTinybird(project: typeof projects.$inferSelect, filters: DashboardFilters): Promise<DashboardMetrics> {
	const dateRange = resolveDashboardRange(filters);
	const params = {
		project_id: project.id,
		organization_id: project.organizationId,
		date_from: dateRange.dateFrom,
		date_to: dateRange.dateTo,
		page_origin: domainToOrigin(filters.domain),
		timezone: dateRange.timezone
	};

	const [summaryRows, pageRows, ctaRows, formRows] = await Promise.all([
		queryTinybirdPipe<TinybirdSummaryRow>('dashboard_summary', params),
		queryTinybirdPipe<TinybirdPageRow>('dashboard_pages', { ...params, limit: 20 }),
		queryTinybirdPipe<TinybirdCtaRow>('dashboard_cta', { ...params, limit: 20 }),
		queryTinybirdPipe<TinybirdFormRow>('dashboard_forms', { ...params, limit: 20 })
	]);

	const summaryRow = summaryRows[0] ?? {};
	const summary: DashboardMetrics['summary'] = {
		pv: metricNumber(summaryRow.pv),
		ctaClicks: metricNumber(summaryRow.cta_clicks),
		cv: metricNumber(summaryRow.cv),
		cvr: metricNumber(summaryRow.cvr),
		weekOverWeek: 0,
		aiSummary: ''
	};
	summary.aiSummary = buildAggregateSummary(summary);

	return {
		range: filters.range,
		summary,
		pages: pageRows.map((row) => ({
			path: row.path || '/',
			pv: metricNumber(row.pv),
			cv: metricNumber(row.cv),
			cvr: metricNumber(row.cvr)
		})),
		cta: ctaRows.map((row) => {
			const id = row.id || 'unknown';
			return {
				id,
				label: row.label || id,
				clicks: metricNumber(row.clicks),
				rate: metricNumber(row.rate),
				delta: metricNumber(row.delta)
			};
		}),
		forms: formRows.map((row) => {
			const id = row.id || 'unknown';
			return {
				id,
				label: row.label || id,
				views: metricNumber(row.views),
				starts: metricNumber(row.starts),
				focuses: metricNumber(row.focuses),
				submits: metricNumber(row.submits),
				conversions: metricNumber(row.conversions)
			};
		})
	};
}

export async function getDashboardMetrics(projectId: string, filtersOrRange: DashboardFilters | string = '7d'): Promise<DashboardMetrics> {
	const project = await db.query.projects.findFirst({ where: eq(projects.id, projectId) });
	if (!project) throw new Error('Project not found');
	const filters = typeof filtersOrRange === 'string' ? { range: filtersOrRange } : filtersOrRange;

	if (tinybirdQueryDisabled()) {
		return applyMetricLabels(project.id, emptyDashboardMetrics(filters.range, 'Tinybird query is paused'));
	}

	if (!hasTinybirdQueryConfig()) {
		if (allowDashboardFallback()) return applyMetricLabels(project.id, fallbackDashboardMetrics(filters.range));
		if (tinybirdEmptyOnQueryError()) return applyMetricLabels(project.id, emptyDashboardMetrics(filters.range, 'Tinybird query env is not configured'));
		throw new Error('Tinybird query env is not configured');
	}

	try {
		return await applyMetricLabels(project.id, await queryDashboardMetricsFromTinybirdCached(project, filters));
	} catch (error) {
		console.error(
			JSON.stringify({
				type: 'tinybird_dashboard_query_failed',
				project_id: project.id,
				error: error instanceof Error ? error.message : 'unknown'
			})
		);
		if (tinybirdEmptyOnQueryError()) {
			return applyMetricLabels(project.id, emptyDashboardMetrics(filters.range, 'Tinybird query failed'));
		}
		if (!allowDashboardFallback()) throw error;
		return applyMetricLabels(project.id, fallbackDashboardMetrics(filters.range));
	}
}

export async function getProjectTrackingDiagnostics(project: ProjectWithKey): Promise<ProjectTrackingDiagnostics> {
	const activePrefix = project.activeKey?.keyPrefix;
	const knownKeyPrefixes = new Set<string>((project.trackingKeys ?? []).map((key) => key.keyPrefix).filter((keyPrefix): keyPrefix is string => Boolean(keyPrefix)));
	const projectRows = await db.query.trackingDiagnostics.findMany({
		where: eq(trackingDiagnostics.projectId, project.id),
		orderBy: [desc(trackingDiagnostics.createdAt)],
		limit: 30
	});
	const prefixRows = (
		await Promise.all(
			[...knownKeyPrefixes].map((keyPrefix) =>
				db.query.trackingDiagnostics.findMany({
					where: eq(trackingDiagnostics.keyPrefix, keyPrefix),
					orderBy: [desc(trackingDiagnostics.createdAt)],
					limit: 10
				})
			)
		)
	).flat();
	const rowMap = new Map([...projectRows, ...prefixRows].map((row) => [row.id, row]));
	const rows = [...rowMap.values()].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)).slice(0, 30);
	const acceptedStatuses = new Set(['accepted', 'test_sent', 'tinybird_delivered']);
	const activeRows = activePrefix ? rows.filter((row) => row.keyPrefix === activePrefix) : rows;
	const lastAccepted = activeRows.find((row) => acceptedStatuses.has(row.status));
	const lastAnyAccepted = rows.find((row) => acceptedStatuses.has(row.status));
	const lastTinybird = activeRows.find((row) => row.status.startsWith('tinybird_')) ?? rows.find((row) => row.status.startsWith('tinybird_'));
	const hasStaleKeyActivity = Boolean(activePrefix && lastAnyAccepted?.keyPrefix && lastAnyAccepted.keyPrefix !== activePrefix);
	const latestSuccessIndex = activeRows.findIndex((row) => acceptedStatuses.has(row.status));
	const unresolvedRows = latestSuccessIndex >= 0 ? activeRows.slice(0, latestSuccessIndex) : activeRows;

	return {
		tagInstalled: Boolean(lastAccepted),
		lastEventAt: lastAccepted?.createdAt ?? null,
		lastAnyEventAt: lastAnyAccepted?.createdAt ?? null,
		activeKeyPrefix: activePrefix ?? null,
		lastAcceptedKeyPrefix: lastAnyAccepted?.keyPrefix ?? null,
		staleKeyLastEventAt: hasStaleKeyActivity ? (lastAnyAccepted?.createdAt ?? null) : null,
		hasStaleKeyActivity,
		invalidKeyCount: unresolvedRows.filter((row) => row.status === 'rejected_invalid_key').length,
		originMismatchCount: unresolvedRows.filter((row) => row.status === 'rejected_origin').length,
		rejectedPayloadCount: unresolvedRows.filter((row) => row.status === 'rejected_payload' || row.status === 'rejected_pii').length,
		tinybirdStatus:
			lastTinybird?.status === 'tinybird_delivered'
				? 'delivered'
				: lastTinybird?.status === 'tinybird_failed'
					? 'failed'
					: lastTinybird?.status === 'tinybird_skipped'
						? 'skipped'
						: 'unknown',
		recent: rows
	};
}

export async function sendProjectTestEvent(project: ProjectWithKey) {
	if (!project.activeKey) throw new Error('Active tracking key is missing');
	const pageUrl = new URL(project.siteUrl);
	const now = new Date().toISOString();
	const event = {
		event_id: crypto.randomUUID(),
		project_id: project.id,
		organization_id: project.organizationId,
		tracking_key_id: project.activeKey.id,
		event_type: 'page_view',
		timestamp: now,
		created_at: now,
		visitor_id: `settings-test-${crypto.randomUUID()}`,
		session_id: `settings-test-${crypto.randomUUID()}`,
		page_origin: pageUrl.origin,
		page_path: pageUrl.pathname || '/'
	};

	await recordTrackingDiagnostic({
		status: 'test_sent',
		reason: 'Project Settings test event sent',
		project,
		trackingKey: project.activeKey,
		eventCount: 1,
		pageOrigin: event.page_origin
	});
	const delivery = await sendEventsToTinybird([event]);
	await recordTrackingDiagnostic({
		status: delivery.delivered ? 'tinybird_delivered' : 'tinybird_skipped',
		reason: delivery.reason,
		project,
		trackingKey: project.activeKey,
		eventCount: 1,
		pageOrigin: event.page_origin
	});
	return delivery;
}

export async function listReports(projectId: string) {
	return db.query.aiReports.findMany({
		where: eq(aiReports.projectId, projectId),
		orderBy: [desc(aiReports.createdAt)]
	});
}

export async function listActiveSessions(userId: string) {
	const now = new Date();
	const rows = await db.query.session.findMany({
		where: eq(session.userId, userId),
		orderBy: [desc(session.updatedAt)]
	});
	return rows.filter((row) => row.expiresAt > now);
}

export async function revokeSessionForUser(input: { userId: string; sessionId: string }) {
	const target = await db.query.session.findFirst({ where: eq(session.id, input.sessionId) });
	if (!target || target.userId !== input.userId) throw new Error('Session not found');
	await db.delete(session).where(and(eq(session.id, input.sessionId), eq(session.userId, input.userId)));
	await recordAuditLog({
		userId: input.userId,
		action: 'session.revoked',
		metadata: { session_id: input.sessionId }
	});
}

type GeneratedReport = {
	summary: string;
	insights: string[];
	nextActions: string[];
	modelName: string;
	rawModelOutput: string;
};

export function buildAiReportAggregatePayload(metrics: DashboardMetrics): AiReportAggregatePayload {
	return {
		version: AI_REPORT_PROMPT_VERSION,
		range: metrics.range,
		summary: {
			pv: metrics.summary.pv,
			ctaClicks: metrics.summary.ctaClicks,
			cv: metrics.summary.cv,
			cvr: metrics.summary.cvr,
			weekOverWeek: metrics.summary.weekOverWeek
		},
		pages: metrics.pages,
		cta: metrics.cta,
		forms: metrics.forms
	};
}

function fallbackAiReport(metrics: Awaited<ReturnType<typeof getDashboardMetrics>>, modelName = 'mock-aggregated-report'): GeneratedReport {
	const summary = `今週はPV ${metrics.summary.pv.toLocaleString()}、CV ${metrics.summary.cv.toLocaleString()}、CVR ${(metrics.summary.cvr * 100).toFixed(2)}% でした。フォーム送信試行率の改善が最優先です。`;
	const insights = [
		'CTAクリックは前週比で改善しています',
		'問い合わせフォームは入力開始後の送信試行で離脱が出ています',
		'CVにつながるページは/contactが最も強いです'
	];
	const nextActions = [
		'フォーム直前に導入メリットを3点追加する',
		'必須項目を見直し、入力負荷の高い項目を後段へ移す',
		'資料請求CTAの文言を具体的な便益に変更する'
	];
	return {
		summary,
		insights,
		nextActions,
		modelName,
		rawModelOutput: JSON.stringify({ summary, insights, nextActions, fallback: true })
	};
}

function parseWorkersAiReport(rawText: string, modelName: string): GeneratedReport | null {
	const match = rawText.match(/\{[\s\S]*\}/);
	if (!match) return null;
	let parsed: Partial<Pick<GeneratedReport, 'summary' | 'insights' | 'nextActions'>>;
	try {
		parsed = JSON.parse(match[0]) as Partial<Pick<GeneratedReport, 'summary' | 'insights' | 'nextActions'>>;
	} catch {
		return null;
	}
	if (
		typeof parsed.summary !== 'string' ||
		!Array.isArray(parsed.insights) ||
		!Array.isArray(parsed.nextActions) ||
		parsed.insights.some((item) => typeof item !== 'string') ||
		parsed.nextActions.some((item) => typeof item !== 'string')
	) {
		return null;
	}
	return {
		summary: parsed.summary.slice(0, 1200),
		insights: parsed.insights.slice(0, 6).map((item) => item.slice(0, 600)),
		nextActions: parsed.nextActions.slice(0, 6).map((item) => item.slice(0, 600)),
		modelName,
		rawModelOutput: rawText
	};
}

async function generateWorkersAiReport(metrics: DashboardMetrics, aggregatePayload: AiReportAggregatePayload, ai?: Ai): Promise<GeneratedReport> {
	const modelName = env.AI_MODEL || '@cf/meta/llama-3.1-8b-instruct-fp8';
	if (!ai) return fallbackAiReport(metrics);

	const response = await ai.run(modelName, {
		messages: [
			{
				role: 'system',
				content:
					`You generate concise Japanese B2B conversion improvement reports. Use only the aggregate analytics JSON provided. Prompt version: ${AI_REPORT_PROMPT_VERSION}. Return JSON only.`
			},
			{
				role: 'user',
				content: `次の集計済みデータだけを使い、JSONで返してください。形式: {"summary":"...","insights":["..."],"nextActions":["..."]}\n${JSON.stringify(aggregatePayload)}`
			}
		],
		temperature: 0.2,
		max_tokens: 800
	});
	const rawText = typeof response.response === 'string' ? response.response : JSON.stringify(response);
	const report = parseWorkersAiReport(rawText, modelName);
	return report ?? fallbackAiReport(metrics, `${modelName}-parse-fallback`);
}

export async function createAiReport(
	project: typeof projects.$inferSelect,
	ai?: Ai,
	options: { retryOfReportId?: string } = {}
) {
	const metrics = await getDashboardMetrics(project.id, '7d');
	const aggregatePayload = buildAiReportAggregatePayload(metrics);
	const aggregatePayloadHash = await sha256Hex(JSON.stringify(aggregatePayload));
	const now = new Date();
	const periodStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
	const periodEnd = now.toISOString().slice(0, 10);
	const retryOf = options.retryOfReportId
		? await db.query.aiReports.findFirst({ where: eq(aiReports.id, options.retryOfReportId) })
		: null;
	const retryCount = retryOf && retryOf.projectId === project.id ? retryOf.retryCount + 1 : 0;
	const [report] = await db
		.insert(aiReports)
		.values({
			organizationId: project.organizationId,
			projectId: project.id,
			periodStart,
			periodEnd,
			status: 'pending',
			promptVersion: AI_REPORT_PROMPT_VERSION,
			retryCount,
			summary: '',
			insights: [],
			nextActions: [],
			modelName: env.AI_MODEL || '@cf/meta/llama-3.1-8b-instruct-fp8',
			aggregatePayloadHash
		})
		.returning();

	try {
		const generated = await generateWorkersAiReport(metrics, aggregatePayload, ai);
		const [completed] = await db
			.update(aiReports)
			.set({
				status: 'completed',
				summary: generated.summary,
				insights: generated.insights,
				nextActions: generated.nextActions,
				modelName: generated.modelName,
				rawModelOutput: generated.rawModelOutput,
				generatedAt: new Date().toISOString(),
				errorMessage: null
			})
			.where(eq(aiReports.id, report.id))
			.returning();
		return completed;
	} catch (error) {
		const message = error instanceof Error ? error.message.slice(0, 1000) : 'AI report generation failed';
		const [failed] = await db
			.update(aiReports)
			.set({
				status: 'failed',
				errorMessage: message,
				generatedAt: new Date().toISOString()
			})
			.where(eq(aiReports.id, report.id))
			.returning();
		return failed;
	}
}

function dashboardUrl(projectId: string, path = 'summary') {
	const origin = env.ORIGIN || 'http://localhost:5173';
	return `${origin.replace(/\/$/, '')}/dashboard/${projectId}/${path}`;
}

function recentAudit(rows: Array<typeof auditLogs.$inferSelect>, action: string, withinHours: number) {
	const since = Date.now() - withinHours * 60 * 60 * 1000;
	return rows.some((row) => row.action === action && new Date(row.createdAt).getTime() >= since);
}

function projectRecipients(project: typeof projects.$inferSelect & { organization?: { members?: Array<{ user?: typeof user.$inferSelect }> } }) {
	const recipients = new Set<string>();
	for (const member of project.organization?.members ?? []) {
		if (member.user?.email && member.user.emailVerified) recipients.add(member.user.email);
	}
	return [...recipients];
}

async function sendProjectNotification(input: {
	project: typeof projects.$inferSelect;
	recipients: string[];
	action: string;
	subject: string;
	title: string;
	body: string;
	actionPath?: string;
}) {
	if (input.recipients.length === 0) return { sent: 0, failed: 0 };
	let sent = 0;
	let failed = 0;
	for (const to of input.recipients) {
		try {
			await sendNotificationEmail({
				to,
				subject: input.subject,
				title: input.title,
				body: input.body,
				actionUrl: dashboardUrl(input.project.id, input.actionPath),
				actionText: 'Open GrowthOS'
			});
			sent += 1;
		} catch (error) {
			failed += 1;
			console.error(
				JSON.stringify({
					type: 'notification_email_failed',
					project_id: input.project.id,
					action: input.action,
					error: error instanceof Error ? error.message : 'unknown'
				})
			);
		}
	}
	await recordAuditLog({
		organizationId: input.project.organizationId,
		projectId: input.project.id,
		action: input.action,
		metadata: { recipients: input.recipients.length, sent, failed }
	});
	return { sent, failed };
}

export async function runEmailNotifications(ai?: Ai): Promise<NotificationRunResult> {
	const result: NotificationRunResult = { projectsChecked: 0, emailsSent: 0, failures: 0, actions: [] };
	const allProjects = await db.query.projects.findMany({
		where: eq(projects.status, 'active'),
		with: { organization: { with: { members: { with: { user: true } } } } }
	});

	for (const project of allProjects) {
		result.projectsChecked += 1;
		const recipients = projectRecipients(project);
		if (recipients.length === 0) continue;
		const settings = await getProjectNotificationSettings(project.id);

		const audit = await db.query.auditLogs.findMany({
			where: eq(auditLogs.projectId, project.id),
			orderBy: [desc(auditLogs.createdAt)],
			limit: 80
		});

		if (settings.weeklyReports && env.NOTIFICATION_WEEKLY_REPORTS !== 'false' && !recentAudit(audit, 'notification.weekly_report_sent', 24 * 6)) {
			const latestCompleted = await db.query.aiReports.findFirst({
				where: and(eq(aiReports.projectId, project.id), eq(aiReports.status, 'completed')),
				orderBy: [desc(aiReports.createdAt)]
			});
			const report = latestCompleted ?? (await createAiReport(project, ai));
			if (report.status === 'completed') {
				const delivery = await sendProjectNotification({
					project,
					recipients,
					action: 'notification.weekly_report_sent',
					subject: `YYBC GrowthOS weekly report: ${project.name}`,
					title: `${project.name} weekly AI report`,
					body: `${report.summary}\n\nNext actions:\n${report.nextActions.slice(0, 3).map((item, index) => `${index + 1}. ${item}`).join('\n')}`,
					actionPath: 'reports'
				});
				result.emailsSent += delivery.sent;
				result.failures += delivery.failed;
				result.actions.push('weekly_report');
			}
		}

		const diagnostics = await getProjectTrackingDiagnostics(project);
		const stoppedHours = settings.trackingStoppedHours || Number(env.NOTIFICATION_TRACKING_STOP_HOURS || 24);
		const lastEventAgeHours = diagnostics.lastEventAt ? (Date.now() - new Date(diagnostics.lastEventAt).getTime()) / 3_600_000 : Infinity;
		if (settings.trackingStopped && lastEventAgeHours >= stoppedHours && !recentAudit(audit, 'notification.tracking_stopped_sent', stoppedHours)) {
			const delivery = await sendProjectNotification({
				project,
				recipients,
				action: 'notification.tracking_stopped_sent',
				subject: `GrowthOS tracking stopped: ${project.name}`,
				title: 'Tracking may have stopped',
				body: `No accepted event has been recorded for ${Math.floor(lastEventAgeHours)} hours. Check the installed tag, allowed domains, invalid key diagnostics, and Tinybird delivery status.`,
				actionPath: 'settings?tab=diagnostics'
			});
			result.emailsSent += delivery.sent;
			result.failures += delivery.failed;
			result.actions.push('tracking_stopped');
		}

		const [current, baseline] = await Promise.all([getDashboardMetrics(project.id, '7d'), getDashboardMetrics(project.id, '30d')]);
		if (
			settings.cvrDrop &&
			baseline.summary.pv >= (settings.minBaselinePv || Number(env.NOTIFICATION_MIN_BASELINE_PV || 100)) &&
			current.summary.pv >= (settings.minCurrentPv || Number(env.NOTIFICATION_MIN_CURRENT_PV || 30)) &&
			baseline.summary.cvr > 0 &&
			current.summary.cvr < baseline.summary.cvr * Number(settings.cvrDropRatio || env.NOTIFICATION_CVR_DROP_RATIO || 0.5) &&
			!recentAudit(audit, 'notification.cvr_drop_sent', 24)
		) {
			const delivery = await sendProjectNotification({
				project,
				recipients,
				action: 'notification.cvr_drop_sent',
				subject: `GrowthOS CVR alert: ${project.name}`,
				title: 'CVR dropped sharply',
				body: `7日間CVR ${(current.summary.cvr * 100).toFixed(2)}% が、30日間CVR ${(baseline.summary.cvr * 100).toFixed(2)}% を大きく下回っています。SummaryとCTA/Form分析を確認してください。`,
				actionPath: 'summary'
			});
			result.emailsSent += delivery.sent;
			result.failures += delivery.failed;
			result.actions.push('cvr_drop');
		}

		const weakForm = current.forms.find((form) => form.views >= 20 && form.starts >= 5 && form.submits / Math.max(form.starts, 1) < 0.2);
		if (settings.formDropoff && weakForm && !recentAudit(audit, 'notification.form_dropoff_sent', 24)) {
			const delivery = await sendProjectNotification({
				project,
				recipients,
				action: 'notification.form_dropoff_sent',
				subject: `GrowthOS form alert: ${project.name}`,
				title: 'Form submit rate is low',
				body: `${weakForm.label} has ${weakForm.starts} starts and ${weakForm.submits} submit attempts in the selected aggregate window. Review field order, required fields, and confirmation copy.`,
				actionPath: 'forms'
			});
			result.emailsSent += delivery.sent;
			result.failures += delivery.failed;
			result.actions.push('form_dropoff');
		}
	}

	return result;
}
