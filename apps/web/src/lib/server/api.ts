import { env } from '$env/dynamic/public';
import type { RequestEvent } from '@sveltejs/kit';
import type { CtaResponse, FormsResponse, SummaryResponse } from '@yybc/shared';

type ApiProject = {
	id: string;
	organizationId: string;
	name: string;
	domain: string;
	createdAt?: string;
	updatedAt?: string;
};

type ApiOrganization = {
	id: string;
	name: string;
	slug: string;
	role?: string;
};

type ApiTrackingKey = {
	id: string;
	siteId: string;
	keyPrefix: string;
	status: 'active' | 'revoked';
	createdAt?: string;
	revokedAt?: string | null;
};

type ApiWeeklyReport = {
	id: string;
	organizationId: string;
	projectId: string;
	siteId: string;
	weekStartDate: string;
	weekEndDate: string;
	summary: string;
	insightsJson: string[];
	recommendationsJson: string[];
	provider: 'rule_based' | 'ai';
	createdAt: string;
};

type ApiSession = {
	id: string;
	expiresAt: string | Date;
	token?: string;
	createdAt?: string | Date;
	updatedAt?: string | Date;
	ipAddress?: string | null;
	userAgent?: string | null;
	userId: string;
};

type ApiUser = {
	id: string;
	name?: string | null;
	email: string;
	emailVerified?: boolean;
	image?: string | null;
	createdAt?: string | Date;
	updatedAt?: string | Date;
};

export class ApiAuthError extends Error {
	status: number;

	constructor(status: number, message: string) {
		super(message);
		this.name = 'ApiAuthError';
		this.status = status;
	}
}

export type DashboardFilters = {
	range: string;
	dateFrom?: string;
	dateTo?: string;
	domain?: string;
	timezone?: string;
};

export type WebProject = ApiProject & {
	siteUrl: string;
	allowedDomains: string[];
	conversionPath: string;
};

export type WebDiagnostics = {
	tagInstalled: boolean;
	lastEventAt: string | null;
	lastAnyEventAt: string | null;
	lastAcceptedKeyPrefix: string | null;
	activeKeyPrefix: string | null;
	hasStaleKeyActivity: boolean;
	originMismatchCount: number;
	invalidKeyCount: number;
	rejectedPayloadCount: number;
	pipelineStatus: string;
};

function apiBaseUrl() {
	return (env.PUBLIC_API_BASE_URL || 'http://localhost:8787').replace(/\/$/, '');
}

function trackerUrl() {
	return (env.PUBLIC_TRACKER_URL || `${apiBaseUrl()}/tracker.js`).replace(/\/$/, '');
}

async function apiFetch<T>(event: RequestEvent, path: string, init: RequestInit = {}): Promise<T> {
	const headers = new Headers(init.headers);
	if (!headers.has('Content-Type') && init.body) headers.set('Content-Type', 'application/json');
	const cookie = event.request.headers.get('cookie');
	if (cookie && !headers.has('Cookie')) headers.set('Cookie', cookie);
	const response = await event.fetch(`${apiBaseUrl()}${path}`, { ...init, headers });
	if (!response.ok) {
		const body = await response.text().catch(() => '');
		throw new Error(body || `API ${path} failed with ${response.status}`);
	}
	return (await response.json()) as T;
}

function setCookiesFromResponse(event: RequestEvent, response: Response) {
	const getSetCookie = (response.headers as unknown as { getSetCookie?: () => string[] })
		.getSetCookie;
	const setCookies =
		getSetCookie?.call(response.headers) ?? splitSetCookie(response.headers.get('set-cookie'));
	for (const setCookie of setCookies) {
		const parsed = parseSetCookie(setCookie);
		if (!parsed) continue;
		event.cookies.set(parsed.name, parsed.value, {
			path: parsed.path || '/',
			httpOnly: parsed.httpOnly,
			secure: parsed.secure,
			sameSite: parsed.sameSite,
			maxAge: parsed.maxAge,
			expires: parsed.expires
		});
	}
}

function splitSetCookie(value: string | null) {
	if (!value) return [];
	return value.split(/,\s*(?=[^=;,\s]+=)/);
}

