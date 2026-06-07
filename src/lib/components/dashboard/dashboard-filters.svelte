<script lang="ts">
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';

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
</script>

<form class="grid gap-2 rounded-lg border border-border/60 bg-background/50 p-3 md:grid-cols-[150px_150px_150px_170px_120px_auto]" method="GET">
	<div class="space-y-1">
		<Label for="range" class="text-xs uppercase text-muted-foreground">Range</Label>
		<select id="range" name="range" class="h-8 w-full border border-input bg-background px-2 text-xs">
			{#each rangeOptions as option (option.value)}
				<option value={option.value} selected={filters.range === option.value}>{option.label}</option>
			{/each}
		</select>
	</div>
	<div class="space-y-1">
		<Label for="date_from" class="text-xs uppercase text-muted-foreground">From</Label>
		<Input id="date_from" name="date_from" type="date" value={filters.dateFrom ?? ''} />
	</div>
	<div class="space-y-1">
		<Label for="date_to" class="text-xs uppercase text-muted-foreground">To</Label>
		<Input id="date_to" name="date_to" type="date" value={filters.dateTo ?? ''} />
	</div>
	<div class="space-y-1">
		<Label for="domain" class="text-xs uppercase text-muted-foreground">Domain</Label>
		<select id="domain" name="domain" class="h-8 w-full border border-input bg-background px-2 text-xs">
			<option value="">All domains</option>
			{#each domains as domain (domain)}
				<option value={domain} selected={filters.domain === domain}>{domain}</option>
			{/each}
		</select>
	</div>
	<div class="space-y-1">
		<Label for="timezone" class="text-xs uppercase text-muted-foreground">Timezone</Label>
		<Input id="timezone" name="timezone" value={filters.timezone ?? 'Asia/Tokyo'} autocomplete="off" />
	</div>
	<div class="flex items-end">
		<Button type="submit" class="w-full">Apply</Button>
	</div>
</form>
