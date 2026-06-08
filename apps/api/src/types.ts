import type { Context, Hono } from 'hono';
import type { NormalizedEvent } from '@yybc/shared';

export type Env = {
	WEB_ORIGIN?: string;
	BETTER_AUTH_SECRET?: string;
	BETTER_AUTH_URL?: string;
	RESEND_API_KEY?: string;
	RESEND_FROM_EMAIL?: string;
	TURSO_DATABASE_URL?: string;
	TURSO_AUTH_TOKEN?: string;
	DATABASE_URL?: string;
	DATABASE_AUTH_TOKEN?: string;
	TRACKING_KEY_PEPPER?: string;
	AI_PROVIDER?: 'rule_based' | 'ai';
	EVENTS_QUEUE?: Queue<NormalizedEvent>;
	EVENTS_BUCKET?: R2Bucket;
};

export type Variables = {
	userId: string;
};

export type ApiBindings = { Bindings: Env; Variables: Variables };
export type ApiApp = Hono<ApiBindings>;
export type ApiContext = Context<ApiBindings>;
