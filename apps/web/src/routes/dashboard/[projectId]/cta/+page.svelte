<script lang="ts">
	import DashboardToolbar from '$lib/components/dashboard/dashboard-toolbar.svelte';
	import PageHeader from '$lib/components/dashboard/page-header.svelte';
	import PendingForm from '$lib/components/dashboard/pending-form.svelte';
	import * as Alert from '$lib/components/ui/alert';
	import { Button } from '$lib/components/ui/button';
	import * as Card from '$lib/components/ui/card';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Progress } from '$lib/components/ui/progress';
	import { Badge } from '$lib/components/ui/badge';

	let { data, form } = $props();
	const topClicks = $derived(Math.max(...data.cta.map((item) => item.clicks), 1));
</script>

<div class="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 md:px-8">
	<PageHeader
		eyebrow={data.project.name}
		title="CTA Performance Analysis"
		description="クリック数とCTRでCTAの効果を比較し、改善優先度を判断します。"
	/>

	<DashboardToolbar
		filters={data.filters}
		domains={data.project.allowedDomains}
		showAutoRefresh={false}
	/>

	<Card.Root class="ui-surface">
		<Card.Header class="flex flex-row items-center justify-between">
			<div>
				<Card.Title>CTA Click Ranking</Card.Title>
				<Card.Description>上位CTAのクリックボリュームとCTRを一覧表示します。</Card.Description>
			</div>
			<Badge variant="outline" class="border-primary/30 bg-primary/10 text-primary"
				>{data.filters.range}</Badge
			>
		</Card.Header>
		<Card.Content class="space-y-4">
			{#if form?.labelSaved}
				<Alert.Root class="border-green-500/30 bg-green-500/10">
					<Alert.Title>Label saved</Alert.Title>
					<Alert.Description>CTA labelを保存しました。</Alert.Description>
				</Alert.Root>
			{:else if form?.message}
				<Alert.Root variant="destructive">
					<Alert.Title>Label failed</Alert.Title>
					<Alert.Description>{form.message}</Alert.Description>
				</Alert.Root>
			{/if}
			{#each data.cta as item (item.id)}
				<div
					class="rounded-xl border border-border/50 bg-background/40 p-4 transition-colors duration-300 hover:border-primary/30"
				>
					<div class="flex flex-wrap items-center justify-between gap-3">
						<div>
							<p class="font-medium text-foreground">{item.label}</p>
							<p class="mt-1 text-xs text-muted-foreground">{item.id}</p>
						</div>
						<div class="text-right">
							<p class="text-xl font-semibold">{item.clicks.toLocaleString()}</p>
							<p class="text-sm text-muted-foreground">CTR {(item.rate * 100).toFixed(2)}%</p>
						</div>
					</div>
					<Progress value={(item.clicks / topClicks) * 100} class="mt-4 h-2 bg-secondary" />
					<PendingForm
						class="mt-4 grid gap-3 border-t border-border/50 pt-4 md:grid-cols-[1fr_auto]"
						action="?/label"
					>
						{#snippet children(pending)}
							<input type="hidden" name="id" value={item.id} />
							<div class="space-y-2">
								<Label for={`cta-label-${item.id}`}>Display label</Label>
								<Input
									id={`cta-label-${item.id}`}
									name="displayName"
									value={item.label === item.id ? '' : item.label}
									placeholder="例: 資料請求ボタン"
									maxlength={80}
									autocomplete="off"
									disabled={pending}
								/>
							</div>
							<div class="flex items-end">
								<Button variant="outline" type="submit" disabled={pending}
									>{pending ? 'Saving...' : 'Save label'}</Button
								>
							</div>
						{/snippet}
					</PendingForm>
				</div>
			{:else}
				<p
					class="rounded-lg border border-dashed border-border/60 p-6 text-center text-sm text-muted-foreground"
				>
					No CTA clicks in this range.
				</p>
			{/each}
		</Card.Content>
	</Card.Root>
</div>
