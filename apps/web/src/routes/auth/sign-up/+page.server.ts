import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { ApiAuthError, signUpEmail } from '$lib/server/api';

export const load: PageServerLoad = (event) => {
	if (event.locals.user) redirect(302, '/dashboard');
	return {};
};

export const actions: Actions = {
	default: async (event) => {
		const form = await event.request.formData();
		const email = form.get('email')?.toString() ?? '';
		const password = form.get('password')?.toString() ?? '';
		const name = form.get('name')?.toString() ?? '';

		try {
			await signUpEmail(event, {
				email,
				password,
				name,
				callbackURL: `${event.url.origin}/dashboard`
			});
		} catch (error) {
			if (error instanceof ApiAuthError) return fail(error.status, { message: error.message });
			return fail(500, { message: 'Unexpected sign up error' });
		}

		redirect(302, `/auth/check-email?email=${encodeURIComponent(email)}`);
	}
};
