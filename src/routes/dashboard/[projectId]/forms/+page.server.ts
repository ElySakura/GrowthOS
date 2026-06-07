import { error, fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { getDashboardMetrics, getProjectForUser, normalizeDashboardFilters, saveFormLabel } from '$lib/server/growthos';

export const load: PageServerLoad = async (event) => {
	if (!event.locals.user) error(401, 'Unauthorized');
	const project = await getProjectForUser(event.locals.user.id, event.params.projectId);
	if (!project) error(404, 'Project not found');
	const filters = normalizeDashboardFilters(event.url.searchParams);
	const metrics = await getDashboardMetrics(project.id, filters);
	return { project, forms: metrics.forms, filters, range: filters.range };
};

export const actions: Actions = {
	label: async (event) => {
		if (!event.locals.user) return fail(401, { message: 'Unauthorized' });
		const project = await getProjectForUser(event.locals.user.id, event.params.projectId);
		if (!project) return fail(404, { message: 'Project not found' });
		const form = await event.request.formData();
		const id = form.get('id')?.toString() ?? '';
		const displayName = form.get('displayName')?.toString() ?? '';
		try {
			await saveFormLabel({ userId: event.locals.user.id, project, id, displayName });
			return { labelSaved: true };
		} catch (error) {
			return fail(400, { message: error instanceof Error ? error.message : 'Label save failed' });
		}
	}
};
