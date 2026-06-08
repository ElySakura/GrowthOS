// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		interface Platform {
			env: Env;
			ctx: ExecutionContext;
			caches: CacheStorage;
			cf?: IncomingRequestCfProperties;
		}

		interface Locals {
			user?: {
				id: string;
				name?: string | null;
				email: string;
				emailVerified?: boolean;
				image?: string | null;
				createdAt?: string | Date;
				updatedAt?: string | Date;
			};
			session?: {
				id: string;
				expiresAt: string | Date;
				createdAt?: string | Date;
				updatedAt?: string | Date;
				ipAddress?: string | null;
				userAgent?: string | null;
				userId: string;
			};
		}

		// interface Error {}
		// interface PageData {}
		// interface PageState {}
	}
}

export {};
