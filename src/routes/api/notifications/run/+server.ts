import { env } from '$env/dynamic/private';
import { error, json, type RequestHandler } from '@sveltejs/kit';
import { runEmailNotifications } from '$lib/server/growthos';

function authorized(request: Request) {
	if (!env.CRON_SECRET) return false;
	const bearer = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
	const header = request.headers.get('x-cron-secret');
	return bearer === env.CRON_SECRET || header === env.CRON_SECRET;
}

export const POST: RequestHandler = async (event) => {
	if (!authorized(event.request)) error(401, 'Unauthorized');
	const result = await runEmailNotifications(event.platform?.env.AI);
	return json(result);
};
