import { paraglideVitePlugin } from '@inlang/paraglide-js';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';
import { playwright } from '@vitest/browser-playwright';
import { sveltekit } from '@sveltejs/kit/vite';

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit(),
		paraglideVitePlugin({
			project: './project.inlang',
			outdir: './src/lib/paraglide',
			strategy: ['url', 'cookie', 'preferredLanguage', 'baseLocale'],
			disableAsyncLocalStorage: true,
			urlPatterns: [
				{
					pattern: ':protocol://:domain(.*)::port?/:path(.*)?',
					localized: [
						['ja-jp', ':protocol://:domain(.*)::port?/ja-jp/:path(.*)?'],
						['en-us', ':protocol://:domain(.*)::port?/en-us/:path(.*)?'],
						['es-es', ':protocol://:domain(.*)::port?/es-es/:path(.*)?']
					]
				}
			],
			routeStrategies: [
				{ match: '/api/:path(.*)?', exclude: true },
				{ match: '/auth/:path(.*)?', exclude: true },
				{ match: '/demo/:path(.*)?', exclude: true },
				{ match: '/e', exclude: true },
				{ match: '/t.js', exclude: true },
				{ match: '/favicon.svg', exclude: true },
				{ match: '/_app/:path(.*)?', exclude: true }
			]
		})
	],
	test: {
		expect: { requireAssertions: true },
		projects: [
			{
				extends: './vite.config.ts',
				test: {
					name: 'client',
					browser: {
						enabled: true,
						provider: playwright(),
						instances: [{ browser: 'chromium', headless: true }]
					},
					include: ['src/**/*.svelte.{test,spec}.{js,ts}'],
					exclude: ['src/lib/server/**']
				}
			},

			{
				extends: './vite.config.ts',
				test: {
					name: 'server',
					environment: 'node',
					include: ['src/**/*.{test,spec}.{js,ts}'],
					exclude: ['src/**/*.svelte.{test,spec}.{js,ts}']
				}
			}
		]
	}
});
