<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';

	/**
	 * ダッシュボード期間・ドメインフィルタ。
	 * GET 送信でクエリパラメータを更新する。
	 */
	let {
		filters,
		domains = []
	}: {
		filters: {
			range: string;
			dateFrom?: string;
			dateTo?: string;
			domain?: string;
			timezone?: string;
		};
		domains?: string[];
	} = $props();

	const rangeOptions = [
		{ value: 'today', label: 'Today' },
		{ value: '7d', label: 'Last 7 days' },
		{ value: '30d', label: 'Last 30 days' },
		{ value: 'this_month', label: 'This month' },
		{ value: 'last_month', label: 'Last month' },
		{ value: 'custom', label: 'Custom' }
	];

	const fieldClass = 'h-9 w-full border border-input bg-background px-2.5 text-sm';
</script>

<form
	class="ui-surface grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-[minmax(140px,1fr)_minmax(140px,1fr)_minmax(140px,1fr)_minmax(160px,1fr)_minmax(120px,1fr)_auto]"
	method="GET"
>
	<div class="space-y-1.5">
		<Label for="range" class="text-sm text-muted-foreground">Range</Label>
		<select id="range" name="range" class={fieldClass}>
			{#each rangeOptions as option (option.value)}
				<option value={option.value} selected={filters.range === option.value}
					>{option.label}</option
				>
			{/each}
		</select>
	</div>
	<div class="space-y-1.5">
		<Label for="date_from" class="text-sm text-muted-foreground">From</Label>
		<Input
			id="date_from"
			name="date_from"
			type="date"
			class="h-9 text-sm"
			value={filters.dateFrom ?? ''}
		/>
	</div>
	<div class="space-y-1.5">
		<Label for="date_to" class="text-sm text-muted-foreground">To</Label>
		<Input
			id="date_to"
			name="date_to"
			type="date"
			class="h-9 text-sm"
			value={filters.dateTo ?? ''}
		/>
	</div>
	<div class="space-y-1.5">
		<Label for="domain" class="text-sm text-muted-foreground">Domain</Label>
		<select id="domain" name="domain" class={fieldClass}>
			<option value="">All domains</option>
			{#each domains as domain (domain)}
				<option value={domain} selected={filters.domain === domain}>{domain}</option>
			{/each}
		</select>
	</div>
	<div class="space-y-1.5">
		<Label for="timezone" class="text-sm text-muted-foreground">Timezone</Label>
		<Input
			id="timezone"
			name="timezone"
			class="h-9 text-sm"
			value={filters.timezone ?? 'Asia/Tokyo'}
			autocomplete="off"
		/>
	</div>
	<div class="flex items-end sm:col-span-2 lg:col-span-1 xl:col-span-1">
		<Button type="submit" class="h-9 w-full min-w-[120px]">Apply</Button>
	</div>
</form>
