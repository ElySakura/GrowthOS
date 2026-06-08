import {
	hasPiiRisk,
	safeOpaqueId,
	safeString,
	sanitizePath,
	sanitizeUrlParts,
	type UtmParams
} from './privacy';

export const eventTypes = [
	'page_view',
	'cta_click',
	'form_start',
	'form_submit_attempt',
	'conversion'
] as const;
export type EventType = (typeof eventTypes)[number];

export type ClientEvent = {
	type: EventType;
	trackingKey: string;
	eventId: string;
	occurredAt: string;
	visitorId?: string;
	sessionId?: string;
	url: {
		origin?: string;
		path: string;
		utm?: UtmParams;
	};
	referrer?: {
		origin?: string;
		path?: string;
	};
	data?: Record<string, unknown>;
};

export type NormalizedEvent = {
	id: string;
	type: EventType;
	organizationId: string;
	projectId: string;
	siteId: string;
	trackingKeyId: string;
	occurredAt: string;
	visitorId?: string;
	sessionId?: string;
	urlOrigin: string;
	urlPath: string;
	utm: UtmParams;
	referrerOrigin?: string;
	referrerPath?: string;
	ctaId?: string;
	hrefPath?: string;
	tagName?: string;
	formId?: string;
	actionPath?: string;
	conversionId?: string;
};

export type EventValidationResult =
	| { ok: true; events: ClientEvent[] }
	| { ok: false; status: number; message: string };

const eventTypeSet = new Set<string>(eventTypes);

export function validateClientEventsPayload(input: unknown): EventValidationResult {
	if (!input || typeof input !== 'object')
		return { ok: false, status: 400, message: 'Invalid payload' };
	const record = input as Record<string, unknown>;
	const events = Array.isArray(record.events) ? record.events : null;
	const bodyTrackingKey = safeString(record.trackingKey, 128) || safeString(record.key, 128);
	if (!events || events.length === 0 || events.length > 20)
		return { ok: false, status: 400, message: 'Invalid event count' };
	if (hasPiiRisk(events)) return { ok: false, status: 400, message: 'PII risk rejected' };

	const parsed: ClientEvent[] = [];
	for (const rawEvent of events) {
		const event = parseClientEvent(rawEvent, bodyTrackingKey);
		if (!event) return { ok: false, status: 400, message: 'Invalid event schema' };
		parsed.push(event);
	}
	return { ok: true, events: parsed };
}

function parseClientEvent(input: unknown, bodyTrackingKey?: string): ClientEvent | null {
	if (!input || typeof input !== 'object') return null;
	const record = input as Record<string, unknown>;
	const type = safeString(record.type, 40);
	if (!type || !eventTypeSet.has(type)) return null;
	const trackingKey = safeTransportId(record.trackingKey, 128) || bodyTrackingKey;
	const eventId = safeTransportId(record.eventId, 128) || crypto.randomUUID();
	const occurredAt = safeTimestamp(record.occurredAt) || new Date().toISOString();
	const url = sanitizeUrlParts(record.url);
	if (!trackingKey || !eventId || !url) return null;

	const referrer =
		record.referrer && typeof record.referrer === 'object'
			? (record.referrer as Record<string, unknown>)
			: undefined;
	const data = parseEventData(type as EventType, record.data);
	if (data == null) return null;

	return {
		type: type as EventType,
		trackingKey,
		eventId,
		occurredAt,
		visitorId: safeTransportId(record.visitorId, 120),
		sessionId: safeTransportId(record.sessionId, 120),
		url,
		referrer: referrer
			? {
					origin: safeString(referrer.origin, 180),
					path: sanitizePath(referrer.path)
				}
			: undefined,
		data
	};
}

function safeTransportId(value: unknown, maxLength = 128) {
	if (typeof value !== 'string') return undefined;
	const trimmed = value.trim();
	if (!trimmed || trimmed.length > maxLength) return undefined;
	return /^[a-z0-9_.:-]+$/i.test(trimmed) ? trimmed : undefined;
}

function safeTimestamp(value: unknown) {
	if (typeof value !== 'string' || value.length > 80) return undefined;
	const date = new Date(value);
	return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

function parseEventData(type: EventType, input: unknown) {
	const data = input && typeof input === 'object' ? (input as Record<string, unknown>) : {};
	if (type === 'page_view') return {};
	if (type === 'cta_click') {
		return {
			ctaId: safeOpaqueId(data.ctaId, 120),
			tagName: safeOpaqueId(data.tagName, 40),
			hrefPath: sanitizePath(data.hrefPath)
		};
	}
	if (type === 'form_start' || type === 'form_submit_attempt') {
		return {
			formId: safeOpaqueId(data.formId, 120),
			actionPath: sanitizePath(data.actionPath)
		};
	}
	if (type === 'conversion') {
		return {
			conversionId: safeOpaqueId(data.conversionId, 120)
		};
	}
	return null;
}

export function normalizeClientEvent(
	input: ClientEvent,
	resolved: Pick<NormalizedEvent, 'organizationId' | 'projectId' | 'siteId' | 'trackingKeyId'>
): NormalizedEvent {
	const data = input.data ?? {};
	return {
		id: input.eventId,
		type: input.type,
		...resolved,
		occurredAt: input.occurredAt,
		visitorId: input.visitorId,
		sessionId: input.sessionId,
		urlOrigin: input.url.origin || '',
		urlPath: input.url.path,
		utm: input.url.utm || {},
		referrerOrigin: input.referrer?.origin,
		referrerPath: input.referrer?.path,
		ctaId: typeof data.ctaId === 'string' ? data.ctaId : undefined,
		hrefPath: typeof data.hrefPath === 'string' ? data.hrefPath : undefined,
		tagName: typeof data.tagName === 'string' ? data.tagName : undefined,
		formId: typeof data.formId === 'string' ? data.formId : undefined,
		actionPath: typeof data.actionPath === 'string' ? data.actionPath : undefined,
		conversionId: typeof data.conversionId === 'string' ? data.conversionId : undefined
	};
}
