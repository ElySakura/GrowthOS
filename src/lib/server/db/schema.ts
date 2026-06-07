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
	id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
	name: text('name').notNull(),
	plan: text('plan').notNull().default('standard'),
	ownerUserId: text('owner_user_id')
		.notNull()
		.references(() => user.id, { onDelete: 'cascade' }),
	createdAt: text('created_at').notNull().default(now()),
	updatedAt: text('updated_at').notNull().default(now())
});

export const organizationMembers = sqliteTable(
	'organization_members',
	{
		id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
		organizationId: text('organization_id')
			.notNull()
			.references(() => organizations.id, { onDelete: 'cascade' }),
		userId: text('user_id')
			.notNull()
			.references(() => user.id, { onDelete: 'cascade' }),
		role: text('role').notNull().default('owner'),
		createdAt: text('created_at').notNull().default(now())
	},
	(table) => [uniqueIndex('organization_members_org_user_idx').on(table.organizationId, table.userId)]
);

export const projects = sqliteTable(
	'projects',
	{
		id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
		organizationId: text('organization_id')
			.notNull()
			.references(() => organizations.id, { onDelete: 'cascade' }),
		name: text('name').notNull(),
		siteUrl: text('site_url').notNull(),
		allowedDomains: text('allowed_domains', { mode: 'json' }).$type<string[]>().notNull(),
		status: text('status').notNull().default('active'),
		createdAt: text('created_at').notNull().default(now()),
		updatedAt: text('updated_at').notNull().default(now())
	},
	(table) => [index('projects_organization_idx').on(table.organizationId)]
);

export const trackingKeys = sqliteTable(
	'tracking_keys',
	{
		id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
		projectId: text('project_id')
			.notNull()
			.references(() => projects.id, { onDelete: 'cascade' }),
		keyHash: text('key_hash').notNull(),
		keyPrefix: text('key_prefix').notNull(),
		status: text('status').notNull().default('active'),
		createdAt: text('created_at').notNull().default(now()),
		revokedAt: text('revoked_at')
	},
	(table) => [
		uniqueIndex('tracking_keys_hash_idx').on(table.keyHash),
		index('tracking_keys_project_idx').on(table.projectId)
	]
);

export const conversionRules = sqliteTable(
	'conversion_rules',
	{
		id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
		projectId: text('project_id')
			.notNull()
			.references(() => projects.id, { onDelete: 'cascade' }),
		type: text('type').notNull().default('url'),
		value: text('value').notNull(),
		enabled: integer('enabled', { mode: 'boolean' }).notNull().default(true),
		createdAt: text('created_at').notNull().default(now())
	},
	(table) => [index('conversion_rules_project_idx').on(table.projectId)]
);

export const aiReports = sqliteTable(
	'ai_reports',
	{
		id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
		organizationId: text('organization_id')
			.notNull()
			.references(() => organizations.id, { onDelete: 'cascade' }),
		projectId: text('project_id')
			.notNull()
			.references(() => projects.id, { onDelete: 'cascade' }),
		periodStart: text('period_start').notNull(),
		periodEnd: text('period_end').notNull(),
		status: text('status').notNull().default('completed'),
		promptVersion: text('prompt_version').notNull().default('growthos-ai-report-v1'),
		retryCount: integer('retry_count').notNull().default(0),
		summary: text('summary').notNull().default(''),
		insights: text('insights', { mode: 'json' }).$type<string[]>().notNull().default([]),
		nextActions: text('next_actions', { mode: 'json' }).$type<string[]>().notNull().default([]),
		modelName: text('model_name').notNull().default(''),
		rawModelOutput: text('raw_model_output'),
		errorMessage: text('error_message'),
		aggregatePayloadHash: text('aggregate_payload_hash'),
		generatedAt: text('generated_at'),
		createdAt: text('created_at').notNull().default(now())
	},
	(table) => [index('ai_reports_project_idx').on(table.projectId)]
);

export const ctaLabels = sqliteTable(
	'cta_labels',
	{
		id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
		projectId: text('project_id')
			.notNull()
			.references(() => projects.id, { onDelete: 'cascade' }),
		elementSelectorHash: text('element_selector_hash').notNull(),
		displayName: text('display_name').notNull(),
		updatedAt: text('updated_at').notNull().default(now())
	},
	(table) => [uniqueIndex('cta_labels_project_hash_idx').on(table.projectId, table.elementSelectorHash)]
);

export const formLabels = sqliteTable(
	'form_labels',
	{
		id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
		projectId: text('project_id')
			.notNull()
			.references(() => projects.id, { onDelete: 'cascade' }),
		fieldNameHash: text('field_name_hash').notNull(),
		displayName: text('display_name').notNull(),
		updatedAt: text('updated_at').notNull().default(now())
	},
	(table) => [uniqueIndex('form_labels_project_hash_idx').on(table.projectId, table.fieldNameHash)]
);

