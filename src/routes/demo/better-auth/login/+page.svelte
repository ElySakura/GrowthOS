<script lang="ts">
	import { enhance } from '$app/forms';
	import AuthShell from '$lib/components/auth/auth-shell.svelte';
	import * as Alert from '$lib/components/ui/alert';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import type { ActionData } from './$types';

	let { form }: { form: ActionData } = $props();
</script>

<AuthShell title="Demo login" description="better-auth デモ用のログイン・登録フォームです。">
	{#snippet children()}
		{#if form?.message}
			<Alert.Root variant="destructive" class="mb-4">
				<Alert.Title>Action failed</Alert.Title>
				<Alert.Description>{form.message}</Alert.Description>
			</Alert.Root>
		{/if}

		<form class="space-y-4" method="post" action="?/signInEmail" use:enhance>
			<div class="space-y-2">
				<Label for="email">Email</Label>
				<Input id="email" type="email" name="email" />
			</div>
			<div class="space-y-2">
				<Label for="password">Password</Label>
				<Input id="password" type="password" name="password" />
			</div>
			<div class="space-y-2">
				<Label for="name">Name (for registration)</Label>
				<Input id="name" name="name" />
			</div>
			<div class="flex flex-wrap gap-2">
				<Button variant="premium" type="submit">
					Login
				</Button>
				<Button variant="outline" formaction="?/signUpEmail" type="submit">Register</Button>
			</div>
		</form>
	{/snippet}
</AuthShell>
