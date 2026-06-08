import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = ({ params, url }) => {
	redirect(302, `/dashboard/${params.projectId}/settings${url.search}`);
};
