import { and, desc, eq } from 'drizzle-orm';
import { generateTrackingKey, hashTrackingKey, keyPrefix, sites, trackingKeys } from '@yybc/db';
import { trackerSource } from '@yybc/tracker';
import { requireProjectAccess } from '../middleware/tenant';
import type { ApiApp } from '../types';

export function registerTrackingRoutes(app: ApiApp) {
	app.get('/tracker.js', (c) =>
		c.text(trackerSource(), 200, {
			'Content-Type': 'application/javascript; charset=utf-8',
			'Cache-Control': 'public, max-age=60'
		})
	);

	app.post('/v1/projects/:projectId/tracking-key', async (c) => {
		const access = await requireProjectAccess(c, c.req.param('projectId'));
		if (!access) return c.json({ error: 'Project not found' }, 404);
		const body = await c.req.json().catch(() => ({}));
		const siteId = typeof body.siteId === 'string' ? body.siteId : undefined;
		const site = siteId
			? await access.db.query.sites.findFirst({
					where: and(eq(sites.id, siteId), eq(sites.projectId, access.project.id))
				})
			: await access.db.query.sites.findFirst({ where: eq(sites.projectId, access.project.id) });
		if (!site) return c.json({ error: 'Site not found' }, 404);

		const key = generateTrackingKey();
		const [trackingKey] = await access.db
			.insert(trackingKeys)
			.values({
				organizationId: access.project.organizationId,
				projectId: access.project.id,
				siteId: site.id,
				keyPrefix: keyPrefix(key),
				keyHash: await hashTrackingKey(key, c.env.TRACKING_KEY_PEPPER || '')
			})
			.returning();
		const { keyHash, ...publicTrackingKey } = trackingKey;
		void keyHash;
		return c.json({ trackingKey: publicTrackingKey, key }, 201);
	});

	app.get('/v1/projects/:projectId/tracking-key', async (c) => {
		const access = await requireProjectAccess(c, c.req.param('projectId'));
		if (!access) return c.json({ error: 'Project not found' }, 404);
		const rows = await access.db
			.select({
				id: trackingKeys.id,
				organizationId: trackingKeys.organizationId,
				projectId: trackingKeys.projectId,
				siteId: trackingKeys.siteId,
				keyPrefix: trackingKeys.keyPrefix,
				status: trackingKeys.status,
				createdAt: trackingKeys.createdAt,
				revokedAt: trackingKeys.revokedAt
			})
			.from(trackingKeys)
			.where(eq(trackingKeys.projectId, access.project.id))
			.orderBy(desc(trackingKeys.createdAt));
		return c.json({ trackingKeys: rows });
	});

	app.delete('/v1/projects/:projectId/tracking-key/:keyId', async (c) => {
		const access = await requireProjectAccess(c, c.req.param('projectId'));
		if (!access) return c.json({ error: 'Project not found' }, 404);
		await access.db
			.update(trackingKeys)
			.set({ status: 'revoked', revokedAt: new Date().toISOString() })
			.where(
				and(
					eq(trackingKeys.id, c.req.param('keyId')),
					eq(trackingKeys.projectId, access.project.id)
				)
			);
		return c.json({ ok: true });
	});
}
