<script lang="ts">
	import { cn } from '$lib/utils';
	import type { Snippet } from 'svelte';

	/**
	 * ダッシュボードページの共通ラッパー。
	 * 余白・最大幅・メインランドマーク id を統一する。
	 */
	let {
		children,
		class: className
	}: {
		children: Snippet;
		class?: string;
	} = $props();
</script>

<div class={cn('mx-auto w-full max-w-7xl space-y-8 px-4 py-8 md:px-8', className)}>
	{@render children()}
</div>
