<script lang="ts">
	import FormFunnel from '$lib/components/dashboard/form-funnel.svelte';
	import DashboardToolbar from '$lib/components/dashboard/dashboard-toolbar.svelte';
	import PageHeader from '$lib/components/dashboard/page-header.svelte';
	import PendingForm from '$lib/components/dashboard/pending-form.svelte';
	import * as Alert from '$lib/components/ui/alert';
	import { Button } from '$lib/components/ui/button';
	import * as Card from '$lib/components/ui/card';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Badge } from '$lib/components/ui/badge';

	let { data, form } = $props();
</script>

<div class="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 md:px-8">
	<PageHeader
		eyebrow={data.project.name}
		title="Form Analysis"
		description="フォームの各ステップ到達率をファネル形式で可視化し、離脱ポイントを特定します。"
	/>

	<DashboardToolbar
		filters={data.filters}
		domains={data.project.allowedDomains}
		showAutoRefresh={false}
	/>

	<div class="grid gap-4 xl:grid-cols-2">
		{#if form?.labelSaved}
			<Alert.Root class="border-green-500/30 bg-green-500/10 xl:col-span-2">
				<Alert.Title>Label saved</Alert.Title>
				<Alert.Description>Form labelを保存しました。</Alert.Description>
			</Alert.Root>
		{:else if form?.message}
			<Alert.Root variant="destructive" class="xl:col-span-2">
				<Alert.Title>Label failed</Alert.Title>
				<Alert.Description>{form.message}</Alert.Description>
			</Alert.Root>
		{/if}
		{#each data.forms as formItem (formItem.id)}
			<Card.Root class="ui-surface">
				<Card.Header class="flex flex-row items-center justify-between">
					<div>
						<Card.Title>{formItem.label}</Card.Title>
						<Card.Description class="break-all">{formItem.id}</Card.Description>
					</div>
					<Badge variant="outline">{data.filters.range}</Badge>
				</Card.Header>
				<Card.Content>
					<FormFunnel
						views={formItem.views}
						starts={formItem.starts}
						focuses={formItem.focuses}
						submits={formItem.submits}
						conversions={formItem.conversions}
					/>
					<PendingForm
						class="mt-5 grid gap-3 border-t border-border/50 pt-4 md:grid-cols-[1fr_auto]"
						action="?/label"
					>
						{#snippet children(pending)}
							<input type="hidden" name="id" value={formItem.id} />
							<div class="space-y-2">
								<Label for={`form-label-${formItem.id}`}>Display label</Label>
								<Input
									id={`form-label-${formItem.id}`}
									name="displayName"
									value={formItem.label === formItem.id ? '' : formItem.label}
									placeholder="例: 問い合わせフォーム"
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
				</Card.Content>
			</Card.Root>
		{:else}
			<p
				class="rounded-lg border border-dashed border-border/60 p-6 text-center text-sm text-muted-foreground xl:col-span-2"
			>
				No form events in this range.
			</p>
		{/each}
	</div>
</div>
