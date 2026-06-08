<script lang="ts">
	import { cn } from '$lib/utils';
	import type { Snippet } from 'svelte';

	/**
	 * ダッシュボード各ページの見出し領域。
	 * プロジェクト名・タイトル・アクションを横並びで表示する。
	 */
	let {
		eyebrow,
		title,
		description,
		actions,
		class: className
	}: {
		eyebrow?: string;
		title: string;
		description?: string;
		actions?: Snippet;
		class?: string;
	} = $props();
</script>

<div class={cn('flex flex-wrap items-start justify-between gap-4', className)}>
	<div class="space-y-2">
		{#if eyebrow}
			<p class="text-sm font-medium text-muted-foreground">{eyebrow}</p>
		{/if}
		<h1 class="text-3xl font-semibold text-balance text-foreground">{title}</h1>
		{#if description}
			<p class="max-w-2xl text-sm leading-relaxed text-pretty text-muted-foreground">
				{description}
			</p>
		{/if}
	</div>
	{#if actions}
		<div class="flex flex-wrap items-center gap-2">
			{@render actions()}
		</div>
	{/if}
</div>
