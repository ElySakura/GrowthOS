<script lang="ts">
	import PageHeader from '$lib/components/dashboard/page-header.svelte';
	import * as Card from '$lib/components/ui/card';
</script>

<main class="mx-auto max-w-3xl space-y-8 px-4 py-10 md:px-8">
	<PageHeader title="Paraglide demo" description="GrowthOS MVP では Paraglide デモは無効化されています。" />

	<Card.Root class="ui-surface">
		<Card.Content class="py-8 text-sm text-muted-foreground">
			Paraglide demo disabled for GrowthOS MVP
		</Card.Content>
	</Card.Root>
</main>
