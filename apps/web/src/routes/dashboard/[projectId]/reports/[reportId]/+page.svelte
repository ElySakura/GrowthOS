<script lang="ts">
	import { resolve } from '$app/paths';
	import PageHeader from '$lib/components/dashboard/page-header.svelte';
	import { Button } from '$lib/components/ui/button';
	import * as Card from '$lib/components/ui/card';
	import { Badge } from '$lib/components/ui/badge';
	import { formatLocalDateTime } from '$lib/utils/datetime';
	import { ArrowLeft } from 'phosphor-svelte';

	let { data } = $props();
	const statusTone = (status: string) =>
		status === 'completed'
			? 'border-green-500/30 bg-green-500/10 text-green-700 dark:text-green-300'
			: status === 'failed'
				? 'border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300'
				: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300';
</script>

<div class="mx-auto max-w-4xl space-y-8 px-4 py-8 md:px-8">
	<Button
		variant="ghost"
		class="px-0 text-primary hover:bg-transparent"
		href={resolve('/dashboard/[projectId]/reports', { projectId: data.project.id })}
	>
		<ArrowLeft size={16} class="mr-2" />
		Back to reports
	</Button>

	<PageHeader
		eyebrow={`${data.report.periodStart} - ${data.report.periodEnd}`}
		title="AI Weekly Report"
		description="AIが抽出した重要変化と次の打ち手を確認します。"
	>
		{#snippet actions()}
			<div class="flex flex-wrap gap-2">
				<Badge variant="outline" class={statusTone(data.report.status)}>{data.report.status}</Badge>
				<Badge variant="outline" class="border-primary/30 bg-primary/10 text-primary"
					>{data.report.promptVersion}</Badge
				>
				<Badge variant="outline">{data.report.modelName || 'model pending'}</Badge>
			</div>
		{/snippet}
	</PageHeader>

	<Card.Root class="ui-surface">
		<Card.Header>
			<Card.Title>Generation Status</Card.Title>
		</Card.Header>
		<Card.Content class="grid gap-4 text-sm md:grid-cols-3">
			<div>
				<p class="text-muted-foreground">Generated</p>
				<p class="font-medium">
					{data.report.generatedAt ? formatLocalDateTime(data.report.generatedAt) : 'Not completed'}
				</p>
			</div>
			<div>
				<p class="text-muted-foreground">Retry count</p>
				<p class="font-medium">{data.report.retryCount}</p>
			</div>
			<div>
				<p class="text-muted-foreground">Aggregate hash</p>
				<p class="font-mono text-xs break-all">{data.report.aggregatePayloadHash ?? 'pending'}</p>
			</div>
		</Card.Content>
	</Card.Root>

	{#if data.report.errorMessage}
		<Card.Root class="border-red-500/30 bg-red-500/10">
			<Card.Header>
				<Card.Title>Generation Error</Card.Title>
			</Card.Header>
			<Card.Content>
				<p class="text-sm text-red-700 dark:text-red-300">{data.report.errorMessage}</p>
			</Card.Content>
		</Card.Root>
	{/if}

	<Card.Root class="ui-surface">
		<Card.Header>
			<Card.Title>今週の総評</Card.Title>
		</Card.Header>
		<Card.Content>
			<p class="leading-7 text-foreground/90">
				{data.report.summary || '生成完了後に総評が表示されます。'}
			</p>
		</Card.Content>
	</Card.Root>

	<Card.Root class="ui-surface">
		<Card.Header>
			<Card.Title>重要な変化</Card.Title>
		</Card.Header>
		<Card.Content class="space-y-2">
			{#each data.report.insights as insight, index (`${index}:${insight}`)}
				<div class="rounded-xl border border-border/50 bg-background/40 p-3 text-sm">{insight}</div>
			{:else}
				<p class="text-sm text-muted-foreground">No insights yet.</p>
			{/each}
		</Card.Content>
	</Card.Root>

	<Card.Root class="ui-surface">
		<Card.Header>
			<Card.Title>Next Best Action</Card.Title>
		</Card.Header>
		<Card.Content class="space-y-2">
			{#each data.report.nextActions as action, index (`${index}:${action}`)}
				<div class="rounded-xl border border-border/50 bg-background/40 p-3 text-sm">
					{index + 1}. {action}
				</div>
			{:else}
				<p class="text-sm text-muted-foreground">No next actions yet.</p>
			{/each}
		</Card.Content>
	</Card.Root>
</div>
