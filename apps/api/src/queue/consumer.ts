import { createDb } from '@yybc/db';
import type { NormalizedEvent } from '@yybc/shared';
import { persistEventBatch } from '../services/r2';
import type { Env } from '../types';

export async function consumeEventBatch(batch: MessageBatch<NormalizedEvent>, env: Env) {
	if (!env.EVENTS_BUCKET) throw new Error('EVENTS_BUCKET binding is required');
	const db = createDb(env);
	await persistEventBatch(
		db,
		env.EVENTS_BUCKET,
		batch.messages.map((message) => message.body)
	);
	for (const message of batch.messages) message.ack();
}
