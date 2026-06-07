const allowedUtmKeys = new Set(['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']);
const allowedEventTypes = new Set([
	'page_view',
	'cta_click',
	'form_view',
	'form_start',
	'field_focus',
	'submit_attempt',
	'conversion',
	'custom_event'
]);
const piiPatterns = [
	/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i,
	/\+?\d[\d\s().-]{7,}\d/,
	/(password|passwd|secret|token|address|phone|email|name|氏名|住所|電話|メール)/i
];
const sensitiveKeyPattern = /(^|_)(value|text|email|phone|address|password|passwd|secret|token|cookie|localstorage|sessionstorage)$/i;
const allowedPayloadKeys = new Set([
	'event_type',
	'timestamp',
	'visitor_id',
	'session_id',
	'page_origin',
	'page_path',
	'referrer_domain',
	'device_type',
	'browser',
	'os',
	'country',
	'element_tag',
	'element_role',
	'element_id_hash',
	'element_name_hash',
	'element_selector_hash',
	'form_id_hash',
	'form_name_hash',
	'field_name_hash',
	'field_type',
	'custom_event_name',
	'user_agent_hash',
	...allowedUtmKeys
]);

export type IncomingEvent = Record<string, unknown>;

export type SanitizedEvent = {
	event_type: string;
	timestamp: string;
	visitor_id: string;
	session_id: string;
	page_origin: string;
	page_path: string;
	referrer_domain?: string;
	utm_source?: string;
	utm_medium?: string;
	utm_campaign?: string;
	utm_term?: string;
	utm_content?: string;
	device_type?: 'desktop' | 'mobile' | 'tablet' | 'unknown';
	browser?: string;
	os?: string;
	country?: string;
	element_tag?: string;
	element_role?: string;
	element_id_hash?: string;
	element_name_hash?: string;
	element_selector_hash?: string;
	form_id_hash?: string;
	form_name_hash?: string;
	field_name_hash?: string;
	field_type?: string;
	custom_event_name?: string;
	user_agent_hash?: string;
};

function asSafeString(value: unknown, maxLength = 160) {
	if (typeof value !== 'string') return undefined;
	const trimmed = value.trim();
	if (!trimmed || trimmed.length > maxLength) return undefined;
	if (piiPatterns.some((pattern) => pattern.test(trimmed))) return undefined;
	return trimmed;
}

function asSafeOpaqueId(value: unknown, maxLength = 160) {
	if (typeof value !== 'string') return undefined;
	const trimmed = value.trim();
	if (!trimmed || trimmed.length > maxLength) return undefined;
	if (!/^[a-z0-9_-]+$/i.test(trimmed)) return undefined;
	if (/^\+?\d[\d-]{7,}\d$/.test(trimmed)) return undefined;
	return trimmed;
}

function allowedEnum<T extends string>(value: unknown, allowed: Set<string>, fallback?: T) {
	if (typeof value === 'string' && allowed.has(value)) return value as T;
	return fallback;
}

export function sanitizeUrl(rawUrl: string | URL) {
	const url = typeof rawUrl === 'string' ? new URL(rawUrl, 'https://invalid.local') : rawUrl;
	const utm: Record<string, string> = {};
	for (const [key, value] of url.searchParams.entries()) {
		if (allowedUtmKeys.has(key)) {
			const safeValue = asSafeString(value, 120);
			if (safeValue) utm[key] = safeValue;
		}
	}
	return {
		origin: url.origin === 'null' ? '' : url.origin,
		path: url.pathname || '/',
		utm
	};
}

function sanitizePagePath(rawPath: string) {
	const url = new URL(rawPath, 'https://invalid.local');
	const utm: Record<string, string> = {};
	for (const [key, value] of url.searchParams.entries()) {
		if (allowedUtmKeys.has(key)) {
			const safeValue = asSafeString(value, 120);
			if (safeValue) utm[key] = safeValue;
		}
	}
	return { path: url.pathname || '/', utm };
}

export function hasPiiRisk(value: unknown, keyName?: string): boolean {
	if (value == null) return false;
	if (typeof value === 'string') {
		if (keyName && allowedPayloadKeys.has(keyName)) return false;
		return piiPatterns.some((pattern) => pattern.test(value));
	}
	if (typeof value === 'number' || typeof value === 'boolean') return false;
	if (Array.isArray(value)) return value.some((item) => hasPiiRisk(item));
	if (typeof value === 'object') {
		return Object.entries(value).some(
			([key, nested]) =>
				sensitiveKeyPattern.test(key) ||
				(!allowedPayloadKeys.has(key) && hasPiiRisk(nested, key)) ||
				(allowedPayloadKeys.has(key) && hasPiiRisk(nested, key))
		);
	}
	return true;
}

export function sanitizeIncomingEvent(event: IncomingEvent): SanitizedEvent | null {
	const eventType = allowedEnum(event.event_type, allowedEventTypes);
	if (!eventType) return null;

	const pageOrigin = asSafeString(event.page_origin, 160);
	const pagePathRaw = asSafeString(event.page_path, 240);
	const visitorId = asSafeOpaqueId(event.visitor_id, 80);
	const sessionId = asSafeOpaqueId(event.session_id, 80);
	if (!pageOrigin || !pagePathRaw || !visitorId || !sessionId) return null;
	const pagePath = sanitizePagePath(pagePathRaw);

	const sanitized: SanitizedEvent = {
		event_type: eventType,
		timestamp: asSafeString(event.timestamp, 80) || new Date().toISOString(),
		visitor_id: visitorId,
		session_id: sessionId,
		page_origin: pageOrigin,
		page_path: pagePath.path
	};

	for (const [key, value] of Object.entries(pagePath.utm)) {
		sanitized[key as keyof SanitizedEvent] = value as never;
	}

	for (const key of allowedUtmKeys) {
		const value = asSafeString(event[key], 120);
		if (value) sanitized[key as keyof SanitizedEvent] = value as never;
	}

	const stringFields = [
		'referrer_domain',
		'browser',
		'os',
		'country',
		'element_tag',
		'element_role',
		'field_type',
		'custom_event_name',
		'user_agent_hash'
	] as const;

	for (const field of stringFields) {
		const value = asSafeString(event[field], 160);
		if (value) sanitized[field] = value;
	}

	const opaqueFields = ['element_id_hash', 'element_name_hash', 'element_selector_hash', 'form_id_hash', 'form_name_hash', 'field_name_hash'] as const;
	for (const field of opaqueFields) {
		const value = asSafeOpaqueId(event[field], 160);
		if (value) sanitized[field] = value;
	}

	const deviceType = allowedEnum<'desktop' | 'mobile' | 'tablet' | 'unknown'>(
		event.device_type,
		new Set(['desktop', 'mobile', 'tablet', 'unknown']),
		'unknown'
	);
	if (deviceType) sanitized.device_type = deviceType;

	return sanitized;
}
