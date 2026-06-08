import { createClient, type Client } from '@tursodatabase/serverless/compat';
import { drizzle, type LibSQLDatabase } from 'drizzle-orm/libsql';
import * as schema from './schema';

export type Database = LibSQLDatabase<typeof schema>;

export type DbEnv = {
	TURSO_DATABASE_URL?: string;
	TURSO_AUTH_TOKEN?: string;
	DATABASE_URL?: string;
	DATABASE_AUTH_TOKEN?: string;
};

export function createTursoClient(env: DbEnv): Client {
	const url = env.TURSO_DATABASE_URL || env.DATABASE_URL;
	if (!url) {
		throw new Error('TURSO_DATABASE_URL or DATABASE_URL is required');
	}
	if (url.startsWith('file:')) {
		throw new Error('@tursodatabase/serverless requires a Turso remote URL, not a file: URL');
	}
	const authToken = env.TURSO_AUTH_TOKEN || env.DATABASE_AUTH_TOKEN || undefined;
	return createClient({ url, authToken });
}

export function createDb(env: DbEnv): Database {
	return drizzle(createTursoClient(env) as never, { schema });
}
