import adapter from '@sveltejs/adapter-cloudflare';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	compilerOptions: {
		// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
		runes: ({ filename }) => (filename.split(/[/\\]/).includes('node_modules') ? undefined : true)
	},
	kit: {
		adapter: adapter(),
		csrf: {
			// Tracker ingest is owned by apps/api. Web keeps CSRF relaxed so previews do not
			// conflict with the API-origin tracker setup.
			checkOrigin: false
		},
		typescript: {
			config: (config) => config
		}
	}
};

export default config;
