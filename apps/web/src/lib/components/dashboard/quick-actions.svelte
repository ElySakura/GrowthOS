<script lang="ts">
	import { resolve } from '$app/paths';
	import { dashboardSections } from '$lib/dashboard/navigation';
	import * as Card from '$lib/components/ui/card';
	import { cn } from '$lib/utils';
	import {
		ArrowRight,
		ChartLine,
		Gear,
		Lightning,
		ListMagnifyingGlass,
		Robot
	} from 'phosphor-svelte';
	import type { Component } from 'svelte';

	/**
	 * 概要画面から主要分析画面へ誘導するクイックアクション。
	 */
	let {
		projectId,
		class: className
	}: {
		projectId: string;
		class?: string;
	} = $props();

	const iconMap: Record<string, Component<{ size?: number; class?: string }>> = {
		summary: ChartLine,
		cta: Lightning,
		forms: ListMagnifyingGlass,
		reports: Robot,
		settings: Gear
	};

	const quickSections = $derived(dashboardSections.filter((section) => section.id !== 'summary'));
</script>

<section class={cn('space-y-3', className)}>
	<div>
		<h2 class="text-sm font-medium text-foreground">次に見る画面</h2>
		<p class="text-sm text-pretty text-muted-foreground">
			改善の観点ごとに画面を切り替えて分析を進めます。
		</p>
	</div>
	<div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
		{#each quickSections as section (section.id)}
			{@const Icon = iconMap[section.id] ?? ChartLine}
			<a href={resolve(section.route, { projectId })} class="group block">
				<Card.Root class="ui-surface h-full transition-colors duration-200 hover:border-primary/35">
					<Card.Content class="flex h-full flex-col gap-3 p-4">
						<div class="flex items-center justify-between">
							<span
								class="flex size-9 items-center justify-center rounded-xl border border-border/50 bg-background/50 text-primary"
							>
								<Icon size={18} />
							</span>
							<ArrowRight
								size={14}
								class="text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
							/>
						</div>
						<div>
							<p class="font-medium text-foreground">{section.titleJa}</p>
							<p class="mt-1 text-sm text-pretty text-muted-foreground">{section.hint}</p>
						</div>
					</Card.Content>
				</Card.Root>
			</a>
		{/each}
	</div>
</section>
