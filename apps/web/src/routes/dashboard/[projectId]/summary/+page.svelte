<script lang="ts">
	import DashboardDataState from '$lib/components/dashboard/dashboard-data-state.svelte';
	import DashboardToolbar from '$lib/components/dashboard/dashboard-toolbar.svelte';
	import MetricCard from '$lib/components/dashboard/metric-card.svelte';
	import OnboardingSteps from '$lib/components/dashboard/onboarding-steps.svelte';
	import PageHeader from '$lib/components/dashboard/page-header.svelte';
	import QuickActions from '$lib/components/dashboard/quick-actions.svelte';
	import * as Alert from '$lib/components/ui/alert';
	import { Button } from '$lib/components/ui/button';
	import * as Card from '$lib/components/ui/card';
	import { Progress } from '$lib/components/ui/progress';
	import * as Table from '$lib/components/ui/table';
	import * as Tabs from '$lib/components/ui/tabs';
	import { formatLocalDateTime } from '$lib/utils/datetime';
	import { Badge } from '$lib/components/ui/badge';
	import { ChartLine, CursorClick, Pulse, Target, Users } from 'phosphor-svelte';

	let { data } = $props();

	const maxPageCvr = $derived(Math.max(...data.metrics.pages.map((page) => page.cvr), 0.0001));
	const totalEvents = $derived(
		data.metrics.summary.pv + data.metrics.summary.ctaClicks + data.metrics.summary.cv
	);
	const setupComplete = $derived(data.diagnostics.tagInstalled && totalEvents > 0);
</script>

