<script lang="ts">
	import { resolve } from '$app/paths';
	import PageHeader from '$lib/components/dashboard/page-header.svelte';
	import PendingForm from '$lib/components/dashboard/pending-form.svelte';
	import * as Alert from '$lib/components/ui/alert';
	import { Button } from '$lib/components/ui/button';
	import * as Card from '$lib/components/ui/card';
	import { Badge } from '$lib/components/ui/badge';
	import { ArrowsClockwise, Robot, Sparkle, WarningCircle } from 'phosphor-svelte';

	let { data, form } = $props();
	const statusTone = (status: string) =>
		status === 'completed'
			? 'border-green-500/30 bg-green-500/10 text-green-700 dark:text-green-300'
			: status === 'failed'
				? 'border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300'
				: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300';
</script>

<div class="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 md:px-8">
	<PageHeader
		eyebrow={data.project.name}
		title="AI Reports"
		description="期間集計データからAIが改善提案レポートを生成します。"
	>
		{#snippet actions()}
			<PendingForm action="?/generate">
				{#snippet children(pending)}
					<Button variant="premium" type="submit" disabled={pending}>
						<Sparkle size={16} class={pending ? 'mr-2 animate-pulse' : 'mr-2'} />
						{pending ? 'Generating...' : 'Generate report'}
					</Button>
				{/snippet}
			</PendingForm>
		{/snippet}
	</PageHeader>

	{#if form?.generated}
		<Alert.Root class="border-green-500/30 bg-green-500/10">
			<Robot size={16} />
			<Alert.Title>Report generated</Alert.Title>
			<Alert.Description>新しいAIレポート履歴を保存しました。</Alert.Description>
		</Alert.Root>
	{:else if form?.message}
		<Alert.Root variant="destructive">
			<WarningCircle size={16} />
			<Alert.Title>Report action failed</Alert.Title>
			<Alert.Description>{form.message}</Alert.Description>
		</Alert.Root>
	{/if}

	<Card.Root class="ui-surface">
		<Card.Header>
			<Card.Title>Report Archive</Card.Title>
			<Card.Description>過去に生成したレポートを期間順に表示します。</Card.Description>
		</Card.Header>
		<Card.Content class="space-y-3">
			{#each data.reports as report (report.id)}
				<div class="rounded-xl border border-border/50 bg-background/40 p-4">
					<div class="flex flex-wrap items-start justify-between gap-3">
						<a
							class="min-w-0 flex-1 transition-colors hover:text-primary"
							href={resolve('/dashboard/[projectId]/reports/[reportId]', {
								projectId: data.project.id,
								reportId: report.id
							})}
						>
							<p class="font-medium">{report.periodStart} - {report.periodEnd}</p>
							<p class="mt-2 line-clamp-2 text-sm text-muted-foreground">
								{report.summary || report.errorMessage || 'AI report generation is pending.'}
							</p>
						</a>
						<div class="flex flex-wrap items-center justify-end gap-2">
							<Badge variant="outline" class={statusTone(report.status)}>{report.status}</Badge>
							<Badge variant="outline" class="border-primary/30 bg-primary/10 text-primary"
								>{report.promptVersion}</Badge
							>
							<Badge variant="outline">{report.modelName || 'model pending'}</Badge>
						</div>
					</div>
					{#if report.status === 'failed'}
						<PendingForm class="mt-3" action="?/retry">
							{#snippet children(pending)}
								<input type="hidden" name="reportId" value={report.id} />
								<Button variant="outline" size="sm" type="submit" disabled={pending}>
									<ArrowsClockwise size={14} class={pending ? 'mr-2 animate-spin' : 'mr-2'} />
									{pending ? 'Retrying...' : 'Retry'}
								</Button>
							{/snippet}
						</PendingForm>
					{/if}
				</div>
			{:else}
				<div
					class="rounded-xl border border-dashed border-border/60 bg-background/30 p-8 text-center"
				>
					<p class="text-sm text-muted-foreground">
						No reports yet. Generate your first AI report.
					</p>
				</div>
			{/each}
		</Card.Content>
	</Card.Root>
</div>
