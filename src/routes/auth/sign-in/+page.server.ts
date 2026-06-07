import { fail, redirect } from '@sveltejs/kit';
import { APIError } from 'better-auth/api';
import type { Actions, PageServerLoad } from './$types';
import { auth } from '$lib/server/auth';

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
			await auth.api.signInEmail({ body: { email, password, callbackURL: '/dashboard' } });
		} catch (error) {
			if (error instanceof APIError) {
				return fail(error.statusCode === 403 ? 403 : 400, {
					message:
						error.statusCode === 403
							? 'メール認証が必要です。確認メールを再送しました。'
							: error.message
				});
			}
			return fail(500, { message: 'Unexpected sign in error' });
		}

		redirect(302, '/dashboard');
	}
};