<div class="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 md:px-8">
	<PageHeader
		eyebrow={data.project.name}
		title="Analytics Dashboard"
		description="コンバージョン改善の全体像を俯瞰し、AIサマリーとページ別CVRを確認できます。"
	/>

	<DashboardToolbar filters={data.filters} domains={data.project.allowedDomains} />

	<DashboardDataState
		projectId={data.project.id}
		diagnostics={data.diagnostics}
		range={data.filters.range}
		{totalEvents}
	/>

	{#if !setupComplete}
		<OnboardingSteps
			projectId={data.project.id}
			hasProject={true}
			tagInstalled={data.diagnostics.tagInstalled}
			hasEvents={totalEvents > 0}
		/>
	{:else}
		<QuickActions projectId={data.project.id} />
	{/if}

	<Tabs.Root value="overview" class="space-y-6">
		<Tabs.List class="grid w-full max-w-md grid-cols-2 border border-border/50 bg-card shadow-sm">
			<Tabs.Trigger value="overview">Overview</Tabs.Trigger>
			<Tabs.Trigger value="realtime">Live Checks</Tabs.Trigger>
		</Tabs.List>

		<Tabs.Content value="overview" class="space-y-6">
			<div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
				<MetricCard
					label="Page Views"
					value={data.metrics.summary.pv.toLocaleString()}
					hint="Selected period"
					icon={Users}
				/>
				<MetricCard
					label="CTA Clicks"
					value={data.metrics.summary.ctaClicks.toLocaleString()}
					hint="Engagement signal"
					icon={CursorClick}
				/>
				<MetricCard
					label="Conversions"
					value={data.metrics.summary.cv.toLocaleString()}
					hint="Completed goals"
					icon={Target}
				/>
				<MetricCard
					label="CVR"
					value={`${(data.metrics.summary.cvr * 100).toFixed(2)}%`}
					hint="Conversion rate"
					icon={ChartLine}
				/>
			</div>

			<Card.Root class="ui-surface">
				<Card.Header>
					<Card.Title>AI Executive Summary</Card.Title>
					<Card.Description
						>Aggregated insights generated from privacy-safe metrics.</Card.Description
					>
				</Card.Header>
				<Card.Content>
					<p class="text-base leading-relaxed text-foreground/90">
						{data.metrics.summary.aiSummary}
					</p>
				</Card.Content>
			</Card.Root>

			<Card.Root class="ui-surface">
				<Card.Header class="flex flex-row items-center justify-between">
					<div>
						<Card.Title>Page CVR Performance</Card.Title>
						<Card.Description>Top paths ranked by conversion efficiency.</Card.Description>
					</div>
					<Badge variant="outline" class="border-primary/30 bg-primary/10 text-primary"
						>{data.filters.range}</Badge
					>
				</Card.Header>
				<Card.Content>
					{#if data.metrics.pages.length > 0}
						<Table.Root>
							<Table.Header>
								<Table.Row>
									<Table.Head>Page</Table.Head>
									<Table.Head class="text-right">PV</Table.Head>
									<Table.Head class="text-right">CV</Table.Head>
									<Table.Head class="text-right">CVR</Table.Head>
									<Table.Head class="w-[180px]">Intensity</Table.Head>
								</Table.Row>
							</Table.Header>
							<Table.Body>
								{#each data.metrics.pages as pageItem (pageItem.path)}
									<Table.Row>
										<Table.Cell class="font-medium">{pageItem.path}</Table.Cell>
										<Table.Cell class="text-right tabular-nums"
											>{pageItem.pv.toLocaleString()}</Table.Cell
										>
										<Table.Cell class="text-right tabular-nums"
											>{pageItem.cv.toLocaleString()}</Table.Cell
										>
										<Table.Cell class="text-right tabular-nums"
											>{(pageItem.cvr * 100).toFixed(2)}%</Table.Cell
										>
										<Table.Cell>
											<Progress
												value={(pageItem.cvr / maxPageCvr) * 100}
												class="h-2 bg-secondary"
											/>
										</Table.Cell>
									</Table.Row>
								{/each}
							</Table.Body>
						</Table.Root>
					{:else}
						<p
							class="rounded-lg border border-dashed border-border/60 p-6 text-center text-sm text-muted-foreground"
						>
							この期間のページ別データはまだありません。タグ設置、allowed
							domain、Pipeline送信状態をDiagnosticsで確認してください。
						</p>
					{/if}
				</Card.Content>
			</Card.Root>
		</Tabs.Content>

		<Tabs.Content value="realtime" class="space-y-6">
			<Card.Root class="ui-surface">
				<Card.Header>
					<div class="flex items-center gap-2">
						<Pulse size={18} class="text-primary" />
						<Card.Title>Live Signal Stream</Card.Title>
					</div>
					<Card.Description
						>Diagnosticsと集計値を定期再取得して、反映状態を確認します。</Card.Description
					>
				</Card.Header>
				<Card.Content class="space-y-4">
					<p class="text-sm text-muted-foreground">
						現在はHono
						APIのTurso集計とdiagnosticsを30秒ごとに再取得します。WebSocket購読ではないため、イベント反映はingest、Queue、R2、Turso集計の遅延分だけ遅れます。
					</p>
					{#if data.diagnostics.hasStaleKeyActivity}
						<Alert.Root class="border-amber-500/30 bg-amber-500/10">
							<Alert.Title>Installed tag may be using an old key</Alert.Title>
							<Alert.Description>
								最後に受信したイベントは現在のactive keyではありません。SettingsでTracking
								Keyを再発行し、GTMまたはscript直貼りのdata-yybc-keyを新しいタグへ置き換えてください。
							</Alert.Description>
						</Alert.Root>
					{/if}
					<div class="grid gap-3 md:grid-cols-3">
						<div class="rounded-xl border border-border/50 bg-background/40 p-4">
							<p class="text-sm text-muted-foreground">Current tag installed</p>
							<p class="mt-2 text-lg font-semibold">
								{data.diagnostics.tagInstalled ? 'Yes' : 'No'}
							</p>
							<p class="mt-1 text-xs text-muted-foreground">
								Active key: {data.diagnostics.activeKeyPrefix ?? 'none'}
							</p>
						</div>
						<div class="rounded-xl border border-border/50 bg-background/40 p-4">
							<p class="text-sm text-muted-foreground">Last current-key event</p>
							<p class="mt-2 text-sm font-medium">
								{formatLocalDateTime(data.diagnostics.lastEventAt)}
							</p>
							{#if data.diagnostics.lastAnyEventAt && data.diagnostics.lastAnyEventAt !== data.diagnostics.lastEventAt}
								<p class="mt-1 text-xs text-muted-foreground">
									Last any key: {formatLocalDateTime(data.diagnostics.lastAnyEventAt)}
								</p>
							{/if}
						</div>
						<div class="rounded-xl border border-border/50 bg-background/40 p-4">
							<p class="text-sm text-muted-foreground">Pipeline status</p>
							<p class="mt-2 text-lg font-semibold">{data.diagnostics.pipelineStatus}</p>
							<p class="mt-1 text-xs text-muted-foreground">
								Last key: {data.diagnostics.lastAcceptedKeyPrefix ?? 'none'}
							</p>
						</div>
					</div>
					{#if !data.diagnostics.tagInstalled}
						<div
							class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border/50 bg-background/40 p-4"
						>
							<p class="text-sm text-muted-foreground">
								現在のactive
								keyでイベントが受信されていません。古いGTMタグを使っている場合、集計は更新されません。
							</p>
							<Button variant="outline" href={`/dashboard/${data.project.id}/settings?tab=project`}
								>Open Tracking Key</Button
							>
						</div>
					{/if}
				</Card.Content>
			</Card.Root>
		</Tabs.Content>
	</Tabs.Root>
</div>