export const notificationSettings = sqliteTable(
	'notification_settings',
	{
		id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
		projectId: text('project_id')
			.notNull()
			.references(() => projects.id, { onDelete: 'cascade' }),
		weeklyReports: integer('weekly_reports', { mode: 'boolean' }).notNull().default(true),
		trackingStopped: integer('tracking_stopped', { mode: 'boolean' }).notNull().default(true),
		cvrDrop: integer('cvr_drop', { mode: 'boolean' }).notNull().default(true),
		formDropoff: integer('form_dropoff', { mode: 'boolean' }).notNull().default(true),
		trackingStoppedHours: integer('tracking_stopped_hours').notNull().default(24),
		minBaselinePv: integer('min_baseline_pv').notNull().default(100),
		minCurrentPv: integer('min_current_pv').notNull().default(30),
		cvrDropRatio: text('cvr_drop_ratio').notNull().default('0.5'),
		updatedAt: text('updated_at').notNull().default(now())
	},
	(table) => [uniqueIndex('notification_settings_project_idx').on(table.projectId)]
);

export const auditLogs = sqliteTable(
	'audit_logs',
	{
		id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
		organizationId: text('organization_id').references(() => organizations.id, { onDelete: 'cascade' }),
		projectId: text('project_id').references(() => projects.id, { onDelete: 'cascade' }),
		userId: text('user_id').references(() => user.id, { onDelete: 'set null' }),
		action: text('action').notNull(),
		metadata: text('metadata', { mode: 'json' }).$type<Record<string, string | number | boolean | null>>().notNull(),
		createdAt: text('created_at').notNull().default(now())
	},
	(table) => [index('audit_logs_organization_idx').on(table.organizationId)]
);

export const trackingDiagnostics = sqliteTable(
	'tracking_diagnostics',
	{
		id: text('id').primaryKey().$defaultFn(() => crypto.randomUUID()),
		organizationId: text('organization_id').references(() => organizations.id, { onDelete: 'cascade' }),
		projectId: text('project_id').references(() => projects.id, { onDelete: 'cascade' }),
		trackingKeyId: text('tracking_key_id').references(() => trackingKeys.id, { onDelete: 'set null' }),
		keyPrefix: text('key_prefix'),
		status: text('status').notNull(),
		reason: text('reason').notNull(),
		eventCount: integer('event_count').notNull().default(0),
		pageOrigin: text('page_origin'),
		metadata: text('metadata', { mode: 'json' }).$type<Record<string, string | number | boolean | null>>().notNull(),
		createdAt: text('created_at').notNull().default(now())
	},
	(table) => [
		index('tracking_diagnostics_project_created_idx').on(table.projectId, table.createdAt),
		index('tracking_diagnostics_key_prefix_idx').on(table.keyPrefix)
	]
);

export const userRelations = relations(user, ({ many }) => ({
	memberships: many(organizationMembers),
	sessions: many(session),
	accounts: many(account)
}));

export const organizationMemberRelations = relations(organizationMembers, ({ one }) => ({
	organization: one(organizations, {
		fields: [organizationMembers.organizationId],
		references: [organizations.id]
	}),
	user: one(user, {
		fields: [organizationMembers.userId],
		references: [user.id]
	})
}));

export const organizationRelations = relations(organizations, ({ many, one }) => ({
	owner: one(user, { fields: [organizations.ownerUserId], references: [user.id] }),
	members: many(organizationMembers),
	projects: many(projects)
}));

export const projectRelations = relations(projects, ({ many, one }) => ({
	organization: one(organizations, { fields: [projects.organizationId], references: [organizations.id] }),
	trackingKeys: many(trackingKeys),
	conversionRules: many(conversionRules),
	aiReports: many(aiReports),
	notificationSettings: many(notificationSettings),
	trackingDiagnostics: many(trackingDiagnostics)
}));

export const trackingKeyRelations = relations(trackingKeys, ({ one }) => ({
	project: one(projects, { fields: [trackingKeys.projectId], references: [projects.id] })
}));

export const conversionRuleRelations = relations(conversionRules, ({ one }) => ({
	project: one(projects, { fields: [conversionRules.projectId], references: [projects.id] })
}));

export const aiReportRelations = relations(aiReports, ({ one }) => ({
	project: one(projects, { fields: [aiReports.projectId], references: [projects.id] }),
	organization: one(organizations, { fields: [aiReports.organizationId], references: [organizations.id] })
}));

export const notificationSettingRelations = relations(notificationSettings, ({ one }) => ({
	project: one(projects, { fields: [notificationSettings.projectId], references: [projects.id] })
}));

export const trackingDiagnosticRelations = relations(trackingDiagnostics, ({ one }) => ({
	project: one(projects, { fields: [trackingDiagnostics.projectId], references: [projects.id] }),
	organization: one(organizations, { fields: [trackingDiagnostics.organizationId], references: [organizations.id] }),
	trackingKey: one(trackingKeys, { fields: [trackingDiagnostics.trackingKeyId], references: [trackingKeys.id] })
}));
