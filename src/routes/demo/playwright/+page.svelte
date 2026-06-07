<script lang="ts">
	import PageHeader from '$lib/components/dashboard/page-header.svelte';
	import * as Card from '$lib/components/ui/card';
</script>

<main class="mx-auto max-w-3xl space-y-8 px-4 py-10 md:px-8">
	<PageHeader title="Playwright demo" description="E2E テスト用のデモページです。" />

	<Card.Root class="ui-surface">
		<Card.Content class="py-8 text-sm text-muted-foreground">
			Playwright e2e test demo
		</Card.Content>
	</Card.Root>
</main>
