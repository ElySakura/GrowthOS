import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { createProject } from '$lib/server/api';

export const load: PageServerLoad = async () => ({});

export const actions: Actions = {
	default: async (event) => {
		if (!event.locals.user) return fail(401, { message: 'Unauthorized' });
		const form = await event.request.formData();
		const name = form.get('name')?.toString() ?? '';
		const siteUrl = form.get('siteUrl')?.toString() ?? '';
		const allowedDomains = form.get('allowedDomains')?.toString() ?? '';
		const conversionPath = form.get('conversionPath')?.toString() ?? '/thanks';
		if (!name || !siteUrl) return fail(400, { message: 'Project name and site URL are required' });
		try {
			void allowedDomains;
			void conversionPath;
			const result = await createProject(event, { name, siteUrl });
			return { created: true, projectId: result.project.id, key: result.key, tag: result.tag };
		} catch (error) {
			return fail(400, {
				message: error instanceof Error ? error.message : 'Project creation failed'
			});
		}
	}
};