function parseSetCookie(value: string) {
	const parts = value.split(';').map((part) => part.trim());
	const [nameValue, ...attributes] = parts;
	const separator = nameValue.indexOf('=');
	if (separator <= 0) return null;
	const parsed: {
		name: string;
		value: string;
		path?: string;
		httpOnly?: boolean;
		secure?: boolean;
		sameSite?: 'lax' | 'strict' | 'none';
		maxAge?: number;
		expires?: Date;
	} = {
		name: nameValue.slice(0, separator),
		value: nameValue.slice(separator + 1)
	};
	for (const attribute of attributes) {
		const [rawKey, rawValue = ''] = attribute.split('=');
		const key = rawKey.toLowerCase();
		if (key === 'path') parsed.path = rawValue || '/';
		else if (key === 'httponly') parsed.httpOnly = true;
		else if (key === 'secure') parsed.secure = true;
		else if (key === 'samesite') {
			const sameSite = rawValue.toLowerCase();
			if (sameSite === 'lax' || sameSite === 'strict' || sameSite === 'none') {
				parsed.sameSite = sameSite;
			}
		} else if (key === 'max-age') {
			const maxAge = Number(rawValue);
			if (Number.isFinite(maxAge)) parsed.maxAge = maxAge;
		} else if (key === 'expires') {
			const expires = new Date(rawValue);
			if (!Number.isNaN(expires.getTime())) parsed.expires = expires;
		}
	}
	return parsed;
}

async function authFetch(event: RequestEvent, path: string, body?: unknown) {
	const headers = new Headers({ 'Content-Type': 'application/json' });
	const cookie = event.request.headers.get('cookie');
	if (cookie) headers.set('Cookie', cookie);
	const response = await event.fetch(`${apiBaseUrl()}${path}`, {
		method: 'POST',
		headers,
		body: body === undefined ? undefined : JSON.stringify(body)
	});
	setCookiesFromResponse(event, response);
	if (!response.ok) {
		const payload = (await response.json().catch(() => null)) as {
			message?: unknown;
			error?: unknown;
		} | null;
		const message =
			typeof payload?.message === 'string'
				? payload.message
				: typeof payload?.error === 'string'
					? payload.error
					: `Auth API ${path} failed with ${response.status}`;
		throw new ApiAuthError(response.status, message);
	}
	return response.json().catch(() => ({}));
}

export async function getCurrentAuth(event: RequestEvent) {
	try {
		return await apiFetch<{ user: ApiUser | null; session: ApiSession | null }>(event, '/v1/me');
	} catch {
		return { user: null, session: null };
	}
}

export function signInEmail(
	event: RequestEvent,
	input: { email: string; password: string; callbackURL: string }
) {
	return authFetch(event, '/auth/sign-in/email', input);
}

export function signUpEmail(
	event: RequestEvent,
	input: { email: string; password: string; name: string; callbackURL: string }
) {
	return authFetch(event, '/auth/sign-up/email', input);
}

export function sendVerificationEmail(
	event: RequestEvent,
	input: { email: string; callbackURL: string }
) {
	return authFetch(event, '/auth/send-verification-email', input);
}

export function requestPasswordReset(
	event: RequestEvent,
	input: { email: string; redirectTo: string }
) {
	return authFetch(event, '/auth/request-password-reset', input);
}

export function resetPassword(event: RequestEvent, input: { token: string; newPassword: string }) {
	return authFetch(event, '/auth/reset-password', input);
}

export function signOut(event: RequestEvent) {
	return authFetch(event, '/auth/sign-out');
}

export function normalizeDashboardFilters(searchParams: URLSearchParams): DashboardFilters {
	const range = searchParams.get('range') || '7d';
	const dateFrom = searchParams.get('dateFrom') || undefined;
	const dateTo = searchParams.get('dateTo') || undefined;
	const domain = searchParams.get('domain') || undefined;
	const timezone = searchParams.get('timezone') || 'Asia/Tokyo';
	return { range, dateFrom, dateTo, domain, timezone };
}

function dateQuery(filters: DashboardFilters) {
	const params = new URLSearchParams();
	const now = new Date();
	const to = filters.dateTo || now.toISOString().slice(0, 10);
	const from =
		filters.dateFrom ||
		new Date(
			now.getTime() - (filters.range === '30d' ? 29 : filters.range === '90d' ? 89 : 6) * 86400000
		)
			.toISOString()
			.slice(0, 10);
	params.set('from', from);
	params.set('to', to);
	return params.toString();
}

