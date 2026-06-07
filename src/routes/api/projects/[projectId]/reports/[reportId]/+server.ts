import { eq } from 'drizzle-orm';
import { error, json, type RequestHandler } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { aiReports } from '$lib/server/db/schema';
import { getProjectForUser } from '$lib/server/growthos';

export const GET: RequestHandler = async (event) => {
	if (!event.locals.user) error(401, 'Unauthorized');
	const projectId = event.params.projectId;
	const reportId = event.params.reportId;
	if (!projectId || !reportId) error(400, 'Missing route parameter');
	const project = await getProjectForUser(event.locals.user.id, projectId);
	if (!project) error(404, 'Project not found');
	const report = await db.query.aiReports.findFirst({ where: eq(aiReports.id, reportId) });
	if (!report || report.projectId !== project.id) error(404, 'Report not found');
	return json({ report });
};
