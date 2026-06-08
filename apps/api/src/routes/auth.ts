import { createAuth } from '../services/auth';
import type { ApiApp } from '../types';

export function registerAuthRoutes(app: ApiApp) {
	app.all('/auth/*', async (c) => {
		const auth = createAuth(c.env);
		return auth.handler(c.req.raw);
	});

	app.get('/v1/me', async (c) => {
		const auth = createAuth(c.env);
		const session = await auth.api.getSession({ headers: c.req.raw.headers });
		return c.json({ user: session?.user ?? null, session: session?.session ?? null });
	});
}
