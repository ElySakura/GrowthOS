import { and, eq } from 'drizzle-orm';
import { createDb, organizationMembers, projects } from '@yybc/db';
import { requireUser } from './auth';
import type { ApiContext } from '../types';

export async function requireProjectAccess(c: ApiContext, projectId: string) {
	const userId = await requireUser(c);
	if (!userId) return null;

	const db = createDb(c.env);
	const project = await db.query.projects.findFirst({ where: eq(projects.id, projectId) });
	if (!project) return null;

	const membership = await db.query.organizationMembers.findFirst({
		where: and(
			eq(organizationMembers.organizationId, project.organizationId),
			eq(organizationMembers.userId, userId)
		)
	});

	return membership ? { db, userId, project, membership } : null;
}
