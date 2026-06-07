<script lang="ts">
	import { enhance } from '$app/forms';
	import PageHeader from '$lib/components/dashboard/page-header.svelte';
	import { Button } from '$lib/components/ui/button';
	import * as Card from '$lib/components/ui/card';
	import type { PageServerData } from './$types';

	let { data }: { data: PageServerData } = $props();
</script>

<main class="mx-auto max-w-3xl space-y-8 px-4 py-10 md:px-8">
	<PageHeader title="Better Auth demo" description="認証デモ用の簡易セッション画面です。" />

	<Card.Root class="ui-surface">
		<Card.Header>
			<Card.Title>Hi, {data.user.name}!</Card.Title>
			<Card.Description>Your user ID is {data.user.id}.</Card.Description>
		</Card.Header>
		<Card.Content>
			<form method="post" action="?/signOut" use:enhance>
				<Button variant="outline" type="submit">Sign out</Button>
			</form>
		</Card.Content>
	</Card.Root>
</main>
