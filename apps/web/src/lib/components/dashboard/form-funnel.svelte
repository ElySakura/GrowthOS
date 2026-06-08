<script lang="ts">
	import { cn } from '$lib/utils';

	/**
	 * フォーム分析ファネル表示。
	 * view → start → focus → submit → cv の各段階を到達数と離脱率で可視化する。
	 */
	let {
		views,
		starts,
		focuses,
		submits,
		conversions,
		class: className
	}: {
		views: number;
		starts: number;
		focuses: number;
		submits: number;
		conversions: number;
		class?: string;
	} = $props();

	type FunnelStep = {
		key: string;
		label: string;
		value: number;
		fromPrevious: number;
	};

	const steps = $derived<FunnelStep[]>([
		{ key: 'view', label: '表示', value: views, fromPrevious: views },
		{ key: 'start', label: '入力開始', value: starts, fromPrevious: views },
		{ key: 'focus', label: 'フォーカス', value: focuses, fromPrevious: starts },
		{ key: 'submit', label: '送信試行', value: submits, fromPrevious: focuses },
		{ key: 'cv', label: 'CV到達', value: conversions, fromPrevious: submits }
	]);

	const maxValue = $derived(Math.max(views, 1));

	/** @param {number} value - 分子 @param {number} base - 分母 */
	function rate(value: number, base: number): number {
		return base > 0 ? (value / base) * 100 : 0;
	}
</script>

<ol class={cn('space-y-3', className)}>
	{#each steps as step, index (step.key)}
		{@const widthPercent = Math.max((step.value / maxValue) * 100, step.value > 0 ? 12 : 4)}
		{@const stepRate = index === 0 ? 100 : rate(step.value, step.fromPrevious)}
		{@const totalRate = rate(step.value, views)}
		<li class="rounded-xl border border-border/50 bg-background/40 p-3">
			<div class="flex flex-wrap items-center justify-between gap-2 text-sm">
				<div class="flex items-center gap-2">
					<span
						class="flex size-6 items-center justify-center rounded-md border border-border/50 bg-card/60 text-[10px] font-semibold text-primary"
					>
						{index + 1}
					</span>
					<span class="font-medium text-foreground">{step.label}</span>
				</div>
				<div class="text-right text-xs text-muted-foreground">
					<p class="text-base font-semibold text-foreground tabular-nums">
						{step.value.toLocaleString()}
					</p>
					<p>
						{#if index === 0}
							基準 100%
						{:else if index === steps.length - 1}
							全体 {totalRate.toFixed(1)}%
						{:else}
							前段 {stepRate.toFixed(1)}% · 全体 {totalRate.toFixed(1)}%
						{/if}
					</p>
				</div>
			</div>
			<div class="mt-3 flex justify-center">
				<div
					class="h-3 rounded-sm bg-gradient-to-r from-primary/80 to-primary/40 transition-all duration-300"
					style:width="{widthPercent}%"
				></div>
			</div>
			{#if index > 0 && step.fromPrevious > step.value}
				<p class="mt-2 text-xs text-muted-foreground">
					離脱 {(step.fromPrevious - step.value).toLocaleString()}（{rate(
						step.fromPrevious - step.value,
						step.fromPrevious
					).toFixed(1)}%）
				</p>
			{/if}
		</li>
	{/each}
</ol>
