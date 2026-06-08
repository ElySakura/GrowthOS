import { createAuth } from '../services/auth';
import type { ApiApp, ApiContext } from '../types';

export async function requireUser(c: ApiContext) {
	const auth = createAuth(c.env);
	const session = await auth.api.getSession({ headers: c.req.raw.headers });
	if (!session?.user?.id) return null;
	return session.user.id;
}

export function registerAuthMiddleware(app: ApiApp) {
	app.use('/v1/*', async (c, next) => {
		const userId = await requireUser(c);
		if (!userId) return c.json({ error: 'Unauthorized' }, 401);
		c.set('userId', userId);
		await next();
	});
}
