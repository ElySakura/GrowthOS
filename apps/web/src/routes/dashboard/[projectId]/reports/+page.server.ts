import { error, fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { createWeeklyReport, getProject, listWeeklyReports } from '$lib/server/api';

export const load: PageServerLoad = async (event) => {
	if (!event.locals.user) error(401, 'Unauthorized');
	const project = await getProject(event, event.params.projectId).catch(() => null);
	if (!project) error(404, 'Project not found');
	const reports = await listWeeklyReports(event, project.id);
	return { project, reports };
};

export const actions: Actions = {
	generate: async (event) => {
		if (!event.locals.user) return fail(401, { message: 'Unauthorized' });
		const project = await getProject(event, event.params.projectId).catch(() => null);
		if (!project) return fail(404, { message: 'Project not found' });
		const report = await createWeeklyReport(event, project.id);
		return { generated: true, reportId: report.id };
	},
	retry: async (event) => {
		if (!event.locals.user) return fail(401, { message: 'Unauthorized' });
		const project = await getProject(event, event.params.projectId).catch(() => null);
		if (!project) return fail(404, { message: 'Project not found' });
		const form = await event.request.formData();
		const reportId = form.get('reportId')?.toString();
		if (!reportId) return fail(400, { message: 'Missing report id' });
		const report = await createWeeklyReport(event, project.id);
		return { generated: true, reportId: report.id };
	}
};
