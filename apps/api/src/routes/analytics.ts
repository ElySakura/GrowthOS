import { and, desc, eq } from 'drizzle-orm';
import { sites, weeklyReports } from '@yybc/db';
import { requireProjectAccess } from '../middleware/tenant';
import { createWeeklyReport, getCta, getForms, getSummary } from '../services/analytics';
import type { ApiApp, ApiContext } from '../types';

export function registerAnalyticsRoutes(app: ApiApp) {
	app.get('/v1/projects/:projectId/analytics/summary', async (c) => {
		const access = await requireProjectAccess(c, c.req.param('projectId'));
		if (!access) return c.json({ error: 'Project not found' }, 404);
		return c.json(await getSummary(access.db, analyticsParams(c, access.project.id)));
	});

	app.get('/v1/projects/:projectId/analytics/cta', async (c) => {
		const access = await requireProjectAccess(c, c.req.param('projectId'));
		if (!access) return c.json({ error: 'Project not found' }, 404);
		return c.json(await getCta(access.db, analyticsParams(c, access.project.id)));
	});

	app.get('/v1/projects/:projectId/analytics/forms', async (c) => {
		const access = await requireProjectAccess(c, c.req.param('projectId'));
		if (!access) return c.json({ error: 'Project not found' }, 404);
		return c.json(await getForms(access.db, analyticsParams(c, access.project.id)));
	});

	app.get('/v1/projects/:projectId/reports/weekly', async (c) => {
		const access = await requireProjectAccess(c, c.req.param('projectId'));
		if (!access) return c.json({ error: 'Project not found' }, 404);
		const rows = await access.db.query.weeklyReports.findMany({
			where: eq(weeklyReports.projectId, access.project.id),
			orderBy: desc(weeklyReports.createdAt)
		});
		return c.json({ reports: rows });
	});

	app.get('/v1/projects/:projectId/reports/weekly/:reportId', async (c) => {
		const access = await requireProjectAccess(c, c.req.param('projectId'));
		if (!access) return c.json({ error: 'Project not found' }, 404);
		const report = await access.db.query.weeklyReports.findFirst({
			where: and(
				eq(weeklyReports.id, c.req.param('reportId')),
				eq(weeklyReports.projectId, access.project.id)
			)
		});
		if (!report) return c.json({ error: 'Report not found' }, 404);
		return c.json({ report });
	});

	app.post('/v1/projects/:projectId/reports/weekly', async (c) => {
		const access = await requireProjectAccess(c, c.req.param('projectId'));
		if (!access) return c.json({ error: 'Project not found' }, 404);
		const body = await c.req.json().catch(() => ({}));
		const site = await access.db.query.sites.findFirst({
			where: eq(sites.projectId, access.project.id)
		});
		if (!site) return c.json({ error: 'Site not found' }, 404);
		const weekStartDate =
			typeof body.weekStartDate === 'string'
				? body.weekStartDate
				: new Date().toISOString().slice(0, 10);
		const weekEndDate = typeof body.weekEndDate === 'string' ? body.weekEndDate : weekStartDate;
		const report = await createWeeklyReport(access.db, {
			organizationId: access.project.organizationId,
			projectId: access.project.id,
			siteId: site.id,
			weekStartDate,
			weekEndDate
		});
		return c.json({ report }, 201);
	});
}

function analyticsParams(c: ApiContext, projectId: string) {
	const url = new URL(c.req.url);
	return {
		projectId,
		siteId: url.searchParams.get('siteId') || undefined,
		from: url.searchParams.get('from') || undefined,
		to: url.searchParams.get('to') || undefined
	};
}
