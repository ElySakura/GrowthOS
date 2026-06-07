import { eq } from 'drizzle-orm';
import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { aiReports } from '$lib/server/db/schema';
import { getProjectForUser } from '$lib/server/growthos';

export const load: PageServerLoad = async (event) => {
	if (!event.locals.user) error(401, 'Unauthorized');
	const project = await getProjectForUser(event.locals.user.id, event.params.projectId);
	if (!project) error(404, 'Project not found');
	const report = await db.query.aiReports.findFirst({ where: eq(aiReports.id, event.params.reportId) });
	if (!report || report.projectId !== project.id) error(404, 'Report not found');
	return { project, report };
};
