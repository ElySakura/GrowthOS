import type { ApiApp, Env } from '../types';

export function corsHeaders(origin: string | null, env: Env, path = '') {
	const allowed = env.WEB_ORIGIN || 'http://localhost:5173';
	const isIngest = path.startsWith('/ingest/');
	const headers: Record<string, string> = {
		'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
		'Access-Control-Allow-Headers': 'Content-Type,Authorization',
		'Access-Control-Allow-Credentials': 'true',
		Vary: 'Origin'
	};

	if (isIngest && origin) headers['Access-Control-Allow-Origin'] = origin;
	if (!isIngest && (origin === allowed || origin == null)) {
		headers['Access-Control-Allow-Origin'] = origin || allowed;
	}

	return headers;
}

export function registerSecurityMiddleware(app: ApiApp) {
	app.use('*', async (c, next) => {
		if (c.req.method === 'OPTIONS') {
			return new Response(null, {
				status: 204,
				headers: corsHeaders(c.req.header('origin') || null, c.env, c.req.path)
			});
		}

		await next();

		for (const [key, value] of Object.entries(
			corsHeaders(c.req.header('origin') || null, c.env, c.req.path)
		)) {
			c.res.headers.set(key, value);
		}
	});
}