function asWebProject(project: ApiProject): WebProject {
	return {
		...project,
		siteUrl: `https://${project.domain}`,
		allowedDomains: [project.domain],
		conversionPath: '/thanks'
	};
}

export async function getCurrentUser(event: RequestEvent) {
	const result = await apiFetch<{
		user: { id: string; email: string; emailVerified?: boolean } | null;
	}>(event, '/v1/me');
	return result.user;
}

export async function listOrganizations(event: RequestEvent) {
	const result = await apiFetch<{ organizations: ApiOrganization[] }>(event, '/v1/organizations');
	return result.organizations;
}

export async function ensureOrganization(event: RequestEvent) {
	const organizations = await listOrganizations(event);
	if (organizations[0]) return organizations[0];
	const result = await apiFetch<{ organization: ApiOrganization }>(event, '/v1/organizations', {
		method: 'POST',
		body: JSON.stringify({ name: 'Default Organization' })
	});
	return result.organization;
}

export async function listProjects(event: RequestEvent) {
	const result = await apiFetch<{ projects: ApiProject[] }>(event, '/v1/projects');
	return result.projects.map(asWebProject);
}

export async function getProject(event: RequestEvent, projectId: string) {
	const result = await apiFetch<{ project: ApiProject }>(event, `/v1/projects/${projectId}`);
	return asWebProject(result.project);
}

export async function updateProject(
	event: RequestEvent,
	projectId: string,
	input: { name: string; siteUrl: string }
) {
	const result = await apiFetch<{ project: ApiProject }>(event, `/v1/projects/${projectId}`, {
		method: 'PATCH',
		body: JSON.stringify({
			name: input.name,
			domain: input.siteUrl
		})
	});
	return asWebProject(result.project);
}

export async function createProject(event: RequestEvent, input: { name: string; siteUrl: string }) {
	const organization = await ensureOrganization(event);
	const result = await apiFetch<{ project: ApiProject; site: { id: string } }>(
		event,
		'/v1/projects',
		{
			method: 'POST',
			body: JSON.stringify({
				organizationId: organization.id,
				name: input.name,
				domain: input.siteUrl
			})
		}
	);
	const keyResult = await apiFetch<{ trackingKey: ApiTrackingKey; key: string }>(
		event,
		`/v1/projects/${result.project.id}/tracking-key`,
		{
			method: 'POST',
			body: JSON.stringify({ siteId: result.site.id })
		}
	);
	const tag = `<script async src="${trackerUrl()}" data-yybc-key="${keyResult.key}"></script>`;
	return {
		organization,
		project: asWebProject(result.project),
		key: keyResult.key,
		tag
	};
}

export async function getTrackingKeys(event: RequestEvent, projectId: string) {
	const result = await apiFetch<{ trackingKeys: ApiTrackingKey[] }>(
		event,
		`/v1/projects/${projectId}/tracking-key`
	);
	return result.trackingKeys;
}

export async function issueTrackingKey(event: RequestEvent, projectId: string) {
	const result = await apiFetch<{ trackingKey: ApiTrackingKey; key: string }>(
		event,
		`/v1/projects/${projectId}/tracking-key`,
		{
			method: 'POST',
			body: JSON.stringify({})
		}
	);
	const tag = `<script async src="${trackerUrl()}" data-yybc-key="${result.key}"></script>`;
	return { ...result, tag };
}

export async function revokeTrackingKey(event: RequestEvent, projectId: string, keyId: string) {
	return apiFetch<{ ok: true }>(event, `/v1/projects/${projectId}/tracking-key/${keyId}`, {
		method: 'DELETE'
	});
}

