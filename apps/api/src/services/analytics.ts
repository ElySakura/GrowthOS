import { and, asc, eq, gte, lte, sql, sum } from 'drizzle-orm';
import {
	ctaMetricsDaily,
	dailyMetrics,
	formMetricsDaily,
	weeklyReports,
	type Database
} from '@yybc/db';
import type { CtaResponse, FormsResponse, SummaryResponse } from '@yybc/shared';

export type AnalyticsParams = {
	organizationId?: string;
	projectId: string;
	siteId?: string;
	from?: string;
	to?: string;
};

function dateFilters<T extends { projectId: unknown; siteId: unknown; date: unknown }>(
	table: T,
	params: AnalyticsParams
) {
	const filters = [eq(table.projectId as never, params.projectId)];
	if (params.siteId) filters.push(eq(table.siteId as never, params.siteId));
	if (params.from) filters.push(gte(table.date as never, params.from));
	if (params.to) filters.push(lte(table.date as never, params.to));
	return and(...filters);
}

export async function getSummary(db: Database, params: AnalyticsParams): Promise<SummaryResponse> {
	const rows = await db
		.select({
			date: dailyMetrics.date,
			pageViews: dailyMetrics.pageViews,
			ctaClicks: dailyMetrics.ctaClicks,
			formStarts: dailyMetrics.formStarts,
			formSubmitAttempts: dailyMetrics.formSubmitAttempts,
			conversions: dailyMetrics.conversions
		})
		.from(dailyMetrics)
		.where(dateFilters(dailyMetrics, params))
		.orderBy(asc(dailyMetrics.date));

	const totals = rows.reduce(
		(acc, row) => ({
			pageViews: acc.pageViews + row.pageViews,
			ctaClicks: acc.ctaClicks + row.ctaClicks,
			formStarts: acc.formStarts + row.formStarts,
			formSubmitAttempts: acc.formSubmitAttempts + row.formSubmitAttempts,
			conversions: acc.conversions + row.conversions
		}),
		{ pageViews: 0, ctaClicks: 0, formStarts: 0, formSubmitAttempts: 0, conversions: 0 }
	);
	return {
		totals: {
			...totals,
			conversionRate: totals.pageViews > 0 ? totals.conversions / totals.pageViews : 0
		},
		dailyTrend: rows
	};
}

export async function getCta(db: Database, params: AnalyticsParams): Promise<CtaResponse> {
	const rows = await db
		.select({
			ctaId: ctaMetricsDaily.ctaId,
			hrefPath: ctaMetricsDaily.hrefPath,
			clicks: sum(ctaMetricsDaily.clicks).mapWith(Number)
		})
		.from(ctaMetricsDaily)
		.where(dateFilters(ctaMetricsDaily, params))
		.groupBy(ctaMetricsDaily.ctaId, ctaMetricsDaily.hrefPath)
		.orderBy(sql`sum(${ctaMetricsDaily.clicks}) desc`);
	return { rows: rows.map((row) => ({ ...row, hrefPath: row.hrefPath || undefined })) };
}

export async function getForms(db: Database, params: AnalyticsParams): Promise<FormsResponse> {
	const rows = await db
		.select({
			formId: formMetricsDaily.formId,
			actionPath: formMetricsDaily.actionPath,
			starts: sum(formMetricsDaily.starts).mapWith(Number),
			submitAttempts: sum(formMetricsDaily.submitAttempts).mapWith(Number)
		})
		.from(formMetricsDaily)
		.where(dateFilters(formMetricsDaily, params))
		.groupBy(formMetricsDaily.formId, formMetricsDaily.actionPath)
		.orderBy(sql`sum(${formMetricsDaily.starts}) desc`);
	return {
		rows: rows.map((row) => ({
			...row,
			actionPath: row.actionPath || undefined,
			submitAttemptRate: row.starts > 0 ? row.submitAttempts / row.starts : 0
		}))
	};
}

export async function createWeeklyReport(
	db: Database,
	params: AnalyticsParams & { organizationId: string; weekStartDate: string; weekEndDate: string }
) {
	const summary = await getSummary(db, {
		...params,
		from: params.weekStartDate,
		to: params.weekEndDate
	});
	const cta = await getCta(db, { ...params, from: params.weekStartDate, to: params.weekEndDate });
	const forms = await getForms(db, {
		...params,
		from: params.weekStartDate,
		to: params.weekEndDate
	});
	const insights = [
		`PVは${summary.totals.pageViews.toLocaleString()}、CVは${summary.totals.conversions.toLocaleString()}でした。`,
		cta.rows[0]
			? `最もクリックされたCTAは${cta.rows[0].ctaId}です。`
			: 'CTAクリックはまだありません。',
		forms.rows[0]
			? `最も開始されたフォームは${forms.rows[0].formId}です。`
			: 'フォーム開始はまだありません。'
	];
	const recommendations = [
		summary.totals.pageViews === 0
			? 'タグ設置と計測開始を確認してください。'
			: 'CVRが低いページからCTA配置を確認してください。',
		forms.rows.some((row) => row.starts > 0 && row.submitAttemptRate < 0.5)
			? 'フォーム開始後の送信試行率が低いフォームを優先して改善してください。'
			: '主要CTAからフォームまでの導線を継続確認してください。'
	];
	const [report] = await db
		.insert(weeklyReports)
		.values({
			organizationId: params.organizationId,
			projectId: params.projectId,
			siteId: params.siteId || '',
			weekStartDate: params.weekStartDate,
			weekEndDate: params.weekEndDate,
			summary: `週次サマリー: PV ${summary.totals.pageViews.toLocaleString()} / CV ${summary.totals.conversions.toLocaleString()}`,
			insightsJson: insights,
			recommendationsJson: recommendations,
			provider: 'rule_based'
		})
		.returning();
	return report;
}
