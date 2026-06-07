import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ parent }) => {
	const { projects } = await parent();
	if (projects[0]) redirect(302, `/dashboard/${projects[0].id}/summary`);
	redirect(302, '/dashboard/projects/new');
};
