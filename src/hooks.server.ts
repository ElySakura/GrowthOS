import { building, dev } from '$app/environment';
import { getLocale, getTextDirection } from '$lib/paraglide/runtime';
import { auth } from '$lib/server/auth';
import { paraglideMiddleware } from '$lib/paraglide/server';
import { svelteKitHandler } from 'better-auth/svelte-kit';
import { error, type Handle } from '@sveltejs/kit';

const handleBetterAuth: Handle = async ({ event, resolve }) => {
	if (!dev && event.url.pathname.startsWith('/demo')) {
		error(404, 'Not found');
	}

	const session = await auth.api.getSession({ headers: event.request.headers });

	if (session) {
		event.locals.session = session.session;
		event.locals.user = session.user;
	}

	return svelteKitHandler({ event, resolve, auth, building });
};

export const handle: Handle = async ({ event, resolve }) => {
	return paraglideMiddleware(event.request, () => {
		const resolveWithLocale: typeof resolve = (resolveEvent, options) =>
			resolve(resolveEvent, {
				...options,
				transformPageChunk: async (input) => {
					const html = (await options?.transformPageChunk?.(input)) ?? input.html;

					return html
						.replaceAll('%paraglide.lang%', getLocale())
						.replaceAll('%paraglide.dir%', getTextDirection());
				}
			});

		return handleBetterAuth({ event, resolve: resolveWithLocale });
	});
};
