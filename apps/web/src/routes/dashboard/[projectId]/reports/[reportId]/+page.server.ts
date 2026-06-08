import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { getProject, getWeeklyReport } from '$lib/server/api';

export const load: PageServerLoad = async (event) => {
	if (!event.locals.user) error(401, 'Unauthorized');
	const project = await getProject(event, event.params.projectId).catch(() => null);
	if (!project) error(404, 'Project not found');
	const report = await getWeeklyReport(event, project.id, event.params.reportId).catch(() => null);
	if (!report) error(404, 'Report not found');
	return { project, report };
};
