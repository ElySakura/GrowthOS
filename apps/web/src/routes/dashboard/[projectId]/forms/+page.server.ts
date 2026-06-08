import { error, fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { getDashboardMetrics, getProject, normalizeDashboardFilters } from '$lib/server/api';

export const load: PageServerLoad = async (event) => {
	if (!event.locals.user) error(401, 'Unauthorized');
	const filters = normalizeDashboardFilters(event.url.searchParams);
	const project = await getProject(event, event.params.projectId).catch(() => null);
	if (!project) error(404, 'Project not found');
	const metrics = await getDashboardMetrics(event, project.id, filters);
	return { project, forms: metrics.forms, filters, range: filters.range };
};

export const actions: Actions = {
	label: async (event) => {
		if (!event.locals.user) return fail(401, { labelSaved: false, message: 'Unauthorized' });
		return fail(501, {
			labelSaved: false,
			message: 'Form label API is not available in the Hono boundary yet.'
		});
	}
};
