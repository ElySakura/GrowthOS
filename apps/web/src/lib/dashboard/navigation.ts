/**
 * ダッシュボードナビゲーション定義。
 * サイドバー・セクションナビ・パンくずで共通利用する。
 */

/** ダッシュボード分析セクションの識別子 */
export type DashboardSectionId = 'summary' | 'cta' | 'forms' | 'reports' | 'settings';

/** 分析セクション1件のメタデータ */
export type DashboardSection = {
	id: DashboardSectionId;
	label: string;
	titleJa: string;
	hint: string;
	route:
		| '/dashboard/[projectId]/summary'
		| '/dashboard/[projectId]/cta'
		| '/dashboard/[projectId]/forms'
		| '/dashboard/[projectId]/reports'
		| '/dashboard/[projectId]/settings';
};

/** プロジェクト内の分析セクション一覧（表示順） */
export const dashboardSections: DashboardSection[] = [
	{
		id: 'summary',
		label: 'Analytics',
		titleJa: '概要',
		hint: 'PV・CVR・AIサマリーを確認',
		route: '/dashboard/[projectId]/summary'
	},
	{
		id: 'cta',
		label: 'CTA',
		titleJa: 'CTA分析',
		hint: 'クリック率と改善優先度',
		route: '/dashboard/[projectId]/cta'
	},
	{
		id: 'forms',
		label: 'Forms',
		titleJa: 'フォーム分析',
		hint: 'ファネル離脱を特定',
		route: '/dashboard/[projectId]/forms'
	},
	{
		id: 'reports',
		label: 'AI Reports',
		titleJa: 'AIレポート',
		hint: '週次改善提案を生成',
		route: '/dashboard/[projectId]/reports'
	},
	{
		id: 'settings',
		label: 'Settings',
		titleJa: '設定',
		hint: 'タグ・ドメイン・Diagnostics',
		route: '/dashboard/[projectId]/settings'
	}
];

/** セットアップフローの各ステップ */
export type SetupStep = {
	id: string;
	title: string;
	description: string;
};

/** 初回利用時のセットアップステップ（表示順） */
export const setupSteps: SetupStep[] = [
	{
		id: 'project',
		title: 'プロジェクトを作成',
		description: '計測対象サイトと許可ドメインを登録します。'
	},
	{
		id: 'tag',
		title: 'タグを設置',
		description: '発行された script をサイトまたは GTM に追加します。'
	},
	{
		id: 'verify',
		title: '計測を確認',
		description: 'Diagnostics で test event と受信状態を確認します。'
	},
	{
		id: 'analyze',
		title: '改善を分析',
		description: 'Analytics / CTA / Forms / AI Reports で次の打ち手を決めます。'
	}
];

/**
 * URL パスからアクティブな分析セクション ID を返す。
 * @param pathname - 現在の pathname
 * @returns セクション ID。該当なしは null
 */
export function getActiveSectionId(pathname: string): DashboardSectionId | null {
	const match = pathname.match(/^\/dashboard\/[^/]+\/([^/]+)/);
	const section = match?.[1];
	if (
		section === 'summary' ||
		section === 'cta' ||
		section === 'forms' ||
		section === 'reports' ||
		section === 'settings'
	) {
		return section;
	}
	return null;
}

/**
 * セクション ID からメタデータを取得する。
 * @param sectionId - セクション ID
 * @returns セクション定義。未一致時は undefined
 */
export function getSectionById(sectionId: DashboardSectionId): DashboardSection | undefined {
	return dashboardSections.find((section) => section.id === sectionId);
}
