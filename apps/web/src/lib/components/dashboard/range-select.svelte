<script lang="ts">
	import * as Select from '$lib/components/ui/select';

	/**
	 * ダッシュボード期間フィルタ用セレクト。
	 * GET 送信で range クエリパラメータを更新する。
	 */
	let {
		name = 'range',
		value,
		options = [
			{ value: 'today', label: 'Today' },
			{ value: '7d', label: 'Last 7 days' },
			{ value: '30d', label: 'Last 30 days' },
			{ value: 'this_month', label: 'This month' },
			{ value: 'last_month', label: 'Last month' }
		]
	}: {
		name?: string;
		value: string;
		options?: Array<{ value: string; label: string }>;
	} = $props();

	let formElement = $state<HTMLFormElement | null>(null);
	let currentRange = $derived(value);
	const selectedLabel = $derived(
		options.find((option) => option.value === currentRange)?.label ?? currentRange
	);
</script>

<form bind:this={formElement} method="get">
	<input type="hidden" {name} value={currentRange} />
	<Select.Root
		type="single"
		value={currentRange}
		onValueChange={(next) => {
			if (!next || !formElement) return;
			const hiddenInput = formElement.querySelector<HTMLInputElement>(`input[name="${name}"]`);
			if (hiddenInput) hiddenInput.value = next;
			formElement.requestSubmit();
		}}
	>
		<Select.Trigger class="min-w-[160px] border-border/60 bg-background">
			{selectedLabel}
		</Select.Trigger>
		<Select.Content>
			{#each options as option (option.value)}
				<Select.Item value={option.value} label={option.label}>{option.label}</Select.Item>
			{/each}
		</Select.Content>
	</Select.Root>
</form>
