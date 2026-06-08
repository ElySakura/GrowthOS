<script lang="ts">
	import AuthShell from '$lib/components/auth/auth-shell.svelte';
	import * as Alert from '$lib/components/ui/alert';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';

	let { form } = $props();
</script>

<svelte:head><title>Sign up - YYBC GrowthOS Lite</title></svelte:head>

<AuthShell title="Sign up" description="会社情報と担当者情報を登録します。">
	{#snippet children()}
		{#if form?.message}
			<Alert.Root variant="destructive" class="mb-4">
				<Alert.Title>Registration failed</Alert.Title>
				<Alert.Description>{form.message}</Alert.Description>
			</Alert.Root>
		{/if}
		<form class="space-y-4" method="POST">
			<div class="space-y-2">
				<Label for="company">Company</Label>
				<Input id="company" name="company" required autocomplete="organization" />
			</div>
			<div class="space-y-2">
				<Label for="name">Name</Label>
				<Input id="name" name="name" required autocomplete="name" />
			</div>
			<div class="space-y-2">
				<Label for="email">Email</Label>
				<Input id="email" name="email" type="email" required autocomplete="email" />
			</div>
			<div class="space-y-2">
				<Label for="password">Password</Label>
				<Input
					id="password"
					name="password"
					type="password"
					required
					autocomplete="new-password"
					minlength={8}
				/>
			</div>
			<Button variant="premium" class="w-full" type="submit">Create account</Button>
		</form>
	{/snippet}

	{#snippet footer()}
		<p class="text-sm text-muted-foreground">
			登録済みの場合は <a class="text-primary hover:underline" href="/auth/sign-in">Sign in</a>
		</p>
	{/snippet}
</AuthShell>
