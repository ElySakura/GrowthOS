import { error, json, type RequestHandler } from '@sveltejs/kit';
import { getDashboardMetrics, getProjectForUser } from '$lib/server/growthos';

export const GET: RequestHandler = async (event) => {
	if (!event.locals.user) error(401, 'Unauthorized');
	const projectId = event.params.projectId;
	if (!projectId) error(400, 'Missing project id');
	const project = await getProjectForUser(event.locals.user.id, projectId);
	if (!project) error(404, 'Project not found');
	const metrics = await getDashboardMetrics(project.id, event.url.searchParams.get('range') || '7d');
	return json({ range: metrics.range, forms: metrics.forms });
};
