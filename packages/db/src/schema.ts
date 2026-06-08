import { relations, sql } from 'drizzle-orm';
import { index, integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

const now = () => sql`CURRENT_TIMESTAMP`;

export const user = sqliteTable('user', {
	id: text('id').primaryKey(),
	name: text('name').notNull(),
	email: text('email').notNull().unique(),
	emailVerified: integer('email_verified', { mode: 'boolean' }).notNull().default(false),
	image: text('image'),
	createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
	updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull()
});

export const session = sqliteTable('session', {
	id: text('id').primaryKey(),
	expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
	token: text('token').notNull().unique(),
	createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
	updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
	ipAddress: text('ip_address'),
	userAgent: text('user_agent'),
	userId: text('user_id')
		.notNull()
		.references(() => user.id, { onDelete: 'cascade' })
});

export const account = sqliteTable('account', {
	id: text('id').primaryKey(),
	accountId: text('account_id').notNull(),
	providerId: text('provider_id').notNull(),
	userId: text('user_id')
		.notNull()
		.references(() => user.id, { onDelete: 'cascade' }),
	accessToken: text('access_token'),
	refreshToken: text('refresh_token'),
	idToken: text('id_token'),
	accessTokenExpiresAt: integer('access_token_expires_at', { mode: 'timestamp' }),
	refreshTokenExpiresAt: integer('refresh_token_expires_at', { mode: 'timestamp' }),
	scope: text('scope'),
	password: text('password'),
	createdAt: integer('created_at', { mode: 'timestamp' }).notNull(),
	updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull()
});

export const verification = sqliteTable('verification', {
	id: text('id').primaryKey(),
	identifier: text('identifier').notNull(),
	value: text('value').notNull(),
	expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull(),
	createdAt: integer('created_at', { mode: 'timestamp' }),
	updatedAt: integer('updated_at', { mode: 'timestamp' })
});

export const organizations = sqliteTable('organizations', {
	id: text('id')
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	name: text('name').notNull(),
	slug: text('slug').notNull().unique(),
	createdAt: text('created_at').notNull().default(now()),
	updatedAt: text('updated_at').notNull().default(now())
});

export const organizationMembers = sqliteTable(
	'organization_members',
	{
		id: text('id')
			.primaryKey()
			.$defaultFn(() => crypto.randomUUID()),
		organizationId: text('organization_id')
			.notNull()
			.references(() => organizations.id, { onDelete: 'cascade' }),
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		role: text('role', { enum: ['owner', 'admin', 'member'] })
			.notNull()
			.default('owner'),
		createdAt: text('created_at').notNull().default(now())
	},
	(table) => [
		uniqueIndex('organization_members_org_user_idx').on(table.organizationId, table.userId)
	]
);

export const projects = sqliteTable(
	'projects',
	{
		id: text('id')
			.primaryKey()
			.$defaultFn(() => crypto.randomUUID()),
		organizationId: text('organization_id')
			.notNull()
			.references(() => organizations.id, { onDelete: 'cascade' }),
		name: text('name').notNull(),
		domain: text('domain').notNull(),
		createdAt: text('created_at').notNull().default(now()),
		updatedAt: text('updated_at').notNull().default(now())
	},
	(table) => [index('projects_organization_idx').on(table.organizationId)]
);

export const sites = sqliteTable(
	'sites',
	{
		id: text('id')
			.primaryKey()
			.$defaultFn(() => crypto.randomUUID()),
		organizationId: text('organization_id')
			.notNull()
			.references(() => organizations.id, { onDelete: 'cascade' }),
		projectId: text('project_id')
			.notNull()
			.references(() => projects.id, { onDelete: 'cascade' }),
		name: text('name').notNull(),
		domain: text('domain').notNull(),
		createdAt: text('created_at').notNull().default(now()),
		updatedAt: text('updated_at').notNull().default(now())
	},
	(table) => [index('sites_project_idx').on(table.projectId)]
);

export const trackingKeys = sqliteTable(
	'tracking_keys',
	{
		id: text('id')
			.primaryKey()
			.$defaultFn(() => crypto.randomUUID()),
		organizationId: text('organization_id')
			.notNull()
			.references(() => organizations.id, { onDelete: 'cascade' }),
		projectId: text('project_id')
			.notNull()
			.references(() => projects.id, { onDelete: 'cascade' }),
		siteId: text('site_id')
			.notNull()
			.references(() => sites.id, { onDelete: 'cascade' }),
		keyPrefix: text('key_prefix').notNull(),
		keyHash: text('key_hash').notNull(),
		status: text('status', { enum: ['active', 'revoked'] })
			.notNull()
			.default('active'),
		createdAt: text('created_at').notNull().default(now()),
		revokedAt: text('revoked_at')
	},
	(table) => [
		uniqueIndex('tracking_keys_hash_idx').on(table.keyHash),
		index('tracking_keys_project_idx').on(table.projectId),
		index('tracking_keys_prefix_idx').on(table.keyPrefix)
	]
);

export const eventFiles = sqliteTable(
	'event_files',
	{
		id: text('id')
			.primaryKey()
			.$defaultFn(() => crypto.randomUUID()),
		organizationId: text('organization_id').notNull(),
		projectId: text('project_id').notNull(),
		siteId: text('site_id').notNull(),
		r2Key: text('r2_key').notNull(),
		eventCount: integer('event_count').notNull(),
		fromTs: text('from_ts').notNull(),
		toTs: text('to_ts').notNull(),
		createdAt: text('created_at').notNull().default(now())
	},
	(table) => [index('event_files_project_created_idx').on(table.projectId, table.createdAt)]
);

export const dailyMetrics = sqliteTable(
	'daily_metrics',
	{
		id: text('id')
			.primaryKey()
			.$defaultFn(() => crypto.randomUUID()),
		organizationId: text('organization_id').notNull(),
		projectId: text('project_id').notNull(),
		siteId: text('site_id').notNull(),
		date: text('date').notNull(),
		pageViews: integer('page_views').notNull().default(0),
		ctaClicks: integer('cta_clicks').notNull().default(0),
		formStarts: integer('form_starts').notNull().default(0),
		formSubmitAttempts: integer('form_submit_attempts').notNull().default(0),
		conversions: integer('conversions').notNull().default(0),
		createdAt: text('created_at').notNull().default(now()),
		updatedAt: text('updated_at').notNull().default(now())
	},
	(table) => [uniqueIndex('daily_metrics_unique_idx').on(table.projectId, table.siteId, table.date)]
);

export const hourlyMetrics = sqliteTable(
	'hourly_metrics',
	{
		id: text('id')
			.primaryKey()
			.$defaultFn(() => crypto.randomUUID()),
		organizationId: text('organization_id').notNull(),
		projectId: text('project_id').notNull(),
		siteId: text('site_id').notNull(),
		date: text('date').notNull(),
		hour: integer('hour').notNull(),
		pageViews: integer('page_views').notNull().default(0),
		ctaClicks: integer('cta_clicks').notNull().default(0),
		formStarts: integer('form_starts').notNull().default(0),
		formSubmitAttempts: integer('form_submit_attempts').notNull().default(0),
		conversions: integer('conversions').notNull().default(0),
		createdAt: text('created_at').notNull().default(now()),
		updatedAt: text('updated_at').notNull().default(now())
	},
	(table) => [
		uniqueIndex('hourly_metrics_unique_idx').on(
			table.projectId,
			table.siteId,
			table.date,
			table.hour
		)
	]
);

export const ctaMetricsDaily = sqliteTable(
	'cta_metrics_daily',
	{
		id: text('id')
			.primaryKey()
			.$defaultFn(() => crypto.randomUUID()),
		organizationId: text('organization_id').notNull(),
		projectId: text('project_id').notNull(),
		siteId: text('site_id').notNull(),
		date: text('date').notNull(),
		ctaId: text('cta_id').notNull(),
		hrefPath: text('href_path'),
		clicks: integer('clicks').notNull().default(0),
		createdAt: text('created_at').notNull().default(now()),
		updatedAt: text('updated_at').notNull().default(now())
	},
	(table) => [
		uniqueIndex('cta_metrics_daily_unique_idx').on(
			table.projectId,
			table.siteId,
			table.date,
			table.ctaId
		)
	]
);

export const formMetricsDaily = sqliteTable(
	'form_metrics_daily',
	{
		id: text('id')
			.primaryKey()
			.$defaultFn(() => crypto.randomUUID()),
		organizationId: text('organization_id').notNull(),
		projectId: text('project_id').notNull(),
		siteId: text('site_id').notNull(),
		date: text('date').notNull(),
		formId: text('form_id').notNull(),
		actionPath: text('action_path'),
		starts: integer('starts').notNull().default(0),
		submitAttempts: integer('submit_attempts').notNull().default(0),
		createdAt: text('created_at').notNull().default(now()),
		updatedAt: text('updated_at').notNull().default(now())
	},
	(table) => [
		uniqueIndex('form_metrics_daily_unique_idx').on(
			table.projectId,
			table.siteId,
			table.date,
			table.formId
		)
	]
);

export const weeklyReports = sqliteTable(
	'weekly_reports',
	{
		id: text('id')
			.primaryKey()
			.$defaultFn(() => crypto.randomUUID()),
		organizationId: text('organization_id').notNull(),
		projectId: text('project_id').notNull(),
		siteId: text('site_id').notNull(),
		weekStartDate: text('week_start_date').notNull(),
		weekEndDate: text('week_end_date').notNull(),
		summary: text('summary').notNull(),
		insightsJson: text('insights_json', { mode: 'json' }).$type<string[]>().notNull(),
		recommendationsJson: text('recommendations_json', { mode: 'json' }).$type<string[]>().notNull(),
		provider: text('provider', { enum: ['rule_based', 'ai'] })
			.notNull()
			.default('rule_based'),
		createdAt: text('created_at').notNull().default(now())
	},
	(table) => [index('weekly_reports_project_week_idx').on(table.projectId, table.weekStartDate)]
);

export const organizationsRelations = relations(organizations, ({ many }) => ({
	members: many(organizationMembers),
	projects: many(projects)
}));

export const projectsRelations = relations(projects, ({ one, many }) => ({
	organization: one(organizations, {
		fields: [projects.organizationId],
		references: [organizations.id]
	}),
	sites: many(sites)
}));

export const sitesRelations = relations(sites, ({ one, many }) => ({
	project: one(projects, { fields: [sites.projectId], references: [projects.id] }),
	trackingKeys: many(trackingKeys)
}));
