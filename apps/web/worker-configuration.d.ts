/* Minimal Worker env types for the SvelteKit web app. */
/// <reference types="@cloudflare/workers-types" />

interface __WebEnv {
	AI?: Ai;
	ASSETS: Fetcher;
	PUBLIC_API_BASE_URL?: string;
	PUBLIC_TRACKER_URL?: string;
}

declare namespace Cloudflare {
	interface Env extends __WebEnv {}
}

interface Env extends __WebEnv {}
