<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { Button } from '$lib/components/ui/button';
	import { ArrowsClockwise } from 'phosphor-svelte';
	import { onMount } from 'svelte';

	/**
	 * ダッシュボードデータの自動再取得コントロール。
	 * タブが表示されている間だけ interval で invalidateAll する。
	 */
	let {
		intervalMs = 30000
	}: {
		intervalMs?: number;
	} = $props();

	let refreshing = $state(false);
	let lastRefreshed = $state(new Date());
	let pageVisible = $state(true);

	async function refresh() {
		if (!pageVisible || refreshing) return;
		refreshing = true;
		try {
			await invalidateAll();
			lastRefreshed = new Date();
		} finally {
			refreshing = false;
		}
	}

	onMount(() => {
		const handleVisibilityChange = () => {
			pageVisible = document.visibilityState === 'visible';
			if (pageVisible) {
				void refresh();
			}
		};

		handleVisibilityChange();
		document.addEventListener('visibilitychange', handleVisibilityChange);
		return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
	});

	$effect(() => {
		if (!pageVisible) return;

		const timer = setInterval(() => {
			void refresh();
		}, intervalMs);

		return () => clearInterval(timer);
	});
</script>

<div class="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
	<Button
		variant="outline"
		size="sm"
		type="button"
		onclick={refresh}
		disabled={refreshing || !pageVisible}
	>
		<ArrowsClockwise size={14} class={refreshing ? 'mr-1.5 animate-spin' : 'mr-1.5'} />
		{refreshing ? 'Refreshing' : 'Refresh now'}
	</Button>
	<span
		>{pageVisible
			? `Auto-refresh every ${Math.round(intervalMs / 1000)}s`
			: 'Auto-refresh paused'}</span
	>
	<span>Last: {lastRefreshed.toLocaleTimeString()}</span>
</div>
