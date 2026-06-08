import { redirect, type RequestHandler } from '@sveltejs/kit';
import { signOut } from '$lib/server/api';

export const POST: RequestHandler = async (event) => {
	await signOut(event);
	redirect(302, '/auth/sign-in');
};
