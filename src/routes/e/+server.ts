import { json, type RequestHandler } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { hasPiiRisk } from '$lib/server/privacy';
import {
	recordTrackingDiagnostic,
	sendEventsToTinybird,
	shortKeyPrefix,
	isLikelyBotUserAgent,
	trackingDiagnosticStatusForMessage,
	validateEvents
} from '$lib/server/growthos';

type RateBucket = { count: number; resetAt: number };

const rateBuckets = new Map<string, RateBucket>();

const maxPayloadBytes = () => Number(env.INGEST_MAX_PAYLOAD_BYTES || 64_000);
const maxEventsPerRequest = () => Number(env.INGEST_MAX_EVENTS || 20);
const maxRequestsPerMinute = () => Number(env.INGEST_RATE_LIMIT_PER_MINUTE || 120);

function corsHeaders(origin: string | null) {
	const headers: Record<string, string> = {
		'Access-Control-Allow-Methods': 'POST, OPTIONS',
		'Access-Control-Allow-Headers': 'Content-Type',
		'Access-Control-Allow-Credentials': 'true',
		Vary: 'Origin',
		'Access-Control-Max-Age': '600'
	};
	if (origin) headers['Access-Control-Allow-Origin'] = origin;
	return headers;
}

function jsonWithCors(body: Record<string, unknown>, init: ResponseInit, origin: string | null = null) {
	const headers = { ...corsHeaders(origin) };
	if (init.headers && !Array.isArray(init.headers) && !(init.headers instanceof Headers)) {
		Object.assign(headers, init.headers);
	}
	return json(body, { ...init, headers });
}

function isRateLimited(keyPrefix: string, origin: string | null) {
	const now = Date.now();
	const bucketKey = `${keyPrefix}:${origin || 'unknown'}`;
	const existing = rateBuckets.get(bucketKey);
	if (!existing || existing.resetAt <= now) {
		rateBuckets.set(bucketKey, { count: 1, resetAt: now + 60_000 });
		return false;
	}
	existing.count += 1;
	return existing.count > maxRequestsPerMinute();
}

export const OPTIONS: RequestHandler = async (event) => {
	return new Response(null, { status: 204, headers: corsHeaders(event.request.headers.get('origin')) });
};

export const POST: RequestHandler = async (event) => {
	const requestOrigin = event.request.headers.get('origin');
	const contentLength = Number(event.request.headers.get('content-length') || 0);
	const maxBytes = maxPayloadBytes();
	if (contentLength > maxBytes) return jsonWithCors({ error: 'Payload too large' }, { status: 413 }, requestOrigin);
	if (isLikelyBotUserAgent(event.request.headers.get('user-agent'))) {
		return jsonWithCors({ error: 'Bot traffic rejected' }, { status: 403 }, requestOrigin);
	}

	const rawBody = await event.request.text();
	if (new TextEncoder().encode(rawBody).byteLength > maxBytes) return jsonWithCors({ error: 'Payload too large' }, { status: 413 }, requestOrigin);
	let payload: { key?: unknown; events?: unknown } | null = null;
	try {
		payload = (JSON.parse(rawBody || 'null') as { key?: unknown; events?: unknown } | null) ?? null;
	} catch {
		return jsonWithCors({ error: 'Invalid payload' }, { status: 400 }, requestOrigin);
	}
	if (!payload || typeof payload.key !== 'string' || !Array.isArray(payload.events)) {
		return jsonWithCors({ error: 'Invalid payload' }, { status: 400 }, requestOrigin);
	}
	if (payload.events.length === 0 || payload.events.length > maxEventsPerRequest()) {
		await recordTrackingDiagnostic({
			status: 'rejected_payload',
			reason: 'Event count limit rejected',
			keyPrefix: shortKeyPrefix(payload.key),
			eventCount: payload.events.length
		});
		return jsonWithCors({ error: 'Event count limit rejected' }, { status: 400 }, requestOrigin);
	}
	if (isRateLimited(shortKeyPrefix(payload.key), requestOrigin)) {
		await recordTrackingDiagnostic({
			status: 'rejected_payload',
			reason: 'Rate limit exceeded',
			keyPrefix: shortKeyPrefix(payload.key),
			eventCount: payload.events.length
		});
		return jsonWithCors({ error: 'Rate limit exceeded' }, { status: 429 }, requestOrigin);
	}
	if (hasPiiRisk(payload.events)) {
		await recordTrackingDiagnostic({
			status: 'rejected_pii',
			reason: 'PII risk rejected',
			keyPrefix: shortKeyPrefix(payload.key),
			eventCount: payload.events.length
		});
		return jsonWithCors({ error: 'PII risk rejected' }, { status: 400 }, requestOrigin);
	}

	const validation = await validateEvents({
		key: payload.key,
		events: payload.events.filter((item): item is Record<string, unknown> => item != null && typeof item === 'object'),
		request: event.request
	});
	if (!validation.ok) {
		await recordTrackingDiagnostic({
			status: trackingDiagnosticStatusForMessage(validation.message),
			reason: validation.message,
			project: 'project' in validation ? validation.project : null,
			trackingKey: 'trackingKey' in validation ? validation.trackingKey : null,
			keyPrefix: shortKeyPrefix(payload.key),
			eventCount: payload.events.length,
			pageOrigin: 'pageOrigin' in validation ? validation.pageOrigin : null
		});
		return jsonWithCors({ error: validation.message }, { status: validation.status }, requestOrigin);
	}

	await recordTrackingDiagnostic({
		status: 'accepted',
		reason: 'Accepted by ingest validation',
		project: validation.project,
		trackingKey: validation.trackingKey,
		eventCount: validation.events.length,
		pageOrigin: validation.events[0]?.page_origin ?? null
	});

	const delivery = sendEventsToTinybird(validation.events)
		.then(async (result) => {
			await recordTrackingDiagnostic({
				status: result.delivered ? 'tinybird_delivered' : 'tinybird_skipped',
				reason: result.reason,
				project: validation.project,
				trackingKey: validation.trackingKey,
				eventCount: validation.events.length,
				pageOrigin: validation.events[0]?.page_origin ?? null
			});
		})
		.catch(async (error) => {
			const message = error instanceof Error ? error.message : 'unknown';
			console.error(JSON.stringify({ type: 'tinybird_ingest_failed', error: message }));
			await recordTrackingDiagnostic({
				status: 'tinybird_failed',
				reason: message,
				project: validation.project,
				trackingKey: validation.trackingKey,
				eventCount: validation.events.length,
				pageOrigin: validation.events[0]?.page_origin ?? null
			});
		});
	if (event.platform?.ctx) {
		event.platform.ctx.waitUntil(delivery);
	} else {
		await delivery;
	}

	return jsonWithCors({ accepted: validation.events.length }, { status: 200 }, requestOrigin);
};
