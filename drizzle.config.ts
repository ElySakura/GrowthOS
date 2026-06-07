import { defineConfig } from 'drizzle-kit';
import { existsSync, readFileSync } from 'node:fs';

function loadEnvFile(path: string) {
	if (!existsSync(path)) return;
	for (const line of readFileSync(path, 'utf8').split(/\r?\n/)) {
		const trimmed = line.trim();
		if (!trimmed || trimmed.startsWith('#')) continue;
		const separator = trimmed.indexOf('=');
		if (separator < 1) continue;
		const key = trimmed.slice(0, separator).trim();
		const value = trimmed
			.slice(separator + 1)
			.trim()
			.replace(/^['"]|['"]$/g, '');
		process.env[key] = value;
	}
}

loadEnvFile('.env');
loadEnvFile('.env.local');

const url = process.env.DATABASE_URL || 'file:local.db';

export default defineConfig({
	schema: './src/lib/server/db/schema.ts',
	dialect: 'turso',
	dbCredentials: {
		authToken: process.env.DATABASE_AUTH_TOKEN,
		url
	},
	verbose: true,
	strict: false
});
