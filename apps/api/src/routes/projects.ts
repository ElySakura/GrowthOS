import { and, desc, eq } from 'drizzle-orm';
import { organizationMembers, organizations, projects, sites } from '@yybc/db';
import { requireProjectAccess } from '../middleware/tenant';
import { sanitizeDomain } from '../services/tracking-key';
import { createApiDb } from '../services/turso';
import type { ApiApp } from '../types';

export function registerProjectRoutes(app: ApiApp) {
	app.get('/v1/organizations', async (c) => {
		const db = createApiDb(c.env);
		const rows = await db
			.select({
				id: organizations.id,
				name: organizations.name,
				slug: organizations.slug,
				role: organizationMembers.role
			})
			.from(organizationMembers)
			.innerJoin(organizations, eq(organizations.id, organizationMembers.organizationId))
			.where(eq(organizationMembers.userId, c.get('userId')));
		return c.json({ organizations: rows });
	});

	app.post('/v1/organizations', async (c) => {
		const db = createApiDb(c.env);
		const body = await c.req.json().catch(() => ({}));
		const name =
			typeof body.name === 'string' && body.name.trim()
				? body.name.trim().slice(0, 80)
				: 'Default Organization';
		const slugBase =
			name
				.toLowerCase()
				.replace(/[^a-z0-9]+/g, '-')
				.replace(/(^-|-$)/g, '') || 'org';
		const [organization] = await db
			.insert(organizations)
			.values({ name, slug: `${slugBase}-${crypto.randomUUID().slice(0, 8)}` })
			.returning();
		await db
			.insert(organizationMembers)
			.values({ organizationId: organization.id, userId: c.get('userId'), role: 'owner' });
		return c.json({ organization }, 201);
	});

	app.get('/v1/projects', async (c) => {
		const db = createApiDb(c.env);
		const rows = await db
			.select({
				id: projects.id,
				organizationId: projects.organizationId,
				name: projects.name,
				domain: projects.domain,
				createdAt: projects.createdAt
			})
			.from(projects)
			.innerJoin(
				organizationMembers,
				eq(organizationMembers.organizationId, projects.organizationId)
			)
			.where(eq(organizationMembers.userId, c.get('userId')))
			.orderBy(desc(projects.createdAt));
		return c.json({ projects: rows });
	});

	app.post('/v1/projects', async (c) => {
		const db = createApiDb(c.env);
		const body = await c.req.json().catch(() => ({}));
		const organizationId = typeof body.organizationId === 'string' ? body.organizationId : '';
		const membership = await db.query.organizationMembers.findFirst({
			where: and(
				eq(organizationMembers.organizationId, organizationId),
				eq(organizationMembers.userId, c.get('userId'))
			)
		});
		if (!membership) return c.json({ error: 'Organization not found' }, 404);

		const name =
			typeof body.name === 'string' && body.name.trim()
				? body.name.trim().slice(0, 80)
				: 'New Project';
		const domain = sanitizeDomain(body.domain);
		if (!domain) return c.json({ error: 'Invalid domain' }, 400);

		const [project] = await db
			.insert(projects)
			.values({ organizationId, name, domain })
			.returning();
		const [site] = await db
			.insert(sites)
			.values({ organizationId, projectId: project.id, name: `${name} site`, domain })
			.returning();
		return c.json({ project, site }, 201);
	});

	app.get('/v1/projects/:projectId', async (c) => {
		const access = await requireProjectAccess(c, c.req.param('projectId'));
		if (!access) return c.json({ error: 'Project not found' }, 404);
		return c.json({ project: access.project });
	});

	app.patch('/v1/projects/:projectId', async (c) => {
		const access = await requireProjectAccess(c, c.req.param('projectId'));
		if (!access) return c.json({ error: 'Project not found' }, 404);
		const body = await c.req.json().catch(() => ({}));
		const name =
			typeof body.name === 'string' && body.name.trim()
				? body.name.trim().slice(0, 80)
				: access.project.name;
		const domain = body.domain === undefined ? access.project.domain : sanitizeDomain(body.domain);
		if (!domain) return c.json({ error: 'Invalid domain' }, 400);
		const [project] = await access.db
			.update(projects)
			.set({ name, domain, updatedAt: new Date().toISOString() })
			.where(eq(projects.id, access.project.id))
			.returning();
		await access.db
			.update(sites)
			.set({ name: `${name} site`, domain, updatedAt: new Date().toISOString() })
			.where(eq(sites.projectId, access.project.id));
		return c.json({ project });
	});

	app.get('/v1/projects/:projectId/sites', async (c) => {
		const access = await requireProjectAccess(c, c.req.param('projectId'));
		if (!access) return c.json({ error: 'Project not found' }, 404);
		const rows = await access.db.query.sites.findMany({
			where: eq(sites.projectId, access.project.id)
		});
		return c.json({ sites: rows });
	});

	app.post('/v1/projects/:projectId/sites', async (c) => {
		const access = await requireProjectAccess(c, c.req.param('projectId'));
		if (!access) return c.json({ error: 'Project not found' }, 404);
		const body = await c.req.json().catch(() => ({}));
		const domain = sanitizeDomain(body.domain);
		if (!domain) return c.json({ error: 'Invalid domain' }, 400);
		const name =
			typeof body.name === 'string' && body.name.trim() ? body.name.trim().slice(0, 80) : domain;
		const [site] = await access.db
			.insert(sites)
			.values({
				organizationId: access.project.organizationId,
				projectId: access.project.id,
				name,
				domain
			})
			.returning();
		return c.json({ site }, 201);
	});
}
