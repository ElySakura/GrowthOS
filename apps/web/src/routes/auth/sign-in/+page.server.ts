import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { ApiAuthError, signInEmail } from '$lib/server/api';

export const load: PageServerLoad = (event) => {
	if (event.locals.user) redirect(302, '/dashboard');
	return { resetSuccess: event.url.searchParams.get('reset') === 'success' };
};

export const actions: Actions = {
	default: async (event) => {
		const form = await event.request.formData();
		const email = form.get('email')?.toString() ?? '';
		const password = form.get('password')?.toString() ?? '';

		try {
			await signInEmail(event, {
				email,
				password,
				callbackURL: `${event.url.origin}/dashboard`
			});
		} catch (error) {
			if (error instanceof ApiAuthError) {
				return fail(error.status === 403 ? 403 : 400, {
					message:
						error.status === 403
							? 'メール認証が必要です。確認メールを再送しました。'
							: error.message
				});
			}
			return fail(500, { message: 'Unexpected sign in error' });
		}

		redirect(302, '/dashboard');
	}
};
