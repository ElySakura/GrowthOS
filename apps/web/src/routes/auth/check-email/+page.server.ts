import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { ApiAuthError, sendVerificationEmail } from '$lib/server/api';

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
			await sendVerificationEmail(event, {
				email,
				callbackURL: `${event.url.origin}/dashboard`
			});
			return { resent: true };
		} catch (error) {
			console.error(
				JSON.stringify({
					type: 'verification_resend_failed',
					error: error instanceof Error ? error.message : 'unknown'
				})
			);
			return fail(error instanceof ApiAuthError ? error.status : 500, {
				message: error instanceof Error ? error.message : 'Verification email failed'
			});
		}
	}
};
