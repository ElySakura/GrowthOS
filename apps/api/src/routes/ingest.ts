import { and, eq } from 'drizzle-orm';
import { createDb, hashTrackingKey, sites, trackingKeys } from '@yybc/db';
import { normalizeClientEvent, validateClientEventsPayload } from '@yybc/shared';
import { enqueueEvents } from '../queue/producer';
import { originMatchesDomain } from '../services/tracking-key';
import type { ApiApp } from '../types';

export function registerIngestRoutes(app: ApiApp) {
	app.post('/ingest/v1/events', async (c) => {
		const payload = await c.req.json().catch(() => null);
		const validation = validateClientEventsPayload(payload);
		if (!validation.ok) {
			return c.json(
				{ error: validation.message },
				{ status: validation.status as 400 | 401 | 403 | 413 | 429 }
			);
		}

		const trackingKey = validation.events[0]?.trackingKey;
		if (!trackingKey || validation.events.some((event) => event.trackingKey !== trackingKey)) {
			return c.json({ error: 'Mixed tracking keys are not allowed' }, 400);
		}

		const db = createDb(c.env);
		const keyHash = await hashTrackingKey(trackingKey, c.env.TRACKING_KEY_PEPPER || '');
		const trackingKeyRow = await db.query.trackingKeys.findFirst({
			where: and(eq(trackingKeys.keyHash, keyHash), eq(trackingKeys.status, 'active'))
		});
		if (!trackingKeyRow) return c.json({ error: 'Invalid tracking key' }, 401);

		const site = await db.query.sites.findFirst({ where: eq(sites.id, trackingKeyRow.siteId) });
		if (!site) return c.json({ error: 'Site not found' }, 404);
		const headerOrigin = requestOrigin(c.req.header('origin'), c.req.header('referer'));
		if (headerOrigin && !originMatchesDomain(headerOrigin, site.domain)) {
			return c.json({ error: 'Origin is not allowed' }, 403);
		}
		if (
			!validation.events.every((event) => originMatchesDomain(event.url.origin || '', site.domain))
		) {
			return c.json({ error: 'Origin is not allowed' }, 403);
		}

		const normalized = validation.events.map((event) =>
			normalizeClientEvent(event, {
				organizationId: trackingKeyRow.organizationId,
				projectId: trackingKeyRow.projectId,
				siteId: trackingKeyRow.siteId,
				trackingKeyId: trackingKeyRow.id
			})
		);

		const queued = await enqueueEvents(c.env, normalized);
		if (!queued) return c.json({ error: 'Event queue is not configured' }, 503);

		return c.json({ ok: true });
	});
}

function requestOrigin(origin?: string, referer?: string) {
	if (origin) return origin;
	if (!referer) return undefined;
	try {
		return new URL(referer).origin;
	} catch {
		return undefined;
	}
}
