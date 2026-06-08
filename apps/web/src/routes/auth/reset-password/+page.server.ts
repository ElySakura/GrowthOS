import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { ApiAuthError, resetPassword } from '$lib/server/api';

export const load: PageServerLoad = (event) => {
	const token = event.url.searchParams.get('token') ?? '';
	return { token };
};

export const actions: Actions = {
	default: async (event) => {
		const form = await event.request.formData();
		const token = form.get('token')?.toString() ?? '';
		const newPassword = form.get('newPassword')?.toString() ?? '';
		if (!token) return fail(400, { message: 'Reset token is missing' });
		if (newPassword.length < 8)
			return fail(400, { message: 'Password must be at least 8 characters' });

		try {
			await resetPassword(event, { token, newPassword });
		} catch (error) {
			console.error(
				JSON.stringify({
					type: 'password_reset_failed',
					error: error instanceof Error ? error.message : 'unknown'
				})
			);
			return fail(error instanceof ApiAuthError ? error.status : 500, {
				message: error instanceof Error ? error.message : 'Password reset failed'
			});
		}

		redirect(302, '/auth/sign-in?reset=success');
	}
};
