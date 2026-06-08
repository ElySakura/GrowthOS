import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { ApiAuthError, requestPasswordReset } from '$lib/server/api';

export const load: PageServerLoad = (event) => {
	if (event.locals.user) redirect(302, '/dashboard');
	return {};
};

export const actions: Actions = {
	default: async (event) => {
		const form = await event.request.formData();
		const email = form.get('email')?.toString() ?? '';
		if (!email) return fail(400, { message: 'Email is required' });

		try {
			await requestPasswordReset(event, {
				email,
				redirectTo: `${event.url.origin}/auth/reset-password`
			});
			return { sent: true };
		} catch (error) {
			console.error(
				JSON.stringify({
					type: 'password_reset_request_failed',
					error: error instanceof Error ? error.message : 'unknown'
				})
			);
			return fail(error instanceof ApiAuthError ? error.status : 500, {
				message: error instanceof Error ? error.message : 'Password reset email failed'
			});
		}
	}
};
