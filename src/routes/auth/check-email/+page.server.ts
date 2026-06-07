import { fail, redirect } from '@sveltejs/kit';
import { APIError } from 'better-auth/api';
import type { Actions, PageServerLoad } from './$types';
import { auth } from '$lib/server/auth';
import { recordAuditLog } from '$lib/server/growthos';

export const load: PageServerLoad = (event) => {
	if (event.locals.user?.emailVerified) redirect(302, '/dashboard');
	const email = event.url.searchParams.get('email') ?? event.locals.user?.email ?? '';
	return { email };
};

export const actions: Actions = {
	resend: async (event) => {
		const form = await event.request.formData();
		const email = form.get('email')?.toString() ?? event.locals.user?.email ?? '';
		if (!email) return fail(400, { message: 'Email is required' });

		try {
			await auth.api.sendVerificationEmail({ body: { email, callbackURL: '/dashboard' }, headers: event.request.headers });
			await recordAuditLog({ userId: event.locals.user?.id, action: 'auth.verification_resent', metadata: { source: 'check_email' } });
			return { resent: true };
		} catch (error) {
			console.error(
				JSON.stringify({
					type: 'verification_resend_failed',
					error: error instanceof Error ? error.message : 'unknown'
				})
			);
			return fail(error instanceof APIError ? error.statusCode : 500, {
				message: error instanceof Error ? error.message : 'Verification email failed'
			});
		}
	}
};
