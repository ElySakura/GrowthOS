import { env } from '$env/dynamic/public';
import { error, fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import {
	ensureOrganization,
	getProject,
	getProjectDiagnostics,
	getTrackingKeys,
	issueTrackingKey,
	revokeTrackingKey,
	updateProject
} from '$lib/server/api';

const notificationSettings = {
	weeklyReports: false,
	trackingStopped: false,
	cvrDrop: false,
	formDropoff: false,
	trackingStoppedHours: 24,
	minBaselinePv: 100,
	minCurrentPv: 20,
	cvrDropRatio: 0.7
};

type DiagnosticRecord = {
	id: string;
	status: string;
	reason: string;
	pageOrigin: string | null;
	eventCount: number;
	createdAt: string;
};

type AuditRecord = {
	id: string;
	action: string;
	metadata: Record<string, unknown>;
	createdAt: string;
};

const unavailable = (message: string) => ({
	updated: false,
	regenerated: false,
	revoked: false,
	testEventSent: false,
	pipelineDelivered: false,
	sessionRevoked: false,
	notificationsUpdated: false,
	key: '',
	tag: '',
	message
});

export const load: PageServerLoad = async (event) => {
	if (!event.locals.user) error(401, 'Unauthorized');
	const project = await getProject(event, event.params.projectId).catch(() => null);
	if (!project) error(404, 'Project not found');
	const [diagnostics, organization, trackingKeys] = await Promise.all([
		getProjectDiagnostics(event, project),
		ensureOrganization(event),
		getTrackingKeys(event, project.id).catch(() => [])
	]);
	const activeKey = trackingKeys.find((key) => key.status === 'active') ?? null;
	const requestedTab = event.url.searchParams.get('tab');
	const activeTab =
		requestedTab === 'diagnostics' || requestedTab === 'account' || requestedTab === 'notifications'
			? requestedTab
			: 'project';
	return {
		project: { ...project, activeKey },
		rules: [{ id: 'url', type: 'url', value: project.conversionPath, enabled: true }],
		diagnostics: { ...diagnostics, recent: [] as DiagnosticRecord[] },
		notificationSettings,
		sessions: event.locals.session ? [event.locals.session] : [],
		audit: [] as AuditRecord[],
		auditAction: event.url.searchParams.get('audit_action') || '',
		activeTab,
		trackerUrl:
			env.PUBLIC_TRACKER_URL ||
			`${(env.PUBLIC_API_BASE_URL || event.url.origin).replace(/\/$/, '')}/tracker.js`,
		user: event.locals.user,
		organization
	};
};

export const actions: Actions = {
	update: async (event) => {
		if (!event.locals.user) return fail(401, unavailable('Unauthorized'));
		const form = await event.request.formData();
		const name = form.get('name')?.toString() ?? '';
		const siteUrl = form.get('siteUrl')?.toString() ?? '';
		if (!name || !siteUrl) return fail(400, unavailable('Site name and URL are required.'));
		try {
			await updateProject(event, event.params.projectId, { name, siteUrl });
			return { ...unavailable('Project settings updated.'), updated: true };
		} catch (error) {
			return fail(400, unavailable(error instanceof Error ? error.message : 'Update failed'));
		}
	},
	regenerate: async (event) => {
		if (!event.locals.user) return fail(401, unavailable('Unauthorized'));
		try {
			const result = await issueTrackingKey(event, event.params.projectId);
			return { ...unavailable(''), regenerated: true, key: result.key, tag: result.tag };
		} catch (error) {
			return fail(400, unavailable(error instanceof Error ? error.message : 'Regeneration failed'));
		}
	},
	revokeKey: async (event) => {
		if (!event.locals.user) return fail(401, unavailable('Unauthorized'));
		const form = await event.request.formData();
		const keyId = form.get('keyId')?.toString() ?? '';
		if (!keyId) return fail(400, unavailable('Tracking key is required.'));
		try {
			await revokeTrackingKey(event, event.params.projectId, keyId);
			return { ...unavailable('Tracking key revoked.'), revoked: true };
		} catch (error) {
			return fail(400, unavailable(error instanceof Error ? error.message : 'Revoke failed'));
		}
	},
	testEvent: async (event) => {
		if (!event.locals.user) return fail(401, unavailable('Unauthorized'));
		return fail(
			501,
			unavailable('Test event API requires an active plaintext key and is not exposed.')
		);
	},
	notifications: async (event) => {
		if (!event.locals.user) return fail(401, unavailable('Unauthorized'));
		return fail(501, unavailable('Notification settings API is not available yet.'));
	},
	revokeSession: async (event) => {
		if (!event.locals.user) return fail(401, unavailable('Unauthorized'));
		return fail(501, unavailable('Session revoke API is not available yet.'));
	}
};
