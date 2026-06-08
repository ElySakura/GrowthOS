import { getLocale, getTextDirection } from '$lib/paraglide/runtime';
import { getCurrentAuth } from '$lib/server/api';
import { paraglideMiddleware } from '$lib/paraglide/server';
import type { Handle } from '@sveltejs/kit';

export const handle: Handle = async ({ event, resolve }) => {
	return paraglideMiddleware(event.request, () => {
		const authPromise = getCurrentAuth(event);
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

		return authPromise.then(({ user, session }) => {
			if (user) event.locals.user = user;
			if (session) event.locals.session = session;
			return resolveWithLocale(event);
		});
	});
};
