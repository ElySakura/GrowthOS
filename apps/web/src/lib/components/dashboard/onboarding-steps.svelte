<script lang="ts">
	import { resolve } from '$app/paths';
	import { setupSteps } from '$lib/dashboard/navigation';
	import { Button } from '$lib/components/ui/button';
	import * as Card from '$lib/components/ui/card';
	import { cn } from '$lib/utils';
	import { ArrowRight, CheckCircle } from 'phosphor-svelte';

	/**
	 * 初回セットアップの進捗ステップ表示。
	 * 現在のフェーズを強調し、次のアクションへ誘導する。
	 */
	let {
		projectId,
		hasProject = true,
		tagInstalled = false,
		hasEvents = false,
		class: className
	}: {
		projectId?: string;
		hasProject?: boolean;
		tagInstalled?: boolean;
		hasEvents?: boolean;
		class?: string;
	} = $props();

	type StepState = 'done' | 'current' | 'upcoming';

	const activeStepIndex = $derived.by(() => {
		if (!hasProject) return 0;
		if (!tagInstalled) return 1;
		if (!hasEvents) return 2;
		return 3;
	});

	/** @param {number} index - ステップ番号（0始まり） */
	function stepState(index: number): StepState {
		if (index < activeStepIndex) return 'done';
		if (index === activeStepIndex) return 'current';
		return 'upcoming';
	}
</script>

<Card.Root class={cn('ui-surface', className)}>
	<Card.Header>
		<Card.Title class="text-balance">はじめてのセットアップ</Card.Title>
		<Card.Description class="text-pretty">
			4ステップで計測開始から改善分析まで進められます。現在のステップから続けてください。
		</Card.Description>
	</Card.Header>
	<Card.Content class="space-y-4">
		<ol class="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
			{#each setupSteps as step, index (step.id)}
				{@const state = stepState(index)}
				<li
					class={cn(
						'rounded-xl border p-4 transition-colors',
						state === 'current' && 'border-primary/40 bg-primary/5 shadow-sm',
						state === 'done' && 'border-green-500/30 bg-green-500/5',
						state === 'upcoming' && 'border-border/50 bg-background/30'
					)}
				>
					<div class="flex items-center gap-2">
						<span
							class={cn(
								'flex size-7 items-center justify-center rounded-lg border text-xs font-semibold tabular-nums',
								state === 'current' && 'border-primary/40 bg-primary/15 text-primary',
								state === 'done' &&
									'border-green-500/30 bg-green-500/10 text-green-600 dark:text-green-300',
								state === 'upcoming' && 'border-border/50 text-muted-foreground'
							)}
						>
							{#if state === 'done'}
								<CheckCircle size={16} weight="fill" />
							{:else}
								{index + 1}
							{/if}
						</span>
						<p class="text-sm font-medium text-foreground">{step.title}</p>
					</div>
					<p class="mt-2 text-sm text-pretty text-muted-foreground">{step.description}</p>
				</li>
			{/each}
		</ol>

		<div class="flex flex-wrap gap-2 border-t border-border/50 pt-4">
			{#if !hasProject}
				<Button variant="premium" href={resolve('/dashboard/projects/new')}>
					プロジェクトを作成
					<ArrowRight size={14} class="ml-2" />
				</Button>
			{:else if projectId && !tagInstalled}
				<Button
					variant="premium"
					href={resolve('/dashboard/[projectId]/settings', { projectId }) + '?tab=project'}
				>
					タグを確認
					<ArrowRight size={14} class="ml-2" />
				</Button>
				<Button
					variant="outline"
					href={resolve('/dashboard/[projectId]/settings', { projectId }) + '?tab=diagnostics'}
				>
					Diagnostics を開く
				</Button>
			{:else if projectId && !hasEvents}
				<Button
					variant="premium"
					href={resolve('/dashboard/[projectId]/settings', { projectId }) + '?tab=diagnostics'}
				>
					計測を確認
					<ArrowRight size={14} class="ml-2" />
				</Button>
			{:else if projectId}
				<Button variant="premium" href={resolve('/dashboard/[projectId]/cta', { projectId })}>
					CTA分析へ
					<ArrowRight size={14} class="ml-2" />
				</Button>
				<Button variant="outline" href={resolve('/dashboard/[projectId]/reports', { projectId })}>
					AIレポートを生成
				</Button>
			{/if}
		</div>
	</Card.Content>
</Card.Root>
