<script lang="ts">
	import * as Card from '$lib/components/ui/card';
	import { cn } from '$lib/utils';
	import type { Component } from 'svelte';

	/**
	 * KPI 指標を表示するメトリクスカード。
	 * 数値は tabular-nums、装飾は最小限に抑える。
	 */
	let {
		label,
		value,
		hint,
		delta,
		icon: Icon,
		class: className
	}: {
		label: string;
		value: string;
		hint?: string;
		delta?: string;
		icon?: Component<{ size?: number; class?: string }>;
		class?: string;
	} = $props();
</script>

<Card.Root
	class={cn('ui-surface transition-colors duration-200 hover:border-primary/30', className)}
>
	<Card.Header class="flex flex-row items-start justify-between space-y-0 pb-2">
		<Card.Description class="text-sm text-muted-foreground uppercase">{label}</Card.Description>
		{#if Icon}
			<div
				class="rounded-lg border border-border/60 bg-muted/20 p-2 text-primary"
				aria-hidden="true"
			>
				<Icon size={16} />
			</div>
		{/if}
	</Card.Header>
	<Card.Content>
		<p class="text-3xl font-semibold text-foreground tabular-nums">{value}</p>
		{#if delta}
			<p class="mt-2 text-sm text-primary">{delta}</p>
		{/if}
		{#if hint}
			<p class="mt-2 text-sm text-pretty text-muted-foreground">{hint}</p>
		{/if}
	</Card.Content>
</Card.Root>