export async function getDashboardMetrics(
	event: RequestEvent,
	projectId: string,
	filters: DashboardFilters
) {
	const query = dateQuery(filters);
	const [summary, cta, forms] = await Promise.all([
		apiFetch<SummaryResponse>(event, `/v1/projects/${projectId}/analytics/summary?${query}`),
		apiFetch<CtaResponse>(event, `/v1/projects/${projectId}/analytics/cta?${query}`),
		apiFetch<FormsResponse>(event, `/v1/projects/${projectId}/analytics/forms?${query}`)
	]);
	const pages = summary.dailyTrend.map((row) => ({
		path: row.date,
		pv: row.pageViews,
		cv: row.conversions,
		cvr: row.pageViews > 0 ? row.conversions / row.pageViews : 0
	}));
	return {
		summary: {
			pv: summary.totals.pageViews,
			ctaClicks: summary.totals.ctaClicks,
			formStarts: summary.totals.formStarts,
			formSubmits: summary.totals.formSubmitAttempts,
			cv: summary.totals.conversions,
			cvr: summary.totals.conversionRate,
			aiSummary: `PV ${summary.totals.pageViews.toLocaleString()} / CTA ${summary.totals.ctaClicks.toLocaleString()} / CV ${summary.totals.conversions.toLocaleString()} の集計です。`
		},
		pv: summary.dailyTrend.map((row) => ({ date: row.date, value: row.pageViews })),
		cta: cta.rows.map((row) => ({
			id: row.ctaId,
			label: row.ctaId,
			hrefPath: row.hrefPath,
			clicks: row.clicks,
			rate: summary.totals.pageViews > 0 ? row.clicks / summary.totals.pageViews : 0,
			delta: 0
		})),
		forms: forms.rows.map((row) => ({
			id: row.formId,
			label: row.formId,
			actionPath: row.actionPath,
			views: row.starts,
			starts: row.starts,
			focuses: row.starts,
			submits: row.submitAttempts,
			conversions: 0
		})),
		cv: summary.dailyTrend.map((row) => ({ date: row.date, value: row.conversions })),
		pages
	};
}

export async function getProjectDiagnostics(
	event: RequestEvent,
	project: WebProject
): Promise<WebDiagnostics> {
	const keys = await getTrackingKeys(event, project.id).catch(() => []);
	const activeKey = keys.find((key) => key.status === 'active');
	return {
		tagInstalled: false,
		lastEventAt: null,
		lastAnyEventAt: null,
		lastAcceptedKeyPrefix: null,
		activeKeyPrefix: activeKey?.keyPrefix ?? null,
		hasStaleKeyActivity: false,
		originMismatchCount: 0,
		invalidKeyCount: 0,
		rejectedPayloadCount: 0,
		pipelineStatus: 'pending'
	};
}

export function mapWeeklyReport(report: ApiWeeklyReport) {
	return {
		id: report.id,
		organizationId: report.organizationId,
		projectId: report.projectId,
		periodStart: report.weekStartDate,
		periodEnd: report.weekEndDate,
		status: 'completed',
		promptVersion: 'rule-based-v1',
		retryCount: 0,
		summary: report.summary,
		insights: report.insightsJson,
		nextActions: report.recommendationsJson,
		modelName: report.provider,
		rawModelOutput: null,
		errorMessage: null,
		aggregatePayloadHash: null,
		generatedAt: report.createdAt,
		createdAt: report.createdAt
	};
}

export async function listWeeklyReports(event: RequestEvent, projectId: string) {
	const result = await apiFetch<{ reports: ApiWeeklyReport[] }>(
		event,
		`/v1/projects/${projectId}/reports/weekly`
	);
	return result.reports.map(mapWeeklyReport);
}

export async function getWeeklyReport(event: RequestEvent, projectId: string, reportId: string) {
	const result = await apiFetch<{ report: ApiWeeklyReport }>(
		event,
		`/v1/projects/${projectId}/reports/weekly/${reportId}`
	);
	return mapWeeklyReport(result.report);
}

export async function createWeeklyReport(event: RequestEvent, projectId: string) {
	const now = new Date();
	const weekEndDate = now.toISOString().slice(0, 10);
	const weekStartDate = new Date(now.getTime() - 6 * 86400000).toISOString().slice(0, 10);
	const result = await apiFetch<{ report: ApiWeeklyReport }>(
		event,
		`/v1/projects/${projectId}/reports/weekly`,
		{
			method: 'POST',
			body: JSON.stringify({ weekStartDate, weekEndDate })
		}
	);
	return mapWeeklyReport(result.report);
}
