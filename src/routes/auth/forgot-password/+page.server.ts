import { fail, redirect } from '@sveltejs/kit';
import { APIError } from 'better-auth/api';
import type { Actions, PageServerLoad } from './$types';
import { auth } from '$lib/server/auth';
import { recordAuditLog } from '$lib/server/growthos';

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
			await auth.api.requestPasswordReset({ body: { email, redirectTo: '/auth/reset-password' } });
			await recordAuditLog({ action: 'auth.password_reset_requested', metadata: { source: 'forgot_password' } });
			return { sent: true };
		} catch (error) {
			console.error(
				JSON.stringify({
					type: 'password_reset_request_failed',
					error: error instanceof Error ? error.message : 'unknown'
				})
			);
			return fail(error instanceof APIError ? error.statusCode : 500, {
				message: error instanceof Error ? error.message : 'Password reset email failed'
			});
		}
	}
};
