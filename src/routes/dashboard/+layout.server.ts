import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';
import { ensureOrganizationForUser, getUserProjects } from '$lib/server/growthos';

export const load: LayoutServerLoad = async (event) => {
	if (!event.locals.user) redirect(302, '/auth/sign-in');
	if (!event.locals.user.emailVerified) {
		redirect(302, `/auth/check-email?email=${encodeURIComponent(event.locals.user.email)}`);
	}
	const organization = await ensureOrganizationForUser(event.locals.user.id);
	const projects = await getUserProjects(event.locals.user.id);
	const activeProjectId = event.params.projectId && projects.some((project) => project.id === event.params.projectId) ? event.params.projectId : undefined;
	return { user: event.locals.user, organization, projects, activeProjectId };
};
