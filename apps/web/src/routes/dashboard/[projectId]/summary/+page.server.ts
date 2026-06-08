import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';
import {
	getDashboardMetrics,
	getProject,
	getProjectDiagnostics,
	normalizeDashboardFilters
} from '$lib/server/api';

export const load: PageServerLoad = async (event) => {
	if (!event.locals.user) error(401, 'Unauthorized');
	const filters = normalizeDashboardFilters(event.url.searchParams);
	const project = await getProject(event, event.params.projectId).catch(() => null);
	if (!project) error(404, 'Project not found');
	const [metrics, diagnostics] = await Promise.all([
		getDashboardMetrics(event, project.id, filters),
		getProjectDiagnostics(event, project)
	]);
	return { project, metrics, diagnostics, filters, range: filters.range };
};
