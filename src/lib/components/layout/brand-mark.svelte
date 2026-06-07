<script lang="ts">
	import { cn } from '$lib/utils';
	import { Sparkle } from 'phosphor-svelte';

	/**
	 * アプリブランド表示コンポーネント。
	 * ロゴマークとプロダクト名を横並びで表示する。
	 */
	let {
		href = '/',
		class: className
	}: {
		href?: string;
		class?: string;
	} = $props();
</script>

<a class={cn('inline-flex items-center gap-2 text-base text-primary', className)} {href}>
	<span class="flex size-8 items-center justify-center rounded-lg bg-primary/15">
		<Sparkle size={16} weight="fill" />
	</span>
	<span class="font-semibold">YYBC GrowthOS Lite</span>
</a>
