import { Hono } from 'hono';
import { registerAuthMiddleware } from './middleware/auth';
import { registerSecurityMiddleware } from './middleware/security';
import { consumeEventBatch } from './queue/consumer';
import { registerAnalyticsRoutes } from './routes/analytics';
import { registerAuthRoutes } from './routes/auth';
import { registerIngestRoutes } from './routes/ingest';
import { registerProjectRoutes } from './routes/projects';
import { registerTrackingRoutes } from './routes/tracking';
import type { ApiBindings, Env } from './types';
import type { NormalizedEvent } from '@yybc/shared';

const app = new Hono<ApiBindings>();

registerSecurityMiddleware(app);

app.get('/health', (c) => c.json({ ok: true, service: 'growth-os-api' }));

registerAuthRoutes(app);
registerAuthMiddleware(app);
registerProjectRoutes(app);
registerTrackingRoutes(app);
registerAnalyticsRoutes(app);
registerIngestRoutes(app);

export default {
	fetch: app.fetch,
	queue(batch: MessageBatch<NormalizedEvent>, env: Env) {
		return consumeEventBatch(batch, env);
	}
};
