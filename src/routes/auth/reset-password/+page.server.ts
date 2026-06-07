import { fail, redirect } from '@sveltejs/kit';
import { APIError } from 'better-auth/api';
import type { Actions, PageServerLoad } from './$types';
import { auth } from '$lib/server/auth';
import { recordAuditLog } from '$lib/server/growthos';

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
		if (newPassword.length < 8) return fail(400, { message: 'Password must be at least 8 characters' });

		try {
			await auth.api.resetPassword({ body: { token, newPassword } });
			await recordAuditLog({ action: 'auth.password_reset_completed', metadata: { source: 'reset_password' } });
		} catch (error) {
			console.error(
				JSON.stringify({
					type: 'password_reset_failed',
					error: error instanceof Error ? error.message : 'unknown'
				})
			);
			return fail(error instanceof APIError ? error.statusCode : 500, {
				message: error instanceof Error ? error.message : 'Password reset failed'
			});
		}

		redirect(302, '/auth/sign-in?reset=success');
	}
};
