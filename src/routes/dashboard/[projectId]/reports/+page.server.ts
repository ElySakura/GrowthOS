import { error, fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { createAiReport, getProjectForUser, listReports, recordAuditLog } from '$lib/server/growthos';

export const load: PageServerLoad = async (event) => {
	if (!event.locals.user) error(401, 'Unauthorized');
	const project = await getProjectForUser(event.locals.user.id, event.params.projectId);
	if (!project) error(404, 'Project not found');
	const reports = await listReports(project.id);
	return { project, reports };
};

export const actions: Actions = {
	generate: async (event) => {
		if (!event.locals.user) return fail(401, { message: 'Unauthorized' });
		const project = await getProjectForUser(event.locals.user.id, event.params.projectId);
		if (!project) return fail(404, { message: 'Project not found' });
		const report = await createAiReport(project, event.platform?.env.AI);
		await recordAuditLog({
			userId: event.locals.user.id,
			organizationId: project.organizationId,
			projectId: project.id,
			action: 'ai_report.generated',
			metadata: { report_id: report.id, status: report.status }
		});
		return { generated: true, reportId: report.id };
	},
	retry: async (event) => {
		if (!event.locals.user) return fail(401, { message: 'Unauthorized' });
		const project = await getProjectForUser(event.locals.user.id, event.params.projectId);
		if (!project) return fail(404, { message: 'Project not found' });
		const form = await event.request.formData();
		const reportId = form.get('reportId')?.toString();
		if (!reportId) return fail(400, { message: 'Missing report id' });
		const report = await createAiReport(project, event.platform?.env.AI, { retryOfReportId: reportId });
		await recordAuditLog({
			userId: event.locals.user.id,
			organizationId: project.organizationId,
			projectId: project.id,
			action: 'ai_report.retry',
			metadata: { report_id: report.id, retry_of_report_id: reportId, status: report.status }
		});
		return { generated: true, reportId: report.id };
	}
};
