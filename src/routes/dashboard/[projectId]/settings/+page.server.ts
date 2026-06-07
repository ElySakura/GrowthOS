import { fail } from '@sveltejs/kit';
import { error } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { auditLogs, conversionRules, projects } from '$lib/server/db/schema';
import { env } from '$env/dynamic/private';
import {
	getProjectForUser,
	getProjectNotificationSettings,
	getProjectTrackingDiagnostics,
	listActiveSessions,
	parseAllowedDomains,
	recordAuditLog,
	regenerateTrackingKey,
	revokeSessionForUser,
	sendProjectTestEvent,
	updateProjectNotificationSettings
} from '$lib/server/growthos';
import { and, desc, eq, like } from 'drizzle-orm';

export const load: PageServerLoad = async (event) => {
	if (!event.locals.user) error(401, 'Unauthorized');
	const project = await getProjectForUser(event.locals.user.id, event.params.projectId);
	if (!project) error(404, 'Project not found');
	const rules = await db.query.conversionRules.findMany({ where: eq(conversionRules.projectId, project.id) });
	const diagnostics = await getProjectTrackingDiagnostics(project);
	const notificationSettings = await getProjectNotificationSettings(project.id);
	const sessions = await listActiveSessions(event.locals.user.id);
	const auditAction = event.url.searchParams.get('audit_action') || '';
	const audit = await db.query.auditLogs.findMany({
		where: auditAction
			? and(eq(auditLogs.organizationId, project.organizationId), like(auditLogs.action, `%${auditAction}%`))
			: eq(auditLogs.organizationId, project.organizationId),
		orderBy: [desc(auditLogs.createdAt)],
		limit: 20
	});
	const requestedTab = event.url.searchParams.get('tab');
	const activeTab = requestedTab === 'diagnostics' || requestedTab === 'account' || requestedTab === 'notifications' ? requestedTab : 'project';
	const trackerOrigin = env.TRACKER_ORIGIN || env.ORIGIN || event.url.origin;
	return { project, rules, diagnostics, notificationSettings, sessions, audit, auditAction, activeTab, trackerOrigin };
};

export const actions: Actions = {
	update: async (event) => {
		if (!event.locals.user) return fail(401, { message: 'Unauthorized' });
		const project = await getProjectForUser(event.locals.user.id, event.params.projectId);
		if (!project) return fail(404, { message: 'Project not found' });
		const form = await event.request.formData();
		const name = form.get('name')?.toString() ?? project.name;
		const siteUrl = form.get('siteUrl')?.toString() ?? project.siteUrl;
		const allowedDomains = parseAllowedDomains(siteUrl, form.get('allowedDomains')?.toString() ?? '');
		const conversionPath = form.get('conversionPath')?.toString() ?? '/thanks';
		await db.update(projects).set({ name, siteUrl, allowedDomains, updatedAt: new Date().toISOString() }).where(eq(projects.id, project.id));
		await db
			.update(conversionRules)
			.set({ value: conversionPath, enabled: true })
			.where(and(eq(conversionRules.projectId, project.id), eq(conversionRules.type, 'url')));
		await recordAuditLog({
			userId: event.locals.user.id,
			organizationId: project.organizationId,
			projectId: project.id,
			action: 'project.settings_updated',
			metadata: { allowed_domain_count: allowedDomains.length }
		});
		return { updated: true };
	},
	regenerate: async (event) => {
		if (!event.locals.user) return fail(401, { message: 'Unauthorized' });
		try {
			const result = await regenerateTrackingKey(event.locals.user.id, event.params.projectId);
			await recordAuditLog({
				userId: event.locals.user.id,
				organizationId: result.project.organizationId,
				projectId: result.project.id,
				action: 'tracking_key.regenerated',
				metadata: { key_prefix: result.keyPrefix }
			});
			return { regenerated: true, key: result.key, tag: result.tag };
		} catch (error) {
			return fail(400, { message: error instanceof Error ? error.message : 'Regeneration failed' });
		}
	},
	testEvent: async (event) => {
		if (!event.locals.user) return fail(401, { message: 'Unauthorized' });
		const project = await getProjectForUser(event.locals.user.id, event.params.projectId);
		if (!project) return fail(404, { message: 'Project not found' });
		try {
			const delivery = await sendProjectTestEvent(project);
			await recordAuditLog({
				userId: event.locals.user.id,
				organizationId: project.organizationId,
				projectId: project.id,
				action: 'tracking.test_event_sent',
				metadata: { tinybird_delivered: delivery.delivered }
			});
			return { testEventSent: true, tinybirdDelivered: delivery.delivered, message: delivery.reason };
		} catch (error) {
			return fail(400, { message: error instanceof Error ? error.message : 'Test event failed' });
		}
	},
	notifications: async (event) => {
		if (!event.locals.user) return fail(401, { message: 'Unauthorized' });
		const project = await getProjectForUser(event.locals.user.id, event.params.projectId);
		if (!project) return fail(404, { message: 'Project not found' });
		try {
			await updateProjectNotificationSettings({
				userId: event.locals.user.id,
				project,
				form: await event.request.formData()
			});
			return { notificationsUpdated: true };
		} catch (error) {
			return fail(400, { message: error instanceof Error ? error.message : 'Notification settings failed' });
		}
	},
	revokeSession: async (event) => {
		if (!event.locals.user) return fail(401, { message: 'Unauthorized' });
		const form = await event.request.formData();
		const sessionId = form.get('sessionId')?.toString();
		if (!sessionId) return fail(400, { message: 'Missing session id' });
		try {
			await revokeSessionForUser({ userId: event.locals.user.id, sessionId });
			return { sessionRevoked: true };
		} catch (error) {
			return fail(400, { message: error instanceof Error ? error.message : 'Session revoke failed' });
		}
	}
};
