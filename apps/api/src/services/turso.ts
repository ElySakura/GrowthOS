import { createDb } from '@yybc/db';
import type { Env } from '../types';

export function createApiDb(env: Env) {
	return createDb(env);
}
