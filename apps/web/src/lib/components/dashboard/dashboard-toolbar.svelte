<script lang="ts">
	import AutoRefresh from '$lib/components/dashboard/auto-refresh.svelte';
	import DashboardFilters from '$lib/components/dashboard/dashboard-filters.svelte';
	import { cn } from '$lib/utils';

	/**
	 * ダッシュボード分析画面のフィルタ＋更新コントロール行。
	 * ページ見出しの下に全幅で配置する。
	 */
	let {
		filters,
		domains = [],
		showAutoRefresh = true,
		class: className
	}: {
		filters: {
			range: string;
			dateFrom?: string;
			dateTo?: string;
			domain?: string;
			timezone?: string;
		};
		domains?: string[];
		showAutoRefresh?: boolean;
		class?: string;
	} = $props();
</script>

<section class={cn('space-y-3', className)} aria-label="Dashboard filters">
	<DashboardFilters {filters} {domains} />
	{#if showAutoRefresh}
		<AutoRefresh />
	{/if}
</section>
