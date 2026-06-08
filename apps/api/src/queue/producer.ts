import type { NormalizedEvent } from '@yybc/shared';
import type { Env } from '../types';

export async function enqueueEvents(env: Env, events: NormalizedEvent[]) {
	if (!env.EVENTS_QUEUE) return false;
	await Promise.all(events.map((event) => env.EVENTS_QUEUE?.send(event)));
	return true;
}
