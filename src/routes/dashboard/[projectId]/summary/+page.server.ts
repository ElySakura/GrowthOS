import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import { getDashboardMetrics, getProjectForUser, getProjectTrackingDiagnostics, normalizeDashboardFilters } from '$lib/server/growthos';

export const load: PageServerLoad = async (event) => {
	if (!event.locals.user) error(401, 'Unauthorized');
	const project = await getProjectForUser(event.locals.user.id, event.params.projectId);
	if (!project) error(404, 'Project not found');
	const filters = normalizeDashboardFilters(event.url.searchParams);
	const [metrics, diagnostics] = await Promise.all([getDashboardMetrics(project.id, filters), getProjectTrackingDiagnostics(project)]);
	return { project, metrics, diagnostics, filters, range: filters.range };
};
