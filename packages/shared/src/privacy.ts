export const allowedUtmKeys = [
	'utm_source',
	'utm_medium',
	'utm_campaign',
	'utm_term',
	'utm_content',
	'utm_id'
] as const;

export type AllowedUtmKey = (typeof allowedUtmKeys)[number];
export type UtmParams = Partial<Record<AllowedUtmKey, string>>;

const allowedUtmKeySet = new Set<string>(allowedUtmKeys);
const piiPatterns = [
	/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i,
	/\+?\d[\d\s().-]{7,}\d/,
	/(password|passwd|secret|token|cookie|localstorage|sessionstorage|email|phone|address|name|氏名|住所|電話|メール)/i
];
const sensitiveKeyPattern =
	/(^|_)(value|text|label|innerText|textContent|html|email|phone|address|password|passwd|secret|token|cookie|localStorage|sessionStorage)$/i;
const transportValueKeys = new Set([
	'trackingKey',
	'eventId',
	'occurredAt',
	'visitorId',
	'sessionId'
]);

export function hasPiiRisk(value: unknown, keyName?: string): boolean {
	if (value == null) return false;
	if (keyName && transportValueKeys.has(keyName)) return false;
	if (typeof value === 'string') return piiPatterns.some((pattern) => pattern.test(value));
	if (typeof value === 'number' || typeof value === 'boolean') return false;
	if (Array.isArray(value)) return value.some((item) => hasPiiRisk(item));
	if (typeof value === 'object') {
		return Object.entries(value).some(
			([key, nested]) => sensitiveKeyPattern.test(key) || hasPiiRisk(nested, key)
		);
	}
	return true;
}

export function safeString(value: unknown, maxLength = 160) {
	if (typeof value !== 'string') return undefined;
	const trimmed = value.trim();
	if (!trimmed || trimmed.length > maxLength) return undefined;
	if (piiPatterns.some((pattern) => pattern.test(trimmed))) return undefined;
	return trimmed;
}

export function safeOpaqueId(value: unknown, maxLength = 120) {
	const text = safeString(value, maxLength);
	if (!text) return undefined;
	if (!/^[a-z0-9_.:-]+$/i.test(text)) return undefined;
	return text;
}

export function sanitizePath(value: unknown) {
	const raw = safeString(value, 512);
	if (!raw) return undefined;
	try {
		const url = new URL(raw, 'https://invalid.local');
		return url.pathname || '/';
	} catch {
		return undefined;
	}
}

export function sanitizeUtmFromSearch(search: string | URLSearchParams): UtmParams {
	const params = typeof search === 'string' ? new URLSearchParams(search) : search;
	const utm: UtmParams = {};
	for (const [key, value] of params.entries()) {
		if (!allowedUtmKeySet.has(key)) continue;
		const safeValue = safeString(value, 120);
		if (safeValue) utm[key as AllowedUtmKey] = safeValue;
	}
	return utm;
}

export function sanitizeUrlParts(input: unknown) {
	if (!input || typeof input !== 'object') return null;
	const record = input as Record<string, unknown>;
	const origin = safeString(record.origin, 180);
	const path = sanitizePath(record.path);
	if (!origin || !path) return null;
	const utm =
		record.utm && typeof record.utm === 'object'
			? sanitizeUtmFromSearch(new URLSearchParams(record.utm as Record<string, string>))
			: {};
	return { origin, path, utm };
}
