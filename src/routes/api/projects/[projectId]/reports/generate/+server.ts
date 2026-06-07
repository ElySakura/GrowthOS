import { error, json, type RequestHandler } from '@sveltejs/kit';
import { createAiReport, getProjectForUser, recordAuditLog } from '$lib/server/growthos';

export const POST: RequestHandler = async (event) => {
	if (!event.locals.user) error(401, 'Unauthorized');
	const projectId = event.params.projectId;
	if (!projectId) error(400, 'Missing project id');
	const project = await getProjectForUser(event.locals.user.id, projectId);
	if (!project) error(404, 'Project not found');
	const report = await createAiReport(project, event.platform?.env.AI);
	await recordAuditLog({
		userId: event.locals.user.id,
		organizationId: project.organizationId,
		projectId: project.id,
		action: 'ai_report.generated_api',
		metadata: { report_id: report.id, status: report.status }
	});
	return json({ report }, { status: 201 });
};
