import { sql } from 'drizzle-orm';
import {
	ctaMetricsDaily,
	dailyMetrics,
	eventFiles,
	formMetricsDaily,
	hourlyMetrics,
	type Database
} from '@yybc/db';
import type { NormalizedEvent } from '@yybc/shared';

export function r2EventPath(
	event: Pick<NormalizedEvent, 'organizationId' | 'projectId' | 'siteId' | 'occurredAt'>,
	suffix = crypto.randomUUID()
) {
	const occurred = new Date(event.occurredAt);
	const date = occurred.toISOString().slice(0, 10);
	const hour = occurred.toISOString().slice(11, 13);
	return `raw/org_id=${event.organizationId}/project_id=${event.projectId}/site_id=${event.siteId}/date=${date}/hour=${hour}/batch=${Date.now()}-${suffix}.ndjson`;
}

function dateHour(event: NormalizedEvent) {
	const occurred = new Date(event.occurredAt);
	return {
		date: occurred.toISOString().slice(0, 10),
		hour: Number(occurred.toISOString().slice(11, 13))
	};
}

function countFor(type: NormalizedEvent['type'], expected: NormalizedEvent['type']) {
	return type === expected ? 1 : 0;
}

export async function persistEventBatch(db: Database, bucket: R2Bucket, events: NormalizedEvent[]) {
	if (events.length === 0) return;
	const groups = new Map<string, NormalizedEvent[]>();
	for (const event of events) {
		const key = r2EventPath(event);
		const partition = key.replace(/batch=.*$/, '');
		groups.set(partition, [...(groups.get(partition) || []), event]);
	}

	for (const [partition, group] of groups.entries()) {
		const r2Key = `${partition}batch=${Date.now()}-${crypto.randomUUID()}.ndjson`;
		const body = group.map((event) => JSON.stringify(event)).join('\n') + '\n';
		await bucket.put(r2Key, body, { httpMetadata: { contentType: 'application/x-ndjson' } });
		const sorted = [...group].sort((a, b) => a.occurredAt.localeCompare(b.occurredAt));
		const first = sorted[0];
		const last = sorted.at(-1) || first;
		await db.insert(eventFiles).values({
			organizationId: first.organizationId,
			projectId: first.projectId,
			siteId: first.siteId,
			r2Key,
			eventCount: group.length,
			fromTs: first.occurredAt,
			toTs: last.occurredAt
		});
	}

	for (const event of events) {
		await upsertAggregates(db, event);
	}
}

async function upsertAggregates(db: Database, event: NormalizedEvent) {
	const { date, hour } = dateHour(event);
	const values = {
		organizationId: event.organizationId,
		projectId: event.projectId,
		siteId: event.siteId,
		date,
		pageViews: countFor(event.type, 'page_view'),
		ctaClicks: countFor(event.type, 'cta_click'),
		formStarts: countFor(event.type, 'form_start'),
		formSubmitAttempts: countFor(event.type, 'form_submit_attempt'),
		conversions: countFor(event.type, 'conversion')
	};

	await db
		.insert(dailyMetrics)
		.values(values)
		.onConflictDoUpdate({
			target: [dailyMetrics.projectId, dailyMetrics.siteId, dailyMetrics.date],
			set: {
				pageViews: sql`${dailyMetrics.pageViews} + ${values.pageViews}`,
				ctaClicks: sql`${dailyMetrics.ctaClicks} + ${values.ctaClicks}`,
				formStarts: sql`${dailyMetrics.formStarts} + ${values.formStarts}`,
				formSubmitAttempts: sql`${dailyMetrics.formSubmitAttempts} + ${values.formSubmitAttempts}`,
				conversions: sql`${dailyMetrics.conversions} + ${values.conversions}`,
				updatedAt: sql`CURRENT_TIMESTAMP`
			}
		});

	await db
		.insert(hourlyMetrics)
		.values({ ...values, hour })
		.onConflictDoUpdate({
			target: [
				hourlyMetrics.projectId,
				hourlyMetrics.siteId,
				hourlyMetrics.date,
				hourlyMetrics.hour
			],
			set: {
				pageViews: sql`${hourlyMetrics.pageViews} + ${values.pageViews}`,
				ctaClicks: sql`${hourlyMetrics.ctaClicks} + ${values.ctaClicks}`,
				formStarts: sql`${hourlyMetrics.formStarts} + ${values.formStarts}`,
				formSubmitAttempts: sql`${hourlyMetrics.formSubmitAttempts} + ${values.formSubmitAttempts}`,
				conversions: sql`${hourlyMetrics.conversions} + ${values.conversions}`,
				updatedAt: sql`CURRENT_TIMESTAMP`
			}
		});

	if (event.type === 'cta_click' && event.ctaId) {
		await db
			.insert(ctaMetricsDaily)
			.values({
				organizationId: event.organizationId,
				projectId: event.projectId,
				siteId: event.siteId,
				date,
				ctaId: event.ctaId,
				hrefPath: event.hrefPath,
				clicks: 1
			})
			.onConflictDoUpdate({
				target: [
					ctaMetricsDaily.projectId,
					ctaMetricsDaily.siteId,
					ctaMetricsDaily.date,
					ctaMetricsDaily.ctaId
				],
				set: { clicks: sql`${ctaMetricsDaily.clicks} + 1`, updatedAt: sql`CURRENT_TIMESTAMP` }
			});
	}

	if ((event.type === 'form_start' || event.type === 'form_submit_attempt') && event.formId) {
		const starts = event.type === 'form_start' ? 1 : 0;
		const submitAttempts = event.type === 'form_submit_attempt' ? 1 : 0;
		await db
			.insert(formMetricsDaily)
			.values({
				organizationId: event.organizationId,
				projectId: event.projectId,
				siteId: event.siteId,
				date,
				formId: event.formId,
				actionPath: event.actionPath,
				starts,
				submitAttempts
			})
			.onConflictDoUpdate({
				target: [
					formMetricsDaily.projectId,
					formMetricsDaily.siteId,
					formMetricsDaily.date,
					formMetricsDaily.formId
				],
				set: {
					starts: sql`${formMetricsDaily.starts} + ${starts}`,
					submitAttempts: sql`${formMetricsDaily.submitAttempts} + ${submitAttempts}`,
					updatedAt: sql`CURRENT_TIMESTAMP`
				}
			});
	}
}
