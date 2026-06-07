<script lang="ts">
	import { resolve } from '$app/paths';
	import PageHeader from '$lib/components/dashboard/page-header.svelte';
	import * as Card from '$lib/components/ui/card';
	import { Button } from '$lib/components/ui/button';
</script>

<main class="mx-auto max-w-3xl space-y-8 px-4 py-10 md:px-8">
	<PageHeader title="Demo routes" description="開発用デモページへのショートカットです。" />

	<Card.Root class="ui-surface">
		<Card.Header>
			<Card.Title>Available demos</Card.Title>
		</Card.Header>
		<Card.Content class="flex flex-wrap gap-3">
			<Button variant="outline" href={resolve('/demo/better-auth')}>better-auth</Button>
			<Button variant="outline" href={resolve('/demo/paraglide')}>paraglide</Button>
			<Button variant="outline" href={resolve('/demo/playwright')}>playwright</Button>
		</Card.Content>
	</Card.Root>
</main>
