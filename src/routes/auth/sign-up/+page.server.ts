import { eq } from 'drizzle-orm';
import { fail, redirect } from '@sveltejs/kit';
import { APIError } from 'better-auth/api';
import type { Actions, PageServerLoad } from './$types';
import { auth } from '$lib/server/auth';
import { db } from '$lib/server/db';
import { user } from '$lib/server/db/schema';
import { ensureOrganizationForUser } from '$lib/server/growthos';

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
		const company = form.get('company')?.toString() ?? '';

		try {
			await auth.api.signUpEmail({ body: { email, password, name, callbackURL: '/dashboard' } });
			const [createdUser] = await db.select().from(user).where(eq(user.email, email.toLowerCase())).limit(1);
			if (createdUser) await ensureOrganizationForUser(createdUser.id, company);
		} catch (error) {
			if (error instanceof APIError) return fail(400, { message: error.message });
			return fail(500, { message: 'Unexpected sign up error' });
		}

		redirect(302, `/auth/check-email?email=${encodeURIComponent(email)}`);
	}
};
