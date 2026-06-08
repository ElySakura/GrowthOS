import { betterAuth } from 'better-auth/minimal';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { createDb, type Database } from '@yybc/db';
import { sendPasswordResetEmail, sendVerificationEmail } from './email';

export type AuthEnv = {
	BETTER_AUTH_SECRET?: string;
	BETTER_AUTH_URL?: string;
	WEB_ORIGIN?: string;
	RESEND_API_KEY?: string;
	RESEND_FROM_EMAIL?: string;
	TURSO_DATABASE_URL?: string;
	TURSO_AUTH_TOKEN?: string;
	DATABASE_URL?: string;
	DATABASE_AUTH_TOKEN?: string;
};

export function createAuth(env: AuthEnv, db: Database = createDb(env)) {
	return betterAuth({
		baseURL: env.BETTER_AUTH_URL || 'http://localhost:8787/auth',
		secret: env.BETTER_AUTH_SECRET || 'growthos-dev-secret-change-in-production',
		database: drizzleAdapter(db, { provider: 'sqlite' }),
		emailAndPassword: {
			enabled: true,
			requireEmailVerification: true,
			revokeSessionsOnPasswordReset: true,
			resetPasswordTokenExpiresIn: 60 * 60,
			sendResetPassword: async ({ user, url }) => {
				await sendPasswordResetEmail(env, { to: user.email, resetUrl: url });
			}
		},
		session: {
			expiresIn: 60 * 60 * 24 * 7,
			updateAge: 60 * 60 * 24
		},
		emailVerification: {
			sendVerificationEmail: async ({ user, url }) => {
				await sendVerificationEmail(env, { to: user.email, verificationUrl: url });
			},
			sendOnSignUp: true,
			sendOnSignIn: true,
			autoSignInAfterVerification: true,
			expiresIn: 60 * 60
		}
	});
}
