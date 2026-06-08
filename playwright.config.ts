import { defineConfig } from '@playwright/test';

export default defineConfig({
	webServer: {
		command: 'pnpm --filter @yybc/web build && pnpm --filter @yybc/web preview',
		port: 5173
	},
	testMatch: '**/*.e2e.{ts,js}'
});
